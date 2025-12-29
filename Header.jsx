import React from 'react';
import { LogOut, Sun, Moon } from 'lucide-react';

export default function Header({ user, toggleDarkMode, darkMode, handleLogout, progressPercentage }){
  return (
    <div>
      <div className="header-row">
        <div>
          <h1 className="main-title">My Tasks</h1>
          <div className="welcome">Welcome back, <span className="username">{user.username}</span>!</div>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={toggleDarkMode}>{darkMode ? <Sun /> : <Moon />}</button>
          <button className="logout-btn" onClick={handleLogout}><LogOut/> Logout</button>
        </div>
      </div>
    </div>
  );
}
