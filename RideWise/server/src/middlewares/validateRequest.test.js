process.env.PORT = process.env.PORT || '5000';
process.env.DATABASE_URL =
  process.env.DATABASE_URL || 'postgresql://localhost:5432/ridewise';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { validateRideSearch } = require('../middlewares/validateRequest');

function run(body) {
  const req = { body };
  let status = 200;
  let payload = null;
  const res = {
    status(code) {
      status = code;
      return this;
    },
    json(data) {
      payload = data;
      return this;
    },
  };
  let nextCalled = false;
  validateRideSearch(req, res, () => {
    nextCalled = true;
  });
  return { status, payload, nextCalled };
}

test('rejects unknown preference values', () => {
  const result = run({
    pickup: 'Anna Nagar',
    destination: 'T Nagar',
    preference: 'luxury',
  });
  assert.equal(result.nextCalled, false);
  assert.equal(result.status, 400);
  assert.equal(result.payload.error.code, 'VALIDATION_ERROR');
});

test('rejects the same pickup and destination zone', () => {
  const result = run({
    pickup: 'T Nagar',
    destination: 'Thyagaraya',
    preference: 'balanced',
  });
  assert.equal(result.status, 400);
});

test('accepts best_value preference', () => {
  const result = run({
    pickup: 'Anna Nagar',
    destination: 'T Nagar',
    preference: 'best_value',
  });
  assert.equal(result.nextCalled, true);
});
