/* Wheat Ridge Painters hero. A cutaway of one door frame: every color the house has worn opens up like tree rings,
   then a new coat goes over it. The painted wood is one shaded picture; the layers are drawn live from a depth map.
   It is an illustration of what is under old paint, not a how-to. Original artwork and code. */
(function () {
  "use strict";
  var hero = document.getElementById("layer-hero"); if (!hero) { return; }
  var stage = hero.querySelector(".lh-stage"), still = stage.querySelector("picture img"), cv = stage.querySelector("canvas"), brush = stage.querySelector(".lh-brush"), tag = stage.querySelector(".lh-tag"), marks = stage.querySelector(".lh-marks"), hint = stage.querySelector(".lh-hint");
  var cta = hero.querySelector("[data-year-cta]"), picks = [].slice.call(hero.querySelectorAll(".lh-years button")), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var small = matchMedia("(max-width:900px)").matches, G = small ? { ar: 1.119, cx: .455, cy: .545, rx: .43, ry: .385, sx: .745, sw: .085, ray: 2.0 } : { ar: 2.05, cx: .735, cy: .50, rx: .43, ry: .405, sx: .905, sw: .049, ray: 1.98 };
  /* newest first. Colors are typical of each decade, shown as an example. */
  var L = [["Today", "cream", [.815, .745, .63]], ["2010s", "warm gray", [.55, .53, .50]], ["2000s", "clay tan", [.62, .37, .20]], ["1990s", "forest green", [.050, .125, .085]], ["1980s", "dusty rose", [.62, .27, .26]], ["1970s", "harvest gold", [.66, .34, .035]], ["1960s", "turquoise", [.075, .36, .37]], ["1950s", "butter yellow", [.86, .68, .27]]];
  var N = 8, year = "", api = null;

  function prefill() { var y = document.getElementById("a1y"); if (y && year && (!y.value || /^(19[5-7]0s|1980s or later|1950s or earlier)$/.test(y.value))) { y.value = year; } }
  picks.forEach(function (b) {
    b.addEventListener("click", function () {
      year = b.getAttribute("data-year"); picks.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      if (cta) { cta.textContent = "Get my " + b.getAttribute("data-short") + " home priced free"; }
      N = +b.getAttribute("data-n"); prefill(); if (api) { api.reopen(); }
    });
  });
  if (cta) { cta.addEventListener("click", prefill); }

  function plain() { var so = stage.querySelector("source"); if (so) { so.remove(); } still.src = stage.getAttribute("data-open"); hint.classList.add("off"); cv.classList.remove("on"); }
  var g = cv.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
  if (!g || !(g.getExtension("EXT_color_buffer_float") || g.getExtension("EXT_color_buffer_half_float"))) { plain(); return; }
  var DW = small ? 420 : 640, DH = Math.round(DW / G.ar);

  function wob(a) { return 1 + .055 * Math.sin(2 * a + 1) + .04 * Math.sin(3 * a + 2.2) + .022 * Math.sin(5 * a + .4) + .014 * Math.sin(9 * a); }
  var VS = "#version 300 es\nin vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
  var DIG = "#version 300 es\nprecision highp float;in vec2 v;out vec4 o;uniform vec4 c;uniform vec2 m;uniform float ar;void main(){vec2 q=vec2((v.x-c.x)*ar,v.y-c.y)/c.zw;float a=atan(q.y,q.x),r=length(q);" +
    "if(m.x>0.){r*=1.+.055*sin(2.*a+1.)+.04*sin(3.*a+2.2)+.022*sin(5.*a+.4)+.014*sin(9.*a);float d=max(0.,m.x*1.09-r*1.09);o=vec4(min(d,m.y),0.,0.,1.);}else{float f=exp(-r*r*1.8);o=vec4(f*m.y,f*m.y*5.,0.,1.);}}";
  var FS = "#version 300 es\nprecision highp float;in vec2 v;out vec4 o;uniform sampler2D b,w,z,n;uniform vec4 fit,strip;uniform vec3 col[8];uniform float N,ar,wet;uniform vec2 px;" +
    "float nz(vec2 q){return texture(n,q).r-.5;}" +
    "float dep(vec2 q){float d=texture(z,q).r;vec2 a=vec2(q.x*ar,q.y);float s=smoothstep(.0,.10,d);return d+s*(nz(a*.55)*.085+nz(a*1.9+.3)*.040+nz(a*7.)*.014);}" +
    "float hgt(float d){float h=-d*.9;for(float i=1.;i<=8.;i++){if(i>N)break;h-=.10*smoothstep(-.0065,.0065,d-i/(N+1.));}return h;}" +
    "void main(){vec2 q=vec2(v.x*fit.x+fit.z,v.y*fit.y+fit.w),a=vec2(q.x*ar,q.y);vec3 lit=texture(b,vec2(q.x,1.-q.y)).rgb;lit=pow(lit,vec3(2.2))/vec3(.815,.745,.63);" +
    "vec4 dz=texture(z,q);float d=dep(q),K=N+1.;vec3 c=col[0];float ed=0.;" +
    "for(int i=1;i<8;i++){float f=float(i);if(f>=N)break;float t=d-f/K,s=smoothstep(-.0055,.0055,t);vec3 k=col[i]*(1.+.10*nz(a*vec2(9.,1.3)+f*.37)+.06*nz(a*4.+f));c=mix(c,vec3(.70,.67,.60),smoothstep(-.017,-.012,t)*(1.-smoothstep(-.004,.002,t))*step(.5,fract(f*.5+.25))*.85);c=mix(c,k,s);ed+=smoothstep(.013,.0,abs(t+.002));}" +
    "float t=d-N/K;c=mix(c,vec3(.72,.70,.65),smoothstep(-.022,-.012,t));vec3 wd=texture(w,vec2(a.x*.95+.1,a.y*.95)).rgb;c=mix(c,wd*wd*1.12,smoothstep(-.004,.012,t+nz(a*vec2(14.,2.))*.05));" +
    "float cut=smoothstep(.02,.06,d);vec2 rc=a*mat2(.94,.34,-.34,.94);float scr=nz(rc*vec2(1.2,26.))+.7*nz(a*mat2(.8,-.6,.6,.8)*vec2(1.5,31.));c*=1.+cut*scr*.20;c=mix(c,vec3(dot(c,vec3(.33)))+.05,cut*.07);" +
    "vec2 e=px*1.25;float h=hgt(d),hx=hgt(dep(q+vec2(e.x,0.)))-h,hy=hgt(dep(q+vec2(0.,e.y)))-h;float s=clamp((-(-.62)*hx-(.50)*hy)*-1.,-1.,1.);" +
    "float shd=1.+cut*clamp(s*8.5,-.50,.40);lit=mix(lit,vec3(dot(lit,vec3(.33)))*vec3(1.03,1.,.95),cut*.35);vec3 r=c*lit*shd;" +
    /* the new coat: satin, still wet, with bristle lines */
    "float u=(q.x-strip.x)/strip.y,ey=nz(vec2(q.x*ar*5.5,.21))*.055+nz(vec2(q.x*ar*17.,.7))*.03;float in1=(1.-smoothstep(.985,1.,abs(u)+nz(vec2(.4,a.y*1.3))*.10+nz(vec2(.13,a.y*2.6))*.02))*smoothstep(strip.z+ey-.004,strip.z+ey+.004,q.y)*(1.-smoothstep(.25,.6,dz.g));" +
    "float br=nz(vec2(a.x*6.5,a.y*.11))+.6*nz(vec2(a.x*17.,a.y*.17+.4)),bx=nz(vec2((a.x+.0022)*6.5,a.y*.11))+.6*nz(vec2((a.x+.0022)*17.,a.y*.17+.4))-br;" +
    "vec3 gt=vec3(.225,.022,.040)*(1.+.30*br);vec3 cr=gt*lit*(1.+bx*1.2);cr+=lit*vec3(1.,.93,.86)*pow(clamp(.44+bx*2.3+br*.22+wet*.16*exp(-(q.y-strip.z)*7.),0.,1.),4.)*.46;cr+=vec3(.05)*smoothstep(.84,.97,-u);cr*=1.-.35*smoothstep(.93,1.,u);" +
    "float ds=smoothstep(1.12,.98,abs(u-.03))*smoothstep(strip.z-.012,strip.z+.004,q.y)*(1.-smoothstep(.1,.4,dz.g));r*=1.-.16*ds;r=mix(r,cr,in1);" +
    "r=pow(clamp(r,0.,1.),vec3(1./2.2));o=vec4(r,1.);}";
  function prog(vs, fs) {
    var P = g.createProgram(); [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]].forEach(function (x) { var s = g.createShader(x[0]); g.shaderSource(s, x[1]); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) { throw new Error(g.getShaderInfoLog(s) || "shader"); } g.attachShader(P, s); });
    g.bindAttribLocation(P, 0, "p"); g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) { throw new Error("link"); }
    var U = { P: P }, n = g.getProgramParameter(P, g.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var a = g.getActiveUniform(P, i).name; U[a.replace("[0]", "")] = g.getUniformLocation(P, a); } return U;
  }
  function tex(wrap, mip) { var t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, wrap); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, wrap); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); return t; }
  function photo(im, wrap) { var t = tex(wrap, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); g.generateMipmap(g.TEXTURE_2D); return t; }
  function noise() { /* tiling smooth noise, 256 square */
    var S = 256, a = new Float32Array(S * S), seed = 7, i, o; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    [[8, 1], [16, .5], [32, .26], [64, .13]].forEach(function (k) { var c = k[0], gr = []; for (i = 0; i < c * c; i++) { gr.push(rnd()); } for (var y = 0; y < S; y++) { for (var x = 0; x < S; x++) { var fx = x / S * c, fy = y / S * c, ix = fx | 0, iy = fy | 0, u = fx - ix, w = fy - iy; u = u * u * (3 - 2 * u); w = w * w * (3 - 2 * w); var jx = (ix + 1) % c, jy = (iy + 1) % c; a[y * S + x] += k[1] * ((gr[iy * c + ix] * (1 - u) + gr[iy * c + jx] * u) * (1 - w) + (gr[jy * c + ix] * (1 - u) + gr[jy * c + jx] * u) * w); } } });
    var d = new Uint8Array(S * S * 4); for (i = 0; i < S * S; i++) { o = Math.max(0, Math.min(255, (a[i] / 1.89 - .5) * 1.7 * 255 + 128)); d[i * 4] = o; d[i * 4 + 3] = 255; }
    var t = tex(g.REPEAT, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, S, S, 0, g.RGBA, g.UNSIGNED_BYTE, d); g.generateMipmap(g.TEXTURE_2D); return t;
  }
  function load(u) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = u; }); }

  function start(base, wood) {
    var pD = prog(VS, DIG), pF = prog(VS, FS), q = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, q); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    var tb = photo(base, g.CLAMP_TO_EDGE), tw = photo(wood, g.MIRRORED_REPEAT), tn = noise(), tz = tex(g.CLAMP_TO_EDGE, false), fb = g.createFramebuffer();
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, DW, DH, 0, g.RGBA, g.HALF_FLOAT, null); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, tz, 0);
    var W = 0, H = 0, fit = [1, 1, 0, 0], open = 0, T = 0, last = 0, raf = 0, seen = true, t0 = 0, front = 1.2, coat = -1, wet = 0, digs = [], idle = -1, tour = -1, user = false, CW = 80, CH = 40, dug = new Float32Array(CW * CH), rings = [];
    function wipe() { g.bindFramebuffer(g.FRAMEBUFFER, fb); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); dug.fill(0); }
    wipe();
    function toPx(u, v) { return [(u - fit[2]) / fit[0] * W, (1 - (v - fit[3]) / fit[1]) * H]; }
    function size() {
      var r = Math.min(small ? 1.75 : 1.5, window.devicePixelRatio || 1); W = stage.clientWidth; H = stage.clientHeight; if (!W || !H) { return; }
      cv.width = Math.round(W * r); cv.height = Math.round(H * r); var a = W / H, sx = 1, sy = 1; if (a > G.ar) { sy = G.ar / a; } else { sx = a / G.ar; } fit = [sx, sy, (1 - sx) * .5, (1 - sy) * .5]; label(); place();
    }
    function ringAt(i) { /* middle of ring i along one ray, in picture units */ var f = Math.min(1, i < N ? (i + .5) / (N + 1) : 1.0), r = Math.max(0, 1 - f / 1.09) / wob(G.ray); return [G.cx + Math.cos(G.ray) * r * G.rx / G.ar, G.cy + Math.sin(G.ray) * r * G.ry]; }
    function label() {
      marks.textContent = ""; rings = []; for (var i = 1; i < N; i++) { var p = toPx.apply(null, ringAt(i)); rings.push(p); if (!small) { var s = document.createElement("span"); s.textContent = "\u2019" + L[i][0].slice(2); s.style.left = p[0] + "px"; s.style.top = p[1] + "px"; s.style.color = i === 7 || i === 1 || i === 5 ? "#231d1f" : "#fff"; marks.appendChild(s); } }
    }
    function say(i, p) { tag.innerHTML = ""; var b = document.createElement("b"); b.textContent = i >= N ? "Bare wood" : L[i][0]; tag.appendChild(b); if (i < N) { tag.appendChild(document.createTextNode(" " + L[i][1])); } var x = Math.max(70, Math.min(W - 74, p[0])); tag.style.transform = "translate(" + x.toFixed(1) + "px," + Math.max(34, p[1]).toFixed(1) + "px)"; tag.classList.add("on"); }
    function crater() { g.enable(g.BLEND); g.blendEquation(g.MAX); g.blendFunc(g.ONE, g.ONE); splat(G.cx, G.cy, G.rx, G.ry, open, 1.2); }
    function splat(x, y, rx, ry, m, k) { g.useProgram(pD.P); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.viewport(0, 0, DW, DH); g.uniform1f(pD.ar, G.ar); g.uniform4f(pD.c, x, y, rx, ry); g.uniform2f(pD.m, m, k); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
    function draw() {
      if (open > 0) { crater(); }
      if (digs.length) { g.enable(g.BLEND); g.blendEquation(g.FUNC_ADD); g.blendFunc(g.ONE, g.ONE); digs.forEach(function (d) { splat(d[0], d[1], d[2], d[2], 0, d[3]); }); digs.length = 0; }
      if (coat >= 0) { /* fresh paint covers what was opened under the brush */ g.bindFramebuffer(g.FRAMEBUFFER, fb); g.enable(g.SCISSOR_TEST); g.scissor(Math.round((G.sx - G.sw * 1.15) * DW), Math.max(0, Math.round(front * DH)), Math.round(G.sw * 2.3 * DW), DH); g.colorMask(false, true, false, false); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.colorMask(true, true, true, true); g.disable(g.SCISSOR_TEST); }
      g.disable(g.BLEND); g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, cv.width, cv.height); g.useProgram(pF.P);
      [[tb, pF.b], [tw, pF.w], [tz, pF.z], [tn, pF.n]].forEach(function (x, i) { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, x[0]); g.uniform1i(x[1], i); }); g.activeTexture(g.TEXTURE0);
      g.uniform4fv(pF.fit, fit); g.uniform4f(pF.strip, G.sx, G.sw, front, 0); g.uniform3fv(pF.col, L.reduce(function (a, l) { return a.concat(l[2]); }, [])); g.uniform1f(pF.N, N); g.uniform1f(pF.ar, G.ar); g.uniform1f(pF.wet, wet); g.uniform2f(pF.px, 1 / base.width, 1 / base.height); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    }
    var tilt = 0;
    function place() { var p = toPx(G.sx, front), w = G.sw * 2 / fit[0] * W * 1.13; brush.style.width = w + "px"; brush.style.transform = "translate(" + (p[0] - w / 2).toFixed(1) + "px," + (p[1] - w * +brush.getAttribute("data-tip")).toFixed(1) + "px) rotate(" + tilt.toFixed(2) + "deg)"; }
    var END = small ? .30 : .335;
    function ease(x) { return x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x); }
    function frame(t) {
      raf = 0; if (!seen || document.hidden) { return; } var dt = Math.min(.05, Math.max(.001, (t - last) / 1000)); last = t; T += dt; var e = T - t0, busy = false;
      if (open < 1) { open = Math.min(1, 1 - Math.pow(1 - Math.min(1, e / 2.3), 2.4)); busy = true; if (open > .97) { marks.classList.add("on"); } }
      if (tour < 0 && open > .9 && !user) { tour = T; }
      if (tour >= 0 && !user) { var k = Math.floor((T - tour) / .62), n = N - 1 - k; if (n >= 1) { say(n, rings[n - 1]); busy = true; } else if (coat < 0) { tag.classList.remove("on"); coat = T; } }
      if (coat >= 0) { var c = (T - coat) / 2.1; if (c < 1) { front = 1.16 - (1.16 - END) * ease(c); tilt = Math.sin(c * 6.3) * 1.6; wet = 1; busy = true; } else { front = END; tilt *= .9; wet = Math.max(0, wet - dt * .25); if (wet > 0) { busy = true; } } brush.classList.add("on"); place(); }
      if (user && idle > 0 && T > idle) { idle = -1; coat = T; front = 1.16; tag.classList.remove("on"); busy = true; } if (idle > 0 || digs.length) { busy = true; }
      draw(); if (busy) { raf = requestAnimationFrame(frame); }
    }
    function go() { if (!raf && !calm) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    size(); if (calm) { open = 1; front = END; coat = 0; brush.classList.add("on"); marks.classList.add("on"); place(); }
    draw(); cv.classList.add("on"); if (!calm) { go(); }
    api = { reopen: function () { wipe(); label(); marks.classList.remove("on"); user = false; tour = -1; coat = -1; front = 1.2; brush.classList.remove("on"); tag.classList.remove("on"); open = calm ? 1 : 0; t0 = T; if (calm) { front = END; coat = 0; brush.classList.add("on"); marks.classList.add("on"); draw(); } else { go(); } } };
    var prev = null;
    function at(e) { var r = stage.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * fit[0] + fit[2], (1 - (e.clientY - r.top) / r.height) * fit[1] + fit[3]]; }
    function look(e, k) {
      var p = at(e), b = stage.getBoundingClientRect(); if ((!small && p[0] < .56) || (small && p[1] > .86) || p[1] < 0) { prev = null; return; }
      if (!user) { user = true; hint.classList.add("off"); if (open < 1) { open = 1; marks.classList.add("on"); } if (coat < 0) { coat = T - 3; } }
      var o = prev || p, l = Math.hypot((p[0] - o[0]) * G.ar, p[1] - o[1]), n = Math.min(16, Math.max(1, Math.ceil(l / .02))), r = small ? .115 : .072, x, y, i, j;
      for (i = 1; i <= n; i++) { x = o[0] + (p[0] - o[0]) * i / n; y = o[1] + (p[1] - o[1]) * i / n; digs.push([x, y, r, k]); for (j = 0; j < CW * CH; j++) { var dx = ((j % CW + .5) / CW - x) * G.ar / r, dy = ((Math.floor(j / CW) + .5) / CH - y) / r, d2 = dx * dx + dy * dy; if (d2 < 4) { dug[j] += Math.exp(-d2 * 1.8) * k; } } }
      prev = p; idle = T + 3.2; var ax = (p[0] - G.cx) * G.ar / G.rx, ay = (p[1] - G.cy) / G.ry, d = Math.max(0, 1.09 - Math.hypot(ax, ay) * wob(Math.atan2(ay, ax)) * 1.09) + dug[Math.min(CH - 1, Math.max(0, p[1] * CH | 0)) * CW + Math.min(CW - 1, Math.max(0, p[0] * CW | 0))];
      say(Math.min(N, Math.floor(d * (N + 1))), [e.clientX - b.left, e.clientY - b.top - 26]); if (calm) { draw(); } else { go(); }
    }
    hero.addEventListener("pointerdown", function (e) { if (e.target.closest("a,button")) { return; } prev = null; look(e, .16); });
    hero.addEventListener("pointermove", function (e) { if (e.target.closest("a,button")) { prev = null; return; } if (e.pointerType === "mouse" && !e.buttons) { if (open >= 1 && (user || coat >= 0)) { look(e, .035); } } else { look(e, .075); } });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (n) { hero.addEventListener(n, function () { prev = null; }); });
    addEventListener("resize", function () { size(); draw(); go(); }); document.addEventListener("visibilitychange", go);
    if ("IntersectionObserver" in window) { new IntersectionObserver(function (en) { seen = en[0].isIntersecting; if (seen) { go(); } }, { threshold: .02 }).observe(stage); }
    cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); seen = false; plain(); });
  }
  Promise.all([load(still.currentSrc || still.src), load(stage.getAttribute("data-wood"))]).then(function (r) { brush.src = brush.getAttribute("data-src"); try { start(r[0], r[1]); } catch (e) { plain(); } }, function () { /* still picture stays */ });
})();
