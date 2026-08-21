const { test } = require('node:test');
const assert = require('node:assert/strict');
const { buildZoneContext } = require('./zoneContext');

test('T Nagar to OMR at evening peak is more congested than mid-afternoon', () => {
  const peak = buildZoneContext('t_nagar', 'omr', 18, 'Fri');
  const off = buildZoneContext('t_nagar', 'omr', 14, 'Wed');
  assert.equal(peak.is_peak, true);
  assert.equal(off.is_peak, false);
  assert.ok(peak.demand > off.demand);
  assert.ok(peak.traffic > off.traffic);
  assert.ok(peak.eta_multiplier > off.eta_multiplier);
});

test('weekend flag is true on Saturday', () => {
  const ctx = buildZoneContext('adyar', 'velachery', 11, 'Sat');
  assert.equal(ctx.is_weekend, true);
});
