<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import {
  SEASONAL_SHADERS,
  isSeasonalShaderId,
  seasonalShaderForDate,
  type SeasonalShaderId,
} from "./seasonal-shaders";

// ─────────────────────────────────────────────
//  Shader catalogue
// ─────────────────────────────────────────────

const SHADERS = [
  {
    id: "aurora",
    label: "Aurora",
    icon: "✦",
  },
  {
    id: "velodrome",
    label: "Velodrome",
    icon: "◎",
  },
  {
    id: "keys",
    label: "Keys",
    icon: "♩",
  },
  {
    id: "signal",
    label: "Signal",
    icon: "⟁",
  },
  {
    id: "topology",
    label: "Topology",
    icon: "⬡",
  },
] as const;

type PickerShaderId = (typeof SHADERS)[number]["id"];
// Seasonal shaders are hidden: date-triggered only, never in the picker,
// the terminal shader command, glitch cycle or switchShader events.
type ShaderId = PickerShaderId | SeasonalShaderId;

// ─────────────────────────────────────────────
//  Shared vertex shader (full-screen quad)
// ─────────────────────────────────────────────

const VERT = `
  attribute vec2 a_position;
  void main() { gl_Position = vec4(a_position, 0.0, 1.0); }
`;

// ─────────────────────────────────────────────
//  1. AURORA  (original – kept intact)
// ─────────────────────────────────────────────

// Precision note (applies to all five fragment shaders below): request highp
// where the GPU supports it, falling back to mediump. The sin-based hashes
// (fract(sin(dot(p, ...)) * 43758.5453)) and Signal's Voronoi edge distance
// (sqrt(minD2) - sqrt(minD1), thresholded at 0.06) need more than mediump's
// ~10-bit mantissa: on some mobile/WebView GPUs the hash and edge values
// collapse, edge ~= 0 everywhere, and Signal paints as a solid blue fill
// instead of thin cell edges. Do not "simplify" this back to mediump.

const FRAG_AURORA = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
#else
  precision mediump float;
#endif
  float ditherHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec3 u_bgColor;
  uniform vec2 u_centerA;
  uniform vec2 u_centerB;

  vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
  vec2 mod289v2(vec2 x){return x-floor(x*(1./289.))*289.;}
  vec3 permute(vec3 x){return mod289(((x*34.)+1.)*x);}
  float snoise(vec2 v){
    const vec4 C=vec4(.211324865405187,.366025403784439,-.577350269189626,.024390243902439);
    vec2 i=floor(v+dot(v,C.yy));
    vec2 x0=v-i+dot(i,C.xx);
    vec2 i1=(x0.x>x0.y)?vec2(1.,0.):vec2(0.,1.);
    vec4 x12=x0.xyxy+C.xxzz;
    x12.xy-=i1;
    i=mod289v2(i);
    vec3 p=permute(permute(i.y+vec3(0.,i1.y,1.))+i.x+vec3(0.,i1.x,1.));
    vec3 m=max(.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.);
    m=m*m; m=m*m;
    vec3 x_=2.*fract(p*C.www)-1.;
    vec3 h=abs(x_)-.5;
    vec3 ox=floor(x_+.5);
    vec3 a0=x_-ox;
    m*=1.79284291400159-.85373472095314*(a0*a0+h*h);
    vec3 g;
    g.x=a0.x*x0.x+h.x*x0.y;
    g.yz=a0.yz*x12.xz+h.yz*x12.yw;
    return 130.*dot(m,g);
  }
  float fbm(vec2 p){
    float v=0.,a=.5,f=1.;
    for(int i=0;i<4;i++){v+=a*snoise(p*f);f*=2.;a*=.5;}
    return v;
  }
  void main(){
    vec2 uv=gl_FragCoord.xy/u_resolution;
    float aspect=u_resolution.x/u_resolution.y;
    vec2 ua=vec2(uv.x*aspect,uv.y);
    float t=u_time*.05;
    vec2 focal=vec2(u_centerA.x*aspect,u_centerA.y);
    vec2 q=vec2(fbm(ua*1.8+t*.6),fbm(ua*1.8+vec2(5.2,1.3)+t*.5));
    vec2 r=vec2(fbm(ua*1.8+q*3.2+vec2(1.7,9.2)+t*.4),fbm(ua*1.8+q*2.8+vec2(8.3,2.8)+t*.35));
    float pattern=fbm(ua*1.5+r*1.8+t*.3);
    float fd=distance(ua,focal);
    float fi=smoothstep(1.,0.,fd);
    vec2 focalB=vec2(u_centerB.x*aspect,u_centerB.y);
    float fib=smoothstep(.9,0.,distance(ua,focalB));
    float isStacked=smoothstep(960.,860.,u_resolution.x);
    float hGuard=smoothstep(.25,.55,uv.x);
    float vGuard=smoothstep(.55,.85,uv.y);
    float textGuard=mix(hGuard,vGuard,isStacked);
    float bgLuma=dot(u_bgColor,vec3(.299,.587,.114));
    float lm=step(.5,bgLuma);
    vec3 deepBlue=mix(vec3(.02,.20,.55),vec3(0.,.30,.70),lm);
    vec3 brightBlue=mix(vec3(.10,.50,.95),vec3(0.,.40,.85),lm);
    vec3 teal=mix(vec3(0.,.75,.70),vec3(0.,.55,.50),lm);
    vec3 cyan=mix(vec3(.05,.85,.90),vec3(0.,.60,.65),lm);
    float n1=smoothstep(-.4,.8,pattern);
    float n2=smoothstep(-.2,1.,pattern+q.x*.5);
    float n3=smoothstep(0.,.8,r.x+r.y);
    vec3 auroraColor=mix(deepBlue,brightBlue,n1);
    auroraColor=mix(auroraColor,teal,n2*.6);
    auroraColor=mix(auroraColor,cyan,n3*.3);
    float intensity=(fi*.45+fib*.3)*(0.5+0.5*smoothstep(-.5,.5,pattern))*textGuard;
    intensity=clamp(intensity,0.,1.);
    float tendrils=smoothstep(-.2,.6,pattern)*.12*smoothstep(.9,.2,fd)*textGuard;
    float totalAlpha=clamp(intensity+tendrils,0.,1.);
    vec3 color;
    if(lm>.5){color=mix(u_bgColor,auroraColor*1.4,totalAlpha*.35);}
    else{color=u_bgColor+auroraColor*totalAlpha*.65;}
    float vignette=1.-smoothstep(.5,1.,distance(uv,vec2(.5,.5))*1.2);
    color*=mix(.88,1.,vignette);
    color+=(ditherHash(gl_FragCoord.xy)-.5)/255.;
    gl_FragColor=vec4(color,1.);
  }
