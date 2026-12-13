import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { studentsApi } from '../../api/students.js';
import { getApiErrorMessage } from '../../api/client.js';
import ErrorAlert from '../../components/ErrorAlert.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';

function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString();
}

export default function StudentCompanyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState(null);
  const [applied, setApplied] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await studentsApi.getCompany(id);
      setCompany(data);

      // If the student already applied, reflect that instead of a fresh Apply button.
      const myApps = await studentsApi.listApplications();
      const already = Array.isArray(myApps) && myApps.some((a) => {
        const companyId = typeof a.company === 'object' ? a.company?._id : a.company;
        return String(companyId) === String(id);
      });
      setApplied(already);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleApply() {
    setApplyError(null);
    setApplying(true);
    try {
      await studentsApi.apply({ company: id });
      setApplied(true);
      navigate('/student/applications');
    } catch (err) {
      const status = err?.response?.status;
      if (status === 409) {
        setApplied(true);
        setApplyError('You already applied to this company.');
      } else if (status === 400) {
        setApplyError(getApiErrorMessage(err, 'You are not eligible for this drive.'));
      } else {
        setApplyError(err);
      }
    } finally {
      setApplying(false);
    }
  }

  if (loading) {
    return (
      <div className="container py-4">
        <LoadingSpinner label="Loading company…" />
      </div>
    );
  }

  if (error || !company) {
    return (
      <div className="container py-4">
        <ErrorAlert error={error || 'Company not found.'} />
        <Link to="/student/companies" className="btn btn-outline-secondary btn-sm">
          Back to companies
        </Link>
      </div>
    );
  }

  const eligibility = company.eligibility || {};
  const departments = Array.isArray(eligibility.departments) ? eligibility.departments : [];
  const deadlinePassed = company.applyBy ? new Date() > new Date(company.applyBy) : false;

  return (
    <div className="container py-4">
      <Link to="/student/companies" className="small text-decoration-none">
        ← Back to companies
      </Link>

      <h1 className="page-title mt-2 mb-1">{company.name}</h1>
      {company.description && <p className="text-muted">{company.description}</p>}

      <ErrorAlert error={applyError} onDismiss={() => setApplyError(null)} />

      <div className="row g-3 mt-1">
        <div className="col-lg-8">
          <div className="card">
            <div className="card-header fw-semibold">Eligibility</div>
            <ul className="list-group list-group-flush">
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-muted">Minimum CGPA</span>
                <strong>{eligibility.minCgpa != null ? eligibility.minCgpa : 'No minimum'}</strong>
              </li>
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-muted">Departments</span>
                <strong>{departments.length > 0 ? departments.join(', ') : 'All departments'}</strong>
              </li>
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-muted">Pass-out year</span>
                <strong>{eligibility.passOutYear != null ? eligibility.passOutYear : 'Any'}</strong>
              </li>
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-muted">Apply by</span>
                <strong>{formatDate(company.applyBy)}</strong>
              </li>
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-muted">Status</span>
                <span className={`badge ${company.isActive ? 'bg-success' : 'bg-secondary'}`}>
                  {company.isActive ? 'Accepting applications' : 'Closed'}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card">
            <div className="card-body">
              {applied ? (
                <>
                  <div className="alert alert-success mb-3" role="status">
                    You have already applied to this company.
                  </div>
                  <Link to="/student/applications" className="btn btn-outline-primary w-100">
                    View my applications
                  </Link>
                </>
              ) : deadlinePassed ? (
                <>
                  <div className="alert alert-warning mb-3" role="status">
                    The application deadline for this drive has passed.
                  </div>
                  <button type="button" className="btn btn-secondary w-100" disabled>
                    Applications closed
                  </button>
                </>
              ) : (
                <>
                  <p className="small text-muted">
                    Applying creates an application with status <strong>Applied</strong>. Eligibility is
                    verified by the server.
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary w-100"
                    onClick={handleApply}
                    disabled={applying}
                  >
                    {applying ? 'Submitting…' : 'Apply now'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
