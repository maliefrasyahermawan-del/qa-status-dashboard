// Express 4 does not catch rejected promises from async route handlers — an
// unhandled rejection here would otherwise crash the whole process. Wrap every
// async handler so errors are forwarded to the error-handling middleware instead.
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next)
  }
}
