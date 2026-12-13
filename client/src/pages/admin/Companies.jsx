import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/admin.js';
import ErrorAlert from '../../components/ErrorAlert.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';

const emptyForm = {
  name: '',
  description: '',
  minCgpa: '',
  departments: '',
  passOutYear: '',
  applyBy: '',
  logoUrl: '',
};

function parseDepartments(value) {
  return value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function toCompanyPayload(form) {
  return {
    name: form.name.trim(),
    description: form.description.trim() || undefined,
    eligibility: {
      minCgpa: form.minCgpa === '' ? undefined : Number(form.minCgpa),
      departments: parseDepartments(form.departments),
      passOutYear: form.passOutYear === '' ? undefined : Number(form.passOutYear),
    },
    applyBy: form.applyBy ? new Date(form.applyBy).toISOString() : undefined,
    logoUrl: form.logoUrl.trim() || undefined,
  };
}

function companyToForm(company) {
  const eligibility = company.eligibility || {};

  let applyBy = '';
  if (company.applyBy) {
    const d = new Date(company.applyBy);
    if (!Number.isNaN(d.getTime())) {
      const pad = (n) => String(n).padStart(2, '0');
      applyBy = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    }
  }

  return {
    name: company.name || '',
    description: company.description || '',
    minCgpa: eligibility.minCgpa ?? '',
    departments: Array.isArray(eligibility.departments) ? eligibility.departments.join(', ') : '',
    passOutYear: eligibility.passOutYear ?? '',
    applyBy,
    logoUrl: company.logoUrl || '',
  };
}

export default function AdminCompanies() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showActiveOnly, setShowActiveOnly] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminApi.listCompanies();
      setCompanies(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setFormError(null);
  }

  function startEdit(company) {
    setEditingId(company._id);
    setFormError(null);
    setForm(companyToForm(company));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError(null);
    setSaving(true);

    try {
      if (editingId) {
        await adminApi.updateCompany(editingId, toCompanyPayload(form));
      } else {
        await adminApi.createCompany(toCompanyPayload(form));
      }
      resetForm();
      await load();
    } catch (err) {
      setFormError(err);
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(company) {
    const nextActive = !company.isActive;
    const action = nextActive ? 'reactivate' : 'deactivate';
    if (!window.confirm(`Are you sure you want to ${action} “${company.name}”?`)) return;

    setError(null);
    setTogglingId(company._id);
    try {
      await adminApi.updateCompany(company._id, { isActive: nextActive });
      await load();
    } catch (err) {
      setError(err);
    } finally {
      setTogglingId(null);
    }
  }

  const visibleCompanies = showActiveOnly ? companies.filter((c) => c.isActive) : companies;

  if (loading) {
    return (
      <div className="container py-4">
        <LoadingSpinner label="Loading companies…" />
      </div>
    );
  }

  return (
    <div className="container py-4">
      <h1 className="page-title mb-1">Placement drives</h1>
      <p className="text-muted small mb-3">
        Create drives with eligibility rules. Deactivated drives stop accepting new applications.
      </p>

      <ErrorAlert error={error} onDismiss={() => setError(null)} />

      <div className="card mb-4">
        <div className="card-header fw-semibold">{editingId ? 'Edit drive' : 'Create a new drive'}</div>
        <div className="card-body">
          <ErrorAlert error={formError} onDismiss={() => setFormError(null)} />

          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label htmlFor="name" className="form-label">
                  Company name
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
                <label htmlFor="logoUrl" className="form-label">
                  Logo URL <span className="text-muted">(optional)</span>
                </label>
                <input
                  id="logoUrl"
                  type="url"
                  className="form-control"
                  value={form.logoUrl}
                  onChange={(e) => update('logoUrl', e.target.value)}
                  placeholder="https://…"
                />
              </div>
              <div className="col-12">
                <label htmlFor="description" className="form-label">
                  Description
                </label>
                <textarea
                  id="description"
                  className="form-control"
                  rows="3"
                  value={form.description}
                  onChange={(e) => update('description', e.target.value)}
                />
              </div>
              <div className="col-md-4">
                <label htmlFor="minCgpa" className="form-label">
                  Min CGPA
                </label>
                <input
                  id="minCgpa"
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  className="form-control"
                  value={form.minCgpa}
                  onChange={(e) => update('minCgpa', e.target.value)}
                  placeholder="Leave blank for no minimum"
                />
              </div>
              <div className="col-md-4">
                <label htmlFor="departments" className="form-label">
                  Departments <span className="text-muted">(comma-separated)</span>
                </label>
                <input
                  id="departments"
                  type="text"
                  className="form-control"
                  value={form.departments}
                  onChange={(e) => update('departments', e.target.value)}
                  placeholder="e.g. CSE, ECE"
                />
              </div>
              <div className="col-md-4">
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
                  placeholder="Leave blank for any"
                />
              </div>
              <div className="col-md-6">
                <label htmlFor="applyBy" className="form-label">
                  Apply by
                </label>
                <input
                  id="applyBy"
                  type="date"
                  className="form-control"
                  value={form.applyBy}
                  onChange={(e) => update('applyBy', e.target.value)}
                />
              </div>
            </div>

            <div className="d-flex gap-2 mt-3">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : editingId ? 'Save changes' : 'Create drive'}
              </button>
              {editingId && (
                <button type="button" className="btn btn-outline-secondary" onClick={resetForm} disabled={saving}>
                  Cancel edit
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
        <h2 className="h5 mb-0">All drives ({visibleCompanies.length})</h2>
        <div className="form-check">
          <input
            id="activeOnly"
            type="checkbox"
            className="form-check-input"
            checked={showActiveOnly}
            onChange={(e) => setShowActiveOnly(e.target.checked)}
          />
          <label htmlFor="activeOnly" className="form-check-label small">
            Show active only
          </label>
        </div>
      </div>

      {visibleCompanies.length === 0 ? (
        <div className="alert alert-secondary" role="status">
          No drives found{showActiveOnly ? ' that are active' : ''}.
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle bg-white">
            <thead>
              <tr>
                <th>Company</th>
                <th>Eligibility</th>
                <th>Apply by</th>
                <th>Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleCompanies.map((company) => {
                const eligibility = company.eligibility || {};
                const seek = togglingId === company._id;
                return (
                  <tr key={company._id}>
                    <td>
                      <Link to={`/admin/companies/${company._id}`} className="fw-semibold text-decoration-none">
                        {company.name}
                      </Link>
                      {company.description && <div className="small text-muted">{company.description}</div>}
                    </td>
                    <td className="small">
                      {eligibility.minCgpa != null ? `CGPA ≥ ${eligibility.minCgpa}` : 'Any CGPA'}
                      {Array.isArray(eligibility.departments) && eligibility.departments.length > 0 && (
                        <div>{eligibility.departments.join(', ')}</div>
                      )}
                      {eligibility.passOutYear != null && <div>Pass-out {eligibility.passOutYear}</div>}
                    </td>
                    <td>{company.applyBy ? new Date(company.applyBy).toLocaleDateString() : '—'}</td>
                    <td>
                      <span className={`badge ${company.isActive ? 'bg-success' : 'bg-secondary'}`}>
                        {company.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="text-end">
                      <div className="d-flex gap-2 justify-content-end">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => startEdit(company)}
                          disabled={seek}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className={`btn btn-sm ${company.isActive ? 'btn-outline-danger' : 'btn-outline-success'}`}
                          onClick={() => handleToggleActive(company)}
                          disabled={seek}
                        >
                          {seek ? 'Working…' : company.isActive ? 'Deactivate' : 'Reactivate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
