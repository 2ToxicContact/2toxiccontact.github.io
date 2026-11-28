/* =========================================================
   Fondo de veneno de la portada (WebGL, sin librerías).
   Ruido fractal con distorsión que sigue al ratón.
   Sin WebGL queda el fondo negro del CSS.
   ========================================================= */
(function () {
  const canvas = document.getElementById('venom');
  if (!canvas) return;
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const frag = `
    precision highp float;
    uniform vec2 r; uniform float t; uniform vec2 m;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n(vec2 p){
      vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
      return mix(mix(h(i), h(i+vec2(1.,0.)), f.x), mix(h(i+vec2(0.,1.)), h(i+1.), f.x), f.y);
    }
    float fbm(vec2 p){ float v = 0., a = .5; for(int i = 0; i < 5; i++){ v += a*n(p); p *= 2.03; a *= .5; } return v; }
    void main(){
      vec2 uv = gl_FragCoord.xy / r;
      vec2 p = (gl_FragCoord.xy - .5*r) / r.y;
      vec2 mm = (m - .5*r) / r.y;
      float d = length(p - mm);
      float s = 1.4;
      vec2 q = vec2(fbm(p*s + t*.035), fbm(p*s + vec2(5.2,1.3) - t*.03));
      vec2 w = vec2(fbm(p*s + 3.5*q + vec2(1.7,9.2) + t*.06), fbm(p*s + 3.5*q + vec2(8.3,2.8) - t*.05));
      float f = fbm(p*s + 3.8*w + .8*exp(-d*3.5));
      vec3 col = mix(vec3(.012,.018,.014), vec3(.035,.09,.03), smoothstep(.3,.68,f));
      col = mix(col, vec3(.40,.82,.18), smoothstep(.64,.9,f) * .6);
      col += vec3(.52,.96,.30) * pow(smoothstep(.75,1.,f), 3.) * .55;
      col *= 1. - .75*length(uv - vec2(.5, .5));
      gl_FragColor = vec4(col, 1.);
    }`;
  const vert = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }';

  function sh(type, src) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  }
  const vs = sh(gl.VERTEX_SHADER, vert), fs = sh(gl.FRAGMENT_SHADER, frag);
  if (!vs || !fs) return;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(prog, 'r'), uT = gl.getUniformLocation(prog, 't'), uM = gl.getUniformLocation(prog, 'm');

  const SCALE = .5; // media resolución: es un fondo difuso y así va fluido en cualquier equipo
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  function resize() {
    const b = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, b.width * SCALE | 0); canvas.height = Math.max(1, b.height * SCALE | 0);
    gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(uR, canvas.width, canvas.height);
    if (!mouse.x) { mouse.x = mouse.tx = canvas.width * .5; mouse.y = mouse.ty = canvas.height * .55; }
  }
  resize(); addEventListener('resize', resize);
  addEventListener('pointermove', (e) => {
    const b = canvas.getBoundingClientRect();
    mouse.tx = (e.clientX - b.left) * SCALE; mouse.ty = (b.height - (e.clientY - b.top)) * SCALE;
  }, { passive: true });

  const t0 = performance.now();
  function draw(now) {
    mouse.x += (mouse.tx - mouse.x) * .05; mouse.y += (mouse.ty - mouse.y) * .05;
    gl.uniform1f(uT, (now - t0) / 1000); gl.uniform2f(uM, mouse.x, mouse.y);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  if (reduced) return draw(t0 + 15000);
  let on = true, raf = 0;
  const loop = (now) => { if (!on) return; draw(now); raf = requestAnimationFrame(loop); };
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); } }).observe(canvas);
})();
