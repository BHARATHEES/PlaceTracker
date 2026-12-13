const APPLICATION_STATUS_CLASSES = {
  Applied: 'bg-primary',
  Shortlisted: 'bg-info text-dark',
  'Interview Scheduled': 'bg-warning text-dark',
  Offered: 'bg-success',
  Rejected: 'bg-danger',
  Withdrawn: 'bg-secondary',
};

const PREPARATION_STATUS_CLASSES = {
  'Not Started': 'bg-secondary',
  'In Progress': 'bg-warning text-dark',
  Completed: 'bg-success',
};

/**
 * Bootstrap badge for application or preparation statuses.
 * Pass `type="preparation"` for preparation statuses, otherwise application.
 */
export default function StatusBadge({ status, type = 'application' }) {
  if (!status) return null;

  const map = type === 'preparation' ? PREPARATION_STATUS_CLASSES : APPLICATION_STATUS_CLASSES;
  const cls = map[status] || 'bg-secondary';

  return <span className={`badge badge-status ${cls}`}>{status}</span>;
}
