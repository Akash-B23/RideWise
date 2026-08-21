const { matchZone, listSupportedAreas } = require('../services/geolocation.service');

const PREFERENCES = ['cheapest', 'fastest', 'balanced', 'best_value'];

function unsupportedLocationMessage(field) {
  const areas = listSupportedAreas().join(', ');
  return `${field} must be a known Chennai area (e.g. ${areas})`;
}

function validateRideSearch(req, res, next) {
  const { pickup, destination, preference } = req.body;
  const errors = [];

  if (!pickup || typeof pickup !== 'string' || !pickup.trim()) {
    errors.push('pickup is required and must be a non-empty string');
  } else if (!matchZone(pickup).resolved) {
    errors.push(unsupportedLocationMessage('pickup'));
  }

  if (!destination || typeof destination !== 'string' || !destination.trim()) {
    errors.push('destination is required and must be a non-empty string');
  } else if (!matchZone(destination).resolved) {
    errors.push(unsupportedLocationMessage('destination'));
  }

  if (
    typeof pickup === 'string' &&
    typeof destination === 'string' &&
    pickup.trim() &&
    destination.trim() &&
    matchZone(pickup).resolved &&
    matchZone(destination).resolved &&
    matchZone(pickup).zone === matchZone(destination).zone
  ) {
    errors.push('pickup and destination must be different Chennai areas');
  }

  if (!preference || !PREFERENCES.includes(preference)) {
    errors.push('preference must be one of: cheapest, fastest, balanced, best_value');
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
