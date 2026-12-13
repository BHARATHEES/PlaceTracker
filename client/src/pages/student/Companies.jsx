import { useCallback, useEffect, useState } from 'react';
import { studentsApi } from '../../api/students.js';
import CompanyCard from '../../components/CompanyCard.jsx';
import ErrorAlert from '../../components/ErrorAlert.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';

export default function StudentCompanies() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchInput, setSearchInput] = useState('');
  const [departmentInput, setDepartmentInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [appliedDepartment, setAppliedDepartment] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (appliedSearch.trim()) params.search = appliedSearch.trim();
      if (appliedDepartment.trim()) params.department = appliedDepartment.trim();

      const data = await studentsApi.listCompanies(params);
      setCompanies(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [appliedSearch, appliedDepartment]);

  useEffect(() => {
    load();
  }, [load]);

  function handleSearch(e) {
    e.preventDefault();
    setAppliedSearch(searchInput);
    setAppliedDepartment(departmentInput);
  }

  function handleClear() {
    setSearchInput('');
    setDepartmentInput('');
    setAppliedSearch('');
    setAppliedDepartment('');
  }

  const hasActiveFilter = appliedSearch.trim() || appliedDepartment.trim();

  return (
    <div className="container py-4">
      <h1 className="page-title mb-1">Companies &amp; placement drives</h1>
      <p className="text-muted small mb-3">Active drives you can apply to. Eligibility is checked when you apply.</p>

      <ErrorAlert error={error} onDismiss={() => setError(null)} />

      <form className="row g-2 mb-4" onSubmit={handleSearch}>
        <div className="col-md-5">
          <input
            type="search"
            className="form-control"
            placeholder="Search by company name…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            aria-label="Search companies"
          />
        </div>
        <div className="col-md-4">
          <input
            type="text"
            className="form-control"
            placeholder="Department (e.g. CSE)"
            value={departmentInput}
            onChange={(e) => setDepartmentInput(e.target.value)}
            aria-label="Filter by department"
          />
        </div>
        <div className="col-md-3 d-flex gap-2">
          <button type="submit" className="btn btn-primary flex-fill">
            Search
          </button>
          {(searchInput || departmentInput || hasActiveFilter) && (
            <button type="button" className="btn btn-outline-secondary" onClick={handleClear}>
              Clear
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <LoadingSpinner label="Loading companies…" />
      ) : companies.length === 0 ? (
        <div className="alert alert-secondary" role="status">
          No active companies found{hasActiveFilter ? ' for the current filters' : ''}.
        </div>
      ) : (
        <div className="row g-3">
          {companies.map((company) => (
            <div key={company._id} className="col-md-6 col-lg-4">
              <CompanyCard company={company} to={`/student/companies/${company._id}`} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
