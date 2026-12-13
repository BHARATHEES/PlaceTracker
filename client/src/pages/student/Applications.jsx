import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { studentsApi } from '../../api/students.js';
import ErrorAlert from '../../components/ErrorAlert.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';

const FILTERS = ['All', 'Applied', 'Shortlisted', 'Interview Scheduled', 'Offered', 'Rejected', 'Withdrawn'];

function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString();
}

export default function StudentApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('All');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await studentsApi.listApplications();
      setApplications(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(() => {
    const map = { All: applications.length };
    for (const status of FILTERS.slice(1)) map[status] = 0;
    for (const app of applications) {
      if (map[app.status] !== undefined) map[app.status] += 1;
    }
    return map;
  }, [applications]);

  const filtered = useMemo(
    () => (filter === 'All' ? applications : applications.filter((a) => a.status === filter)),
    [applications, filter],
  );

  if (loading) {
    return (
      <div className="container py-4">
        <LoadingSpinner label="Loading your applications…" />
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="page-title mb-0">My applications</h1>
        <Link to="/student/companies" className="btn btn-primary btn-sm">
          Browse companies
        </Link>
      </div>

      <ErrorAlert error={error} onDismiss={() => setError(null)} />

      <div className="d-flex flex-wrap gap-2 mb-3" role="group" aria-label="Filter by status">
        {FILTERS.map((status) => (
          <button
            key={status}
            type="button"
            className={`btn btn-sm ${filter === status ? 'btn-primary' : 'btn-outline-secondary'}`}
            onClick={() => setFilter(status)}
          >
            {status} <span className="badge bg-light text-dark ms-1">{counts[status] || 0}</span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="alert alert-secondary" role="status">
          {applications.length === 0
            ? 'You have not applied to any company yet.'
            : `No applications with status “${filter}”.`}
          {applications.length === 0 && (
            <>
              {' '}
              <Link to="/student/companies">Browse companies</Link> to get started.
            </>
          )}
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle bg-white">
            <thead>
              <tr>
                <th>Company</th>
                <th>Status</th>
                <th>Applied on</th>
                <th>Last updated</th>
                <th className="text-end">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((app) => (
                <tr key={app._id}>
                  <td className="fw-semibold">{app.company?.name || 'Company'}</td>
                  <td>
                    <StatusBadge status={app.status} />
                  </td>
                  <td>{formatDate(app.appliedAt || app.createdAt)}</td>
                  <td>{formatDate(app.updatedAt)}</td>
                  <td className="text-end">
                    <Link to={`/student/applications/${app._id}`} className="btn btn-sm btn-outline-primary">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
