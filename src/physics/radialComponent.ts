const MIN_NORMAL = 2 ** -1022;

export function isNormal(value: number) {
  return Number.isFinite(value) && Math.abs(value) >= MIN_NORMAL;
}

// Evalúa k · q₁ · q₂ · d/r³ sin formar productos o potencias fuera del rango.
export function radialComponent(scale: number, distance: number, delta: number, charge: number, otherCharge = 1) {
  if (delta === 0 || charge === 0 || otherCharge === 0) return 0;

  const exponent = Math.log2(scale) + Math.log2(Math.abs(charge)) + Math.log2(Math.abs(otherCharge)) +
    Math.log2(Math.abs(delta)) - 3 * Math.log2(distance);
  return Math.sign(delta) * Math.sign(charge) * Math.sign(otherCharge) * 2 ** exponent;
}
