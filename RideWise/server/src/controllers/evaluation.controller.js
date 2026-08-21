const fs = require('fs');
const path = require('path');
const { runEvaluation } = require('../evaluation/run');

function readJson(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

async function getEvaluation(req, res) {
  void req;

  const mlMetrics = readJson(
    path.join(__dirname, '../../../ml-service/models/metrics.json')
  );
  let recommendation = readJson(path.join(__dirname, '../evaluation/results.json'));
  if (!recommendation) {
    recommendation = runEvaluation();
  }

  res.json({
    data: {
      ml: mlMetrics,
      recommendation,
    },
  });
}

module.exports = { getEvaluation };
