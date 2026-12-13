import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Landing() {
  const { user } = useAuth();

  const dashboardPath = user?.role === 'admin' ? '/admin/dashboard' : '/student/dashboard';

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-8 text-center">
          <h1 className="display-5 fw-bold mb-3">PlaceTrack</h1>
          <p className="lead text-muted mb-4">
            A student placement management system. Students track company applications, interview
            schedules and preparation; administrators manage placement drives and application statuses.
          </p>

          <div className="d-flex justify-content-center gap-2 flex-wrap">
            {user ? (
              <Link to={dashboardPath} className="btn btn-primary btn-lg">
                Go to my dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-primary btn-lg">
                  Login
                </Link>
                <Link to="/register" className="btn btn-outline-primary btn-lg">
                  Create an account
                </Link>
              </>
            )}
          </div>

          <div className="row mt-5 text-start">
            <div className="col-md-4 mb-3">
              <div className="card h-100">
                <div className="card-body">
                  <h5 className="card-title">For students</h5>
                  <p className="card-text text-muted small mb-0">
                    Browse drives, apply in one click, schedule interview rounds and track your
                    preparation checklist.
                  </p>
                </div>
              </div>
            </div>
            <div className="col-md-4 mb-3">
              <div className="card h-100">
                <div className="card-body">
                  <h5 className="card-title">For administrators</h5>
                  <p className="card-text text-muted small mb-0">
                    Create placement drives with eligibility rules and move applications through
                    shortlisting, interviews and offers.
                  </p>
                </div>
              </div>
            </div>
            <div className="col-md-4 mb-3">
              <div className="card h-100">
                <div className="card-body">
                  <h5 className="card-title">Secure sessions</h5>
                  <p className="card-text text-muted small mb-0">
                    Login uses HttpOnly session cookies — no tokens stored in the browser.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
