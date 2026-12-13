import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../../api/auth.js';
import ErrorAlert from '../../components/ErrorAlert.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function StudentSettings() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [saving, setSaving] = useState(false);

  async function handleChangePassword(e) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setSaving(true);
    try {
      await authApi.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setSuccess('Password changed successfully. Use it next time you log in.');
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="container py-4">
      <h1 className="page-title mb-1">Settings</h1>
      <p className="text-muted small mb-3">Account security and session controls.</p>

      <ErrorAlert error={error} onDismiss={() => setError(null)} />
      {success && (
        <div className="alert alert-success alert-dismissible fade show" role="status">
          {success}
          <button type="button" className="btn-close" aria-label="Dismiss" onClick={() => setSuccess(null)} />
        </div>
      )}

      <div className="row g-3">
        <div className="col-lg-6">
          <div className="card h-100">
            <div className="card-header fw-semibold">Account</div>
            <ul className="list-group list-group-flush small">
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-muted">Name</span>
                <strong>{user?.name || '—'}</strong>
              </li>
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-muted">Email</span>
                <strong>{user?.email || '—'}</strong>
              </li>
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-muted">Role</span>
                <span className="badge bg-secondary text-capitalize">{user?.role || '—'}</span>
              </li>
              {user?.studentId && (
                <li className="list-group-item d-flex justify-content-between">
                  <span className="text-muted">Roll number</span>
                  <strong>{user.studentId}</strong>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card h-100">
            <div className="card-header fw-semibold">Change password</div>
            <div className="card-body">
              <form onSubmit={handleChangePassword}>
                <div className="mb-3">
                  <label htmlFor="currentPassword" className="form-label">
                    Current password
                  </label>
                  <input
                    id="currentPassword"
                    type="password"
                    className="form-control"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="newPassword" className="form-label">
                    New password
                  </label>
                  <input
                    id="newPassword"
                    type="password"
                    className="form-control"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />
                  <div className="form-text">At least 8 characters.</div>
                </div>
                <div className="mb-3">
                  <label htmlFor="confirmPassword" className="form-label">
                    Confirm new password
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    className="form-control"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Changing…' : 'Change password'}
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-12">
          <div className="card">
            <div className="card-body d-flex flex-wrap justify-content-between align-items-center gap-2">
              <div>
                <h5 className="card-title mb-1">Session</h5>
                <p className="card-text small text-muted mb-0">
                  Logging out clears your session cookie on this device.
                </p>
              </div>
              <button type="button" className="btn btn-outline-danger" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
