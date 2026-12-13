import { useEffect, useState } from 'react';
import { adminApi } from '../../api/admin.js';
import ErrorAlert from '../../components/ErrorAlert.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function AdminProfile() {
  const { refreshUser } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const data = await adminApi.getMe();
        if (cancelled) return;
        setName(data.user?.name || '');
        setEmail(data.user?.email || '');
      } catch (err) {
        if (!cancelled) setError(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSaving(true);

    try {
      await adminApi.updateMe({ name: name.trim() });
      await refreshUser();
      setSuccess('Profile updated successfully.');
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="container py-4">
        <LoadingSpinner label="Loading your profile…" />
      </div>
    );
  }

  return (
    <div className="container py-4">
      <h1 className="page-title mb-1">Admin profile</h1>
      <p className="text-muted small mb-3">{email}</p>

      <ErrorAlert error={error} onDismiss={() => setError(null)} />
      {success && (
        <div className="alert alert-success alert-dismissible fade show" role="status">
          {success}
          <button type="button" className="btn-close" aria-label="Dismiss" onClick={() => setSuccess(null)} />
        </div>
      )}

      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="name" className="form-label">
                Full name
              </label>
              <input
                id="name"
                type="text"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="email" className="form-label">
                Email address
              </label>
              <input id="email" type="email" className="form-control" value={email} disabled readOnly />
              <div className="form-text">Email cannot be changed in v1.</div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save profile'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
