const rideSearchModel = require('../models/rideSearch.model');
const rideResultModel = require('../models/rideResult.model');

function groupResultsBySearchId(results) {
  return results.reduce((groups, result) => {
    if (!groups[result.search_id]) {
      groups[result.search_id] = [];
    }

    const fare =
      result.predicted_fare !== null && result.predicted_fare !== undefined
        ? result.predicted_fare
        : result.fare;
    const eta =
      result.predicted_eta !== null && result.predicted_eta !== undefined
        ? result.predicted_eta
        : result.eta;

    groups[result.search_id].push({
      id: result.id,
      provider: result.provider,
      fare,
      eta,
      rating: result.rating,
      availability: result.availability,
      vehicle_type: result.vehicle_type,
      recommendation_score: result.recommendation_score,
      predicted_fare: result.predicted_fare ?? null,
      predicted_eta: result.predicted_eta ?? null,
    });

    return groups;
  }, {});
}

async function getHistory(req, res) {
  const userId =
    req.query.user_id !== undefined ? Number(req.query.user_id) : undefined;

  if (req.query.user_id !== undefined && !Number.isInteger(userId)) {
    return res.status(400).json({
      error: {
        message: 'user_id must be an integer',
        code: 'VALIDATION_ERROR',
      },
    });
  }

  const searches = await rideSearchModel.findAll(
    userId !== undefined ? { userId } : {}
  );

  const searchIds = searches.map((search) => search.id);
  const results = await rideResultModel.findBySearchIds(searchIds);
  const resultsBySearchId = groupResultsBySearchId(results);

  const history = searches.map((search) => ({
    id: search.id,
    user_id: search.user_id,
    pickup: search.pickup,
    destination: search.destination,
    preference: search.preference,
    created_at: search.created_at,
    rides: resultsBySearchId[search.id] || [],
  }));

  res.json({ data: history });
}

module.exports = { getHistory };
