import * as THREE from 'three';
import type { Project } from '../data/profile';

const W = 1024;
const H = 648;

/**
 * Renders a project's title card into a CanvasTexture so the orbiting panels
 * carry real type inside WebGL (it blooms with the rest of the scene).
 * Redraws once the web fonts have loaded.
 */
export function makePanelTexture(project: Project): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const draw = () => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    const pad = 64;

    ctx.fillStyle = project.accent;
    ctx.font = '500 26px "JetBrains Mono Variable", "JetBrains Mono", monospace';
    ctx.textBaseline = 'top';
    ctx.fillText(`${project.index}  ·  ${project.category.toUpperCase()}`, pad, pad);

    ctx.fillStyle = '#0e1116';
    ctx.font = '700 98px "Unbounded Variable", "Unbounded", sans-serif';
    let title = project.shortTitle;
    while (ctx.measureText(title).width > W - pad * 2 && title.length > 4) title = title.slice(0, -1);
    ctx.fillText(title, pad - 4, pad + 70);

    ctx.fillStyle = '#525866';
    ctx.font = '400 28px "Inter Variable", "Inter", sans-serif';
    const tag = project.tagline.length > 58 ? `${project.tagline.slice(0, 57)}…` : project.tagline;
    ctx.fillText(tag, pad, pad + 200);

    const metrics = project.metrics.slice(0, 3);
    const colW = (W - pad * 2) / Math.max(3, metrics.length);
    metrics.forEach((m, i) => {
      const x = pad + i * colW;
      ctx.fillStyle = '#0e1116';
      ctx.font = '700 64px "Unbounded Variable", "Unbounded", sans-serif';
      ctx.fillText(`${m.prefix ?? ''}${m.value}${m.suffix ?? ''}`, x, H - pad - 120);
      ctx.fillStyle = project.accent;
      ctx.font = '500 22px "JetBrains Mono Variable", "JetBrains Mono", monospace';
      ctx.fillText(m.label.toUpperCase(), x, H - pad - 34);
    });
    tex.needsUpdate = true;
  };

  draw();
  if ("fonts" in document) {
    void Promise.all([
      document.fonts.load('700 98px "Unbounded Variable"'),
      document.fonts.load('500 26px "JetBrains Mono Variable"'),
      document.fonts.load('400 28px "Inter Variable"'),
    ])
      .catch(() => undefined)
      .then(draw);
  }
  return tex;
}
