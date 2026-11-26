export function drawAxes(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scale: number,
) {
  const centerX = width / 2;
  const centerY = height / 2;
  const palette = getComputedStyle(ctx.canvas);
  const background = ctx.createLinearGradient(0, 0, 0, height);
  background.addColorStop(0, '#ffffff');
  background.addColorStop(1, palette.getPropertyValue('--canvas').trim() || '#f7fafc');

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);

  // Cuadricula
  ctx.strokeStyle = palette.getPropertyValue('--grid').trim() || '#d9e2ec';
  ctx.lineWidth = 1;

  for (let x = centerX % scale; x <= width; x += scale) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  for (let y = centerY % scale; y <= height; y += scale) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Ejes X e Y
  ctx.strokeStyle = '#5b6b7a';
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(0, centerY);
  ctx.lineTo(width, centerY);
  ctx.moveTo(centerX, 0);
  ctx.lineTo(centerX, height);
  ctx.stroke();

  // Numeros de los ejes
  ctx.fillStyle = '#1f2933';
  ctx.font = 'bold 13px Arial';
  ctx.textAlign = 'center';

  for (let x = -8; x <= 8; x++) {
    if (x !== 0) {
      ctx.fillText(String(x), centerX + x * scale, centerY + 18);
    }
  }

  for (let y = -5; y <= 5; y++) {
    if (y !== 0) {
      ctx.fillText(String(y), centerX - 17, centerY - y * scale + 4);
    }
  }

  ctx.fillText('x (m)', width - 28, centerY - 12);
  ctx.fillText('y (m)', centerX + 28, 18);
}
