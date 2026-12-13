import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { studentsApi } from '../../api/students.js';
import ErrorAlert from '../../components/ErrorAlert.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const STATUSES = ['Applied', 'Shortlisted', 'Interview Scheduled', 'Offered', 'Rejected', 'Withdrawn'];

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

export default function StudentDashboard() {
  const { user } = useAuth();

  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [preparation, setPreparation] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [apps, ivs, prep] = await Promise.all([
        studentsApi.listApplications(),
        studentsApi.listInterviews(),
        studentsApi.listPreparation(),
      ]);
      setApplications(Array.isArray(apps) ? apps : []);
      setInterviews(Array.isArray(ivs) ? ivs : []);
      setPreparation(Array.isArray(prep) ? prep : []);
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

  const upcomingInterviews = useMemo(() => {
    const now = new Date();
    return interviews
      .filter((iv) => iv.scheduledAt && new Date(iv.scheduledAt) >= now)
      .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))
      .slice(0, 5);
  }, [interviews]);

  const prepSummary = useMemo(() => {
    const total = preparation.length;
    const completed = preparation.filter((p) => p.status === 'Completed').length;
    const inProgress = preparation.filter((p) => p.status === 'In Progress').length;
    const notStarted = preparation.filter((p) => p.status === 'Not Started').length;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
    return { total, completed, inProgress, notStarted, percent };
  }, [preparation]);

  if (loading) {
    return (
      <div className="container py-4">
        <LoadingSpinner label="Loading your dashboard…" />
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h1 className="page-title mb-1">Student dashboard</h1>
          <p className="text-muted mb-0 small">
            Welcome{user?.name ? `, ${user.name}` : ''}
            {user?.department ? ` · ${user.department}` : ''}
            {user?.cgpa != null ? ` · CGPA ${user.cgpa}` : ''}
          </p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/student/companies" className="btn btn-primary btn-sm">
            Browse companies
          </Link>
          <Link to="/student/applications" className="btn btn-outline-secondary btn-sm">
            My applications
          </Link>
        </div>
      </div>

      <ErrorAlert error={error} onDismiss={() => setError(null)} />

      <div className="row g-3 mb-4">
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
              <div className="stat-value">{statusCounts.Shortlisted + statusCounts['Interview Scheduled']}</div>
              <div className="text-muted small">In progress (shortlisted / interviewing)</div>
            </div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="card stat-card h-100">
            <div className="card-body">
              <div className="stat-value">{statusCounts.Offered}</div>
              <div className="text-muted small">Offers received</div>
            </div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="card stat-card h-100">
            <div className="card-body">
              <div className="stat-value">{upcomingInterviews.length}</div>
              <div className="text-muted small">Upcoming interviews</div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-7">
          <div className="card h-100">
            <div className="card-header d-flex justify-content-between align-items-center">
              <span className="fw-semibold">Upcoming interviews</span>
              <Link to="/student/applications" className="btn btn-sm btn-outline-primary">
                View applications
              </Link>
            </div>
            <ul className="list-group list-group-flush">
              {upcomingInterviews.length === 0 && (
                <li className="list-group-item text-muted small">No upcoming interviews scheduled.</li>
              )}
              {upcomingInterviews.map((iv) => {
                const companyName = iv.application?.company?.name || 'Company';
                const applicationId = iv.application?._id || iv.application;
                return (
                  <li key={iv._id} className="list-group-item d-flex justify-content-between align-items-center gap-2">
                    <div>
                      <div className="fw-semibold">
                        {companyName} — {iv.round || 'Interview'}
                      </div>
                      <div className="small text-muted">
                        {formatDateTime(iv.scheduledAt)}
                        {iv.venueOrMode ? ` · ${iv.venueOrMode}` : ''}
                      </div>
                    </div>
                    {applicationId && (
                      <Link to={`/student/applications/${applicationId}`} className="btn btn-sm btn-outline-secondary">
                        Open
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card h-100">
            <div className="card-header d-flex justify-content-between align-items-center">
              <span className="fw-semibold">Preparation progress</span>
              <Link to="/student/preparation" className="btn btn-sm btn-outline-primary">
                Manage
              </Link>
            </div>
            <div className="card-body">
              <div className="d-flex justify-content-between small mb-1">
                <span>
                  {prepSummary.completed} of {prepSummary.total} completed
                </span>
                <span>{prepSummary.percent}%</span>
              </div>
              <div className="progress mb-3" role="progressbar" aria-valuenow={prepSummary.percent} aria-valuemin="0" aria-valuemax="100">
                <div className="progress-bar bg-success" style={{ width: `${prepSummary.percent}%` }} />
              </div>
              <ul className="list-unstyled small mb-0">
                <li className="mb-1">
                  <StatusBadge status="In Progress" type="preparation" /> {prepSummary.inProgress} in progress
                </li>
                <li className="mb-1">
                  <StatusBadge status="Not Started" type="preparation" /> {prepSummary.notStarted} not started
                </li>
                <li>
                  <StatusBadge status="Completed" type="preparation" /> {prepSummary.completed} completed
                </li>
              </ul>

              <hr />

              <h6 className="fw-semibold">Applications by status</h6>
              <div className="d-flex flex-wrap gap-2">
                {STATUSES.map((s) => (
                  <span key={s} className="small">
                    <StatusBadge status={s} /> {statusCounts[s]}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
