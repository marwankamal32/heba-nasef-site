import * as THREE from "three";
/** Top of the plinth: the sculpture stands here. */
export const STAGE_TOP = .85;
export const ROOM = 0x1b1917;

const radial = (stops: [number, string][]) => {
  const c = document.createElement("canvas"); c.width = c.height = 512; const g = c.getContext("2d")!, r = g.createRadialGradient(256, 256, 0, 256, 256, 256);
  stops.forEach(([o, col]) => r.addColorStop(o, col)); g.fillStyle = r; g.fillRect(0, 0, 512, 512); return new THREE.CanvasTexture(c);
};

/** A seamless gallery: one warm charcoal surface with no visible corner, lit by a single soft pool of light. */
export function buildWorld() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(ROOM);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: radial([[0, "#46413b"], [.3, "#312d29"], [.72, "#1f1c1a"], [1, "#1b1917"]]) })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(15, 11), new THREE.MeshBasicMaterial({ map: radial([[0, "rgba(120,108,94,.42)"], [.55, "rgba(70,62,54,.14)"], [1, "rgba(27,25,23,0)"]]), transparent: true, depthWrite: false })); glow.position.set(0, 3, -6); scene.add(glow);
  const matte = new THREE.MeshStandardMaterial({ color: 0x2b2825, roughness: .95 });
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.75, STAGE_TOP, 1.75), matte); plinth.position.y = STAGE_TOP / 2; scene.add(plinth);
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshBasicMaterial({ map: radial([[0, "rgba(8,6,5,.75)"], [.5, "rgba(8,6,5,.4)"], [1, "rgba(8,6,5,0)"]]), transparent: true, depthWrite: false })); contact.rotation.x = -Math.PI / 2; contact.position.y = .01; scene.add(contact);
  scene.add(new THREE.HemisphereLight(0xfff4e6, 0x151311, 1.15));
  const key = new THREE.DirectionalLight(0xfff0dd, 1.6); key.position.set(-3, 7, 4); scene.add(key);
  const tex = new THREE.TextureLoader().load("/img/sketch-light.webp"); tex.anisotropy = 8;
  const sketch = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.72), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false })); sketch.position.set(0, 3.85, -5.8); scene.add(sketch);
  return { scene, sketch };
}
