import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import IssueDetail from './IssueDetail.jsx';

export default function IssueList({ projectId }) {
  const [status, setStatus] = useState('open');
  const [issues, setIssues] = useState(null);
  const [openId, setOpenId] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      setIssues(await api(`/projects/${projectId}/issues?status=${status}`));
    } catch (err) {
      setError(err.message);
    }
  }, [projectId, status]);

  useEffect(() => { load(); }, [load]);

  return (
    <section>
      <div className="row">
        <select aria-label="Status" value={status} onChange={(e) => { setIssues(null); setStatus(e.target.value); }}>
          <option value="open">Open</option>
          <option value="resolved">Resolved</option>
        </select>
        <button onClick={load}>Refresh</button>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {!issues && !error && <p>Loading issues…</p>}
      {issues?.length === 0 && <p>No {status} issues.</p>}
      <ul>
        {issues?.map((issue) => (
          <li key={issue._id}>
            <button className="issue" aria-expanded={openId === issue._id} onClick={() => setOpenId(openId === issue._id ? '' : issue._id)}>
              <strong>{issue.count}×</strong>
              <span>{issue.name}: {issue.message}</span>
              <time>{new Date(issue.lastSeen).toLocaleString()}</time>
            </button>
            {openId === issue._id && <IssueDetail id={issue._id} onChange={load} />}
          </li>
        ))}
      </ul>
    </section>
  );
}
