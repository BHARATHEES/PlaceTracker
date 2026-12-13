import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import ErrorAlert from '../components/ErrorAlert.jsx';

const emptyForm = {
  role: 'student',
  name: '',
  email: '',
  password: '',
  studentId: '',
  department: '',
  cgpa: '',
  passOutYear: '',
};

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  const isStudent = form.role === 'student';

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const payload = {
      role: form.role,
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
    };

    if (isStudent) {
      payload.studentId = form.studentId.trim();
      payload.department = form.department.trim();
      payload.cgpa = form.cgpa === '' ? undefined : Number(form.cgpa);
      payload.passOutYear = form.passOutYear === '' ? undefined : Number(form.passOutYear);
    }

    try {
      const user = await register(payload);
      navigate(user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard', { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container">
      <div className="auth-shell" style={{ maxWidth: 560 }}>
        <div className="card shadow-sm">
          <div className="card-body p-4">
            <h2 className="page-title mb-1">Create your account</h2>
            <p className="text-muted small mb-4">Register once — your role decides what you see.</p>

            <ErrorAlert error={error} onDismiss={() => setError(null)} />

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label htmlFor="role" className="form-label">
                  I am a
                </label>
                <select
                  id="role"
                  className="form-select"
                  value={form.role}
                  onChange={(e) => update('role', e.target.value)}
                  required
                >
                  <option value="student">Student</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>

              <div className="mb-3">
                <label htmlFor="name" className="form-label">
                  Full name
                </label>
                <input
                  id="name"
                  type="text"
                  className="form-control"
                  value={form.name}
                  onChange={(e) => update('name', e.target.value)}
                  autoComplete="name"
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="email" className="form-label">
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  className="form-control"
                  value={form.email}
                  onChange={(e) => update('email', e.target.value)}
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
                  value={form.password}
                  onChange={(e) => update('password', e.target.value)}
                  autoComplete="new-password"
                  required
                />
                <div className="form-text">At least 8 characters.</div>
              </div>

              {isStudent && (
                <>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label htmlFor="studentId" className="form-label">
                        Roll number
                      </label>
                      <input
                        id="studentId"
                        type="text"
                        className="form-control"
                        value={form.studentId}
                        onChange={(e) => update('studentId', e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="department" className="form-label">
                        Department
                      </label>
                      <input
                        id="department"
                        type="text"
                        className="form-control"
                        value={form.department}
                        onChange={(e) => update('department', e.target.value)}
                        placeholder="e.g. CSE"
                        required
                      />
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label htmlFor="cgpa" className="form-label">
                        CGPA (0–10)
                      </label>
                      <input
                        id="cgpa"
                        type="number"
                        step="0.01"
                        min="0"
                        max="10"
                        className="form-control"
                        value={form.cgpa}
                        onChange={(e) => update('cgpa', e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="passOutYear" className="form-label">
                        Pass-out year
                      </label>
                      <input
                        id="passOutYear"
                        type="number"
                        min="2000"
                        max="2100"
                        step="1"
                        className="form-control"
                        value={form.passOutYear}
                        onChange={(e) => update('passOutYear', e.target.value)}
                        placeholder="2026"
                        required
                      />
                    </div>
                  </div>
                </>
              )}

              <button type="submit" className="btn btn-primary w-100" disabled={submitting}>
                {submitting ? 'Creating account…' : 'Register'}
              </button>
            </form>

            <p className="small mt-3 mb-0">
              Already registered? <Link to="/login">Login</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