`;

// ─────────────────────────────────────────────
//  2. VELODROME  — concentric speed rings
//  Inspired by cycling: motion blur, pace lines,
//  the tunnel-vision of a fast descent.
// ─────────────────────────────────────────────

const FRAG_VELODROME = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
#else
  precision mediump float;
#endif
  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec3 u_bgColor;
  uniform vec2 u_centerA;
  uniform vec2 u_centerB;

  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float noise(vec2 p){
    vec2 i=floor(p), f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
               mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);
  }

  void main(){
    vec2 uv=gl_FragCoord.xy/u_resolution;
    float aspect=u_resolution.x/u_resolution.y;
    vec2 ua=vec2(uv.x*aspect,uv.y);

    // focal: hero image centre
    vec2 focal=vec2(u_centerA.x*aspect,u_centerA.y);
    vec2 delta=ua-focal;
    float dist=length(delta);
    float angle=atan(delta.y,delta.x);

    float t=u_time*.35;

    // speed rings radiate outward from focal
    float ring=fract(dist*4.5-t*.8);
    float ringGlow=pow(smoothstep(1.,0.,ring)*.85+smoothstep(0.,.15,ring)*.15,2.2);

    // angular spokes – like a spinning wheel
    float spoke=abs(sin(angle*12.+t*2.2))*.3;

    // motion-blur streaks: radial noise warped by time
    float streak=noise(vec2(angle*3.+t*.5, dist*6.-t));
    streak=smoothstep(.45,.75,streak)*.5;

    // text / layout guard (same logic as original)
    float isStacked=smoothstep(960.,860.,u_resolution.x);
    float hGuard=smoothstep(.2,.5,uv.x);
    float vGuard=smoothstep(.52,.82,uv.y);
    float guard=mix(hGuard,vGuard,isStacked);

    float bgLuma=dot(u_bgColor,vec3(.299,.587,.114));
    float lm=step(.5,bgLuma);

    // palette: brand deep-blue → mid-blue → teal  (#0066b2 → #3387cc → #00c2a8)
    // light-mode values are deeper so they read against near-white bg
    vec3 rimColor   =mix(vec3(.0,.25,.44),vec3(.0,.20,.50),lm);
    vec3 midColor   =mix(vec3(.0,.40,.70),vec3(.0,.35,.72),lm);
    vec3 coreColor  =mix(vec3(.0,.76,.66),vec3(.0,.58,.52),lm);

    float focalFade=smoothstep(1.,.0,dist);
    float combined=(ringGlow*.6+spoke*.25+streak*.15)*focalFade*guard;
    combined=clamp(combined,0.,1.);

    vec3 c=mix(rimColor,midColor,ringGlow);
    c=mix(c,coreColor,pow(focalFade,3.)*.6);

    vec3 color;
    if(lm>.5){color=mix(u_bgColor,c*1.3,combined*.38);}
    else{color=u_bgColor+c*combined*.62;}

    float vignette=1.-smoothstep(.4,.9,distance(uv,vec2(.5,.5))*1.3);
    color*=mix(.82,1.,vignette);
    color+=(hash(gl_FragCoord.xy)-.5)/255.;
    gl_FragColor=vec4(color,1.);
  }
`;

// ─────────────────────────────────────────────
//  3. KEYS  — piano waveform / interference
//  Soft standing waves reminiscent of piano
//  harmonics and the sustain pedal's bloom.
// ─────────────────────────────────────────────

const FRAG_KEYS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
#else
  precision mediump float;
#endif
  float ditherHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec3 u_bgColor;
  uniform vec2 u_centerA;
  uniform vec2 u_centerB;

  void main(){
    vec2 uv=gl_FragCoord.xy/u_resolution;
    float aspect=u_resolution.x/u_resolution.y;
    vec2 ua=vec2(uv.x*aspect,uv.y);

    vec2 focal=vec2(u_centerA.x*aspect,u_centerA.y);
    float dist=distance(ua,focal);
    float t=u_time*.18;

    // standing harmonic waves — piano overtone series (1,2,3,5,8 ratio)
    float w1=sin(dist*18.-t*3.1)*sin(ua.x*6.+t*.7);
    float w2=sin(dist*36.-t*6.0)*sin(ua.y*4.5+t*.4)*.6;
    float w3=sin(dist*54.-t*9.2)*sin((ua.x+ua.y)*3.+t*.5)*.35;
    float w4=sin(dist*90.-t*14.)*sin(ua.x*8.-ua.y*3.+t*.9)*.2;
    float wave=(w1+w2+w3+w4)*0.45+0.5;

    // envelope: tightest around focal, fading like sustain pedal
    float env=smoothstep(1.05,.0,dist)*smoothstep(.0,.1,dist);

    // text guard
    float isStacked=smoothstep(960.,860.,u_resolution.x);
    float hGuard=smoothstep(.22,.52,uv.x);
    float vGuard=smoothstep(.54,.84,uv.y);
    float guard=mix(hGuard,vGuard,isStacked);

    float bgLuma=dot(u_bgColor,vec3(.299,.587,.114));
    float lm=step(.5,bgLuma);

    // palette: deep blue → brand blue → teal highlight (#0066b2 family)
    // light-mode: keep hues saturated, prevent wash-out against white bg
    vec3 deep  =mix(vec3(.0,.18,.42),vec3(.0,.15,.48),lm);
    vec3 mid   =mix(vec3(.0,.40,.70),vec3(.0,.32,.70),lm);
    vec3 bright=mix(vec3(.44,.84,.90),vec3(.0,.62,.82),lm);
    vec3 teal  =mix(vec3(.0,.76,.66),vec3(.0,.55,.50),lm);

    float n=clamp(wave,0.,1.);
    vec3 c=mix(deep,mid,n);
    c=mix(c,bright,pow(n,3.)*.7);
    c=mix(c,teal,smoothstep(.75,.95,wave)*env*.5);

    float intensity=env*(.4+.6*abs(w1))*.85*guard;
    intensity=clamp(intensity,0.,1.);

    vec3 color;
    if(lm>.5){color=mix(u_bgColor,c*1.35,intensity*.35);}
    else{color=u_bgColor+c*intensity*.62;}

    float vignette=1.-smoothstep(.45,.95,distance(uv,vec2(.5,.5))*1.25);
    color*=mix(.84,1.,vignette);
    color+=(ditherHash(gl_FragCoord.xy)-.5)/255.;
    gl_FragColor=vec4(color,1.);
  }
`;

// ─────────────────────────────────────────────
//  4. SIGNAL  — data / connectivity mesh
//  Clean hexagonal Voronoi cells with drifting
//  edges — a nod to platform infrastructure,
//  APIs, and payment networks.
// ─────────────────────────────────────────────

const FRAG_SIGNAL = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
#else
  precision mediump float;
#endif
  float ditherHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec3 u_bgColor;
  uniform vec2 u_centerA;
  uniform vec2 u_centerB;

  vec2 hash2(vec2 p){
    p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));
    return fract(sin(p)*43758.5453);
  }

  // Voronoi returning edge distance
  float voronoi(vec2 p, float t){
    vec2 i=floor(p), f=fract(p);
    float minD1=8., minD2=8.;
    for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){
      vec2 g=vec2(float(x),float(y));
      vec2 o=hash2(i+g);
      o=.5+.45*sin(t*.4+6.2831*o);
      vec2 r=g+o-f;
      float d=dot(r,r);
      if(d<minD1){minD2=minD1;minD1=d;}
      else if(d<minD2){minD2=d;}
    }
    return sqrt(minD2)-sqrt(minD1); // edge distance
  }

  void main(){
    vec2 uv=gl_FragCoord.xy/u_resolution;
    float aspect=u_resolution.x/u_resolution.y;
    vec2 ua=vec2(uv.x*aspect,uv.y);

    vec2 focal=vec2(u_centerA.x*aspect,u_centerA.y);
    float dist=distance(ua,focal);
    float t=u_time;

    float zoom=mix(4.5,6.5,smoothstep(0.,.8,dist));
    float edge=voronoi(ua*zoom,t);
    // map edge to thin bright lines
    float line=smoothstep(.06,.0,edge);
    float glow=smoothstep(.18,.0,edge)*.35;

    // pulse along edges from focal
    float pulse=sin(dist*22.-t*2.8)*.5+.5;
    float signal=line*(.5+.5*pulse)+glow;

    // fade into focal point (data converges)
    float env=smoothstep(1.,.05,dist);

    // text guard
    float isStacked=smoothstep(960.,860.,u_resolution.x);
    float hGuard=smoothstep(.2,.5,uv.x);
    float vGuard=smoothstep(.52,.82,uv.y);
    float guard=mix(hGuard,vGuard,isStacked);

    float bgLuma=dot(u_bgColor,vec3(.299,.587,.114));
    float lm=step(.5,bgLuma);

    vec3 edgeColor=mix(vec3(.0,.32,.56),vec3(.0,.28,.62),lm);
    vec3 nodeColor=mix(vec3(.0,.53,.80),vec3(.0,.42,.78),lm);
    vec3 pulseColor=mix(vec3(.44,.90,.84),vec3(.0,.65,.60),lm);

    float n=clamp(signal,0.,1.);
    vec3 c=mix(edgeColor,nodeColor,line);
    c=mix(c,pulseColor,pulse*line*.6);

    float intensity=n*env*guard;
    intensity=clamp(intensity,0.,1.);

    vec3 color;
    if(lm>.5){color=mix(u_bgColor,c*1.5,intensity*.45);}
    else{color=u_bgColor+c*intensity*.6;}

    float vignette=1.-smoothstep(.4,.9,distance(uv,vec2(.5,.5))*1.3);
    color*=mix(.83,1.,vignette);
    color+=(ditherHash(gl_FragCoord.xy)-.5)/255.;
    gl_FragColor=vec4(color,1.);
  }
`;

