function errorHandler(err, req, res, next) {
  void next;

  let message = err.message || 'Internal server error';
  let resolvedStatus = err.status || 500;
  let resolvedCode = err.code || 'INTERNAL_ERROR';

  if (err.code === 'LOCATION_NOT_FOUND') {
    resolvedStatus = 400;
    resolvedCode = 'LOCATION_NOT_FOUND';
    message = err.message || 'That pickup or destination could not be found in Chennai.';
  } else if (err.code === 'ECONNREFUSED' || err.code === 'ETIMEDOUT') {
    resolvedStatus = 503;
    resolvedCode = 'UPSTREAM_TIMEOUT';
    message = 'A routing or prediction service timed out. Please try again.';
  } else if (typeof err.code === 'string' && /^23\d{3}$/.test(err.code)) {
    resolvedStatus = 503;
    resolvedCode = 'DATABASE_ERROR';
    message = 'Could not save this search. Please try again.';
  }

  if (resolvedStatus >= 500) {
    console.error(err);
  }

  res.status(resolvedStatus).json({
    error: {
      message,
      code: resolvedCode,
    },
  });
}

module.exports = errorHandler;
