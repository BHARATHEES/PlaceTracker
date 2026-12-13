import { getApiErrorMessage, getValidationDetails } from '../api/client.js';

/**
 * Displays an Axios/API error.
 * - `error` may be an Axios error, an Error, or a plain string.
 * - Validation `details` are listed beneath the main message.
 */
export default function ErrorAlert({ error, onDismiss }) {
  if (!error) return null;

  const message =
    typeof error === 'string' ? error : getApiErrorMessage(error, 'Something went wrong. Please try again.');
  const details = typeof error === 'string' ? [] : getValidationDetails(error);

  return (
    <div className="alert alert-danger alert-dismissible fade show" role="alert">
      <div>{message}</div>
      {details.length > 0 && (
        <ul className="mb-0 mt-2">
          {details.map((d, i) => (
            <li key={i}>
              {d.path ? `${d.path}: ` : ''}
              {d.msg || d.message}
            </li>
          ))}
        </ul>
      )}
      {onDismiss && (
        <button
          type="button"
          className="btn-close"
          aria-label="Dismiss"
          onClick={onDismiss}
        />
      )}
    </div>
  );
}
