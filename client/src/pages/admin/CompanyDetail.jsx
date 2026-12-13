import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { adminApi } from '../../api/admin.js';
import ErrorAlert from '../../components/ErrorAlert.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';

function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString();
}

export default function AdminCompanyDetail() {
  const { id } = useParams();

  const [company, setCompany] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toggling, setToggling] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [drive, apps] = await Promise.all([adminApi.getCompany(id), adminApi.listApplications({ company: id })]);
      setCompany(drive);
      setApplications(Array.isArray(apps) ? apps : []);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleToggleActive() {
    if (!company) return;
    const nextActive = !company.isActive;
    if (!window.confirm(`Are you sure you want to ${nextActive ? 'reactivate' : 'deactivate'} “${company.name}”?`)) {
      return;
    }

    setError(null);
    setToggling(true);
    try {
      await adminApi.updateCompany(company._id, { isActive: nextActive });
      await load();
    } catch (err) {
      setError(err);
    } finally {
      setToggling(false);
    }
  }

  if (loading) {
    return (
      <div className="container py-4">
        <LoadingSpinner label="Loading drive…" />
      </div>
    );
  }

  if (error || !company) {
    return (
      <div className="container py-4">
        <ErrorAlert error={error || 'Company not found.'} />
        <Link to="/admin/companies" className="btn btn-outline-secondary btn-sm">
          Back to companies
        </Link>
      </div>
    );
  }

  const eligibility = company.eligibility || {};
  const departments = Array.isArray(eligibility.departments) ? eligibility.departments : [];

  return (
    <div className="container py-4">
      <Link to="/admin/companies" className="small text-decoration-none">
        ← Back to companies
      </Link>

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-2 mb-3">
        <h1 className="page-title mb-0">{company.name}</h1>
        <div className="d-flex gap-2 align-items-center">
          <span className={`badge ${company.isActive ? 'bg-success' : 'bg-secondary'}`}>
            {company.isActive ? 'Active' : 'Inactive'}
          </span>
          <button
            type="button"
            className={`btn btn-sm ${company.isActive ? 'btn-outline-danger' : 'btn-outline-success'}`}
            onClick={handleToggleActive}
            disabled={toggling}
          >
            {toggling ? 'Working…' : company.isActive ? 'Deactivate drive' : 'Reactivate drive'}
          </button>
          <Link to="/admin/companies" className="btn btn-sm btn-outline-secondary">
            Edit drive
          </Link>
        </div>
      </div>

      <ErrorAlert error={error} onDismiss={() => setError(null)} />

      <div className="row g-3">
        <div className="col-lg-4">
          <div className="card">
            <div className="card-header fw-semibold">Drive details</div>
            <ul className="list-group list-group-flush small">
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-muted">Min CGPA</span>
                <strong>{eligibility.minCgpa != null ? eligibility.minCgpa : 'No minimum'}</strong>
              </li>
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-muted">Departments</span>
                <strong>{departments.length > 0 ? departments.join(', ') : 'All departments'}</strong>
              </li>
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-muted">Pass-out year</span>
                <strong>{eligibility.passOutYear != null ? eligibility.passOutYear : 'Any'}</strong>
              </li>
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-muted">Apply by</span>
                <strong>{formatDate(company.applyBy)}</strong>
              </li>
            </ul>
            {company.description && <div className="card-body small text-muted border-top">{company.description}</div>}
          </div>
        </div>

        <div className="col-lg-8">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <span className="fw-semibold">Applications for this drive ({applications.length})</span>
              <Link to={`/admin/applications?company=${company._id}`} className="btn btn-sm btn-outline-primary">
                Open in applications
              </Link>
            </div>
            {applications.length === 0 ? (
              <div className="card-body small text-muted">No applications submitted for this drive yet.</div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Department</th>
                      <th>Status</th>
                      <th>Applied on</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applications.map((app) => (
                      <tr key={app._id}>
                        <td>
                          <Link to={`/admin/applications/${app._id}`} className="text-decoration-none fw-semibold">
                            {app.student?.name || 'Student'}
                          </Link>
                          <div className="small text-muted">{app.student?.email || ''}</div>
                        </td>
                        <td>{app.student?.department || '—'}</td>
                        <td>
                          <StatusBadge status={app.status} />
                        </td>
                        <td>{formatDate(app.appliedAt || app.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
