import React from 'react';
import { User, Sun, Moon } from 'lucide-react';

export default function Auth({ username, setUsername, password, setPassword, handleAuth, loading, error, authMode, setAuthMode, handleKeyPress, toggleDarkMode, darkMode }){
  return (
    <div className="auth-root">
      <div className="auth-card">
        <button className="theme-btn" onClick={toggleDarkMode}>{darkMode ? <Sun/> : <Moon/>}</button>
        <div className="logo"><User size={30} color="#fff"/></div>
        <h2 className="auth-title">Task Master</h2>
        <p className="auth-sub">Your personal productivity companion</p>

        <div className="auth-body">
          <label>Username</label>
          <input value={username} onChange={e=>setUsername(e.target.value)} onKeyPress={e=>handleKeyPress(e, handleAuth)} />
          <label>Password</label>
          <input type="password" value={password} onChange={e=>setPassword(e.target.value)} onKeyPress={e=>handleKeyPress(e, handleAuth)} />

          {error && <div className="auth-error">{error}</div>}

          <button className="auth-btn" onClick={handleAuth} disabled={loading}>{loading ? 'Please wait...' : authMode==='login' ? 'Login' : 'Register'}</button>

          <div className="auth-switch">
            <button className="pill" onClick={()=>setAuthMode(a=> a==='login' ? 'register' : 'login')}>{authMode==='login' ? 'Need an account? Register' : 'Have an account? Login'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
