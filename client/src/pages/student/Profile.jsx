import { useEffect, useState } from 'react';
import { studentsApi } from '../../api/students.js';
import ErrorAlert from '../../components/ErrorAlert.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

function parseSkills(value) {
  return value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function StudentProfile() {
  const { user, refreshUser } = useAuth();

  const [form, setForm] = useState({
    name: '',
    department: '',
    cgpa: '',
    passOutYear: '',
    skills: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const data = await studentsApi.getMe();
        const me = data.user;
        if (cancelled) return;
        setForm({
          name: me.name || '',
          department: me.department || '',
          cgpa: me.cgpa ?? '',
          passOutYear: me.passOutYear ?? '',
          skills: Array.isArray(me.skills) ? me.skills.join(', ') : '',
        });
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

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSaving(true);

    const payload = {
      name: form.name.trim(),
      department: form.department.trim(),
      cgpa: form.cgpa === '' ? undefined : Number(form.cgpa),
      passOutYear: form.passOutYear === '' ? undefined : Number(form.passOutYear),
      skills: parseSkills(form.skills),
    };

    try {
      await studentsApi.updateMe(payload);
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
      <h1 className="page-title mb-1">My profile</h1>
      <p className="text-muted small mb-3">
        {user?.email}
        {user?.studentId ? ` · Roll number ${user.studentId}` : ''}
      </p>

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
            <div className="row g-3">
              <div className="col-md-6">
                <label htmlFor="name" className="form-label">
                  Full name
                </label>
                <input
                  id="name"
                  type="text"
                  className="form-control"
                  value={form.name}
                  onChange={(e) => update('name', e.target.value)}
                  required
                />
              </div>
              <div className="col-md-6">
                <label htmlFor="department" className="form-label">
                  Department
                </label>
                <input
                  id="department"
                  type="text"
                  className="form-control"
                  value={form.department}
                  onChange={(e) => update('department', e.target.value)}
                  required
                />
              </div>
              <div className="col-md-6">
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
                />
              </div>
              <div className="col-md-6">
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
                />
              </div>
              <div className="col-12">
                <label htmlFor="skills" className="form-label">
                  Skills <span className="text-muted">(comma-separated)</span>
                </label>
                <input
                  id="skills"
                  type="text"
                  className="form-control"
                  placeholder="e.g. React, Node.js, MongoDB"
                  value={form.skills}
                  onChange={(e) => update('skills', e.target.value)}
                />
                <div className="form-text">Separate skills with commas. Blank entries are ignored.</div>
              </div>
            </div>

            <button type="submit" className="btn btn-primary mt-3" disabled={saving}>
              {saving ? 'Saving…' : 'Save profile'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
