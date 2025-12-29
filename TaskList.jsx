import React from 'react';
import TaskItem from './TaskItem';

export default function TaskList({ filteredTasks, handleToggleComplete, handleEdit, handleDelete, handlePriorityChange, editingId, setEditingId, editText, setEditText, editCategory, setEditCategory, editDeadline, setEditDeadline, handleSaveEdit }){
  return (
    <div className="task-list">
      {filteredTasks.length === 0 ? <div className="card">No tasks found. Create your first task!</div> : filteredTasks.map(task => (
        <TaskItem key={task.id} task={task} handleToggleComplete={handleToggleComplete} handleEdit={handleEdit} handleDelete={handleDelete} handlePriorityChange={handlePriorityChange} editingId={editingId} setEditingId={setEditingId} editText={editText} setEditText={setEditText} editCategory={editCategory} setEditCategory={setEditCategory} editDeadline={editDeadline} setEditDeadline={setEditDeadline} handleSaveEdit={handleSaveEdit} />
      ))}
    </div>
  );
}
