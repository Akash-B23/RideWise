const rideSearchModel = require('../models/rideSearch.model');
const rideResultModel = require('../models/rideResult.model');
const { formatRide } = require('../utils/formatRide');

function recommendedOf(rides) {
  return rides.find((ride) => ride.is_recommended) || rides[0] || null;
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

  const sort = String(req.query.sort || 'newest');
  const searches = await rideSearchModel.findAll(
    userId !== undefined ? { userId } : {}
  );

  const searchIds = searches.map((search) => search.id);
  const results = await rideResultModel.findBySearchIds(searchIds);
  const resultsBySearchId = results.reduce((groups, result) => {
    if (!groups[result.search_id]) groups[result.search_id] = [];
    groups[result.search_id].push(result);
    return groups;
  }, {});

  let history = searches.map((search) => {
    const rides = resultsBySearchId[search.id] || [];
    const recommended = recommendedOf(rides);
    return {
      id: search.id,
      user_id: search.user_id,
      pickup: search.pickup,
      destination: search.destination,
      preference: search.preference,
      created_at: search.created_at,
      selected_provider: recommended ? recommended.provider : null,
      selected_vehicle: recommended ? recommended.vehicle_type : null,
      fare: recommended ? recommended.fare : null,
      rides: rides.map((ride) => formatRide(ride)),
    };
  });

  if (sort === 'oldest') {
    history = history.sort(
      (a, b) => new Date(a.created_at) - new Date(b.created_at)
    );
  } else if (sort === 'provider') {
    history = history.sort((a, b) =>
      String(a.selected_provider || '').localeCompare(String(b.selected_provider || ''))
    );
  } else {
    history = history.sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at)
    );
  }

  res.json({ data: history });
}

module.exports = { getHistory };
