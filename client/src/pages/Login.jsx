import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import ErrorAlert from '../components/ErrorAlert.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [role, setRole] = useState('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const user = await login({ role, email, password });

      // Honour the page a guard redirected from, but only within the same role area.
      const from = location.state?.from;
      const expectedBase = user.role === 'admin' ? '/admin/' : '/student/';
      const target =
        typeof from === 'string' && from.startsWith(expectedBase)
          ? from
          : user.role === 'admin'
            ? '/admin/dashboard'
            : '/student/dashboard';

      navigate(target, { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container">
      <div className="auth-shell">
        <div className="card shadow-sm">
          <div className="card-body p-4">
            <h2 className="page-title mb-1">Welcome back</h2>
            <p className="text-muted small mb-4">Login to PlaceTrack to continue.</p>

            <ErrorAlert error={error} onDismiss={() => setError(null)} />

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label htmlFor="role" className="form-label">
                  I am a
                </label>
                <select
                  id="role"
                  className="form-select"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  required
                >
                  <option value="student">Student</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>

              <div className="mb-3">
                <label htmlFor="email" className="form-label">
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="password" className="form-label">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary w-100" disabled={submitting}>
                {submitting ? 'Logging in…' : 'Login'}
              </button>
            </form>

            <div className="d-flex justify-content-between mt-3 small">
              <span>
                New here? <Link to="/register">Create an account</Link>
              </span>
              <Link to="/forgot-password">Forgot password?</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