// ─────────────────────────────────────────────
//  5. TOPOLOGY  — elevation contour map
//  Layered contour lines like a cycling route
//  elevation profile or a UX flow diagram.
// ─────────────────────────────────────────────

const FRAG_TOPOLOGY = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
#else
  precision mediump float;
#endif
  float ditherHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec3 u_bgColor;
  uniform vec2 u_centerA;
  uniform vec2 u_centerB;

  vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
  vec2 mod289v2(vec2 x){return x-floor(x*(1./289.))*289.;}
  vec3 permute(vec3 x){return mod289(((x*34.)+1.)*x);}
  float snoise(vec2 v){
    const vec4 C=vec4(.211324865405187,.366025403784439,-.577350269189626,.024390243902439);
    vec2 i=floor(v+dot(v,C.yy));
    vec2 x0=v-i+dot(i,C.xx);
    vec2 i1=(x0.x>x0.y)?vec2(1.,0.):vec2(0.,1.);
    vec4 x12=x0.xyxy+C.xxzz; x12.xy-=i1;
    i=mod289v2(i);
    vec3 p=permute(permute(i.y+vec3(0.,i1.y,1.))+i.x+vec3(0.,i1.x,1.));
    vec3 m=max(.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.);
    m=m*m;m=m*m;
    vec3 x_=2.*fract(p*C.www)-1.;
    vec3 h=abs(x_)-.5;
    vec3 ox=floor(x_+.5);
    vec3 a0=x_-ox;
    m*=1.79284291400159-.85373472095314*(a0*a0+h*h);
    vec3 g;g.x=a0.x*x0.x+h.x*x0.y;g.yz=a0.yz*x12.xz+h.yz*x12.yw;
    return 130.*dot(m,g);
  }
  float fbm(vec2 p){
    float v=0.,a=.5,f=1.;
    for(int i=0;i<4;i++){v+=a*snoise(p*f);f*=2.;a*=.5;}
    return v;
  }

  // Sharp contour line at elevation bands
  float contour(float h, float band, float width){
    float f=fract(h*band);
    return smoothstep(width,0.,min(f,1.-f));
  }

  void main(){
    vec2 uv=gl_FragCoord.xy/u_resolution;
    float aspect=u_resolution.x/u_resolution.y;
    vec2 ua=vec2(uv.x*aspect,uv.y);

    vec2 focal=vec2(u_centerA.x*aspect,u_centerA.y);
    float dist=distance(ua,focal);
    float t=u_time*.05;

    // elevation field centred on focal
    float elevation=fbm(ua*2.2+t*.4+vec2(focal.x*2.,focal.y*2.));
    elevation=(elevation*.5+.5); // 0..1

    // multi-band contours (major + minor)
    float major=contour(elevation, 6., .015);
    float minor=contour(elevation,18., .008)*.45;
    float line=clamp(major+minor,0.,1.);

    // hillshade — faux lighting from top-right
    float ex=snoise(ua*2.2+vec2(.01,0.)+t*.4);
    float ey=snoise(ua*2.2+vec2(0.,.01)+t*.4);
    float shade=dot(normalize(vec3(ex-elevation,ey-elevation,.3)),normalize(vec3(1.,1.,2.)))*.5+.5;

    float env=smoothstep(1.05,.0,dist);

    float isStacked=smoothstep(960.,860.,u_resolution.x);
    float hGuard=smoothstep(.22,.52,uv.x);
    float vGuard=smoothstep(.54,.84,uv.y);
    float guard=mix(hGuard,vGuard,isStacked);

    float bgLuma=dot(u_bgColor,vec3(.299,.587,.114));
    float lm=step(.5,bgLuma);

    // palette: brand navy → mid-blue → teal (#0066b2 → #00c2a8)
    // light mode: much deeper so contour lines are clearly legible on white
    vec3 lowColor  =mix(vec3(.0,.15,.38),vec3(.0,.15,.50),lm);
    vec3 midColor  =mix(vec3(.0,.35,.65),vec3(.0,.30,.68),lm);
    vec3 highColor =mix(vec3(.0,.65,.72),vec3(.0,.50,.60),lm);
    vec3 lineColor =mix(vec3(.44,.90,.84),vec3(.0,.50,.70),lm);

    vec3 terrain=mix(lowColor,midColor,elevation);
    terrain=mix(terrain,highColor,smoothstep(.55,.85,elevation));
    terrain*=mix(.7,1.1,shade);

    vec3 c=mix(terrain,lineColor,line);

    float intensity=(shade*.3+line*.7)*env*guard;
    intensity=clamp(intensity*.9,0.,1.);

    vec3 color;
    if(lm>.5){color=mix(u_bgColor,c*1.5,intensity*.45);}
    else{color=u_bgColor+c*intensity*.62;}

    float vignette=1.-smoothstep(.45,.95,distance(uv,vec2(.5,.5))*1.25);
    color*=mix(.85,1.,vignette);
    color+=(ditherHash(gl_FragCoord.xy)-.5)/255.;
    gl_FragColor=vec4(color,1.);
  }
`;

// ─────────────────────────────────────────────
//  Hidden seasonal shaders (date-triggered only,
//  never in the picker): snowfall, fireworks,
//  Easter eggs/crosses, CNY coin rain, plus the
//  SG/CN/US/ID set in seasonal-shaders.ts.
//  Same guards, palette discipline and 30fps cap
//  as the picker shaders; bounded loops only.
// ─────────────────────────────────────────────

const FRAG_SNOW = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
#else
  precision mediump float;
#endif
  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec3 u_bgColor;
  uniform vec2 u_centerA;
  uniform vec2 u_centerB;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float flakeLayer(vec2 ua,float scale,float speed,float seed){
    vec2 g=vec2(ua.x*scale,ua.y*scale+u_time*speed);
    vec2 id=floor(g);
    vec2 f=fract(g)-.5;
    float h=hash(id+seed);
    vec2 centre=vec2(h-.5,hash(id+seed+7.)-.5)*.55;
    centre.x+=sin(u_time*.7+h*6.2831)*.08;
    vec2 d=f-centre;
    float r=.035+.05*h;
    float disc=smoothstep(r,r*.35,length(d));
    float cross=smoothstep(.012,.0,min(abs(d.x),abs(d.y)))*smoothstep(r*2.2,0.,length(d));
    return clamp(disc*.85+cross*.5,0.,1.)*step(.25,h);
  }
  void main(){
    vec2 uv=gl_FragCoord.xy/u_resolution;
    float aspect=u_resolution.x/u_resolution.y;
    vec2 ua=vec2(uv.x*aspect,uv.y);
    float isStacked=smoothstep(960.,860.,u_resolution.x);
    float guard=mix(smoothstep(.15,.45,uv.x),smoothstep(.5,.8,uv.y),isStacked);
    float snow=flakeLayer(ua,7.,.055,1.)*.55+flakeLayer(ua,12.,.09,19.)*.75+flakeLayer(ua,20.,.14,43.);
    snow=clamp(snow,0.,1.);
    float bgLuma=dot(u_bgColor,vec3(.299,.587,.114));
    float lm=step(.5,bgLuma);
    vec3 flake=mix(vec3(.85,.93,1.),vec3(.35,.55,.85),lm);
    vec3 glow=mix(vec3(.10,.25,.55),vec3(.55,.72,.95),lm);
    vec3 color=u_bgColor+glow*.10*guard;
    color=mix(color,flake,snow*mix(.75,.55,lm)*(.35+.65*guard));
    float vignette=1.-smoothstep(.45,.95,distance(uv,vec2(.5,.5))*1.25);
    color*=mix(.86,1.,vignette);
    color+=(hash(gl_FragCoord.xy)-.5)/255.;
    gl_FragColor=vec4(color,1.);
  }
`;

