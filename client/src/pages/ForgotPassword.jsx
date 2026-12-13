import { Link } from 'react-router-dom';

export default function ForgotPassword() {
  return (
    <div className="container">
      <div className="auth-shell">
        <div className="card shadow-sm">
          <div className="card-body p-4 text-center">
            <h2 className="page-title mb-2">Forgot password</h2>
            <p className="text-muted small mb-4">
              Password reset by email is not part of the lean v1 scope. If you are locked out,
              contact your placement administrator to reset your account.
            </p>
            <Link to="/login" className="btn btn-primary">
              Back to login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
