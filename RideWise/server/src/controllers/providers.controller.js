const ridesService = require('../services/rides.service');

async function getProviders(req, res) {
  void req;

  res.json({
    data: ridesService.listProviders(),
  });
}

module.exports = { getProviders };
