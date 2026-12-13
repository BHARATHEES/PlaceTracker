import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { studentsApi } from '../../api/students.js';
import ErrorAlert from '../../components/ErrorAlert.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';

const emptyInterviewForm = { round: '', scheduledAt: '', venueOrMode: '', notes: '' };

function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString();
}

function formatDateTime(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function toLocalInputValue(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';

  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function StudentApplicationDetail() {
  const { id } = useParams();

  const [application, setApplication] = useState(null);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [form, setForm] = useState(emptyInterviewForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [app, ivs] = await Promise.all([
        studentsApi.getApplication(id),
        studentsApi.listApplicationInterviews(id),
      ]);
      setApplication(app);
      setInterviews(Array.isArray(ivs) ? ivs : []);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  function resetForm() {
    setForm(emptyInterviewForm);
    setEditingId(null);
    setFormError(null);
  }

  function startEdit(interview) {
    setEditingId(interview._id);
    setFormError(null);
    setForm({
      round: interview.round || '',
      scheduledAt: toLocalInputValue(interview.scheduledAt),
      venueOrMode: interview.venueOrMode || '',
      notes: interview.notes || '',
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError(null);
    setSaving(true);

    const payload = {
      round: form.round.trim(),
      scheduledAt: new Date(form.scheduledAt).toISOString(),
      venueOrMode: form.venueOrMode.trim(),
      notes: form.notes.trim(),
    };

    try {
      if (editingId) {
        await studentsApi.updateInterview(editingId, payload);
      } else {
        await studentsApi.addInterview(id, payload);
      }
      resetForm();
      await load();
    } catch (err) {
      setFormError(err);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(interviewId) {
    if (!window.confirm('Delete this interview round?')) return;

    setFormError(null);
    setDeletingId(interviewId);
    try {
      await studentsApi.deleteInterview(interviewId);
      if (editingId === interviewId) resetForm();
      await load();
    } catch (err) {
      setFormError(err);
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) {
    return (
      <div className="container py-4">
        <LoadingSpinner label="Loading application…" />
      </div>
    );
  }

  if (error || !application) {
    return (
      <div className="container py-4">
        <ErrorAlert error={error || 'Application not found.'} />
        <Link to="/student/applications" className="btn btn-outline-secondary btn-sm">
          Back to my applications
        </Link>
      </div>
    );
  }

  const company = application.company || {};
  const eligibility = company.eligibility || {};

  return (
    <div className="container py-4">
      <Link to="/student/applications" className="small text-decoration-none">
        ← Back to my applications
      </Link>

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-2 mb-3">
        <h1 className="page-title mb-0">{company.name || 'Application'}</h1>
        <StatusBadge status={application.status} />
      </div>

      <ErrorAlert error={error} onDismiss={() => setError(null)} />

      <div className="row g-3">
        <div className="col-lg-4">
          <div className="card">
            <div className="card-header fw-semibold">Application details</div>
            <ul className="list-group list-group-flush small">
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-muted">Status</span>
                <StatusBadge status={application.status} />
              </li>
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-muted">Applied on</span>
                <strong>{formatDate(application.appliedAt || application.createdAt)}</strong>
              </li>
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-muted">Last updated</span>
                <strong>{formatDate(application.updatedAt)}</strong>
              </li>
              {eligibility.minCgpa != null && (
                <li className="list-group-item d-flex justify-content-between">
                  <span className="text-muted">Drive min CGPA</span>
                  <strong>{eligibility.minCgpa}</strong>
                </li>
              )}
              {company.applyBy && (
                <li className="list-group-item d-flex justify-content-between">
                  <span className="text-muted">Drive deadline</span>
                  <strong>{formatDate(company.applyBy)}</strong>
                </li>
              )}
            </ul>
            {company.description && (
              <div className="card-body small text-muted border-top">{company.description}</div>
            )}
          </div>
        </div>

        <div className="col-lg-8">
          <div className="card mb-3">
            <div className="card-header fw-semibold">Interview rounds</div>
            {interviews.length === 0 ? (
              <div className="card-body small text-muted">No interview rounds recorded yet.</div>
            ) : (
              <ul className="list-group list-group-flush">
                {interviews.map((iv) => (
                  <li key={iv._id} className="list-group-item">
                    <div className="d-flex flex-wrap justify-content-between gap-2">
                      <div>
                        <div className="fw-semibold">{iv.round || 'Interview'}</div>
                        <div className="small text-muted">
                          {formatDateTime(iv.scheduledAt)}
                          {iv.venueOrMode ? ` · ${iv.venueOrMode}` : ''}
                        </div>
                        {iv.notes && <div className="small mt-1">{iv.notes}</div>}
                      </div>
                      <div className="d-flex gap-2 align-items-start">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => startEdit(iv)}
                          disabled={deletingId === iv._id}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDelete(iv._id)}
                          disabled={deletingId === iv._id}
                        >
                          {deletingId === iv._id ? 'Deleting…' : 'Delete'}
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="card">
            <div className="card-header fw-semibold">{editingId ? 'Edit interview round' : 'Add interview round'}</div>
            <div className="card-body">
              <ErrorAlert error={formError} onDismiss={() => setFormError(null)} />

              <form onSubmit={handleSubmit}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label htmlFor="round" className="form-label">
                      Round
                    </label>
                    <input
                      id="round"
                      type="text"
                      className="form-control"
                      placeholder="e.g. Technical, HR"
                      value={form.round}
                      onChange={(e) => setForm((p) => ({ ...p, round: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="scheduledAt" className="form-label">
                      Scheduled at
                    </label>
                    <input
                      id="scheduledAt"
                      type="datetime-local"
                      className="form-control"
                      value={form.scheduledAt}
                      onChange={(e) => setForm((p) => ({ ...p, scheduledAt: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="venueOrMode" className="form-label">
                      Venue / mode
                    </label>
                    <input
                      id="venueOrMode"
                      type="text"
                      className="form-control"
                      placeholder="e.g. Online, Block C Room 2"
                      value={form.venueOrMode}
                      onChange={(e) => setForm((p) => ({ ...p, venueOrMode: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="notes" className="form-label">
                      Notes <span className="text-muted">(optional)</span>
                    </label>
                    <input
                      id="notes"
                      type="text"
                      className="form-control"
                      value={form.notes}
                      onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="d-flex gap-2 mt-3">
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Saving…' : editingId ? 'Save changes' : 'Add round'}
                  </button>
                  {editingId && (
                    <button type="button" className="btn btn-outline-secondary" onClick={resetForm} disabled={saving}>
                      Cancel edit
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
