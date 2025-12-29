const delay = (ms) => new Promise(r => setTimeout(r, ms));

const TaskAPI = {
  async login(username, password){
    await delay(300);
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    if (users[username] && users[username].password === password) return { success: true, user: { username, id: users[username].id } };
    return { success: false, message: 'Invalid credentials' };
  },

  async register(username, password){
    await delay(300);
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    if (users[username]) return { success: false, message: 'Username already exists' };
    const id = Date.now().toString();
    users[username] = { password, id };
    localStorage.setItem('users', JSON.stringify(users));
    return { success: true, user: { username, id } };
  },

  async getTasks(userId){
    await delay(200);
    return JSON.parse(localStorage.getItem(`tasks_${userId}`) || '[]');
  },

  async createTask(userId, task){
    await delay(200);
    const tasks = JSON.parse(localStorage.getItem(`tasks_${userId}`) || '[]');
    const newTask = { ...task, id: Date.now().toString(), createdAt: new Date().toISOString() };
    tasks.push(newTask);
    localStorage.setItem(`tasks_${userId}`, JSON.stringify(tasks));
    return newTask;
  },

  async updateTask(userId, taskId, updates){
    await delay(200);
    const tasks = JSON.parse(localStorage.getItem(`tasks_${userId}`) || '[]');
    const idx = tasks.findIndex(t=>t.id===taskId);
    if (idx !== -1){ tasks[idx] = { ...tasks[idx], ...updates }; localStorage.setItem(`tasks_${userId}`, JSON.stringify(tasks)); return tasks[idx]; }
    return null;
  },

  async deleteTask(userId, taskId){
    await delay(200);
    const tasks = JSON.parse(localStorage.getItem(`tasks_${userId}`) || '[]');
    const filtered = tasks.filter(t=>t.id!==taskId);
    localStorage.setItem(`tasks_${userId}`, JSON.stringify(filtered));
    return { success: true };
  }
};

export default TaskAPI;
