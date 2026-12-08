(function(){const r=document.getElementById("venom");if(!r)return;const e=r.getContext("webgl",{antialias:!1,alpha:!1,powerPreference:"low-power"});if(!e)return;const x=matchMedia("(prefers-reduced-motion: reduce)").matches,A=`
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
    }`,b="attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }";function m(o,i){const a=e.createShader(o);return e.shaderSource(a,i),e.compileShader(a),e.getShaderParameter(a,e.COMPILE_STATUS)?a:null}const l=m(e.VERTEX_SHADER,b),v=m(e.FRAGMENT_SHADER,A);if(!l||!v)return;const n=e.createProgram();e.attachShader(n,l),e.attachShader(n,v),e.linkProgram(n),e.useProgram(n),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW);const h=e.getAttribLocation(n,"p");e.enableVertexAttribArray(h),e.vertexAttribPointer(h,2,e.FLOAT,!1,0,0);const w=e.getUniformLocation(n,"r"),y=e.getUniformLocation(n,"t"),R=e.getUniformLocation(n,"m"),c=.5,t={x:0,y:0,tx:0,ty:0};function u(){const o=r.getBoundingClientRect();r.width=Math.max(1,o.width*c|0),r.height=Math.max(1,o.height*c|0),e.viewport(0,0,r.width,r.height),e.uniform2f(w,r.width,r.height),t.x||(t.x=t.tx=r.width*.5,t.y=t.ty=r.height*.55)}u(),addEventListener("resize",u),addEventListener("pointermove",o=>{const i=r.getBoundingClientRect();t.tx=(o.clientX-i.left)*c,t.ty=(i.height-(o.clientY-i.top))*c},{passive:!0});const p=performance.now();function d(o){t.x+=(t.tx-t.x)*.05,t.y+=(t.ty-t.y)*.05,e.uniform1f(y,(o-p)/1e3),e.uniform2f(R,t.x,t.y),e.drawArrays(e.TRIANGLE_STRIP,0,4)}if(x)return d(p+15e3);let f=!0,s=0;const g=o=>{f&&(d(o),s=requestAnimationFrame(g))};new IntersectionObserver(([o])=>{f=o.isIntersecting,f&&(cancelAnimationFrame(s),s=requestAnimationFrame(g))}).observe(r)})();
