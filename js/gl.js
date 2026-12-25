'use strict';
// The renderer. The game paints four plain canvases (far scenery, near scenery, a light map
// and glows); this file lights them, adds the sky, water, bloom and light rays on the GPU.
const VERT = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;

const SKY = `float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+vec2(7.1,3.3); a*=.5; } return s; }
vec3 grad(vec3 a,vec3 b,vec3 c,float y){ return y<.45?mix(c,b,smoothstep(0.,.45,y)):mix(b,a,smoothstep(.45,1.,y)); }
vec3 sky(vec2 u){
  float asp=res.x/res.y; vec2 p=vec2(u.x*asp,u.y); float y=clamp((u.y-.2)/.8,0.,1.);
  vec3 ng=grad(vec3(.025,.035,.15),vec3(.12,.13,.40),vec3(.46,.27,.56),y);
  vec3 mg=grad(vec3(.12,.16,.44),vec3(.62,.32,.56),vec3(1.,.58,.42),y);
  vec3 dg=grad(vec3(.12,.42,.86),vec3(.42,.74,.96),vec3(1.,.84,.60),y);
  vec3 c=dawn<.55?mix(ng,mg,smoothstep(.12,.55,dawn)):mix(mg,dg,smoothstep(.55,1.,dawn));
  float night=1.-smoothstep(.1,.55,dawn);
  vec2 g=p*62.+vec2(camX*.6,0.),id=floor(g); float r=h(id); vec2 q=fract(g)-.5-.6*(vec2(h(id+3.),h(id+9.))-.5);
  c+=night*step(.86,r)*smoothstep(.13*r,0.,length(q))*(.55+.45*sin(T*(1.+r*3.)+r*80.))*smoothstep(.25,.7,u.y)*mix(vec3(.7,.85,1.),vec3(1.,.85,.7),h(id+5.));
  float w=fbm(vec2(p.x*1.4+camX*.05+T*.03,T*.05)),band=u.y-.62-.2*(w-.5);
  float au=exp(-abs(band)*(band>0.?6.:22.))*(.45+.55*n(vec2(p.x*16.+w*9.,T*.3)));
  c+=night*au*mix(vec3(.08,.75,.55),vec3(.5,.2,.85),smoothstep(0.,.25,band))*.55;
  float cl=fbm(vec2(p.x*1.7+camX*.12+T*.012,u.y*4.6)); cl=smoothstep(.5,.82,cl)*smoothstep(.22,.5,u.y);
  vec2 lp=dawn<.38?moon:sun; float nearL=exp(-3.*length((u-lp)*vec2(asp,1.)));
  vec3 cc=mix(mix(vec3(.22,.22,.50),vec3(1.,.55,.52),smoothstep(.15,.55,dawn)),vec3(1.,.97,.93),smoothstep(.55,1.,dawn));
  c=mix(c,cc+nearL*vec3(.5,.4,.3),cl*.72);
  vec2 md=(u-moon)*vec2(asp,1.); float m=length(md),mv=1.-smoothstep(.3,.5,dawn);
  float cr=.86+.14*smoothstep(.35,.6,n(md*46.+8.)); c=mix(c,vec3(1.,.96,.84)*cr,smoothstep(.078,.075,m)*mv);
  c+=mv*vec3(.55,.6,.9)*(.022/(m+.05)-.03)*step(.075,m);
  float s=length((u-sun)*vec2(asp,1.)),sv=smoothstep(.3,.5,dawn);
  c=mix(c,vec3(1.,.95,.72),smoothstep(.07,.064,s)*sv); c+=sv*vec3(1.,.62,.3)*max(0.,.036/(s+.05)-.05);
  if(rainbow>0.){ float d=length((u-vec2(.5,.02))*vec2(asp,1.15)),k=(d-.84)/.13;
    if(k>0.&&k<1.) c+=rainbow*.42*sin(3.14159*k)*clamp(abs(mod((1.-k)*4.6+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.); }
  return c;
}
`;

