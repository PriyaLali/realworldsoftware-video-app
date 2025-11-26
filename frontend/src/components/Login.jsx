import React, { useState } from 'react';

export default function Login({ onLogin }) {
  const [user, setUser] = useState('testuser');
  const [pass, setPass] = useState('testpass');
  const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost/api';

  const handle = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/auth/token/`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({ username: user, password: pass })
    });

    if (res.ok) {
      const data = await res.json();
      onLogin(data.token);
    } else {
      alert("Login failed.");
    }
  };

  return (
    <div>
      <h4>Login (test credentials)</h4>
      <form onSubmit={handle}>
        <input value={user} onChange={e => setUser(e.target.value)} />
        <input value={pass} onChange={e => setPass(e.target.value)} type="password" />
        <button type="submit">Login</button>
      </form>
    </div>
  );
}
