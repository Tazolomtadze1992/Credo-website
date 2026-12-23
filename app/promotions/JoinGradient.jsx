'use client';

// Credo's gradient, moving slowly, behind "შენი ლოგო" (promo-join.jsx). The main button's coral and rose, carried on to Credo blue.
// One flow: coral on one side, blue always on the other, and the side slowly turns. Straight from coral to blue the middle would be a dirty gray,
// so it goes through rose and plum, mixed in OKLab. White words lie on it: the bright coral stays in its far corner, and is left out on a phone's
// small picture, so nothing behind the words is lighter than the button. It is drawn at half size, 30 times a second, and only while on screen.
// Without WebGL the still gradient under it is seen (Cards.module.css, .empty); with reduced motion one frame is drawn and it stands.
import { useEffect, useRef } from 'react';
import s from './promo-join.module.css';

// Lightness, chroma, hue, as in globals.css
const COLOURS = {
  bright: [0.692, 0.192, 29.5], // --coral-500
  coral: [0.587, 0.19, 30], // --fill-action, its first colour
  rose: [0.56, 0.14, 14],
  plum: [0.52, 0.085, 345],
  blue: [0.508, 0.092, 232.09], // --blue-500
};
const START = 24, SPEED = 1, HOVER_SPEED = 2.6, FRAME = 1000 / 30;

const lab = ([l, c, h]) => `vec3(${[l, c * Math.cos(h * Math.PI / 180), c * Math.sin(h * Math.PI / 180)].map(v => v.toFixed(5)).join(',')})`;
const VERTEX = 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
const FRAGMENT = `precision highp float;varying vec2 v;uniform vec2 r;uniform float t;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 rgb(vec3 c){vec3 q=vec3(c.x+.3963377774*c.y+.2158037573*c.z,c.x-.1055613458*c.y-.0638541728*c.z,c.x-.0894841775*c.y-1.291485548*c.z);q=q*q*q;
vec3 l=vec3(4.0767416621*q.x-3.3077115913*q.y+.2309699292*q.z,-1.2684380046*q.x+2.6097574011*q.y-.3413193965*q.z,-.0041960863*q.x-.7034186147*q.y+1.707614701*q.z);
l=clamp(l,0.,1.);return mix(l*12.92,1.055*pow(l,vec3(1./2.4))-.055,step(.0031308,l));}
void main(){vec2 p=v*vec2(r.x/r.y,1.);
vec2 q=vec2(n(p*.9+vec2(t*.05,-t*.03)),n(p*.9+vec2(5.2-t*.04,1.3+t*.045)));
float f=n(p*.7+q*1.25+vec2(-t*.03,t*.024)),a=-.5+.5*sin(t*.09);
float d=dot(v-.5,vec2(cos(a),sin(a))),k=d+(f-.5)*.62+.05;
vec3 c=mix(${lab(COLOURS.coral)},${lab(COLOURS.rose)},smoothstep(-.14,.1,k));c=mix(c,${lab(COLOURS.plum)},smoothstep(.04,.24,k));c=mix(c,${lab(COLOURS.blue)},smoothstep(.14,.4,k));
c=mix(c,${lab(COLOURS.bright)},smoothstep(-.1,-.5,k)*smoothstep(-.18,-.42,d)*step(80.,r.x));
gl_FragColor=vec4(rgb(c)+(h(gl_FragCoord.xy+fract(t))-.5)/255.,1.);}`;

function start(box) {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return () => {};
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return () => {};
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(program, 0, 'a');
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'a'), 2, gl.FLOAT, false, 0, 0);
  const size = gl.getUniformLocation(program, 'r'), time = gl.getUniformLocation(program, 't');

  const calm = matchMedia('(prefers-reduced-motion: reduce)'), card = box.closest('a,button') ?? box;
  let frame = 0, last = 0, clock = START, speed = SPEED, seen = false, over = false;
  const draw = () => { gl.uniform1f(time, clock); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const tick = now => {
    frame = requestAnimationFrame(tick);
    const passed = now - last;
    if (passed < FRAME - 2) return;
    last = now;
    speed += ((over ? HOVER_SPEED : SPEED) - speed) * 0.08; // it picks up and slows down, it does not jump
    clock += Math.min(passed, 100) / 1000 * speed;
    draw();
  };
  const run = () => {
    cancelAnimationFrame(frame); frame = 0;
    if (seen && !calm.matches) { last = performance.now(); frame = requestAnimationFrame(tick); } else draw();
  };
  const fit = new ResizeObserver(() => {
    canvas.width = Math.max(1, Math.round(box.clientWidth / 2)); canvas.height = Math.max(1, Math.round(box.clientHeight / 2));
    gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(size, canvas.width, canvas.height); draw();
  });
  const look = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; run(); });
  const enter = e => { over = e.pointerType === 'mouse'; }, leave = () => { over = false; };
  const lost = e => { e.preventDefault(); cancelAnimationFrame(frame); canvas.remove(); };
  box.append(canvas); fit.observe(box); look.observe(box);
  calm.addEventListener('change', run); canvas.addEventListener('webglcontextlost', lost);
  card.addEventListener('pointerenter', enter); card.addEventListener('pointerleave', leave);
  return () => {
    cancelAnimationFrame(frame); fit.disconnect(); look.disconnect();
    calm.removeEventListener('change', run); canvas.removeEventListener('webglcontextlost', lost);
    card.removeEventListener('pointerenter', enter); card.removeEventListener('pointerleave', leave);
    canvas.remove(); gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
}

export default function JoinGradient() {
  const ref = useRef(null);
  useEffect(() => start(ref.current), []);
  return <span ref={ref} className={s.gradient} />;
}
