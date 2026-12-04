import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true, ws: false, watch: null } });
after(() => server.close());
const { calculateForces, forceOnCharge } = await server.ssrLoadModule('/src/physics/coulomb.ts');
const { calculateElectricField } = await server.ssrLoadModule('/src/physics/electricField.ts');
const { validateConfiguration, finiteNumber } = await server.ssrLoadModule('/src/validation/charges.ts');
const { validateMeasurements } = await server.ssrLoadModule('/src/validation/measurements.ts');

const charge = (id, x, y, q) => ({ id, x, y, q });
const pair = [charge(1, -1, 0, 1), charge(2, 1, 0, -1)];

function close(actual, expected, relative = 1e-12) {
  // An absolute floor would let a spurious zero pass for tiny nonzero results.
  if (expected === 0) assert.ok(actual === 0, `expected zero, got ${actual}`);
  else assert.ok(Math.abs(actual / expected - 1) <= relative, `expected ${expected}, got ${actual}`);
}

test('reference case 1: unlike charges attract at two metres', () => {
  const { total, magnitude } = calculateForces(pair, 1);
  close(total.x, 0.0022475);
  close(total.y, 0);
  close(magnitude, 0.0022475);
});

test('reference case 2: perpendicular repulsions give a net angle of -135 degrees', () => {
  const { contributions, total, magnitude } = calculateForces([
    charge(1, 0, 0, 1), charge(2, 1, 0, 1), charge(3, 0, 1, 1),
  ], 1);
  close(contributions[0].force.x, -0.00899);
  close(contributions[1].force.y, -0.00899);
  close(total.x, -0.00899);
  close(total.y, -0.00899);
  close(magnitude, 0.00899 * Math.SQRT2);
  close(Math.atan2(total.y, total.x) * 180 / Math.PI, -135);
});

test('reference case 3: dipole fields add horizontally at all three points', () => {
  for (const [y, expected] of [[0, 17980], [1, 8990 / Math.SQRT2], [-1, 8990 / Math.SQRT2]]) {
    const point = { x: 0, y };
    const field = calculateElectricField(pair, point);
    assert.ok(field.ok);
    close(field.total.x, expected);
    close(field.total.y, 0);
    close(field.magnitude, expected);
    close(field.direction, 0);
    const withProbe = calculateForces([...pair, { id: 3, ...point, q: -1 }], 3);
    close(withProbe.total.x, -1e-6 * expected);
    close(withProbe.total.y, 0);
  }
});

test('force cancellation and coincident positions are distinguished from finite neutral forces', () => {
  const centre = charge(1, 0, 0, 1);
  const symmetric = calculateForces([centre, charge(2, -1, 0, 1), charge(3, 1, 0, 1)], 1);
  close(symmetric.magnitude, 0);
  const neutral = charge(2, 1e-120, 0, 0);
  close(forceOnCharge(centre, neutral).force.x, 0);
  assert.equal(validateConfiguration([centre, neutral]), null);
  assert.throws(() => forceOnCharge(centre, { ...neutral, x: 0 }), /misma posicion/);
  assert.match(validateMeasurements([{ id: 1, x: 0, y: 0 }], [centre]), /carga fuente/);
});

test('finite forces survive overflow and underflow in intermediate products', () => {
  const origin = charge(1, 0, 0, 1);
  close(forceOnCharge(charge(2, 1e110, 0, 1), origin).force.x, 8.99e-223);
  close(forceOnCharge(charge(2, 1e40, 0, 1e160), { ...origin, q: -1e160 }).force.x, -8.99e237);
  close(forceOnCharge(charge(2, 1e-120, 0, 1), origin).force.x, 8.99e237);
  assert.match(validateConfiguration([{ ...origin, q: 1e200 }, charge(2, 1, 0, 1e200)]), /rango/);
});

test('finite fields survive extreme microcoulomb conversion and radial intermediates', () => {
  const cases = [
    { q: 1e308, x: 1e100, expected: 8.99e111 },
    { q: -1e-320, x: 1e-10, expected: (-1e-320 * 1e300) * 8.99e-277 },
  ];
  for (const { q, x, expected } of cases) {
    const field = calculateElectricField([charge(1, 0, 0, q)], { x, y: 0 });
    assert.ok(field.ok);
    close(field.total.x, expected);
    close(field.total.y, 0);
  }
  for (const q of [Infinity, NaN, 1]) {
    assert.deepEqual(calculateElectricField([charge(1, 0, 0, q)], { x: 1e-200, y: 0 }), { ok: false, reason: 'range' });
  }
  for (const value of ['', 'NaN', '-Infinity', '1e309', '1,2,3']) assert.equal(finiteNumber(value), null);
});
