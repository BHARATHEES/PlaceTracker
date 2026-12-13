import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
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

export default function AdminApplications() {
  const [searchParams] = useSearchParams();

  const [applications, setApplications] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [companyFilter, setCompanyFilter] = useState(searchParams.get('company') || '');
  const [statusFilter, setStatusFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [appliedFilters, setAppliedFilters] = useState({
    company: searchParams.get('company') || '',
    status: '',
    department: '',
  });

  const [updatingId, setUpdatingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (appliedFilters.company) params.company = appliedFilters.company;
      if (appliedFilters.status) params.status = appliedFilters.status;
      if (appliedFilters.department.trim()) params.department = appliedFilters.department.trim();

      const [apps, comps] = await Promise.all([adminApi.listApplications(params), adminApi.listCompanies()]);
      setApplications(Array.isArray(apps) ? apps : []);
      setCompanies(Array.isArray(comps) ? comps : []);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [appliedFilters]);

  useEffect(() => {
    load();
  }, [load]);

  const hasActiveFilter = appliedFilters.company || appliedFilters.status || appliedFilters.department.trim();

  function handleApplyFilters(e) {
    e.preventDefault();
    setAppliedFilters({ company: companyFilter, status: statusFilter, department: departmentFilter });
  }

  function handleClearFilters() {
    setCompanyFilter('');
    setStatusFilter('');
    setDepartmentFilter('');
    setAppliedFilters({ company: '', status: '', department: '' });
  }

  async function handleStatusChange(application, nextStatus) {
    if (nextStatus === application.status) return;

    setError(null);
    setUpdatingId(application._id);
    try {
      await adminApi.updateApplicationStatus(application._id, nextStatus);
      await load();
    } catch (err) {
      setError(err);
    } finally {
      setUpdatingId(null);
    }
  }

  const summary = useMemo(() => {
    const counts = Object.fromEntries(STATUSES.map((s) => [s, 0]));
    for (const app of applications) {
      if (counts[app.status] !== undefined) counts[app.status] += 1;
    }
    return counts;
  }, [applications]);

  return (
    <div className="container py-4">
      <h1 className="page-title mb-1">All applications</h1>
      <p className="text-muted small mb-3">Filter by company, status or department, then update statuses inline.</p>

      <ErrorAlert error={error} onDismiss={() => setError(null)} />

      <form className="row g-2 mb-3" onSubmit={handleApplyFilters}>
        <div className="col-md-4">
          <label htmlFor="companyFilter" className="form-label small mb-1">
            Company
          </label>
          <select
            id="companyFilter"
            className="form-select"
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
          >
            <option value="">All companies</option>
            {companies.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="col-md-3">
          <label htmlFor="statusFilter" className="form-label small mb-1">
            Status
          </label>
          <select
            id="statusFilter"
            className="form-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="col-md-3">
          <label htmlFor="departmentFilter" className="form-label small mb-1">
            Department
          </label>
          <input
            id="departmentFilter"
            type="text"
            className="form-control"
            placeholder="e.g. CSE"
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
          />
        </div>
        <div className="col-md-2 d-flex align-items-end gap-2">
          <button type="submit" className="btn btn-primary flex-fill">
            Apply filters
          </button>
          {hasActiveFilter && (
            <button type="button" className="btn btn-outline-secondary" onClick={handleClearFilters}>
              Clear
            </button>
          )}
        </div>
      </form>

      <div className="d-flex flex-wrap gap-2 mb-3 small">
        {STATUSES.map((s) => (
          <span key={s}>
            <StatusBadge status={s} /> {summary[s]}
          </span>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner label="Loading applications…" />
      ) : applications.length === 0 ? (
        <div className="alert alert-secondary" role="status">
          No applications found{hasActiveFilter ? ' for the current filters' : ''}.
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle bg-white">
            <thead>
              <tr>
                <th>Student</th>
                <th>Department</th>
                <th>Company</th>
                <th>Status</th>
                <th>Update status</th>
                <th>Applied on</th>
                <th className="text-end">Action</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr key={app._id}>
                  <td>
                    <div className="fw-semibold">{app.student?.name || 'Student'}</div>
                    <div className="small text-muted">{app.student?.email || ''}</div>
                  </td>
                  <td>{app.student?.department || '—'}</td>
                  <td>{app.company?.name || 'Company'}</td>
                  <td>
                    <StatusBadge status={app.status} />
                  </td>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <select
                        className="form-select form-select-sm"
                        value={app.status}
                        onChange={(e) => handleStatusChange(app, e.target.value)}
                        disabled={updatingId === app._id}
                        aria-label={`Update status for ${app.student?.name || 'student'}`}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      {updatingId === app._id && <LoadingSpinner label="" />}
                    </div>
                  </td>
                  <td>{formatDate(app.appliedAt || app.createdAt)}</td>
                  <td className="text-end">
                    <Link to={`/admin/applications/${app._id}`} className="btn btn-sm btn-outline-primary">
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
