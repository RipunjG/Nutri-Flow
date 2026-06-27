import { useEffect, useRef } from "react";
import * as THREE from "three";

const VERT = /* glsl */`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 1.0);
}
`;

// Domain-warped FBM aurora shader (Inigo Quilez technique)
const FRAG = /* glsl */`
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform vec2  uMouse;
uniform vec2  uResolution;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i),              hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0,1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

// 6-octave FBM with rotation to kill axis artifacts
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 rot = mat2(0.809, 0.588, -0.588, 0.809); // ~36 deg
  for (int i = 0; i < 6; i++) {
    v += a * noise(p);
    p = rot * p * 2.1 + vec2(1.7, 9.2);
    a *= 0.49;
  }
  return v;
}

void main() {
  vec2 uv = vUv * 2.4;
  uv.x *= uResolution.x / uResolution.y;

  float t     = uTime * 0.085;
  vec2 mouse  = (uMouse - 0.5) * 1.1;

  // Stage 1 — first-order domain warp
  vec2 q = vec2(
    fbm(uv + t),
    fbm(uv + vec2(1.7, 9.2) + t * 0.8)
  );

  // Stage 2 — second-order warp with mouse influence
  vec2 r = vec2(
    fbm(uv + 2.8 * q + mouse * 0.9 + vec2(1.7, 9.2) + t * 0.52),
    fbm(uv + 2.8 * q - mouse * 0.5 + vec2(8.3, 2.8) + t * 0.33)
  );

  // Final warp value
  float f = fbm(uv + 3.0 * r + t * 0.18);

  // ── Palette ──────────────────────────────────────────────
  // c0  deep navy-black
  // c1  dark indigo/violet
  // c2  emerald (#0ABF8A ≈ 0.039, 0.749, 0.541 — dimmed)
  // c3  electric blue (#3B82F6 ≈ 0.231, 0.510, 0.965 — dimmed)
  vec3 c0 = vec3(0.000, 0.007, 0.035);
  vec3 c1 = vec3(0.050, 0.020, 0.200);
  vec3 c2 = vec3(0.030, 0.380, 0.270);
  vec3 c3 = vec3(0.160, 0.370, 0.820);

  vec3 col = c0;
  col = mix(col, c1, smoothstep(0.00, 0.42, f));
  col = mix(col, c2, smoothstep(0.36, 0.68, f) * (1.0 - smoothstep(0.68, 0.95, f)));
  col = mix(col, c3, smoothstep(0.60, 0.92, f));

  // Blue haze from the first-order warp magnitude
  col += c3 * smoothstep(0.65, 1.0, length(q)) * 0.28;

  // Thin bright filaments at high f
  float fil = smoothstep(0.88, 1.0, f);
  col += vec3(0.12, 0.65, 0.55) * fil * 0.55;

  // ── Vignette — dark edges, warmer centre ─────────────────
  vec2 vc  = vUv - 0.5;
  float v2  = dot(vc * 1.55, vc * 1.55);
  float vig = smoothstep(0.0, 1.0, 1.0 - v2);
  col *= vig * 1.6 + 0.04;

  // ── Subtle film-grain for depth ──────────────────────────
  float grain = hash(vUv * 2200.0 + fract(uTime * 6.1)) * 0.016;
  col += grain * 0.45;

  // ── Tone-map + gamma ─────────────────────────────────────
  col  = col / (col + vec3(0.55));
  col  = pow(clamp(col, 0.0, 1.0), vec3(0.86));
  col *= 0.91;

  gl_FragColor = vec4(col, 1.0);
}
`;

export default function WebGLBackground() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    // Fullscreen orthographic scene — no perspective needed for 2D shader
    const scene  = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: false,
      powerPreference: "high-performance",
    });
    // Cap pixel ratio to save fill-rate on retina screens running a heavy FBM shader
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

    let w = el.clientWidth  || window.innerWidth;
    let h = el.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false); // false = don't touch CSS; we control that below

    const canvas = renderer.domElement;
    canvas.style.position = "absolute";
    canvas.style.inset    = "0";
    canvas.style.width    = "100%";
    canvas.style.height   = "100%";
    el.appendChild(canvas);

    const uniforms = {
      uTime:       { value: 0.0 },
      uMouse:      { value: new THREE.Vector2(0.5, 0.5) },
      uResolution: { value: new THREE.Vector2(w, h) },
    };

    const geo = new THREE.PlaneGeometry(2, 2);
    const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG });
    scene.add(new THREE.Mesh(geo, mat));

    // Smooth mouse
    const mouse = { tx: 0.5, ty: 0.5, cx: 0.5, cy: 0.5 };
    const onMouseMove = (e: MouseEvent) => {
      mouse.tx = e.clientX / window.innerWidth;
      mouse.ty = 1.0 - e.clientY / window.innerHeight;
    };
    window.addEventListener("mousemove", onMouseMove);

    // Animation loop
    const t0 = performance.now();
    let raf  = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      uniforms.uTime.value = (performance.now() - t0) * 0.001;
      // Lazy mouse smoothing (lerp factor keeps motion subtle while typing)
      mouse.cx += (mouse.tx - mouse.cx) * 0.035;
      mouse.cy += (mouse.ty - mouse.cy) * 0.035;
      uniforms.uMouse.value.set(mouse.cx, mouse.cy);
      renderer.render(scene, camera);
    };
    tick();

    // Responsive resize
    const onResize = () => {
      w = el.clientWidth  || window.innerWidth;
      h = el.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      uniforms.uResolution.value.set(w, h);
    };
    const obs = new ResizeObserver(onResize);
    obs.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMouseMove);
      obs.disconnect();
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      if (el.contains(canvas)) el.removeChild(canvas);
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden
      style={{ position: "absolute", inset: 0, zIndex: 0, overflow: "hidden" }}
    />
  );
}
