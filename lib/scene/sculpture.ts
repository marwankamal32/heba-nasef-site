import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import type { Piece } from "./timeline";

const noise = `float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return .5*n3(p)+.3*n3(p*2.2)+.2*n3(p*4.7);}`;

const vertex = `attribute float aCav;uniform float uLump,uLR;uniform vec3 uC;uniform mat3 uNm;varying vec3 vL,vN,vP,vD,vLN;varying vec2 vUv;varying float vCav;${noise}
void main(){vUv=uv;vCav=aCav;vec3 d=normalize(position-uC+vec3(.0001));float rr=.84+(fbm(d*1.5+3.)-.5)*.34;vec3 l=uC+d*uLR*rr;vec3 up0=abs(d.y)<.9?vec3(0,1,0):vec3(1,0,0),t1=normalize(cross(up0,d)),t2=cross(d,t1);float e=.06;vec3 d1=normalize(d+t1*e),d2=normalize(d+t2*e);vec3 p1=d1*(.84+(fbm(d1*1.5+3.)-.5)*.34),p2=d2*(.84+(fbm(d2*1.5+3.)-.5)*.34),p0=d*rr;vec3 ln=normalize(cross(p1-p0,p2-p0));if(dot(ln,d)<0.)ln=-ln;vLN=uNm*ln;vD=d;vec3 p=mix(position,l,uLump);vL=position;vN=normal;vec4 mv=modelViewMatrix*vec4(p,1.);vP=mv.xyz;gl_Position=projectionMatrix*mv;}`;

/* uKind: 0 fish patina, .4 wood (both project the photo), 1 clay on marble, 2 scrap (own textures). */
const fragment = `precision highp float;uniform sampler2D uPhoto,uMask;uniform vec4 uBox;uniform vec3 uMn,uSz;uniform mat3 uNm;uniform float uKind,uBaseY,uPlaster,uReveal,uLump,uBack,uCavK,uDet;varying vec3 vL,vN,vP,vD,vLN;varying vec2 vUv;varying float vCav;${noise}
void main(){vec3 dn=normalize(cross(dFdx(vP),dFdy(vP)));vec3 n=normalize(mix(mix(normalize(uNm*vN),dn,uKind>.2&&uKind<.6?.3:.08),normalize(vLN),smoothstep(.15,.85,uLump)));vec3 q=(vL-uMn)/uSz;vec3 sp0=mix(vL,vD*1.4,step(.5,uLump));float m9=fbm(sp0*7.),fine=n3(sp0*60.);vec3 on=normalize(vN);vec3 col;
if(uKind<.5){vec2 wn=vec2(n3(vL*8.),n3(vL*8.+5.))-.5;vec2 uv=uBox.xy+q.xy*(uBox.zw-uBox.xy);float mk=texture2D(uMask,uv).r,fw=smoothstep(.2,.62,abs(on.z)),dz=abs(q.z-.5)*2.;float det=mk*fw*(1.-smoothstep(.72,1.,dz)*.6);if(on.z<0.)det*=uBack;det*=uDet;
vec3 ph=texture2D(uPhoto,uv).rgb,lo=texture2D(uPhoto,uv+wn*.06,uKind<.2?4.5:6.).rgb,fb;if(uKind<.2){float k=fbm(vL*5.+9.);vec3 pat=mix(vec3(.07,.32,.27),vec3(.5,.31,.16),smoothstep(.42,.68,k));pat=mix(pat,vec3(.13,.45,.36),smoothstep(.55,.8,m9)*.6);fb=mix(lo,pat,.28+.14*(1.-fw));}else{float g=sin(vL.x*95.+vL.z*70.+fbm(vL*vec3(5.,.8,5.))*22.),f2=n3(vL*vec3(150.,14.,150.));fb=mix(lo,vec3(.78,.53,.27),.45)*(.82+.1*g+.14*f2);}col=mix(fb,ph,det);}else if(uKind<1.5){float v=fbm(vL*9.)-.5,v2=n3(vL*40.)-.5;col=vec3(.35,.18,.105)*(1.+v*.16+v2*.05);}else{col=texture2D(uPhoto,vUv).rgb;}
float base=step(vL.y,uBaseY);if(uKind<.75){float g=sin(vL.x*34.+fbm(vL*vec3(2.,6.,2.))*9.);col=mix(col,mix(vec3(.12,.055,.04),vec3(.17,.085,.055),g*.5+.5),base);}else if(uKind<1.5){col=mix(col,mix(vec3(.6,.59,.56),vec3(.42,.41,.39),smoothstep(.35,.7,fbm(vL*18.))),base);}
vec3 clay=mix(vec3(.46,.26,.17),vec3(.62,.38,.26),smoothstep(.3,.72,m9)),pl=vec3(.97,.95,.9)-(m9-.5)*.1;float bump=(m9-.5)*.42+(fine-.5)*.07;vec3 N=normalize(n+vec3(bump*.3,bump*.26,0.)*(1.-uReveal));
vec3 L=normalize(vec3(-.45,.8,.6));float dif=max(dot(N,L),0.),amb=.5+.22*N.y;vec3 V=normalize(-vP);float sp=pow(max(dot(reflect(-L,N),V),0.),24.),rim=pow(1.-max(N.z,0.),3.);
vec3 lit=mix(clay,pl*.9,uPlaster)*mix(clamp(1.-vCav*max(uCavK,.8),.35,1.2),1.,smoothstep(.1,.6,uLump))*(amb+dif*.8)+sp*.1*(1.-uPlaster*.5)+rim*.08;float back=on.z<0.&&uKind>1.5?1.45:1.,ex=uKind>1.5?2.1:1.;if(uKind>.5&&uKind<1.5){col=pow(col,vec3(.62))*vec3(1.2,1.04,.92);}float cv=clamp(1.-vCav*uCavK,.3,1.22);vec3 ph2=col*cv*back*ex*(.8+dif*.5)+sp*.1;
float sw=uReveal*1.5-.25,qq=q.y*.55+fbm(vL*4.)*.45,rv=smoothstep(qq-.08,qq+.08,sw);if(uReveal>.998)rv=1.;gl_FragColor=vec4(mix(lit,ph2,rv),1.);}`;

