const { test } = require('node:test');
const assert = require('node:assert/strict');
const { runEvaluation } = require('./run');

test('evaluation produces baselines and ablation rows', () => {
  const results = runEvaluation();
  assert.ok(results.scenario_count > 0);
  assert.ok(results.baselines.some((row) => row.method === 'ridewise_balanced'));
  assert.ok(results.ablation.some((row) => row.method === 'fare_eta'));
  results.baselines.forEach((row) => {
    assert.ok(Number.isFinite(row.average_fare));
    assert.ok(Number.isFinite(row.average_eta));
  });
});
