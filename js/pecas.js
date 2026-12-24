// Monta tudo a partir de blocos: junta várias peças em uma malha só (leve para tablet).
import * as T from '../lib/three.module.min.js';
export { T };

// ── Material único do jogo: luz calculada por vértice, sem texturas e sem sombra em tempo real.
//    É o que deixa o jogo leve em tablet simples. ──
export const luz = { solCor: { value: new T.Color() }, ceuCor: { value: new T.Color() }, chaoCor: { value: new T.Color() }, nevoa: { value: new T.Color() }, nevoaA: { value: 46 }, nevoaB: { value: 130 } };
const VS = `
uniform vec3 solCor, ceuCor, chaoCor, nevoa, tinta, brilho; uniform float nevoaA, nevoaB; varying vec3 vCor;
void main() {
  vec4 p = vec4(position, 1.); vec3 n = normal, c = tinta;
  #ifdef USE_COLOR
    c *= color;
  #endif
  #ifdef USE_INSTANCING
    p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
  #endif
  #ifdef USE_INSTANCING_COLOR
    c *= instanceColor;
  #endif
  vec4 v = modelViewMatrix * p; n = normalize(mat3(modelMatrix) * n);
  vec3 l = mix(chaoCor, ceuCor, n.y * .5 + .5) + solCor * max(dot(n, vec3(.3667, .8149, .4482)), 0.);
  c = pow(clamp(c * l + brilho, 0., 1.), vec3(.4545));
  vCor = mix(c, nevoa, smoothstep(nevoaA, nevoaB, -v.z)); gl_Position = projectionMatrix * v;
}`, FS = 'varying vec3 vCor; void main() { gl_FragColor = vec4(vCor, 1.); }';
const faz = (tinta, brilho, vertexColors) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, vertexColors, uniforms: { ...luz, tinta: { value: new T.Color(tinta) }, brilho: { value: new T.Color(brilho) } } });
export const material = faz('#ffffff', '#000000', true);
export const materialCor = (cor, brilho = '#000000') => faz(cor, brilho, false);
export const materialSombra = new T.MeshBasicMaterial({ color: '#12301a', transparent: true, opacity: .24, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });

const base = {};
function chanfrada() { // cubo de quina cortada (44 triângulos): a luz suave faz parecer arredondado
  const pos = [], nor = [], S = [-1, 1], tri = (...v) => { const [a, b, c] = v, u = b[0].map((q, i) => q * 2 + b[1][i] * .5 - a[0][i] * 2 - a[1][i] * .5), w = c[0].map((q, i) => q * 2 + c[1][i] * .5 - a[0][i] * 2 - a[1][i] * .5), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], m = a[0].map((q, i) => q + b[0][i] + c[0][i]), ok = n[0] * m[0] + n[1] * m[1] + n[2] * m[2] > 0; for (const [q, f] of ok ? [a, b, c] : [a, c, b]) { pos.push(...q); nor.push(...f); } };
  const V = (c, e) => [c, [0, 1, 2].map(i => i === e ? c[e] : 0)], quad = (a, b, c, d) => { tri(a, b, c); tri(b, c, d); };
  for (let e = 0; e < 3; e++) { const f = (e + 1) % 3, g = (e + 2) % 3, C = (x, y, z) => { const c = [0, 0, 0]; c[e] = x; c[f] = y; c[g] = z; return c; };
    for (const s of S) quad(V(C(s, -1, -1), e), V(C(s, 1, -1), e), V(C(s, -1, 1), e), V(C(s, 1, 1), e));
    for (const s of S) for (const t of S) quad(V(C(-1, s, t), f), V(C(-1, s, t), g), V(C(1, s, t), f), V(C(1, s, t), g)); }
  for (const x of S) for (const y of S) for (const z of S) tri(V([x, y, z], 0), V([x, y, z], 1), V([x, y, z], 2));
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); return g;
}
function molde(tipo) {
  if (base[tipo]) return base[tipo];
  let g;
  if (tipo === 'caixa') g = new T.BoxGeometry(1, 1, 1);
  else if (tipo === 'redonda') return base[tipo] = chanfrada();
  else if (tipo === 'topo') { g = new T.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); }
  else if (tipo === 'disco') { g = new T.CircleGeometry(.5, 14); g.rotateX(-Math.PI / 2); }
  else if (tipo === 'cone') g = new T.ConeGeometry(.5, 1, 8, 1);
  else if (tipo === 'espeto') g = new T.ConeGeometry(.5, 1, 4, 1);
  else if (tipo === 'cil') g = new T.CylinderGeometry(.5, .5, 1, 16);
  else if (tipo === 'cilp') g = new T.CylinderGeometry(.5, .5, 1, 7);
  else if (tipo === 'bola') g = new T.SphereGeometry(.5, 10, 7);
  else if (tipo === 'bolap') g = new T.SphereGeometry(.5, 6, 4);
  else if (tipo === 'anel') g = new T.TorusGeometry(.5, .09, 4, 12);
  return base[tipo] = g.index ? g.toNonIndexed() : g;
}
// peças pequenas usam moldes mais simples: ninguém vê a diferença e o tablet agradece
const simples = ([t, s]) => { const m = Math.max(...s), k = Math.min(...s); return t === 'redonda' ? (m < .34 || k < .1 ? 'caixa' : t) : t === 'cil' && m < .75 ? 'cilp' : t === 'bola' && m < .34 ? 'bolap' : t; };
const cor = new T.Color(), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), n3 = new T.Matrix3();
const v = new T.Vector3(), n = new T.Vector3(), P = new T.Vector3(), UM = new T.Vector3(1, 1, 1), S = new T.Vector3();

