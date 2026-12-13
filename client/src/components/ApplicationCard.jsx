import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge.jsx';

function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString();
}

/**
 * Application summary card. `to` links to the detail page for the viewer's role.
 */
export default function ApplicationCard({ application, to }) {
  if (!application) return null;

  const company = application.company || {};
  const status = application.status || 'Applied';

  return (
    <div className="card clickable-card h-100">
      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
          <h5 className="card-title mb-0">
            {to ? (
              <Link to={to} className="text-decoration-none">
                {company.name || 'Company'}
              </Link>
            ) : (
              company.name || 'Company'
            )}
          </h5>
          <StatusBadge status={status} />
        </div>

        <p className="card-text small text-muted mb-1">
          Applied: {formatDate(application.appliedAt || application.createdAt)}
        </p>
        <p className="card-text small text-muted mb-3">Last updated: {formatDate(application.updatedAt)}</p>

        {to && (
          <Link to={to} className="btn btn-outline-primary btn-sm mt-auto">
            View application
          </Link>
        )}
      </div>
    </div>
  );
}