const FRAG_FIREWORKS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
#else
  precision mediump float;
#endif
  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec3 u_bgColor;
  uniform vec2 u_centerA;
  uniform vec2 u_centerB;
  float hash(float n){return fract(sin(n)*43758.5453);}
  vec3 palette(float h){
    if(h<.25)return vec3(1.,.45,.25);
    if(h<.5)return vec3(.15,.85,.75);
    if(h<.75)return vec3(.45,.65,1.);
    return vec3(1.,.75,.25);
  }
  void main(){
    vec2 uv=gl_FragCoord.xy/u_resolution;
    float aspect=u_resolution.x/u_resolution.y;
    vec2 ua=vec2(uv.x*aspect,uv.y);
    float isStacked=smoothstep(960.,860.,u_resolution.x);
    float guard=mix(smoothstep(.15,.45,uv.x),smoothstep(.5,.8,uv.y),isStacked);
    float bgLuma=dot(u_bgColor,vec3(.299,.587,.114));
    float lm=step(.5,bgLuma);
    vec3 color=u_bgColor+mix(vec3(.04,.05,.16),vec3(.75,.82,1.),lm)*.10*guard;
    for(int i=0;i<6;i++){
      float fi=float(i);
      float cycle=2.6+hash(fi*3.7)*1.4;
      float phase=fract(u_time/cycle+hash(fi*9.1));
      float burst=floor(u_time/cycle+hash(fi*9.1));
      float seed=fi*37.+burst*17.;
      vec2 centre=vec2(.18+.68*hash(seed),.38+.48*hash(seed+3.));
      centre.x*=aspect;
      vec2 d=ua-centre;
      d.y+=phase*phase*.10;
      float dist=length(d);
      float angle=atan(d.y,d.x);
      float radius=.06+phase*.34;
      float ring=exp(-pow((dist-radius)*22.,2.));
      float sparks=pow(abs(sin(angle*14.+seed)),18.);
      float trail=exp(-pow((dist-radius*.82)*16.,2.))*.35;
      float fade=(1.-phase)*(1.-phase)*smoothstep(0.,.06,phase);
      vec3 c=palette(hash(seed+5.));
      color+=c*(ring*sparks+trail*sparks)*fade*mix(.85,.45,lm)*(.35+.65*guard);
      color+=c*exp(-dist*18.)*fade*.25*guard;
    }
    float vignette=1.-smoothstep(.45,.95,distance(uv,vec2(.5,.5))*1.25);
    color*=mix(.86,1.,vignette);
    color+=(hash(gl_FragCoord.x+gl_FragCoord.y*57.)-.5)/255.;
    gl_FragColor=vec4(color,1.);
  }
`;

const FRAG_EASTER = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
#else
  precision mediump float;
#endif
  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec3 u_bgColor;
  uniform vec2 u_centerA;
  uniform vec2 u_centerB;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float box(vec2 p,vec2 b){
    vec2 d=abs(p)-b;
    return length(max(d,0.))+min(max(d.x,d.y),0.);
  }
  vec3 pastel(float h){
    if(h<.25)return vec3(.98,.72,.82);
    if(h<.5)return vec3(.62,.86,.98);
    if(h<.75)return vec3(.72,.94,.78);
    return vec3(.99,.88,.58);
  }
  void main(){
    vec2 uv=gl_FragCoord.xy/u_resolution;
    float aspect=u_resolution.x/u_resolution.y;
    vec2 ua=vec2(uv.x*aspect,uv.y);
    float isStacked=smoothstep(960.,860.,u_resolution.x);
    float guard=mix(smoothstep(.15,.45,uv.x),smoothstep(.5,.8,uv.y),isStacked);
    float bgLuma=dot(u_bgColor,vec3(.299,.587,.114));
    float lm=step(.5,bgLuma);
    vec3 color=u_bgColor+mix(vec3(.10,.08,.22),vec3(.92,.88,1.),lm)*.08*guard;
    for(int layer=0;layer<2;layer++){
      float fl=float(layer);
      float scale=mix(6.,9.,fl);
      vec2 g=vec2(ua.x*scale,ua.y*scale+u_time*mix(.045,.07,fl));
      vec2 id=floor(g);
      vec2 f=fract(g)-.5;
      float h=hash(id+fl*31.);
      if(h>.22){
        vec2 centre=vec2(h-.5,hash(id+13.)-.5)*.5;
        vec2 d=f-centre;
        float sway=sin(u_time*.6+h*6.2831)*.03;
        d.x+=sway;
        float shape;
        vec3 c;
        if(h<.58){
          // Egg: tapered ellipse with a soft stripe.
          vec2 e=d; e.x*=1.25; e.y*=1.-.18*smoothstep(0.,.18,d.y);
          shape=smoothstep(.16,.145,length(e));
          c=pastel(hash(id+7.));
          float stripe=smoothstep(.035,.015,abs(d.y+.02));
          c=mix(c,vec3(1.),stripe*.55);
        }else{
          // Cross: gentle gold, same falling rhythm as the eggs.
          float vertical=box(d,vec2(.035,.16));
          float horizontal=box(d-vec2(0.,.045),vec2(.11,.035));
          shape=smoothstep(.012,-.012,min(vertical,horizontal));
          c=mix(vec3(.98,.78,.35),vec3(.85,.58,.12),lm);
        }
        float alpha=shape*mix(.55,.42,lm)*(.30+.70*guard)*mix(.75,1.,fl);
        color=mix(color,c,clamp(alpha,0.,1.));
      }
    }
    float vignette=1.-smoothstep(.45,.95,distance(uv,vec2(.5,.5))*1.25);
    color*=mix(.88,1.,vignette);
    color+=(hash(gl_FragCoord.xy)-.5)/255.;
    gl_FragColor=vec4(color,1.);
  }
`;

const FRAG_COINS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
#else
  precision mediump float;
#endif
  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec3 u_bgColor;
  uniform vec2 u_centerA;
  uniform vec2 u_centerB;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float box(vec2 p,vec2 b){
    vec2 d=abs(p)-b;
    return length(max(d,0.))+min(max(d.x,d.y),0.);
  }
  void main(){
    vec2 uv=gl_FragCoord.xy/u_resolution;
    float aspect=u_resolution.x/u_resolution.y;
    vec2 ua=vec2(uv.x*aspect,uv.y);
    float isStacked=smoothstep(960.,860.,u_resolution.x);
    float guard=mix(smoothstep(.15,.45,uv.x),smoothstep(.5,.8,uv.y),isStacked);
    float bgLuma=dot(u_bgColor,vec3(.299,.587,.114));
    float lm=step(.5,bgLuma);
    vec3 color=u_bgColor+mix(vec3(.22,.03,.03),vec3(1.,.86,.78),lm)*.09*guard;
    for(int layer=0;layer<2;layer++){
      float fl=float(layer);
      float scale=mix(6.5,9.5,fl);
      vec2 g=vec2(ua.x*scale,ua.y*scale+u_time*mix(.075,.11,fl));
      vec2 id=floor(g);
      vec2 f=fract(g)-.5;
      float h=hash(id+fl*47.);
      if(h>.20){
        vec2 centre=vec2(h-.5,hash(id+11.)-.5)*.5;
        vec2 d=f-centre;
        d.x+=sin(u_time*.8+h*6.2831)*.035;
        float shape;
        vec3 c;
        if(h<.72){
          // Gold cash coin: ring with a square hole, spinning via x squash.
          vec2 q=d;
          q.x/=max(.35,abs(cos(u_time*1.6+h*6.2831)));
          float r=length(q);
          float disc=smoothstep(.15,.135,r);
          float hole=smoothstep(.012,-.012,box(q,vec2(.045)));
          float rim=smoothstep(.018,.0,abs(r-.115));
          shape=disc*(1.-hole);
          c=mix(vec3(.98,.72,.16),vec3(.88,.58,.05),lm);
          c=mix(c,vec3(1.,.90,.45),rim*.7);
        }else{
          // Red envelope with a gold seal.
          float env=smoothstep(.012,-.012,box(d,vec2(.11,.16)));
          float seal=smoothstep(.055,.045,length(d-vec2(0.,.02)));
          shape=env;
          c=mix(vec3(.82,.08,.10),vec3(.72,.05,.08),lm);
          c=mix(c,vec3(.98,.76,.20),seal*.9);
        }
        float alpha=shape*mix(.62,.50,lm)*(.30+.70*guard)*mix(.75,1.,fl);
        color=mix(color,c,clamp(alpha,0.,1.));
      }
    }
    float vignette=1.-smoothstep(.45,.95,distance(uv,vec2(.5,.5))*1.25);
    color*=mix(.88,1.,vignette);
    color+=(hash(gl_FragCoord.xy)-.5)/255.;
    gl_FragColor=vec4(color,1.);
  }
