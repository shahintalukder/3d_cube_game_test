import * as THREE from 'three';

export const CUBE_PALETTE = {
  2: { bg: '#facc15', light: '#fde047', dark: '#ca8a04', text: '#ffffff' },
  4: { bg: '#38bdf8', light: '#7dd3fc', dark: '#0284c7', text: '#ffffff' },
  8: { bg: '#ef4444', light: '#f87171', dark: '#b91c1c', text: '#ffffff' },
  16: { bg: '#65a30d', light: '#84cc16', dark: '#3f6212', text: '#ffffff' },
  32: { bg: '#374151', light: '#6b7280', dark: '#1f2937', text: '#ffffff' },
  64: { bg: '#c026d3', light: '#e879f9', dark: '#86198f', text: '#ffffff' },
  128: { bg: '#4f46e5', light: '#818cf8', dark: '#3730a3', text: '#ffffff' },
  256: { bg: '#dc2626', light: '#f87171', dark: '#991b1b', text: '#ffffff' },
  512: { bg: '#15803d', light: '#22c55e', dark: '#14532d', text: '#ffffff' },
  1024: { bg: '#b45309', light: '#f59e0b', dark: '#78350f', text: '#ffffff' },
  2048: { bg: '#7c3aed', light: '#a78bfa', dark: '#4c1d95', text: '#ffffff' },
  4096: { bg: '#0d9488', light: '#2dd4bf', dark: '#115e59', text: '#ffffff' },
  8192: { bg: '#db2777', light: '#f472b6', dark: '#831843', text: '#ffffff' },
  16384: { bg: '#ea580c', light: '#fb923c', dark: '#9a3412', text: '#ffffff' },
};

const textureCache = new Map();
let woodTextureCache = null;

export function getCubeStyle(value) {
  if (CUBE_PALETTE[value]) return CUBE_PALETTE[value];
  const keys = Object.keys(CUBE_PALETTE).map(Number);
  const idx = Math.floor(Math.log2(Math.max(2, value))) % keys.length;
  return CUBE_PALETTE[keys[idx]];
}

export function getCubeColor(value) {
  return getCubeStyle(value).bg;
}

function drawRoundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function getCubeTexture(value) {
  if (textureCache.has(value)) {
    return textureCache.get(value);
  }

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const style = getCubeStyle(value);

  // Rich candy-like diagonal gradient base
  const bgGrad = ctx.createLinearGradient(0, 0, size, size);
  bgGrad.addColorStop(0, style.light);
  bgGrad.addColorStop(0.45, style.bg);
  bgGrad.addColorStop(1, style.dark);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, size, size);

  // Subtle dark outer bevel vignette
  const vignette = ctx.createRadialGradient(
    size * 0.5,
    size * 0.45,
    size * 0.2,
    size * 0.5,
    size * 0.5,
    size * 0.72
  );
  vignette.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
  vignette.addColorStop(0.75, 'rgba(0, 0, 0, 0)');
  vignette.addColorStop(1, 'rgba(0, 0, 0, 0.24)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, size, size);

  // Glossy inner rounded border frame
  const pad = 34;
  drawRoundedRect(ctx, pad, pad, size - pad * 2, size - pad * 2, 64);
  const innerGrad = ctx.createLinearGradient(0, pad, 0, size - pad);
  innerGrad.addColorStop(0, 'rgba(255, 255, 255, 0.24)');
  innerGrad.addColorStop(0.45, 'rgba(255, 255, 255, 0.03)');
  innerGrad.addColorStop(1, 'rgba(0, 0, 0, 0.14)');
  ctx.fillStyle = innerGrad;
  ctx.fill();

  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
  ctx.stroke();

  // Soft glossy specular sheen near the top edge
  ctx.save();
  drawRoundedRect(ctx, pad + 14, pad + 12, size - (pad + 14) * 2, 130, 50);
  const sheen = ctx.createLinearGradient(0, pad + 12, 0, pad + 142);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.30)');
  sheen.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
  ctx.fillStyle = sheen;
  ctx.fill();
  ctx.restore();

  // Crisp bold white centered number
  const label = String(value);
  const digits = label.length;
  const fontSize =
    digits === 1 ? 255 : digits === 2 ? 210 : digits === 3 ? 162 : digits === 4 ? 128 : 102;

  ctx.font = `900 ${fontSize}px "Fredoka", "Nunito", "Arial Rounded MT Bold", "Arial Black", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Crisp subtle drop shadow so light cubes (like Yellow 2) pop cleanly
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.38)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 8;

  ctx.lineWidth = digits >= 4 ? 10 : 12;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.24)';
  ctx.strokeText(label, size / 2, size / 2 + 10);

  ctx.fillStyle = style.text;
  ctx.fillText(label, size / 2, size / 2 + 10);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;

  textureCache.set(value, texture);
  return texture;
}

export function getWoodTexture() {
  if (woodTextureCache) return woodTextureCache;

  const w = 512;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Warm honey light-wood base (#f6c478)
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, '#eab260');
  grad.addColorStop(0.14, '#f6c478');
  grad.addColorStop(0.5, '#fad28c');
  grad.addColorStop(0.86, '#f6c478');
  grad.addColorStop(1, '#e8ae5b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle vertical wood planks & grain streaks
  for (let i = 0; i < 65; i++) {
    const x = (i / 65) * w + Math.sin(i * 3.1) * 4;
    const width = 2 + (i % 5) * 2.2;
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(180, 108, 28, 0.045)' : 'rgba(255, 244, 210, 0.06)';
    ctx.fillRect(x, 0, width, h);
  }

  // Soft curved wood grain lines
  ctx.strokeStyle = 'rgba(161, 98, 7, 0.06)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 18; i++) {
    const baseX = (i / 18) * w;
    ctx.beginPath();
    ctx.moveTo(baseX, 0);
    ctx.bezierCurveTo(
      baseX + Math.sin(i) * 18,
      h * 0.33,
      baseX - Math.cos(i) * 18,
      h * 0.66,
      baseX + Math.sin(i * 2) * 10,
      h
    );
    ctx.stroke();
  }

  // Subtle top/bottom ambient darkening inside the tray
  const depthGrad = ctx.createLinearGradient(0, 0, 0, h);
  depthGrad.addColorStop(0, 'rgba(120, 62, 10, 0.16)');
  depthGrad.addColorStop(0.08, 'rgba(120, 62, 10, 0)');
  depthGrad.addColorStop(0.92, 'rgba(120, 62, 10, 0)');
  depthGrad.addColorStop(1, 'rgba(120, 62, 10, 0.14)');
  ctx.fillStyle = depthGrad;
  ctx.fillRect(0, 0, w, h);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;

  woodTextureCache = texture;
  return texture;
}
