import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true, ws: false, watch: null } });
after(() => server.close());
const { formatAngle, formatCharge, formatExponent, formatLength, formatScientificValue } =
  await server.ssrLoadModule('/src/presentation/numberFormat.ts');
const { calculateForces } = await server.ssrLoadModule('/src/physics/coulomb.ts');
const { calculateElectricField } = await server.ssrLoadModule('/src/physics/electricField.ts');

test('exact zeros and signed zeros show a simple 0 in every quantity', () => {
  for (const value of [0, -0]) {
    assert.equal(formatLength(value), '0');
    assert.deepEqual(formatScientificValue(value), { number: '0' });
    assert.equal(formatCharge(value), '0');
    assert.equal(formatAngle(value), '0');
  }
  assert.equal(formatAngle(-0.01), '0');
  assert.ok(Object.is(-0, -0));
});

test('display formatting keeps negative signs, compact ordinary values and nonzero tiny values', () => {
  assert.equal(formatCharge(-2.25), '−2.25');
  assert.equal(formatCharge(2.25), '+2.25');
  assert.equal(formatLength(-3.125), '−3.125');
  assert.equal(formatAngle(-22.35), '−22.4');
  assert.deepEqual(formatScientificValue(4495), { number: '4495' });
  assert.deepEqual(formatScientificValue(-0.004495), { number: '−0.004495' });
  assert.deepEqual(formatScientificValue(-1.25e-25), { number: '−1.25', exponent: -25 });
  assert.equal(formatLength(-1.25e-25), '−1.25 × 10⁻²⁵');
  assert.equal(formatLength(1e6), '1 × 10⁶');
  assert.equal(formatExponent(-25), '−25');
  assert.deepEqual(formatScientificValue(Number.MIN_VALUE), { number: '4.941', exponent: -324 });
});

test('attraction, perpendicular superposition and cancellation keep their physical results after formatting', () => {
  const target = { id: 1, x: 0, y: 0, q: 2 };
  const source = { id: 2, x: 2, y: 0, q: -1 };
  const attraction = calculateForces([target, source], 1).total;
  assert.deepEqual(formatScientificValue(attraction.x), { number: '0.004495' });
  assert.equal(attraction.y, 0);

  const field = calculateElectricField([{ ...target, x: -2 }, { ...source, x: 0, y: -2, q: 2 }], target);
  assert.equal(field.ok, true);
  assert.deepEqual(field.total, { x: 4495, y: 4495 });
  assert.equal(field.direction, 45);
  assert.deepEqual(formatScientificValue(field.magnitude), { number: '6357' });

  const cancelled = calculateElectricField([{ ...target, x: -2 }, { ...source, x: 2, q: 2 }], target);
  assert.equal(cancelled.ok, true);
  assert.equal(cancelled.magnitude, 0);
  assert.equal(cancelled.direction, null);
  assert.deepEqual(formatScientificValue(cancelled.magnitude), { number: '0' });
});
