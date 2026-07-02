// Wrap async route handlers so thrown errors / rejected promises are
// forwarded to the central error handler instead of crashing the process.
export function asyncHandler(fn) {
  return function wrapped(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

// Express recognizes this as an error-handling middleware because it takes
// four arguments. Must be registered last, after all routes.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  console.error('[error]', err);

  const status = err.status || 500;
  const message =
    status === 500 ? 'Something went wrong on the server.' : err.message || 'Request failed.';

  res.status(status).json({
    success: false,
    message,
  });
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  });
}