const tex = (src: string) => new Promise<THREE.Texture>((res, rej) => new THREE.TextureLoader().load(src, (t) => {
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; res(t);
}, undefined, rej));

export type Sculpture = { group: THREE.Group; mesh: THREE.Mesh; uniforms: Record<string, THREE.IUniform>; height: number };
/* det: how much of the photo's fine detail is painted on. The seahorse takes only its colours, so a painted eye never lands beside the carved one. */
type Config = { kind: number; base: number; height: number; cav: number; back?: number; det?: number; photo?: { src: string; mask: string; box: [number, number, number, number] } };
export const PIECES: Record<Piece, Config> = {
  fish: { kind: 0, base: .135, height: 2.5, cav: .9, back: 1, photo: { src: "/img/fish-photo.webp", mask: "/img/fish-mask.webp", box: [.07715, .0663, .92285, .9343] } },
  horse: { kind: .4, base: .105, height: 2.45, cav: 2.4, back: .9, det: 0, photo: { src: "/img/horse-photo.webp", mask: "/img/horse-mask.webp", box: [0.27245, 0.06450, 0.72815, 0.93490] } },
  ghan: { kind: 1, base: .118, height: 2.9, cav: 1.6 },
  scrap: { kind: 2, base: -1, height: 2.85, cav: .4 },
};

const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);

