import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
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

export default function AdminDashboard() {
  const [companies, setCompanies] = useState([]);
  const [applications, setApplications] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [comps, apps, studs] = await Promise.all([
        adminApi.listCompanies(),
        adminApi.listApplications(),
        adminApi.listStudents(),
      ]);
      setCompanies(Array.isArray(comps) ? comps : []);
      setApplications(Array.isArray(apps) ? apps : []);
      setStudents(Array.isArray(studs) ? studs : []);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const statusCounts = useMemo(() => {
    const counts = Object.fromEntries(STATUSES.map((s) => [s, 0]));
    for (const app of applications) {
      if (counts[app.status] !== undefined) counts[app.status] += 1;
    }
    return counts;
  }, [applications]);

  const recentApplications = useMemo(
    () =>
      [...applications]
        .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt))
        .slice(0, 8),
    [applications],
  );

  const activeCompanies = companies.filter((c) => c.isActive).length;
  const placedStudents = useMemo(() => {
    const offeredIds = new Set(
      applications.filter((a) => a.status === 'Offered').map((a) => String(a.student?._id || a.student)),
    );
    return students.filter((s) => offeredIds.has(String(s._id))).length;
  }, [applications, students]);

  if (loading) {
    return (
      <div className="container py-4">
        <LoadingSpinner label="Loading admin dashboard…" />
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="page-title mb-0">Admin dashboard</h1>
        <div className="d-flex gap-2">
          <Link to="/admin/companies" className="btn btn-primary btn-sm">
            Manage companies
          </Link>
          <Link to="/admin/applications" className="btn btn-outline-secondary btn-sm">
            Review applications
          </Link>
        </div>
      </div>

      <ErrorAlert error={error} onDismiss={() => setError(null)} />

      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <div className="card stat-card h-100">
            <div className="card-body">
              <div className="stat-value">{companies.length}</div>
              <div className="text-muted small">Placement drives ({activeCompanies} active)</div>
            </div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="card stat-card h-100">
            <div className="card-body">
              <div className="stat-value">{applications.length}</div>
              <div className="text-muted small">Total applications</div>
            </div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="card stat-card h-100">
            <div className="card-body">
              <div className="stat-value">{students.length}</div>
              <div className="text-muted small">Registered students</div>
            </div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="card stat-card h-100">
            <div className="card-body">
              <div className="stat-value">{placedStudents}</div>
              <div className="text-muted small">Students with an offer</div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-7">
          <div className="card h-100">
            <div className="card-header d-flex justify-content-between align-items-center">
              <span className="fw-semibold">Recent applications</span>
              <Link to="/admin/applications" className="btn btn-sm btn-outline-primary">
                View all
              </Link>
            </div>
            {recentApplications.length === 0 ? (
              <div className="card-body small text-muted">No applications yet.</div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Company</th>
                      <th>Status</th>
                      <th>Updated</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentApplications.map((app) => (
                      <tr key={app._id}>
                        <td>
                          <Link to={`/admin/applications/${app._id}`} className="text-decoration-none">
                            {app.student?.name || 'Student'}
                          </Link>
                          <div className="small text-muted">{app.student?.email || ''}</div>
                        </td>
                        <td>{app.company?.name || 'Company'}</td>
                        <td>
                          <StatusBadge status={app.status} />
                        </td>
                        <td>{formatDate(app.updatedAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card h-100">
            <div className="card-header fw-semibold">Applications by status</div>
            <ul className="list-group list-group-flush">
              {STATUSES.map((s) => (
                <li key={s} className="list-group-item d-flex justify-content-between align-items-center">
                  <StatusBadge status={s} />
                  <span className="badge bg-light text-dark">{statusCounts[s]}</span>
                </li>
              ))}
            </ul>
            <div className="card-body small text-muted border-top">
              Manage drives from{' '}
              <Link to="/admin/companies">Companies</Link> and review the full list under{' '}
              <Link to="/admin/applications">Applications</Link>.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
