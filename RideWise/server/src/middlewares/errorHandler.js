function errorHandler(err, req, res, next) {
  void next;

  const status = err.status || 500;
  const code = err.code || 'INTERNAL_ERROR';

  if (status >= 500) {
    console.error(err);
  }

  res.status(status).json({
    error: {
      message: err.message || 'Internal server error',
      code,
    },
  });
}

module.exports = errorHandler;
