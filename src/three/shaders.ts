/** GLSL for the neural field, the synapse lines, the backdrop and the project panels. */

// Ashima Arts 3D simplex noise (MIT) — compact form
const noise = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
`;

export const fieldVertex = /* glsl */ `
uniform float uTime;
uniform float uMorph;
uniform float uTurb;
uniform float uSize;
uniform float uPixelRatio;
uniform float uScatter;
uniform float uCluster;
uniform float uClusterMix;
uniform float uHelix;
uniform float uHelixMix;
uniform vec3 uPointer;
uniform float uPointerStrength;

attribute vec3 aFrom;
attribute vec3 aTo;
attribute float aSeed;
attribute float aCluster;

varying vec3 vColor;
varying float vAlpha;

${noise}

void main() {
  float d = aSeed * 0.35;
  float mm = smoothstep(d, d + 0.65, uMorph);
  vec3 pos = mix(aFrom, aTo, mm);

  // Dissolve mid-morph, plus a constant living shimmer.
  float turb = sin(mm * 3.14159265) * uTurb;
  vec3 np = pos * 0.42 + vec3(uTime * 0.07, uTime * 0.05, -uTime * 0.06);
  pos += vec3(snoise(np), snoise(np + 31.4), snoise(np + 73.1)) * (turb + 0.03);

  // Contact CTA: blow the monogram apart.
  pos += normalize(pos + vec3(0.0001)) * uScatter * (0.4 + aSeed * 2.6);

  vec4 world = modelMatrix * vec4(pos, 1.0);

  // Pointer repulsion in screen-ish space.
  vec3 toP = world.xyz - uPointer;
  float dist = length(toP.xy);
  float push = smoothstep(1.25, 0.0, dist) * uPointerStrength;
  world.xyz += normalize(toP + vec3(0.0, 0.0, 0.001)) * push * 0.55;

  vec4 mv = viewMatrix * world;
  gl_Position = projectionMatrix * mv;

  // Skills: light up the hovered cluster.
  float isC = 1.0 - step(0.5, abs(aCluster - uCluster));
  float hl = isC * uClusterMix;

  // Experience: a band of light climbs the helix with scroll.
  float band = smoothstep(0.55, 0.0, abs(pos.y - (uHelix * 7.2 - 3.6))) * uHelixMix;

  float size = uSize * (0.45 + aSeed * 0.95) * (1.0 + hl * 1.4 + band * 0.9);
  gl_PointSize = size * uPixelRatio * (9.0 / -mv.z);

  float depth = clamp((-mv.z - 4.0) / 9.0, 0.0, 1.0);
  // Ink on paper: deep teal up close, violet-indigo in the distance, accent sparks.
  vec3 teal = vec3(0.04, 0.42, 0.39);
  vec3 violet = vec3(0.33, 0.2, 0.78);
  vec3 accent = vec3(0.24, 0.21, 0.96);
  vColor = mix(teal, violet, clamp(depth + (aSeed - 0.5) * 0.5, 0.0, 1.0));
  vColor = mix(vColor, accent, max(hl, band));
  if (aSeed > 0.982) vColor = accent;

  vAlpha = clamp((0.42 + 0.5 * aSeed) * (1.0 - depth * 0.5) * (1.0 + hl * 1.2 + band * 1.0), 0.0, 0.95);
}
`;

export const fieldFragment = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float core = smoothstep(0.5, 0.0, d);
  float a = pow(core, 1.25) * vAlpha;
  gl_FragColor = vec4(pow(vColor, vec3(2.2)), a);
  #include <colorspace_fragment>
}
`;

export const lineVertex = /* glsl */ `
uniform float uTime;
attribute float aT;
attribute float aPhase;
varying float vPulse;
varying float vT;
void main() {
  vT = aT;
  float head = fract(uTime * 0.35 + aPhase);
  vPulse = exp(-pow((aT - head) * 6.0, 2.0));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const lineFragment = /* glsl */ `
uniform float uOpacity;
varying float vPulse;
varying float vT;
void main() {
  vec3 base = vec3(0.04, 0.42, 0.39);
  vec3 pulse = vec3(0.24, 0.21, 0.96);
  vec3 col = mix(base, pulse, vPulse);
  float a = (0.2 + vPulse * 0.75) * uOpacity;
  gl_FragColor = vec4(pow(col, vec3(2.2)), a);
  #include <colorspace_fragment>
}
`;

export const backdropVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.9999, 1.0);
}
`;

export const backdropFragment = /* glsl */ `
uniform float uTime;
uniform float uAspect;
uniform vec3 uTintA;
uniform vec3 uTintB;
varying vec2 vUv;
void main() {
  vec2 p = vUv - 0.5;
  p.x *= uAspect;
  vec2 a = vec2(0.42 + sin(uTime * 0.05) * 0.08, 0.16);
  vec2 b = vec2(-0.45, -0.28 + cos(uTime * 0.04) * 0.06);
  float ga = exp(-dot(p - a, p - a) * 3.2);
  float gb = exp(-dot(p - b, p - b) * 3.6);
  vec3 col = vec3(0.957, 0.949, 0.925);
  col = mix(col, uTintA, ga * 0.5);
  col = mix(col, uTintB, gb * 0.45);
  float vig = smoothstep(1.15, 0.35, length(p));
  col *= mix(0.93, 1.0, vig);
  gl_FragColor = vec4(pow(col, vec3(2.2)), 1.0);
  #include <colorspace_fragment>
}
`;

export const panelVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const panelFragment = /* glsl */ `
uniform vec3 uColor;
uniform float uTime;
uniform float uOpacity;
uniform float uFocus;
uniform sampler2D uMap;
uniform float uHasMap;
varying vec2 vUv;
void main() {
  vec2 uv = vUv;
  vec4 tex = texture2D(uMap, uv) * uHasMap;
  vec2 e = min(uv, 1.0 - uv);
  float edge = min(e.x * 1.6, e.y);
  float border = smoothstep(0.012, 0.0, edge);
  float glow = smoothstep(0.12, 0.0, edge) * 0.35;
  float scan = 0.5 + 0.5 * sin((uv.y * 140.0) - uTime * 4.0);
  float sweep = smoothstep(0.0, 0.08, 1.0 - abs(uv.y - fract(uTime * 0.22)) * 6.0) * 0.18;
  float grid = (step(0.985, fract(uv.x * 12.0)) + step(0.975, fract(uv.y * 8.0))) * 0.06;
  vec3 col = mix(vec3(1.0), uColor, clamp(border + glow * 0.35 + grid * 1.5 + sweep * 0.35 + scan * 0.015, 0.0, 1.0));
  col = mix(col, tex.rgb, tex.a);
  float a = clamp(0.58 + uFocus * 0.22 + border * 0.4 + tex.a, 0.0, 1.0) * uOpacity;
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}
`;
