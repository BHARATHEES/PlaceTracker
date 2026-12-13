import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { adminApi } from '../../api/admin.js';
import ErrorAlert from '../../components/ErrorAlert.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';

const STATUSES = ['Applied', 'Shortlisted', 'Interview Scheduled', 'Offered', 'Rejected', 'Withdrawn'];

function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString();
}

export default function AdminApplicationDetail() {
  const { id } = useParams();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [nextStatus, setNextStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminApi.getApplication(id);
      setApplication(data);
      setNextStatus(data.status || 'Applied');
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleUpdateStatus(e) {
    e.preventDefault();
    setSaveError(null);
    setSaveSuccess(null);
    setSaving(true);

    try {
      await adminApi.updateApplicationStatus(id, nextStatus);
      setSaveSuccess(`Status updated to “${nextStatus}”.`);
      await load();
    } catch (err) {
      setSaveError(err);
    } finally {
      setSaving(false);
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
        <Link to="/admin/applications" className="btn btn-outline-secondary btn-sm">
          Back to applications
        </Link>
      </div>
    );
  }

  const student = application.student || {};
  const company = application.company || {};
  const eligibility = company.eligibility || {};

  return (
    <div className="container py-4">
      <Link to="/admin/applications" className="small text-decoration-none">
        ← Back to applications
      </Link>

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-2 mb-3">
        <h1 className="page-title mb-0">
          {student.name || 'Student'} — {company.name || 'Company'}
        </h1>
        <StatusBadge status={application.status} />
      </div>

      <ErrorAlert error={error} onDismiss={() => setError(null)} />
      <ErrorAlert error={saveError} onDismiss={() => setSaveError(null)} />
      {saveSuccess && (
        <div className="alert alert-success alert-dismissible fade show" role="status">
          {saveSuccess}
          <button type="button" className="btn-close" aria-label="Dismiss" onClick={() => setSaveSuccess(null)} />
        </div>
      )}

      <div className="row g-3">
        <div className="col-lg-4">
          <div className="card mb-3">
            <div className="card-header fw-semibold">Student</div>
            <ul className="list-group list-group-flush small">
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-muted">Name</span>
                <strong>{student.name || '—'}</strong>
              </li>
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-muted">Email</span>
                <strong>{student.email || '—'}</strong>
              </li>
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-muted">Roll number</span>
                <strong>{student.studentId || '—'}</strong>
              </li>
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-muted">Department</span>
                <strong>{student.department || '—'}</strong>
              </li>
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-muted">CGPA</span>
                <strong>{student.cgpa ?? '—'}</strong>
              </li>
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-muted">Pass-out year</span>
                <strong>{student.passOutYear ?? '—'}</strong>
              </li>
              {Array.isArray(student.skills) && student.skills.length > 0 && (
                <li className="list-group-item">
                  <span className="text-muted d-block mb-1">Skills</span>
                  <span>{student.skills.join(', ')}</span>
                </li>
              )}
            </ul>
          </div>

          <div className="card">
            <div className="card-header fw-semibold">Update status</div>
            <div className="card-body">
              <form onSubmit={handleUpdateStatus}>
                <div className="mb-3">
                  <label htmlFor="nextStatus" className="form-label">
                    New status
                  </label>
                  <select
                    id="nextStatus"
                    className="form-select"
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value)}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="btn btn-primary w-100" disabled={saving || nextStatus === application.status}>
                  {saving ? 'Updating…' : 'Update status'}
                </button>
                <p className="form-text mb-0 mt-2">The student sees this status on their dashboard immediately.</p>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="card">
            <div className="card-header fw-semibold">Application &amp; drive</div>
            <ul className="list-group list-group-flush small">
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-muted">Current status</span>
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
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-muted">Company</span>
                <strong>{company.name || '—'}</strong>
              </li>
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-muted">Drive min CGPA</span>
                <strong>{eligibility.minCgpa != null ? eligibility.minCgpa : 'No minimum'}</strong>
              </li>
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-muted">Drive departments</span>
                <strong>
                  {Array.isArray(eligibility.departments) && eligibility.departments.length > 0
                    ? eligibility.departments.join(', ')
                    : 'All departments'}
                </strong>
              </li>
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-muted">Drive pass-out year</span>
                <strong>{eligibility.passOutYear != null ? eligibility.passOutYear : 'Any'}</strong>
              </li>
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-muted">Apply by</span>
                <strong>{formatDate(company.applyBy)}</strong>
              </li>
            </ul>
            {company.description && (
              <div className="card-body small text-muted border-top">{company.description}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
