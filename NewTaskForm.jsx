import React from 'react';
import { Plus } from 'lucide-react';
import { CATEGORIES } from '../constants';

export default function NewTaskForm({ newTask, setNewTask, newCategory, setNewCategory, newDeadline, setNewDeadline, handleAddTask, loading, handleKeyPress }){
  return (
    <div className="newtask-form">
      <input type="text" value={newTask} onChange={e=>setNewTask(e.target.value)} onKeyPress={e=>handleKeyPress(e, handleAddTask)} placeholder="What needs to be done?" />
      <div className="newtask-controls">
        <select value={newCategory} onChange={e=>setNewCategory(e.target.value)}>
          {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <input type="datetime-local" value={newDeadline} onChange={e=>setNewDeadline(e.target.value)} />
        <button className="add-btn" onClick={handleAddTask} disabled={loading}><Plus/> Add</button>
      </div>
    </div>
  );
}
