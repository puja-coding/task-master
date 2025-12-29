import React from 'react';
import { Check, Calendar, Edit2, Trash2 } from 'lucide-react';
import { CATEGORIES } from '../constants';

export default function TaskItem({ task, handleToggleComplete, handleEdit, handleDelete, handlePriorityChange, editingId, setEditingId, editText, setEditText, editCategory, setEditCategory, editDeadline, setEditDeadline, handleSaveEdit }){
  const category = CATEGORIES.find(c=>c.id===task.category);
  const overdue = task.deadline ? new Date(task.deadline) < new Date() : false;

  return (
    <div className={`task-item ${overdue && !task.completed ? 'overdue' : ''} ${task.completed ? 'completed' : ''}`}>
      <button className={`circle ${task.completed? 'done':''}`} onClick={()=>handleToggleComplete(task.id)}>
        {task.completed ? <Check/> : (category && category.icon ? <category.icon/> : '?')}
      </button>

      <div className="task-main">
        <div className="task-title"><div className="title-text">{task.title}</div></div>
        {task.deadline && <div className={`task-deadline ${overdue? 'text-red':''}`}><Calendar size={14}/> {new Date(task.deadline).toLocaleString()}</div>}
      </div>

      <select className="priority-select" value={task.priority} onChange={(e)=>handlePriorityChange(task.id, e.target.value)}>
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
      </select>

      <div className="task-controls">
        <button className="icon-btn" onClick={()=>handleEdit(task)}><Edit2/></button>
        <button className="icon-btn" onClick={()=>handleDelete(task.id)}><Trash2/></button>
      </div>
    </div>
  );
}
