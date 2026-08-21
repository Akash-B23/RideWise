const { buildQuotes } = require('./pricing');

/**
 * Shared provider adapter — catalog + getRides(context).
 * Recommendation engine never imports this module.
 */
function createProviderAdapter(id, catalog) {
  return {
    id,
    getRides(_pickup, _destination, context = {}) {
      return buildQuotes(id, catalog, context);
    },
  };
}

module.exports = { createProviderAdapter };
