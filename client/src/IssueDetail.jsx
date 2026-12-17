import { useEffect, useState } from 'react';
import { api } from './api.js';

export default function IssueDetail({ id, onChange }) {
  const [issue, setIssue] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/issues/${id}`).then(setIssue).catch((err) => setError(err.message));
  }, [id]);

  async function toggle() {
    try {
      const status = issue.status === 'open' ? 'resolved' : 'open';
      setIssue(await api(`/issues/${id}`, { method: 'PATCH', body: { status } }));
      onChange();
    } catch (err) {
      setError(err.message);
    }
  }

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!issue) return <p>Loading details…</p>;
  const latest = issue.events.at(-1);

  return (
    <div className="detail">
      <pre>{latest?.stack || latest?.message}</pre>
      <button onClick={toggle}>{issue.status === 'open' ? 'Resolve issue' : 'Reopen issue'}</button>
    </div>
  );
}
