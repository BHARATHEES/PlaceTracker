export const errorHandler = (err, req, res, next) => {
  // Mongoose CastError -> 400
  if (err.name === 'CastError') {
    return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: `Invalid ${err.kind} value` } });
  }

  // Mongoose duplicate key error -> 409
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({ error: { code: 'CONFLICT', message: `${field} already exists` } });
  }

  // Validation errors -> 400
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    return res.status(400).json({ error: { code: 'VALIDATION_ERROR', details } });
  }

  const code = err.status && err.status >= 400 ? err.code : 'SERVER_ERROR';
  const status = err.status || 500;
  res.status(status).json({
    error: {
      code: code || 'SERVER_ERROR',
      message: err.message || 'Internal Server Error',
    },
  });
};