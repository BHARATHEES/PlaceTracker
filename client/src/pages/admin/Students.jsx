import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/admin.js';
import ErrorAlert from '../../components/ErrorAlert.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';

export default function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [studs, apps] = await Promise.all([adminApi.listStudents(), adminApi.listApplications()]);
      setStudents(Array.isArray(studs) ? studs : []);
      setApplications(Array.isArray(apps) ? apps : []);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const statsByStudent = useMemo(() => {
    const map = new Map();
    for (const app of applications) {
      const studentId = String(app.student?._id || app.student);
      if (!studentId || studentId === 'undefined') continue;

      if (!map.has(studentId)) {
        map.set(studentId, { total: 0, offered: 0, interviewing: 0, latestStatus: null, latestAt: null });
      }
      const entry = map.get(studentId);
      entry.total += 1;
      if (app.status === 'Offered') entry.offered += 1;
      if (app.status === 'Interview Scheduled') entry.interviewing += 1;

      const appDate = new Date(app.updatedAt || app.createdAt || 0);
      if (!entry.latestAt || appDate > entry.latestAt) {
        entry.latestAt = appDate;
        entry.latestStatus = app.status;
      }
    }
    return map;
  }, [applications]);

  const filteredStudents = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return students;
    return students.filter((s) =>
      [s.name, s.email, s.studentId, s.department].some((field) => field?.toLowerCase().includes(term)),
    );
  }, [students, search]);

  function placementLabel(studentId) {
    const stats = statsByStudent.get(String(studentId));
    if (!stats || stats.total === 0) return { text: 'No applications', className: 'bg-secondary' };
    if (stats.offered > 0) return { text: 'Offer received', className: 'bg-success' };
    if (stats.interviewing > 0) return { text: 'Interviewing', className: 'bg-warning text-dark' };
    return { text: 'In progress', className: 'bg-primary' };
  }

  if (loading) {
    return (
      <div className="container py-4">
        <LoadingSpinner label="Loading students…" />
      </div>
    );
  }

  return (
    <div className="container py-4">
      <h1 className="page-title mb-1">Students</h1>
      <p className="text-muted small mb-3">
        {students.length} registered · application counts are derived from the applications list.
      </p>

      <ErrorAlert error={error} onDismiss={() => setError(null)} />

      <div className="mb-3" style={{ maxWidth: 420 }}>
        <label htmlFor="studentSearch" className="form-label small mb-1">
          Search students
        </label>
        <input
          id="studentSearch"
          type="search"
          className="form-control"
          placeholder="Name, email, roll number or department…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filteredStudents.length === 0 ? (
        <div className="alert alert-secondary" role="status">
          No students found{search.trim() ? ' for the current search' : ''}.
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle bg-white">
            <thead>
              <tr>
                <th>Student</th>
                <th>Department</th>
                <th>CGPA</th>
                <th>Pass-out</th>
                <th>Applications</th>
                <th>Placement</th>
                <th>Latest status</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((student) => {
                const stats = statsByStudent.get(String(student._id));
                const placement = placementLabel(student._id);
                return (
                  <tr key={student._id}>
                    <td>
                      <div className="fw-semibold">{student.name}</div>
                      <div className="small text-muted">
                        {student.email}
                        {student.studentId ? ` · ${student.studentId}` : ''}
                      </div>
                      {Array.isArray(student.skills) && student.skills.length > 0 && (
                        <div className="small text-muted">{student.skills.join(', ')}</div>
                      )}
                    </td>
                    <td>{student.department || '—'}</td>
                    <td>{student.cgpa ?? '—'}</td>
                    <td>{student.passOutYear ?? '—'}</td>
                    <td>{stats?.total || 0}</td>
                    <td>
                      <span className={`badge ${placement.className}`}>{placement.text}</span>
                    </td>
                    <td>
                      {stats?.latestStatus ? (
                        <StatusBadge status={stats.latestStatus} />
                      ) : (
                        <span className="text-muted small">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="small text-muted mt-3 mb-0">
        Review individual applications under <Link to="/admin/applications">Applications</Link>.
      </p>
    </div>
  );
}
