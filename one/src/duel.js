// the wall behind the two men before a match: orange and blue with a white cut between them, dots like print, rays from behind each man. The hall shines through a little
import * as THREE from 'three';
export function duelBack(king) {
  const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), cut = y => W / 2 + (H / 2 - y) * .30;
  for (const [i, near, far, ray] of [[0, '#ff9a3d', '#e2520c', '#ffb765'], king ? [1, '#8c1f24', '#14090d', '#ffc93c'] : [1, '#4f8bff', '#1c43c4', '#7fb0ff']]) {
    g.save(); g.beginPath(); g.moveTo(i ? W : 0, 0); g.lineTo(cut(0), 0); g.lineTo(cut(H), H); g.lineTo(i ? W : 0, H); g.closePath(); g.clip(); const x = W * (i ? .84 : .16), y = H * .52, r = g.createRadialGradient(x, y, 20, x, y, W * .42); r.addColorStop(0, near); r.addColorStop(1, far); g.fillStyle = r; g.fillRect(0, 0, W, H);
    g.globalAlpha = .34; g.fillStyle = ray; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2 + .1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * W, y + Math.sin(a) * W); g.lineTo(x + Math.cos(a + .17) * W, y + Math.sin(a + .17) * W); g.fill(); }
    g.globalAlpha = .30; g.fillStyle = far; for (let v = 0; v < H / 13 + 1; v++) for (let u = 0; u < W / 13 + 1; u++) { const X = u * 13 + (v % 2) * 6.5, Y = v * 13, R = 5.4 * Math.max(0, 1 - Y / (H * .55)); if (R > .4) { g.beginPath(); g.arc(X, Y, R, 0, 7); g.fill(); } } g.restore();
  }
  g.lineCap = 'butt'; for (const [w, col] of [[30, '#2b1a4a'], [17, '#fffaf0']]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.moveTo(cut(-20), -20); g.lineTo(cut(H + 20), H + 20); g.stroke(); }
  const map = new THREE.CanvasTexture(c); map.generateMipmaps = false; map.minFilter = THREE.LinearFilter; const m = new THREE.MeshBasicMaterial({ map, transparent: true, opacity: .94, depthWrite: false, fog: false, toneMapped: false }), geo = new THREE.PlaneGeometry(1, 1), mesh = new THREE.Mesh(geo, m); mesh.renderOrder = 50;
  return { mesh, fit(D, fov, aspect, x, y, z) { const back = 1.5, h = 2 * (D + back) * Math.tan(fov * Math.PI / 360), top = y + h / 2 + .1; mesh.scale.set(h * aspect * 1.02, top, 1); mesh.position.set(x, top / 2, z - back); }, dispose() { map.dispose(); geo.dispose(); m.dispose(); } };
}
