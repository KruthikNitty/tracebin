import { useEffect, useState } from 'react';
import { api } from './api.js';
import IssueList from './IssueList.jsx';

export default function Dashboard({ onLogout }) {
  const [projects, setProjects] = useState(null);
  const [selected, setSelected] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api('/projects')
      .then((list) => {
        setProjects(list);
        setSelected(list[0]?._id || '');
      })
      .catch((err) => setError(err.message));
  }, []);

  async function create(e) {
    e.preventDefault();
    const form = e.target;
    setError('');
    try {
      const project = await api('/projects', { method: 'POST', body: { name: form.name.value } });
      setProjects((list) => [...(list || []), project]);
      setSelected(project._id);
      setApiKey(project.apiKey);
      form.reset();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main>
      <header>
        <h1>TraceBin</h1>
        <button className="link" onClick={onLogout}>Log out</button>
      </header>
      <form className="row" onSubmit={create}>
        <input name="name" placeholder="New project name" aria-label="New project name" maxLength={60} required />
        <button>Create project</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      {apiKey && <p className="key">Copy this API key now. It is shown only once: <code>{apiKey}</code></p>}
      {!projects && !error && <p>Loading projects…</p>}
      {projects?.length === 0 && <p>Create a project to get an API key.</p>}
      {selected && (
        <>
          <select aria-label="Project" value={selected} onChange={(e) => { setSelected(e.target.value); setApiKey(''); }}>
            {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
          </select>
          <IssueList key={selected} projectId={selected} />
        </>
      )}
    </main>
  );
}
