import { Link } from 'react-router-dom';

function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString();
}

/**
 * Company/drive card used on student browse pages and admin lists.
 * `to` is the detail route; `right` renders extra content (e.g. Edit button).
 */
export default function CompanyCard({ company, to, right = null }) {
  if (!company) return null;

  const eligibility = company.eligibility || {};
  const departments = Array.isArray(eligibility.departments) ? eligibility.departments : [];

  return (
    <div className="card clickable-card h-100">
      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start gap-2">
          <h5 className="card-title mb-1">
            {to ? <Link to={to} className="text-decoration-none">{company.name}</Link> : company.name}
          </h5>
          {right}
        </div>

        {company.description && <p className="card-text text-muted small">{company.description}</p>}

        <ul className="list-unstyled small mb-3 mt-auto">
          {eligibility.minCgpa != null && (
            <li className="mb-1">
              <strong>Min CGPA:</strong> {eligibility.minCgpa}
            </li>
          )}
          {departments.length > 0 && (
            <li className="mb-1">
              <strong>Departments:</strong> {departments.join(', ')}
            </li>
          )}
          {eligibility.passOutYear != null && (
            <li className="mb-1">
              <strong>Pass-out year:</strong> {eligibility.passOutYear}
            </li>
          )}
          <li>
            <strong>Apply by:</strong> {formatDate(company.applyBy)}
          </li>
        </ul>

        {to && (
          <Link to={to} className="btn btn-outline-primary btn-sm mt-auto">
            View details
          </Link>
        )}
      </div>
    </div>
  );
}
