import React, { useState, useEffect, useCallback } from 'react';
import TaskAPI from './api/TaskAPI';
import Auth from './components/Auth';
import Header from './components/Header';
import NewTaskForm from './components/NewTaskForm';
import CategoryStats from './components/CategoryStats';
import TaskList from './components/TaskList';
import { requestNotificationPermission, sendBrowserNotification } from './utils';

export default function App(){
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState('');
  const [newCategory, setNewCategory] = useState('work');
  const [newDeadline, setNewDeadline] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editDeadline, setEditDeadline] = useState('');
  const [filter, setFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notification, setNotification] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [notifiedTasks, setNotifiedTasks] = useState(new Set());

  useEffect(()=> {
    const savedUser = localStorage.getItem('currentUser');
    const savedTheme = localStorage.getItem('darkMode');
    if (savedUser) { setUser(JSON.parse(savedUser)); requestNotificationPermission(); }
    if (savedTheme !== null) setDarkMode(savedTheme === 'true');
  }, []);

  useEffect(() => {
    try { localStorage.setItem('darkMode', darkMode.toString()); } catch(e){}
    if (darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [darkMode]);

  const loadTasks = useCallback(async (u) => {
    if (!u) return;
    setLoading(true);
    const fetched = await TaskAPI.getTasks(u.id);
    setTasks(fetched);
    setLoading(false);
  }, []);

  const checkDeadlines = useCallback(()=> {
    if (!user) return;
    const now = new Date();
    const items = JSON.parse(localStorage.getItem(`tasks_${user.id}`) || '[]');
    items.forEach(task => {
      if (task.deadline && !task.completed) {
        const deadline = new Date(task.deadline);
        const hoursUntil = (deadline - now) / (1000*60*60);
        const key = `${task.id}-${task.deadline}`;
        if (hoursUntil > 0 && hoursUntil <= 24 && !notifiedTasks.has(key)) {
          const message = `"${task.title}" is due in ${Math.round(hoursUntil)} hours!`;
          setNotification({ message, type: 'warning' });
          sendBrowserNotification('Task Deadline Approaching!', message);
          setNotifiedTasks(prev => new Set(prev).add(key));
        } else if (hoursUntil <= 0 && !notifiedTasks.has(key)) {
          const message = `"${task.title}" deadline has passed!`;
          setNotification({ message, type: 'error' });
          sendBrowserNotification('Task Overdue!', message);
          setNotifiedTasks(prev => new Set(prev).add(key));
        }
      }
    });
  }, [user, notifiedTasks]);

  useEffect(()=>{
    if (user) {
      loadTasks(user);
      checkDeadlines();
      const iv = setInterval(checkDeadlines, 60000);
      return () => clearInterval(iv);
    }
  }, [user, loadTasks, checkDeadlines]);

  const handleAuth = async ()=>{
    setError(''); setLoading(true);
    const result = authMode === 'login' ? await TaskAPI.login(username, password) : await TaskAPI.register(username, password);
    setLoading(false);
    if (result.success) {
      setUser(result.user);
      localStorage.setItem('currentUser', JSON.stringify(result.user));
      setUsername(''); setPassword('');
      setNotification({ message: 'Welcome! Let\'s get productive!', type: 'success' });
      requestNotificationPermission();
      loadTasks(result.user);
    } else setError(result.message);
  };

  const handleLogout = ()=>{ setUser(null); setTasks([]); localStorage.removeItem('currentUser'); };

  const handleAddTask = async ()=>{
    if (!newTask.trim()) return;
    setLoading(true);
    const task = await TaskAPI.createTask(user.id, { title: newTask, completed: false, priority: 'medium', category: newCategory, deadline: newDeadline || null });
    setTasks(prev => [...prev, task]);
    setNewTask(''); setNewDeadline(''); setLoading(false);
    setNotification({ message: 'Task added successfully!', type: 'success' });
  };

  const handleToggleComplete = async (taskId) => {
    const t = tasks.find(t=>t.id===taskId);
    const updated = await TaskAPI.updateTask(user.id, taskId, { completed: !t.completed });
    setTasks(prev => prev.map(p=> p.id===taskId ? updated : p));
    if (!t.completed) setNotification({ message: 'Great job! Task completed! 🎉', type: 'success' });
  };

  const handleDelete = async (taskId) => { await TaskAPI.deleteTask(user.id, taskId); setTasks(prev => prev.filter(t=>t.id!==taskId)); setNotification({ message: 'Task deleted', type: 'info' }); };

  const handleEdit = (task) => { setEditingId(task.id); setEditText(task.title); setEditCategory(task.category); setEditDeadline(task.deadline || ''); };

  const handleSaveEdit = async (taskId) => { if (!editText.trim()) return; const updated = await TaskAPI.updateTask(user.id, taskId, { title: editText, category: editCategory, deadline: editDeadline || null }); setTasks(prev => prev.map(t=> t.id===taskId ? updated : t)); setEditingId(null); setNotification({ message: 'Task updated!', type: 'success' }); };

  const handlePriorityChange = async (taskId, priority) => { const updated = await TaskAPI.updateTask(user.id, taskId, { priority }); setTasks(prev => prev.map(t=> t.id===taskId ? updated : t)); };

  const handleKeyPress = (e, action) => { if (e.key === 'Enter') action(); };

  const filteredTasks = tasks.filter(task => {
    let statusMatch = false;
    if (filter === 'all') statusMatch = true;
    else if (filter === 'active') statusMatch = !task.completed;
    else if (filter === 'completed') statusMatch = task.completed;
    else if (filter === 'overdue') statusMatch = !task.completed && task.deadline && (new Date(task.deadline) < new Date());
    const categoryMatch = categoryFilter === 'all' || task.category === categoryFilter;
    return statusMatch && categoryMatch;
  });

  const stats = { total: tasks.length, completed: tasks.filter(t=>t.completed).length, active: tasks.filter(t=>!t.completed).length, overdue: tasks.filter(t=> !t.completed && t.deadline && (new Date(t.deadline) < new Date())).length };
  const progressPercentage = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  const toggleDark = () => setDarkMode(d => !d);

  if (!user) return (
    <Auth username={username} setUsername={setUsername} password={password} setPassword={setPassword} handleAuth={handleAuth} loading={loading} error={error} authMode={authMode} setAuthMode={setAuthMode} handleKeyPress={handleKeyPress} toggleDarkMode={toggleDark} darkMode={darkMode} />
  );

  return (
    <div className="container">
      {notification && (
        <div className={`notify ${notification.type}`}>{notification.message}</div>
      )}

      <div className="card">
        <Header user={user} toggleDarkMode={toggleDark} darkMode={darkMode} handleLogout={handleLogout} progressPercentage={progressPercentage} />

        <div style={{marginTop: 18}}>
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
            <span style={{fontWeight:600}}>Overall Progress</span>
            <span style={{fontWeight:700, color:'#7c3aed'}}>{progressPercentage}%</span>
          </div>
          <div className="progress-bar-outer" style={{marginTop:8}}>
            <div className="progress-bar-inner" style={{width:`${progressPercentage}%`}}></div>
          </div>
        </div>

        <div className="stat-grid" style={{marginTop:20}}>
          <div className="stat stat-blue"><div className="stat-number">{stats.total}</div><div className="stat-label">Total</div></div>
          <div className="stat stat-green"><div className="stat-number">{stats.completed}</div><div className="stat-label">Completed</div></div>
          <div className="stat stat-orange"><div className="stat-number">{stats.active}</div><div className="stat-label">Active</div></div>
          <div className="stat stat-red"><div className="stat-number">{stats.overdue}</div><div className="stat-label">Overdue</div></div>
        </div>
      </div>

      <div className="card">
        <CategoryStats tasks={tasks} categoryFilter={categoryFilter} setCategoryFilter={setCategoryFilter} />
      </div>

      <div className="card">
        <h2 style={{margin:0, marginBottom:12}}>Create New Task</h2>
        <NewTaskForm newTask={newTask} setNewTask={setNewTask} newCategory={newCategory} setNewCategory={setNewCategory} newDeadline={newDeadline} setNewDeadline={setNewDeadline} handleAddTask={handleAddTask} loading={loading} handleKeyPress={handleKeyPress} />
      </div>

      <div style={{marginTop:12, marginBottom:18}}>
        <button onClick={()=>setCategoryFilter('all')} className={`pill ${categoryFilter === 'all' ? 'active' : ''}`}>All Categories</button>
        {['all','active','completed','overdue'].map(f => (
          <button key={f} onClick={()=>setFilter(f)} className={`pill ${filter === f ? 'active' : ''}`} style={{marginLeft:8}}>{f}</button>
        ))}
      </div>

      <TaskList filteredTasks={filteredTasks} handleToggleComplete={handleToggleComplete} handleEdit={handleEdit} handleDelete={handleDelete} handlePriorityChange={handlePriorityChange} editingId={editingId} setEditingId={setEditingId} editText={editText} setEditText={setEditText} editCategory={editCategory} setEditCategory={setEditCategory} editDeadline={editDeadline} setEditDeadline={setEditDeadline} handleSaveEdit={handleSaveEdit} />

    </div>
  );
}
