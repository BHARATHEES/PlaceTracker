import { useCallback, useEffect, useMemo, useState } from 'react';
import { studentsApi } from '../../api/students.js';
import ErrorAlert from '../../components/ErrorAlert.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';

const STATUSES = ['Not Started', 'In Progress', 'Completed'];

export default function StudentPreparation() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [skill, setSkill] = useState('');
  const [status, setStatus] = useState('Not Started');
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await studentsApi.listPreparation();
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const grouped = useMemo(() => {
    const groups = { 'Not Started': [], 'In Progress': [], Completed: [] };
    for (const item of items) {
      if (groups[item.status]) groups[item.status].push(item);
      else groups['Not Started'].push(item);
    }
    return groups;
  }, [items]);

  const progressPercent = useMemo(() => {
    if (items.length === 0) return 0;
    return Math.round((grouped.Completed.length / items.length) * 100);
  }, [items, grouped]);

  async function handleAdd(e) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await studentsApi.upsertPreparation({ skill: skill.trim(), status });
      setSkill('');
      setStatus('Not Started');
      await load();
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(item, nextStatus) {
    setError(null);
    setUpdatingId(item._id);
    try {
      await studentsApi.updatePreparation(item._id, { status: nextStatus });
      await load();
    } catch (err) {
      setError(err);
    } finally {
      setUpdatingId(null);
    }
  }

  if (loading) {
    return (
      <div className="container py-4">
        <LoadingSpinner label="Loading your preparation checklist…" />
      </div>
    );
  }

  return (
    <div className="container py-4">
      <h1 className="page-title mb-1">Placement preparation</h1>
      <p className="text-muted small mb-3">Track skills such as DSA, aptitude, databases and interview practice.</p>

      <ErrorAlert error={error} onDismiss={() => setError(null)} />

      <div className="card mb-4">
        <div className="card-body">
          <div className="d-flex justify-content-between small mb-1">
            <span>
              {grouped.Completed.length} of {items.length} completed
            </span>
            <span>{progressPercent}%</span>
          </div>
          <div
            className="progress"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div className="progress-bar bg-success" style={{ width: `${progressPercent}%` }} />
          </div>
        </div>
      </div>

      <form className="card mb-4" onSubmit={handleAdd}>
        <div className="card-body">
          <h5 className="card-title mb-3">Add a skill</h5>
          <div className="row g-2 align-items-end">
            <div className="col-md-6">
              <label htmlFor="skill" className="form-label">
                Skill / topic
              </label>
              <input
                id="skill"
                type="text"
                className="form-control"
                placeholder="e.g. DSA, SQL, Aptitude"
                value={skill}
                onChange={(e) => setSkill(e.target.value)}
                required
              />
            </div>
            <div className="col-md-3">
              <label htmlFor="status" className="form-label">
                Status
              </label>
              <select
                id="status"
                className="form-select"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <button type="submit" className="btn btn-primary w-100" disabled={saving}>
                {saving ? 'Saving…' : 'Add skill'}
              </button>
            </div>
          </div>
          <p className="form-text mb-0 mt-2">Adding an existing skill updates its status instead of duplicating it.</p>
        </div>
      </form>

      <div className="row g-3">
        {STATUSES.map((groupStatus) => (
          <div key={groupStatus} className="col-lg-4">
            <div className="card h-100">
              <div className="card-header d-flex justify-content-between align-items-center">
                <span className="fw-semibold">{groupStatus}</span>
                <StatusBadge status={groupStatus} type="preparation" />
              </div>
              {grouped[groupStatus].length === 0 ? (
                <div className="card-body small text-muted">Nothing here yet.</div>
              ) : (
                <ul className="list-group list-group-flush">
                  {grouped[groupStatus].map((item) => (
                    <li key={item._id} className="list-group-item">
                      <div className="fw-semibold mb-2">{item.skill}</div>
                      <div className="d-flex align-items-center gap-2">
                        <label className="form-label mb-0 small text-muted" htmlFor={`prep-${item._id}`}>
                          Status
                        </label>
                        <select
                          id={`prep-${item._id}`}
                          className="form-select form-select-sm"
                          value={item.status}
                          onChange={(e) => handleStatusChange(item, e.target.value)}
                          disabled={updatingId === item._id}
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        {updatingId === item._id && <LoadingSpinner label="" />}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