`;

// Parametric seasonal shader for the wider SG/CN/US/ID set: one bounded
// particle system, shape/palette/motion selected per occasion, so each
// new holiday is a config row rather than another copy-pasted fragment.
// Modes: 0 heart, 1 batik flower, 2 confetti, 3 ribbon, 4 star,
// 5 leaf, 6 crescent+lantern, 7 diya, 8 lotus lantern, 9 still
// starfield (Nyepi), 10 moon+lantern, 11 ripples, 12 spring rain,
// 13 pumpkin. Same guard/vignette/dither discipline as above; the
// component's 30fps cap, visibility pause and reduced-motion static
// frame apply unchanged.
function seasonalFrag(mode: number, a: string, b: string, c: string, speed: number, rise: number) {
  return `
#ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
#else
  precision mediump float;
#endif
  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec3 u_bgColor;
  uniform vec2 u_centerA;
  uniform vec2 u_centerB;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float box(vec2 p,vec2 b){
    vec2 d=abs(p)-b;
    return length(max(d,0.))+min(max(d.x,d.y),0.);
  }
  vec2 rot(vec2 p,float t){float s=sin(t);float c=cos(t);return mat2(c,-s,s,c)*p;}
  float shape(vec2 d,float h){
    int mode=${mode};
    if(mode==0){ // heart
      vec2 q=d*7.; q.y+=.25;
      float t=q.x*q.x+q.y*q.y-1.;
      float v=t*t*t-q.x*q.x*q.y*q.y*q.y;
      return smoothstep(.08,-.08,v);
    }
    if(mode==1){ // batik flower: six petals
      float r=length(d); float ang=atan(d.y,d.x);
      float petal=.07+.075*pow(abs(cos(ang*3.)),1.5);
      return smoothstep(.012,-.012,r-petal)*.9+smoothstep(.035,.025,r);
    }
    if(mode==2){ // confetti: tumbling rectangles
      vec2 q=rot(d,u_time*1.8+h*6.2831);
      return smoothstep(.01,-.01,box(q,vec2(.045,.085)));
    }
    if(mode==3){ // ribbon: long waving strip
      vec2 q=rot(d,.5*sin(u_time+h*6.2831)+h*3.14);
      float wave=.035*sin(q.y*28.+u_time*2.+h*6.2831);
      return smoothstep(.012,-.012,box(vec2(q.x+wave,q.y),vec2(.035,.17)));
    }
    if(mode==4){ // star
      float r=length(d); float ang=atan(d.y,d.x);
      float star=.085+.065*pow(abs(cos(ang*2.5)),2.);
      return smoothstep(.012,-.012,r-star);
    }
    if(mode==5){ // leaf: tapered ellipse with a vein
      vec2 q=rot(d,h*6.2831+sin(u_time*.7+h*6.2831)*.5);
      q.x*=1.9; q.y*=1.-.25*smoothstep(0.,.16,q.y);
      float body=smoothstep(.155,.14,length(q));
      float vein=smoothstep(.012,.004,abs(q.x))*body;
      return clamp(body*.9+vein*.4,0.,1.);
    }
    if(mode==6){ // crescent, some cells lanterns
      if(h<.62){
        float disc=smoothstep(.15,.135,length(d));
        float bite=smoothstep(.13,.115,length(d-vec2(.065,.035)));
        return disc*(1.-bite);
      }
      float lamp=smoothstep(.012,-.012,box(d,vec2(.075,.11)));
      float cap=smoothstep(.01,-.01,box(d-vec2(0.,.13),vec2(.045,.02)));
      return max(lamp*.85,cap);
    }
    if(mode==7){ // diya: bowl plus flickering flame
      float bowl=smoothstep(.012,-.012,box(d+vec2(0.,.05),vec2(.13,.045)))*smoothstep(.02,-.04,d.y+.02);
      float flick=.85+.15*sin(u_time*7.+h*40.);
      vec2 q=(d-vec2(0.,.055*flick))*vec2(2.6,1.4);
      float flame=smoothstep(.11,.05,length(q));
      return clamp(bowl+flame,0.,1.);
    }
    if(mode==8){ // lotus: three petals over a lantern glow
      float glow=smoothstep(.2,.02,length(d))*.45;
      float petals=0.;
      for(int i=-1;i<=1;i++){
        vec2 q=rot(d-vec2(float(i)*.075,-.02),float(i)*.65);
        q.x*=2.2;
        petals=max(petals,smoothstep(.14,.125,length(q)));
      }
      return clamp(petals+glow,0.,1.);
    }
    if(mode==10){ // lantern (moon added in main)
      vec2 q=d; q.x*=1.25;
      float body=smoothstep(.15,.135,length(q));
      float ribs=smoothstep(.02,.0,abs(sin(atan(d.y,d.x)*6.)))*body*.35;
      float cap=smoothstep(.01,-.01,box(d-vec2(0.,.145),vec2(.05,.02)));
      return clamp(body*.9+ribs+cap,0.,1.);
    }
    if(mode==12){ // spring rain streak
      vec2 q=rot(d,.28);
      return smoothstep(.008,-.008,box(q,vec2(.008,.11)));
    }
    if(mode==13){ // pumpkin with grooves and stem
      vec2 q=d; q.x*=.82;
      float body=smoothstep(.16,.145,length(q));
      float grooves=.75+.25*sin(atan(d.y,d.x)*7.);
      float stem=smoothstep(.01,-.01,box(rot(d-vec2(.01,.16),.25),vec2(.025,.045)));
      return clamp(body*grooves+stem,0.,1.);
    }
    return smoothstep(.1,.08,length(d));
  }
  void main(){
    vec2 uv=gl_FragCoord.xy/u_resolution;
    float aspect=u_resolution.x/u_resolution.y;
    vec2 ua=vec2(uv.x*aspect,uv.y);
    float isStacked=smoothstep(960.,860.,u_resolution.x);
    float guard=mix(smoothstep(.15,.45,uv.x),smoothstep(.5,.8,uv.y),isStacked);
    float bgLuma=dot(u_bgColor,vec3(.299,.587,.114));
    float lm=step(.5,bgLuma);
    vec3 colA=${a};
    vec3 colB=${b};
    vec3 colC=${c};
    vec3 color=u_bgColor+mix(colA,vec3(1.),lm*.55)*.07*guard;
    int mode=${mode};
    if(mode==1){ // batik weave behind the flowers
      vec2 w=ua*9.;
      float weave=sin(w.x*3.14159)*sin(w.y*3.14159);
      float diamond=smoothstep(.92,1.,abs(sin((ua.x+ua.y)*14.))*abs(sin((ua.x-ua.y)*14.)));
      color+=mix(colA,colB,.5)*(weave*.015+diamond*.05)*guard*mix(1.,.6,lm);
    }
    if(mode==9){ // Nyepi: near-still starfield, nothing falls
      vec2 g=ua*26.;
      vec2 id=floor(g);
      vec2 f=fract(g)-.5;
      float h=hash(id);
      vec2 centre=vec2(h-.5,hash(id+7.)-.5)*.6;
      float twinkle=.75+.25*sin(u_time*.35+h*6.2831);
      float star=smoothstep(.05,.01,length(f-centre))*step(.55,h)*twinkle;
      color+=mix(vec3(.9,.94,1.),vec3(.35,.45,.75),lm)*star*.5*(.25+.75*guard);
    }
    if(mode==10){ // Mid-Autumn full moon, upper area away from text
      vec2 moonC=vec2(mix(.82,.5,isStacked)*aspect,mix(.78,.88,isStacked));
      float md=length(ua-moonC);
      float moon=smoothstep(.115,.105,md);
      float halo=exp(-md*7.)*.28;
      color+=mix(vec3(1.,.9,.68),vec3(.92,.72,.35),lm)*(moon*.75+halo)*(.35+.65*guard);
    }
    if(mode==11){ // Dragon Boat ripples along the lower edge
      for(int i=0;i<5;i++){
        float fi=float(i);
        vec2 centre=vec2((.12+.19*fi+ .05*sin(fi*7.))*aspect,.10+.05*hash(vec2(fi,3.)));
        float phase=fract(u_time*.14+fi*.23);
        float ring=exp(-pow((length(ua-centre)-phase*.22)*26.,2.))*(1.-phase);
        color+=mix(colA,colB,fi/4.)*ring*.4*guard;
      }
    }
    if(mode!=9){
      for(int layer=0;layer<2;layer++){
        float fl=float(layer);
        float scale=mix(6.,9.,fl);
        float dir=${rise.toFixed(1)};
        vec2 g=vec2(ua.x*scale,ua.y*scale+dir*u_time*mix(${speed.toFixed(3)},${(speed * 1.5).toFixed(3)},fl));
        vec2 id=floor(g);
        vec2 f=fract(g)-.5;
        float h=hash(id+fl*37.);
        if(h>.24){
          vec2 centre=vec2(h-.5,hash(id+11.)-.5)*.5;
          vec2 d=f-centre;
          d.x+=sin(u_time*.7+h*6.2831)*.03;
          float s=shape(d,h);
          vec3 c=h<.4?colA:(h<.72?colB:colC);
          if(mode==7&&d.y>.0)c=colC; // diya flames read warm
          float alpha=s*mix(.58,.46,lm)*(.30+.70*guard)*mix(.75,1.,fl);
          color=mix(color,c,clamp(alpha,0.,1.));
        }
      }
    }
    float vignette=1.-smoothstep(.45,.95,distance(uv,vec2(.5,.5))*1.25);
    color*=mix(.88,1.,vignette);
    color+=(hash(gl_FragCoord.xy)-.5)/255.;
    gl_FragColor=vec4(color,1.);
  }