// peça = [tipo, [larg, alt, prof], [x, y, z], cor, [rx, ry, rz], raio]
export function junta(pecas) {
  let total = 0;
  for (const p of pecas) total += molde(simples(p)).attributes.position.count;
  const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), col = new Float32Array(total * 3);
  let o = 0;
  for (const pc of pecas) {
    const [, s, p, c, r, raio] = pc, tipo = simples(pc);
    const g = molde(tipo), gp = g.attributes.position, gn = g.attributes.normal;
    e.set(...(r || [0, 0, 0])); q.setFromEuler(e); P.set(...p); cor.set(c);
    const red = tipo === 'redonda';
    S.set(...s); m4.compose(P, q, red ? UM : S); n3.getNormalMatrix(m4);
    const R = Math.min(raio ?? .12, s[0] / 2, s[1] / 2, s[2] / 2);
    for (let i = 0; i < gp.count; i++, o += 3) {
      v.fromBufferAttribute(gp, i); n.fromBufferAttribute(gn, i);
      if (red) {
        const k = R * .42, X = s[0] / 2, Y = s[1] / 2, Z = s[2] / 2, f = Math.abs(n.x) > .5 ? 0 : Math.abs(n.y) > .5 ? 1 : 2;
        v.set(v.x * (f === 0 ? X : X - k * 1.35), v.y * (f === 1 ? Y : Y - k * 1.35), v.z * (f === 2 ? Z : Z - k * 1.35));
      }
      v.applyMatrix4(m4); n.applyMatrix3(n3).normalize();
      pos[o] = v.x; pos[o + 1] = v.y; pos[o + 2] = v.z;
      nor[o] = n.x; nor[o + 1] = n.y; nor[o + 2] = n.z;
      col[o] = cor.r; col[o + 1] = cor.g; col[o + 2] = cor.b;
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.BufferAttribute(nor, 3));
  g.setAttribute('color', new T.BufferAttribute(col, 3));
  return g;
}
export function malha(pecas, sombra = true, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(junta(pecas), material);
  m.position.set(x, y, z);
  return m;
}
// malha grande dividida em quadras: o que está fora da tela nem é desenhado
export function malhas(pecas, lado = 14) { const q = new Map(); for (const p of pecas) { const k = Math.round(p[2][0] / lado) + ',' + Math.round(p[2][2] / lado); q.has(k) ? q.get(k).push(p) : q.set(k, [p]); } return grupo(...[...q.values()].map(l => malha(l))); }
export const limpa = g => { g.traverse(o => o.geometry?.dispose()); g.clear(); };
export const grupo = (...f) => { const g = new T.Group(); if (f.length) g.add(...f); return g; };
export const mistura = (a, b, t) => a + (b - a) * t;
export const limita = (x, a, b) => Math.max(a, Math.min(b, x));
// aproximação suave independente do fps
export const rumo = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export function giro(a, b, k, dt) {
  let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2;
  return a + d * (1 - Math.exp(-k * dt));
}
export function sorteio(semente) { // números "aleatórios" que se repetem para a mesma semente
  let a = semente >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
