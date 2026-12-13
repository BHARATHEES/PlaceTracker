export default function LoadingSpinner({ label = 'Loading…' }) {
  return (
    <div className="d-flex align-items-center gap-2" role="status" aria-live="polite">
      <div className="spinner-border spinner-border-sm text-primary" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