`;
}

const FRAG_VALENTINE = seasonalFrag(
  0,
  "vec3(.92,.30,.42)",
  "vec3(.98,.55,.65)",
  "vec3(.85,.18,.32)",
  0.05,
  1,
);
const FRAG_KARTINI = seasonalFrag(
  1,
  "vec3(.55,.32,.16)",
  "vec3(.85,.55,.25)",
  "vec3(.96,.80,.55)",
  0.035,
  1,
);
const FRAG_SG_NATIONAL = seasonalFrag(
  2,
  "vec3(.85,.10,.16)",
  "vec3(.98,.98,.98)",
  "vec3(.95,.35,.38)",
  0.09,
  1,
);
const FRAG_ID_INDEPENDENCE = seasonalFrag(
  3,
  "vec3(.82,.08,.12)",
  "vec3(.98,.98,.98)",
  "vec3(.90,.25,.28)",
  0.06,
  1,
);
const FRAG_US_INDEPENDENCE = seasonalFrag(
  4,
  "vec3(.75,.12,.20)",
  "vec3(.98,.98,.98)",
  "vec3(.16,.25,.62)",
  0.06,
  1,
);
const FRAG_THANKSGIVING = seasonalFrag(
  5,
  "vec3(.85,.45,.14)",
  "vec3(.72,.26,.10)",
  "vec3(.92,.68,.22)",
  0.055,
  1,
);
const FRAG_EID = seasonalFrag(
  6,
  "vec3(.95,.78,.35)",
  "vec3(.18,.62,.48)",
  "vec3(.98,.88,.55)",
  0.04,
  -1,
);
const FRAG_DEEPAVALI = seasonalFrag(
  7,
  "vec3(.72,.38,.14)",
  "vec3(.92,.55,.16)",
  "vec3(1.,.82,.35)",
  0.03,
  -1,
);
const FRAG_VESAK = seasonalFrag(
  8,
  "vec3(.96,.62,.72)",
  "vec3(.98,.82,.88)",
  "vec3(1.,.78,.42)",
  0.04,
  -1,
);
const FRAG_NYEPI = seasonalFrag(
  9,
  "vec3(.20,.28,.55)",
  "vec3(.35,.45,.75)",
  "vec3(.9,.94,1.)",
  0.0,
  1,
);
const FRAG_MID_AUTUMN = seasonalFrag(
  10,
  "vec3(.92,.42,.20)",
  "vec3(.98,.68,.28)",
  "vec3(.85,.20,.22)",
  0.045,
  -1,
);
const FRAG_DRAGON_BOAT = seasonalFrag(
  11,
  "vec3(.16,.55,.42)",
  "vec3(.25,.68,.55)",
  "vec3(.55,.82,.62)",
  0.05,
  1,
);
const FRAG_QINGMING = seasonalFrag(
  12,
  "vec3(.45,.68,.52)",
  "vec3(.62,.80,.66)",
  "vec3(.35,.58,.45)",
  0.14,
  1,
);
const FRAG_HALLOWEEN = seasonalFrag(
  13,
  "vec3(.92,.48,.12)",
  "vec3(.82,.36,.08)",
  "vec3(.45,.62,.25)",
  0.05,
  1,
);

const FRAG_MAP: Record<ShaderId, string> = {
  aurora: FRAG_AURORA,
  velodrome: FRAG_VELODROME,
  keys: FRAG_KEYS,
  signal: FRAG_SIGNAL,
  topology: FRAG_TOPOLOGY,
  snow: FRAG_SNOW,
  fireworks: FRAG_FIREWORKS,
  easter: FRAG_EASTER,
  coins: FRAG_COINS,
  eid: FRAG_EID,
  deepavali: FRAG_DEEPAVALI,
  vesak: FRAG_VESAK,
  nyepi: FRAG_NYEPI,
  "sg-national": FRAG_SG_NATIONAL,
  "id-independence": FRAG_ID_INDEPENDENCE,
  "us-independence": FRAG_US_INDEPENDENCE,
  "mid-autumn": FRAG_MID_AUTUMN,
  "dragon-boat": FRAG_DRAGON_BOAT,
  qingming: FRAG_QINGMING,
  kartini: FRAG_KARTINI,
  valentine: FRAG_VALENTINE,
  halloween: FRAG_HALLOWEEN,
  thanksgiving: FRAG_THANKSGIVING,
};

// ─────────────────────────────────────────────
//  Component state
// ─────────────────────────────────────────────

const canvasRef = ref<HTMLCanvasElement | null>(null);
const isMounted = ref(false);
// Set when WebGL context creation fails (some in-app WebViews): the canvas
// stays hidden instead of painting an opaque blank rectangle over the hero.
const webglUnavailable = ref(false);
// Set by the runtime pixel probe below when Signal collapses to a
// saturated blue fill on this GPU. The
// canvas hides (CSS ambient background remains) and the picker stays
// available so the visitor can switch to a shader that renders correctly.
const shaderBroken = ref(false);
const showPicker = ref(false);
let probePending = false;

// Pick a random shader once per hard page load, persist through SPA navigation.
// sessionStorage survives Vue-router pushes but is cleared on a true reload —
// exactly the behaviour we want (random on refresh, stable while browsing).
function pickInitialShader(): ShaderId {
  // Seasonal windows always win first on load, ahead of any stored or
  // random picker shader. A visitor can still pick another shader for
  // the session; the next hard load in the window starts seasonal again.
  const seasonal = seasonalShaderForDate(new Date());
  if (seasonal) return seasonal;
  const stored = sessionStorage.getItem("activeShader") as PickerShaderId | null;
  if (stored && SHADERS.some(shader => shader.id === stored)) return stored;
  const ids = SHADERS.map(s => s.id);
  const picked = ids[Math.floor(Math.random() * ids.length)];
  sessionStorage.setItem("activeShader", picked);
  return picked;
}

const activeShader = ref<ShaderId>(typeof window !== "undefined" ? pickInitialShader() : "aurora");

let animationId: number;
let isVisible = true;
let isInViewport = true;
let visibilityHandler: (() => void) | null = null;
let io: IntersectionObserver | null = null;
let gl: WebGLRenderingContext | null = null;
let currentProgram: WebGLProgram | null = null;
let themeObserver: MutationObserver | null = null;
let ro: ResizeObserver | null = null;
let shaderSwitchHandler: ((e: Event) => void) | null = null;

const bgColorUniform = ref<[number, number, number]>([0.094, 0.094, 0.102]);
let uniformLocs: {
  res: WebGLUniformLocation | null;
  time: WebGLUniformLocation | null;
  bg: WebGLUniformLocation | null;
  centerA: WebGLUniformLocation | null;
  centerB: WebGLUniformLocation | null;
} = { res: null, time: null, bg: null, centerA: null, centerB: null };

// Cache compiled programs so switching is instant after first compile
const programCache = new Map<ShaderId, WebGLProgram>();

function getBgColor(): [number, number, number] {
  const isDark = document.documentElement.classList.contains("dark");
  return isDark ? [0.094, 0.094, 0.102] : [0.99, 0.99, 0.99];
}

function getHeroImageCenter(): [number, number] {
  const img = document.querySelector(".VPHero .image-container") as HTMLElement;
  const canvas = canvasRef.value;
  if (!img || !canvas) return [0.7, 0.65];
  const imgRect = img.getBoundingClientRect();
  const canvasRect = canvas.getBoundingClientRect();
  const x = (imgRect.left + imgRect.width / 2 - canvasRect.left) / canvasRect.width;
  const y = 1.0 - (imgRect.top + imgRect.height / 2 - canvasRect.top) / canvasRect.height;
  return [x, y];
}

function createShader(g: WebGLRenderingContext, type: number, src: string) {
  const s = g.createShader(type)!;
  g.shaderSource(s, src);
  g.compileShader(s);
  if (!g.getShaderParameter(s, g.COMPILE_STATUS)) {
    console.error(g.getShaderInfoLog(s));
    g.deleteShader(s);
    return null;
  }
  return s;
}

function buildProgram(g: WebGLRenderingContext, fragSrc: string): WebGLProgram | null {
  const vs = createShader(g, g.VERTEX_SHADER, VERT);
  const fs = createShader(g, g.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) return null;
  const prog = g.createProgram();
  g.attachShader(prog, vs);
  g.attachShader(prog, fs);
  g.linkProgram(prog);
  if (!g.getProgramParameter(prog, g.LINK_STATUS)) {
    console.error(g.getProgramInfoLog(prog));
    return null;
  }
  return prog;
}

function switchShader(id: ShaderId) {
  if (!gl) return;

  // Use cached program if available, otherwise compile now
  let prog = programCache.get(id) ?? null;
  if (!prog) {
    prog = buildProgram(gl, FRAG_MAP[id]);
    if (!prog) return;
    programCache.set(id, prog);
  }

  currentProgram = prog;
  gl.useProgram(prog);

  const posLoc = gl.getAttribLocation(prog, "a_position");
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  uniformLocs = {
    res: gl.getUniformLocation(prog, "u_resolution"),
    time: gl.getUniformLocation(prog, "u_time"),
    bg: gl.getUniformLocation(prog, "u_bgColor"),
    centerA: gl.getUniformLocation(prog, "u_centerA"),
    centerB: gl.getUniformLocation(prog, "u_centerB"),
  };

  activeShader.value = id;
  showPicker.value = false;
  // Every shader gets a fresh chance; Signal's first frame is probed.
  shaderBroken.value = false;
  probePending = id === "signal";
  // Only picker choices persist; a seasonal shader must not stick in
  // sessionStorage past its window or overwrite the visitor's choice.
  if (!isSeasonalShaderId(id)) sessionStorage.setItem("activeShader", id);
}

const activeShaderMeta = computed(
  () =>
    SHADERS.find(shader => shader.id === activeShader.value) ??
    SEASONAL_SHADERS[activeShader.value as SeasonalShaderId],
);

watch(activeShader, id => switchShader(id));

// Pre-compile remaining shaders during browser idle time so switching feels instant.
// Uses requestIdleCallback so it never competes with the initial render or user input.
function precompileOthers(active: ShaderId) {
  const rest = SHADERS.map(s => s.id).filter(id => id !== active);
  let i = 0;
  const step = (deadline: IdleDeadline) => {
    while (i < rest.length && deadline.timeRemaining() > 4) {
      const id = rest[i++];
      if (gl && !programCache.has(id)) {
        const prog = buildProgram(gl, FRAG_MAP[id]);
        if (prog) programCache.set(id, prog);
      }
    }
    if (i < rest.length) requestIdleCallback(step);
  };
  // Fallback for Safari which lacks requestIdleCallback
  if (typeof requestIdleCallback !== "undefined") {
    requestIdleCallback(step, { timeout: 4000 });
  } else {
    setTimeout(
      () =>
        rest.forEach(id => {
          if (gl && !programCache.has(id)) {
            const prog = buildProgram(gl, FRAG_MAP[id]);
            if (prog) programCache.set(id, prog);
          }
        }),
      2000,
    );
  }
}

// ─────────────────────────────────────────────
//  Lifecycle
// ─────────────────────────────────────────────

let startTime = 0;

onMounted(() => {
  if (typeof window === "undefined") return;
  isMounted.value = true;
  bgColorUniform.value = getBgColor();

  themeObserver = new MutationObserver(mutations => {
    for (const m of mutations) {
      if (m.attributeName === "class") bgColorUniform.value = getBgColor();
    }
  });
  themeObserver.observe(document.documentElement, { attributes: true });

  const initGL = () => {
    const canvas = canvasRef.value;
    if (!canvas) return;

    gl = canvas.getContext("webgl");
    if (!gl) {
      webglUnavailable.value = true;
      return;
    }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    switchShader(activeShader.value);
    precompileOthers(activeShader.value);

    ro = new ResizeObserver(() => {
      if (!canvas || !gl) return;
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
    });
    ro.observe(canvas);
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    gl.viewport(0, 0, canvas.width, canvas.height);

    startTime = performance.now();

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const FRAME_INTERVAL = 1000 / 30; // 30fps is indistinguishable for a slow ambient shader
    let lastFrame = 0;

    // Some WebView GPUs declare highp yet still collapse Signal's Voronoi
    // edge distance, painting a saturated blue fill instead of sparse thin
    // lines on the dark background. Sample the first Signal frame (same
    // task as the draw, so the drawing buffer is still valid) and hide the
    // canvas if most samples are saturated blue. Healthy Signal is mostly
    // background, so this cannot false-positive on a correct render.
    const probeSignalFrame = () => {
      probePending = false;
      if (!gl || canvas.width === 0 || canvas.height === 0) return;
      const SAMPLES = 24;
      const pixel = new Uint8Array(4);
      let saturated = 0;
      for (let y = 0; y < SAMPLES; y++) {
        for (let x = 0; x < SAMPLES; x++) {
          gl.readPixels(
            Math.floor(((x + 0.5) / SAMPLES) * canvas.width),
            Math.floor(((y + 0.5) / SAMPLES) * canvas.height),
            1,
            1,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            pixel,
          );
          if (pixel[2] > 90 && pixel[2] > pixel[0] + 60) saturated++;
        }
      }
      if (saturated / (SAMPLES * SAMPLES) > 0.55) shaderBroken.value = true;
    };

    const drawFrame = (now: number) => {
      if (!gl || !currentProgram) return;
      const t = (now - startTime) / 1000;
      const [cx, cy] = getHeroImageCenter();
      gl.uniform2f(uniformLocs.centerA, cx + 0.01, cy - 0.1);
      gl.uniform2f(uniformLocs.centerB, cx - 0.01, cy);
      gl.uniform2f(uniformLocs.res, canvas.width, canvas.height);
      gl.uniform1f(uniformLocs.time, t);
      gl.uniform3f(uniformLocs.bg, ...bgColorUniform.value);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (probePending) probeSignalFrame();
    };

    const render = (now: number) => {
      if (!isVisible || !isInViewport) return; // paused; resumed by observers below
      if (now - lastFrame >= FRAME_INTERVAL) {
        lastFrame = now;
        drawFrame(now);
      }
      animationId = requestAnimationFrame(render);
    };

    const resume = () => {
      if (reducedMotion) return;
      cancelAnimationFrame(animationId);
      animationId = requestAnimationFrame(render);
    };

    visibilityHandler = () => {
      isVisible = !document.hidden;
      if (isVisible) resume();
    };
    document.addEventListener("visibilitychange", visibilityHandler);

    io = new IntersectionObserver(entries => {
      isInViewport = entries[0]?.isIntersecting ?? true;
      if (isInViewport) resume();
    });
    io.observe(canvas);

    if (reducedMotion) {
      drawFrame(startTime + 10000); // one static frame
    } else {
      render(performance.now());
    }
  };

  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(initGL, { timeout: 3000 });
  } else {
    setTimeout(initGL, 100);
  }

  shaderSwitchHandler = (e: Event) => {
    const id = (e as CustomEvent<{ id: string }>).detail.id;
    // External switches (terminal, glitch) may only select picker shaders.
    if (SHADERS.some(shader => shader.id === id)) switchShader(id as PickerShaderId);
  };
  window.addEventListener("switchShader", shaderSwitchHandler);
});

onUnmounted(() => {
  themeObserver?.disconnect();
  ro?.disconnect();
  io?.disconnect();
  if (visibilityHandler) document.removeEventListener("visibilitychange", visibilityHandler);
  cancelAnimationFrame(animationId);
  gl = null;
  if (shaderSwitchHandler) {
    window.removeEventListener("switchShader", shaderSwitchHandler);
  }
});
</script>

<template>
  <canvas
    v-show="isMounted && !webglUnavailable && !shaderBroken"
    ref="canvasRef"
    class="shader-bg"
    aria-hidden="true"
  />

  <!-- Shader picker -->
  <Transition name="fade">
    <div v-if="isMounted" class="shader-picker" :class="{ open: showPicker }">
      <!-- Toggle button -->
      <button
        class="picker-toggle"
        :title="`Current: ${activeShaderMeta.label}`"
        aria-label="Switch background"
        @click="showPicker = !showPicker"
      >
        <span class="toggle-icon">{{ activeShaderMeta.icon }}</span>
        <span class="toggle-chevron" :class="{ rotated: showPicker }">›</span>
      </button>

      <!-- Option list -->
      <Transition name="slide">
        <div v-if="showPicker" class="picker-options">
          <button
            v-for="shader in SHADERS"
            :key="shader.id"
            class="picker-option"
            :class="{ active: activeShader === shader.id }"
            @click="switchShader(shader.id)"
          >
            <span class="option-icon">{{ shader.icon }}</span>
            <span class="option-label">{{ shader.label }}</span>
          </button>
        </div>
      </Transition>
    </div>
  </Transition>
</template>

<style scoped>
/* ── Canvas ──────────────────────────────── */
.shader-bg {
  position: absolute;
  inset: 0;
  bottom: -20px;
  width: 100%;
  height: calc(100% + 20px);
  display: block;
  pointer-events: none;
  z-index: 0;
  -webkit-mask-image: linear-gradient(to bottom, black 70%, transparent 100%);
  mask-image: linear-gradient(to bottom, black 70%, transparent 100%);
}

/* ── Picker wrapper ──────────────────────── */
.shader-picker {
  /*
   * Fixed so it escapes .VPHero's overflow:hidden.
   * Sits just below the navbar (~64px) and hugs the
   * content column's right edge like the chat widget.
   */
  position: absolute;
  top: calc(64px + 0.75rem);
  right: max(1rem, calc(50vw - 720px + 1.5rem));
  z-index: 15;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.4rem;
}

/* ── Toggle pill ─────────────────────────── */
.picker-toggle {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.38rem 0.8rem 0.38rem 0.65rem;
  border-radius: 99px;
  /* Glassmorphic — matches site's --glass-bg + --glass-border variables */
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(20px) saturate(1.6);
  -webkit-backdrop-filter: blur(20px) saturate(1.6);
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.75rem;
  font-family: inherit;
  letter-spacing: 0.04em;
  cursor: pointer;
  transition:
    background 0.2s,
    border-color 0.2s,
    transform 0.15s;
  box-shadow:
    0 2px 12px rgba(0, 0, 0, 0.28),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

/* Light-mode variant */
:root:not(.dark) .picker-toggle {
  background: rgba(255, 255, 255, 0.55);
  border-color: rgba(255, 255, 255, 0.7);
  color: rgba(0, 60, 120, 0.85);
  box-shadow:
    0 2px 12px rgba(0, 102, 178, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.6);
}

.picker-toggle:hover {
  background: rgba(255, 255, 255, 0.14);
  border-color: rgba(255, 255, 255, 0.28);
  transform: translateY(-1px);
}

:root:not(.dark) .picker-toggle:hover {
  background: rgba(255, 255, 255, 0.78);
  border-color: rgba(255, 255, 255, 0.9);
}

.toggle-icon {
  font-size: 0.95rem;
  line-height: 1;
}

.toggle-chevron {
  font-size: 1rem;
  line-height: 1;
  display: inline-block;
  transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
  transform: rotate(90deg);
  opacity: 0.6;
}

.toggle-chevron.rotated {
  transform: rotate(-90deg);
}

/* ── Options card ────────────────────────── */
.picker-options {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  padding: 0.35rem;
  border-radius: 14px;
  /* Same glass system as navbar / feature cards */
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(20px) saturate(1.6);
  -webkit-backdrop-filter: blur(20px) saturate(1.6);
  box-shadow:
    0 8px 32px rgba(0, 0, 0, 0.35),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
  min-width: 130px;
}

:root:not(.dark) .picker-options {
  background: rgba(255, 255, 255, 0.55);
  border-color: rgba(255, 255, 255, 0.7);
  box-shadow:
    0 8px 32px rgba(0, 102, 178, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.6);
}

/* ── Option button ───────────────────────── */
.picker-option {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.4rem 0.65rem;
  border: none;
  border-radius: 9px;
  background: transparent;
  color: rgba(255, 255, 255, 0.62);
  font-size: 0.77rem;
  font-family: inherit;
  letter-spacing: 0.025em;
  cursor: pointer;
  transition:
    background 0.15s,
    color 0.15s;
  width: 100%;
  text-align: left;
}

:root:not(.dark) .picker-option {
  color: rgba(0, 50, 100, 0.6);
}

.picker-option:hover {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.92);
}

:root:not(.dark) .picker-option:hover {
  background: rgba(0, 102, 178, 0.08);
  color: rgba(0, 60, 130, 0.9);
}

.picker-option.active {
  background: rgba(0, 102, 178, 0.3);
  color: rgba(180, 225, 255, 0.95);
}

:root:not(.dark) .picker-option.active {
  background: rgba(0, 102, 178, 0.12);
  color: rgba(0, 60, 140, 0.95);
}

.option-icon {
  font-size: 1rem;
  line-height: 1;
  flex-shrink: 0;
}

.option-label {
  flex: 1;
}

/* ── Transitions ─────────────────────────── */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.4s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-enter-active {
  transition:
    opacity 0.2s ease,
    transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.slide-leave-active {
  transition:
    opacity 0.15s ease,
    transform 0.15s ease;
}

.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.97);
}
</style>
