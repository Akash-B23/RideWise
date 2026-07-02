const PREFERENCES = ['cheapest', 'fastest', 'balanced'];

function validateRideSearch(req, res, next) {
  const { pickup, destination, preference } = req.body;
  const errors = [];

  if (!pickup || typeof pickup !== 'string' || !pickup.trim()) {
    errors.push('pickup is required and must be a non-empty string');
  }

  if (!destination || typeof destination !== 'string' || !destination.trim()) {
    errors.push('destination is required and must be a non-empty string');
  }

  if (!preference || !PREFERENCES.includes(preference)) {
    errors.push('preference must be one of: cheapest, fastest, balanced');
  }

  if (req.body.user_id !== undefined && !Number.isInteger(Number(req.body.user_id))) {
    errors.push('user_id must be an integer when provided');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: {
        message: errors.join('; '),
        code: 'VALIDATION_ERROR',
      },
    });
  }

  next();
}

module.exports = { validateRideSearch };