const SCENE = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D tBg,tFg,tLight,tGlow; uniform vec2 res; uniform float T,dawn,camX,rainbow; uniform vec3 water; uniform vec2 sun,moon;
${SKY}vec3 lit(vec3 back,vec2 u){
  vec4 f=texture(tFg,u); vec3 L=1.22*(1.-exp(-texture(tLight,u).rgb*1.9)); vec2 lp=dawn<.38?moon:sun; vec2 d=vec2(sign(lp.x-u.x)*2.4,2.6)/res;
  float rim=clamp(f.a-texture(tFg,u+d).a,0.,1.)+.5*clamp(f.a-texture(tFg,u+d*2.).a,0.,1.);
  vec3 rc=mix(vec3(.55,.72,1.2),vec3(1.2,.8,.5),smoothstep(.2,.6,dawn));
  return f.rgb*L+rim*rc*.42+back*(1.-f.a)+texture(tGlow,u).rgb;
}
vec3 behind(vec2 u){
  vec3 c=sky(u); vec4 b=texture(tBg,u); c=b.rgb+c*(1.-b.a);
  float asp=res.x/res.y,mist=fbm(vec2(u.x*asp*2.2+camX*.35+T*.03,u.y*5.-T*.02))*smoothstep(.56,.2,u.y);
  vec3 mc=mix(mix(vec3(.30,.32,.66),vec3(1.,.62,.55),smoothstep(.12,.55,dawn)),vec3(1.,.95,.86),smoothstep(.55,1.,dawn));
  return mix(c,mc,mist*mix(.75,.26,smoothstep(.3,.7,dawn)));
}
void main(){
  vec3 c;
  if(uv.y<water.x&&uv.x>water.y&&uv.x<water.z){
    float d=water.x-uv.y,asp=res.x/res.y; vec2 w=vec2(uv.x*asp+camX,d);
    float rp=n(vec2(w.x*7.+T*.4,d*70.-T*1.6))+.5*n(vec2(w.x*17.-T*.7,d*150.+T*1.2))-.75;
    vec2 r=vec2(uv.x+rp*(.004+d*.05),water.x+d*1.35+rp*.012);
    vec3 ref=lit(behind(r),r);
    vec3 deep=mix(vec3(.02,.09,.24),vec3(.03,.40,.52),smoothstep(.2,.9,dawn)),shal=mix(vec3(.08,.32,.48),vec3(.25,.82,.80),smoothstep(.2,.9,dawn));
    c=mix(mix(shal,deep,smoothstep(0.,.17,d)),ref,mix(.72,.34,smoothstep(0.,.2,d)));
    vec2 lp=dawn<.38?moon:sun; float col=exp(-pow((uv.x-lp.x)*asp*(3.4-d*6.),2.));
    float gl=smoothstep(.62,.8,n(vec2(w.x*22.+T*.5,d*130.-T*2.2)));
    c+=gl*(col*1.1+.10)*mix(vec3(.7,.82,1.),vec3(1.,.82,.5),smoothstep(.2,.6,dawn));
    c+=smoothstep(.006,.0,abs(d-.004-.004*sin(w.x*30.+T*2.)))*.35;
    vec2 cu=vec2(w.x*9.,d*60.); c+=pow(1.-abs(n(cu+T*.5)-n(cu*1.3-T*.4)),14.)*.10*dawn;
    c=lit(c,uv);
  } else c=lit(behind(uv),uv);
  float fog=fbm(vec2(uv.x*res.x/res.y*2.6+camX*1.1-T*.06,uv.y*7.))*smoothstep(.34,.17,uv.y)*smoothstep(.05,.18,uv.y);
  c=mix(c,vec3(.42,.46,.86),fog*.36*(1.-smoothstep(.15,.6,dawn)));
  o=vec4(c,1.);
}`;

// The 3D run. Corners arrive as [x, y, z, u, v, r, g, b, alpha, glow, kind]; kind 0 is a standing picture, 1 lies on the ground, 2 is already in screen space.
const RUN_SKY = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform vec2 res,sun,moon; uniform float T,dawn,camX,rainbow,hz;
${SKY}void main(){ o=vec4(sky(vec2(uv.x,.2+max(0.,uv.y-hz)*1.05)),1.); }`;
const RUN_VERT = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec2 t; layout(location=2) in vec4 c; layout(location=3) in vec2 k;
uniform vec3 cam,R,U,F,amb; uniform vec2 f; uniform float bend; uniform vec4 lp[10]; uniform vec3 lc[10];
out vec2 uv; out vec4 col; out vec3 q;
void main(){
  uv=t; if(k.y>1.5){ gl_Position=vec4(p.xy,0.,1.); col=c; q=vec3(k.x,0.,0.); return; }
  vec3 v=p-cam; float x=dot(v,R),z=dot(v,F),y=dot(v,U)-bend*z*z; gl_Position=vec4(x*f.x,y*f.y,z*.9-20.,z);
  vec3 L=amb; for(int i=0;i<10;i++){ float d=max(0.,1.-distance(p,lp[i].xyz)/lp[i].w); L+=lc[i]*d*d; }
  L=1.22*(1.-exp(-L*1.9)); col=vec4(c.rgb*mix(L,vec3(1.),k.x),c.a); if(k.y<.5) col.a*=smoothstep(70.,250.,z);
  q=vec3(k.x,smoothstep(1300.,4300.,z),k.y<.5?1.-k.x:0.);
}`;
const RUN_FRAG = `#version 300 es
precision highp float; in vec2 uv; in vec4 col; in vec3 q; out vec4 o; uniform sampler2D a; uniform vec3 fog,rim;
void main(){
  vec4 c=texture(a,uv); float m=col.a*(q.z>.5?1.-smoothstep(.62,.98,q.y):1.),al=c.a*m; vec3 g=c.rgb*col.rgb*m; // far things melt into the hills
  if(q.z>.5){ vec2 d=vec2(2.2,-3.)/vec2(textureSize(a,0)); g+=clamp(c.a-texture(a,uv+d*vec2(-1.,1.)).a,0.,1.)*rim*.5*m; }
  g=mix(mix(g,fog*al,q.y),g*(1.-q.y),q.x); o=vec4(g,al*(1.-q.x));
}`;

const BRIGHT = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D a; uniform vec2 px;
void main(){ vec3 c=(texture(a,uv+px).rgb+texture(a,uv-px).rgb+texture(a,uv+px*vec2(1,-1)).rgb+texture(a,uv+px*vec2(-1,1)).rgb)*.25; float l=max(c.r,max(c.g,c.b)); o=vec4(c*smoothstep(.76,1.12,l),1.); }`;
const BLUR = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D a; uniform vec2 px;
void main(){ vec3 c=texture(a,uv).rgb*.227; c+=(texture(a,uv+px*1.385).rgb+texture(a,uv-px*1.385).rgb)*.316; c+=(texture(a,uv+px*3.231).rgb+texture(a,uv-px*3.231).rgb)*.0703; o=vec4(c,1.); }`;
const FINAL = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D a,b,br; uniform vec2 lp,res; uniform float T,dawn,flash,ray;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
void main(){
  vec3 c=texture(a,uv).rgb+texture(b,uv).rgb*.75; vec2 d=(lp-uv)/26.,q=uv+d*h(uv*res+T); vec3 s=vec3(0.); float w=1.;
  for(int i=0;i<26;i++){ s+=texture(br,q).rgb*w; q+=d; w*=.94; }
  c+=s/26.*ray*mix(vec3(.7,.8,1.2),vec3(1.2,.9,.62),smoothstep(.2,.6,dawn));
  c=mix(c,1.14*(1.-exp(-c*2.6)),smoothstep(.85,1.7,max(c.r,max(c.g,c.b))));
  float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.16); c=mix(c,c*c*(3.-2.*c),.28);
  vec2 v=uv-.5; c*=1.-dot(v,v)*.62; c+=(h(uv*res+fract(T))-.5)*.022; c=mix(c,vec3(1.,.97,.88),flash); o=vec4(c,1.);
}`;