export async function loadPiece(name: Piece, stageTop: number): Promise<Sculpture> {
  const cfg = PIECES[name], gltf = await loader.loadAsync(`/models/${name}.glb`);
  let source: THREE.Mesh | undefined;
  gltf.scene.updateWorldMatrix(true, true);
  gltf.scene.traverse((o) => { if (!source && (o as THREE.Mesh).isMesh) source = o as THREE.Mesh; });
  if (!source) throw new Error(`${name} model has no mesh`);
  // Quantized attributes are baked to floats so shader space is the model's real space.
  const src = source.geometry, pa = src.attributes.position, P = new Float32Array(pa.count * 3), v = new THREE.Vector3(), uvA = src.attributes.uv, U = new Float32Array(pa.count * 2);
  for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i).applyMatrix4(source.matrixWorld); P.set([v.x, v.y, v.z], i * 3); if (uvA) U.set([uvA.getX(i), uvA.getY(i)], i * 2); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(P, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(U, 2)); geo.setIndex(src.index); geo.computeVertexNormals(); geo.computeBoundingBox();
  // Bake how hollow each point is, so carved lines stay sharp from every side, whatever the light does.
  { const nor = geo.attributes.normal.array as Float32Array, ix = geo.index!.array, sum = new Float32Array(pa.count), cnt = new Uint16Array(pa.count);
    const edge = (a: number, b: number) => { const dx = P[b * 3] - P[a * 3], dy = P[b * 3 + 1] - P[a * 3 + 1], dz = P[b * 3 + 2] - P[a * 3 + 2], l = Math.hypot(dx, dy, dz) + 1e-6; sum[a] += (nor[a * 3] * dx + nor[a * 3 + 1] * dy + nor[a * 3 + 2] * dz) / l; cnt[a]++; };
    for (let t = 0; t < ix.length; t += 3) { const a = ix[t], b = ix[t + 1], d = ix[t + 2]; edge(a, b); edge(a, d); edge(b, a); edge(b, d); edge(d, a); edge(d, b); }
    for (let i = 0; i < pa.count; i++) sum[i] /= Math.max(1, cnt[i]);
    geo.setAttribute("aCav", new THREE.BufferAttribute(sum, 1)); }
  const bb = geo.boundingBox!, sz = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3());
  let photo: THREE.Texture, mask: THREE.Texture;
  if (cfg.photo) { [photo, mask] = await Promise.all([tex(cfg.photo.src), tex(cfg.photo.mask)]); }
  else {
    // Al-Ghanima is coloured entirely in the shader, so its model ships without a texture.
    const blank = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); blank.needsUpdate = true;
    photo = mask = (source.material as THREE.MeshStandardMaterial).map ?? blank;
  }
  // Same lump in world space for every piece, so one work can hand over to the next unnoticed.
  const lumpR = 1.02 * sz.y / cfg.height;
  const uniforms: Record<string, THREE.IUniform> = {
    uPhoto: { value: photo }, uMask: { value: mask }, uBox: { value: new THREE.Vector4(...(cfg.photo?.box ?? [0, 0, 1, 1])) }, uKind: { value: cfg.kind },
    uMn: { value: bb.min.clone() }, uSz: { value: sz }, uBaseY: { value: bb.min.y + sz.y * cfg.base }, uPlaster: { value: 0 }, uReveal: { value: 0 }, uLump: { value: 1 }, uBack: { value: cfg.back ?? 1 }, uDet: { value: cfg.det ?? 1 }, uCavK: { value: cfg.cav },
    uC: { value: new THREE.Vector3(c.x, bb.min.y + lumpR * .8, c.z) }, uLR: { value: lumpR }, uNm: { value: new THREE.Matrix3() },
  };
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms, side: THREE.DoubleSide }));
  const s = cfg.height / sz.y; mesh.scale.setScalar(s); mesh.position.set(-c.x * s, -bb.min.y * s, -c.z * s); mesh.frustumCulled = false;
  const group = new THREE.Group(); group.position.y = stageTop; group.add(mesh); group.visible = false;
  return { group, mesh, uniforms, height: cfg.height };
}
