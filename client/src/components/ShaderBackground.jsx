import { useEffect, useRef } from 'react';

const VERTEX = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;
const FRAGMENT = `
precision mediump float;
uniform vec2 res;
uniform float t;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.0; a *= 0.5; }
  return v;
}
void main(){
  vec2 uv = gl_FragCoord.xy / res;
  vec2 p = uv * vec2(res.x / res.y, 1.0) * 1.6;
  vec2 q = vec2(fbm(p + t * 0.025), fbm(p + vec2(5.2, 1.3) - t * 0.018));
  float n = fbm(p + 2.0 * q);
  vec3 color = vec3(1.0, 0.941, 0.953);
  color = mix(color, vec3(1.0, 0.85, 0.89), smoothstep(0.25, 0.65, n));
  color = mix(color, vec3(1.0, 0.73, 0.79), smoothstep(0.5, 0.85, n) * 0.7);
  float sheen = pow(smoothstep(0.55, 0.9, q.x * n * 1.7), 3.0);
  color = mix(color, vec3(1.0, 0.459, 0.561), sheen * 0.2);
  color = mix(color, vec3(1.0, 0.97, 0.975), smoothstep(0.55, 0.9, q.y) * 0.5);
  color += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
  gl_FragColor = vec4(color, 1.0);
}`;

export default function ShaderBackground() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
    if (!gl) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let last = 0;
    let program;
    let buffer;
    let resLocation;
    let timeLocation;

    const draw = (ms) => {
      gl.uniform1f(timeLocation, ms / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (ms) => {
      if (ms - last > 33) { draw(ms); last = ms; }
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      if (reduced.matches) draw(0);
      else if (!document.hidden) frame = requestAnimationFrame(loop);
    };
    const resize = () => {
      canvas.width = Math.ceil(window.innerWidth / 2);
      canvas.height = Math.ceil(window.innerHeight / 2);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(resLocation, canvas.width, canvas.height);
      draw(last);
    };
    const setup = () => {
      program = gl.createProgram();
      [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([type, source]) => {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
      });
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
      gl.useProgram(program);
      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const position = gl.getAttribLocation(program, 'p');
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      resLocation = gl.getUniformLocation(program, 'res');
      timeLocation = gl.getUniformLocation(program, 't');
      resize();
      start();
    };
    const lost = (event) => { event.preventDefault(); cancelAnimationFrame(frame); };

    setup();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', start);
    reduced.addEventListener('change', start);
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', setup);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', start);
      reduced.removeEventListener('change', start);
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', setup);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 h-full w-full" />;
}