function makeRenderer(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const program = (frag, vert = VERT) => {
    const p = gl.createProgram();
    for (const [t, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
      const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    if (vert === VERT) gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); const loc = {};
    return { use(tex, u) {
      gl.useProgram(p); const L = k => (k in loc ? loc[k] : (loc[k] = gl.getUniformLocation(p, k)));
      Object.entries(tex).forEach(([k, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(L(k), i); });
      for (const k in u) { const v = u[k]; if (v instanceof Float32Array) gl[k === 'lp' ? 'uniform4fv' : 'uniform3fv'](L(k), v); else Array.isArray(v) ? gl[`uniform${v.length}f`](L(k), ...v) : gl.uniform1f(L(k), v); }
    } };
  };
  const P = { scene: program(SCENE), bright: program(BRIGHT), blur: program(BLUR), final: program(FINAL), runSky: program(RUN_SKY), run: program(RUN_FRAG, RUN_VERT) };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const texture = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  const src = [texture(), texture(), texture(), texture()];
  let targets = [], W = 0, H = 0;
  const target = (w, h) => { const t = texture(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; };
  const pass = to => { gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null); gl.viewport(0, 0, to ? to.w : W, to ? to.h : H); };
  const draw = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
  // Glow, light rays and colour, shared by both views.
  const finish = (u, lp, ray) => {
    const [full, br, b1, b2] = targets, res = [W, H];
    pass(br); P.bright.use({ a: full.t }, { px: [1 / W, 1 / H] }); draw();
    let from = br;
    for (const k of [1, 2.2, 4]) { pass(b1); P.blur.use({ a: from.t }, { px: [k / br.w, 0] }); draw(); pass(b2); P.blur.use({ a: b1.t }, { px: [0, k / br.h] }); draw(); from = b2; }
    pass(null); P.final.use({ a: full.t, b: b2.t, br: br.t }, { lp, res, T: u.T, dawn: u.dawn, flash: u.flash, ray }); draw();
  };
  const FLOATS = 11, buf = gl.createBuffer(), vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  [[3, 0], [2, 3], [4, 5], [2, 9]].forEach(([n, at], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, FLOATS * 4, at * 4); }); gl.bindVertexArray(null);
  const unpack = flip => { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flip); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); };
  return {
    resize(w, h) {
      canvas.width = W = w; canvas.height = H = h;
      targets.forEach(t => { gl.deleteTexture(t.t); gl.deleteFramebuffer(t.f); });
      const q = [Math.ceil(w / 4), Math.ceil(h / 4)]; targets = [target(w, h), target(...q), target(...q), target(...q)];
    },
    // Pictures for the 3D run. `tile` repeats for ever; `live` is painted again every frame.
    picture(cv, how) {
      const t = texture(); this.repaint(t, cv); if (how === 'live') return t;
      gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      if (how === 'tile') { for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.REPEAT); const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameteri(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 8); }
      return t;
    },
    repaint(t, cv) { unpack(false); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); },
    forget(t) { gl.deleteTexture(t); },
    // batches: [texture, first corner, corners], already sorted from far to near.
    run(corners, batches, u, eye) {
      const full = targets[0], res = [W, H], sunny = u.dawn >= .38, lp = sunny ? u.sun : u.moon;
      pass(full); P.runSky.use({}, { res, T: u.T, dawn: u.dawn, camX: u.camX, rainbow: u.rainbow, sun: u.sun, moon: u.moon, hz: u.hz }); draw();
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, corners, gl.STREAM_DRAW); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      P.run.use({ a: batches[0][0] }, eye); for (const [t, first, n] of batches) { gl.bindTexture(gl.TEXTURE_2D, t); gl.drawArrays(gl.TRIANGLES, first, n); }
      gl.disable(gl.BLEND); gl.bindVertexArray(null); finish(u, [lp[0], lp[1] - .2 + u.hz], .7 * u.ray);
    },
    render(layers, u) {
      unpack(true);
      layers.forEach((cv, i) => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, src[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); });
      const full = targets[0], res = [W, H], lp = u.dawn < .38 ? u.moon : u.sun;
      pass(full); P.scene.use({ tBg: src[0], tFg: src[1], tLight: src[2], tGlow: src[3] }, { res, T: u.T, dawn: u.dawn, camX: u.camX, water: u.water, sun: u.sun, moon: u.moon, rainbow: u.rainbow }); draw();
      finish(u, lp, (u.dawn < .38 ? 1.2 : .62) * Math.min(1, Math.abs(u.dawn - .38) * 7));
    },
  };
}
