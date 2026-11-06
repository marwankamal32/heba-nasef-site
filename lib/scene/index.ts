import * as THREE from "three";
import { buildWorld, STAGE_TOP } from "./world";
import { loadPiece, type Sculpture } from "./sculpture";
import { CAMERA, FISH, isHold, SKETCH, ss, WINDOWS, type Piece } from "./timeline";

export async function createStage(canvas: HTMLCanvasElement, getProgress: () => number, getSide: () => number, onReady: () => void) {
  THREE.ColorManagement.enabled = false;
  const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
  const { scene, sketch } = buildWorld();
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 80);

  let width = 0;
  const layout = () => { // Height is only read when the width changes, so a phone's address bar can't resize the scene.
    if (innerWidth === width) return; width = innerWidth;
    const h = canvas.clientHeight; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, width < 760 ? 1.75 : 1.6)); renderer.setSize(width, h, false);
    camera.aspect = width / h; camera.fov = width < 760 ? 36 : 30; camera.updateProjectionMatrix();
  };
  layout(); addEventListener("resize", layout, { passive: true });

  const pieces: Partial<Record<Piece, Sculpture>> = {};
  const add = (n: Piece) => loadPiece(n, STAGE_TOP).then((s) => { pieces[n] = s; scene.add(s.group); });
  await add("fish"); // The fish opens the page.
  /*
   * The other works download only as the visitor scrolls towards them, one step ahead, so a phone that never
   * reaches the end of the story never downloads the heavy models. Each starts while the one before is on stage.
   */
  const LOAD_AT: [Piece, number][] = [["horse", .3], ["ghan", .55], ["scrap", .7]];
  const asked = new Set<Piece>();
  const fetchAhead = (p: number) => { for (const [n, at] of LOAD_AT) if (p >= at && !asked.has(n)) { asked.add(n); add(n).catch((e) => console.error(e)); } };

  let visible = true; const io = new IntersectionObserver((e) => { visible = e[0].isIntersecting; }); io.observe(canvas);
  const pos = new THREE.Vector3(), look = new THREE.Vector3(); let smooth = 0, last = performance.now() / 1000, raf = 0;
  // Horizontal drags turn the piece. Vertical movement stays with the page, so scrolling still works on phones.
  let yaw = 0, spinV = 0, dragging = false, lastX = 0, lastMove = 0;
  const down = (e: PointerEvent) => { if (!isHold(smooth)) return; dragging = true; lastX = e.clientX; spinV = 0; canvas.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => { if (!dragging) return; const dx = e.clientX - lastX; lastX = e.clientX; const d = dx * .009; yaw += d; spinV = d / Math.max(.008, (performance.now() - lastMove) / 1000); lastMove = performance.now(); };
  const up = () => { dragging = false; };
  canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);

  const frame = (ms: number) => {
    raf = requestAnimationFrame(frame); const t = ms / 1000, dt = Math.min(.05, t - last); last = t;
    smooth += (getProgress() - smooth) * (reduce ? 1 : Math.min(1, dt * 4)); fetchAhead(getProgress()); if (!visible) return; const p = smooth, side = getSide(), hold = isHold(p);
    let i = 0; while (i < CAMERA.length - 2 && p > CAMERA[i + 1][0]) i++;
    const a = CAMERA[i], b = CAMERA[i + 1], k = ss(a[0], b[0], p);
    for (let d = 0; d < 3; d++) { pos.setComponent(d, a[1 + d] + (b[1 + d] - a[1 + d]) * k); look.setComponent(d, a[4 + d] + (b[4 + d] - a[4 + d]) * k); }
    pos.x *= side; look.x *= side;
    if (width < 760) { pos.x *= .35; look.x = 0; pos.z *= 1.62; look.y += .85; pos.y += .35; }
    camera.position.copy(pos); camera.lookAt(look);

    if (!dragging) { yaw += spinV * dt; spinV *= Math.pow(.04, dt); if (!hold) { yaw += -yaw * Math.min(1, dt * 3); spinV = 0; } }
    canvas.style.cursor = dragging ? "grabbing" : (hold ? "grab" : "");
    const idle = reduce ? 0 : Math.sin(t * .3) * .03;
    for (const w of WINDOWS) {
      const q = pieces[w.name]; if (!q) continue;
      const show = p >= w.from && p < w.gone; q.group.visible = show; if (!show) continue;
      const u = q.uniforms, melt = ss(w.melt, w.gone, p);
      if (w.name === "fish") { u.uLump.value = Math.max(FISH.lump(p), melt); u.uPlaster.value = FISH.plaster(p) * (1 - ss(w.melt, w.melt + .02, p)); u.uReveal.value = FISH.reveal(p) * (1 - ss(w.melt, w.melt + .02, p)); }
      else { const f = ss(w.from + .004, w.formed, p); u.uLump.value = Math.min(1, 1 - f + melt); u.uReveal.value = ss(w.from + (w.formed - w.from) * .55, w.formed, p) * (1 - ss(w.melt, w.melt + .018, p)); }
      q.group.rotation.y = Math.sin(p * 11) * .22 + idle + yaw;
      q.mesh.updateMatrixWorld(); (u.uNm.value as THREE.Matrix3).getNormalMatrix(q.mesh.modelViewMatrix.multiplyMatrices(camera.matrixWorldInverse, q.mesh.matrixWorld));
    }
    const hung = SKETCH(p); sketch.visible = hung > .002; (sketch.material as THREE.MeshBasicMaterial).opacity = hung * .85;
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(frame); onReady();
  return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener("resize", layout); canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointercancel", up); renderer.dispose(); };
}
