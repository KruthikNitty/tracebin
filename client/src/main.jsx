import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import Login from './Login.jsx';
import Dashboard from './Dashboard.jsx';
import './styles.css';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const save = (value) => {
    value ? localStorage.setItem('token', value) : localStorage.removeItem('token');
    setToken(value);
  };
  return token ? <Dashboard onLogout={() => save(null)} /> : <Login onLogin={save} />;
}

createRoot(document.getElementById('root')).render(<App />);
