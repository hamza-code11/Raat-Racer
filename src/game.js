const $=id=>document.getElementById(id),T=THREE,R=Math.random;
const ren=new T.WebGLRenderer({antialias:true});
ren.setPixelRatio(Math.min(devicePixelRatio,1.75));
ren.outputEncoding=T.sRGBEncoding;ren.toneMapping=T.ACESFilmicToneMapping;
ren.shadowMap.enabled=true;document.body.prepend(ren.domElement);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.1,900);
scene.fog=new T.Fog(0x3a1f4d,60,380);
function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t}
scene.background=tex(4,512,g=>{const s=g.createLinearGradient(0,0,0,512);[[0,'#070a20'],[.3,'#2a1b52'],[.45,'#b8407a'],[.52,'#ff9a52'],[.6,'#3a1f4d']].forEach(a=>s.addColorStop(...a));g.fillStyle=s;g.fillRect(0,0,4,512)});
// reflections for car paint
const env=new T.Scene();env.background=new T.Color(0x2a1b52);
[[0xffb070,0,4,-20,40,6],[0x66ddff,-20,8,0,4,20],[0xff3d81,20,8,0,4,20],[0xffffff,0,20,0,14,14]].forEach(([c,x,y,z,w,h])=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:c,side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m)});
scene.environment=new T.PMREMGenerator(ren).fromScene(env,.04).texture;
scene.add(new T.HemisphereLight(0x8a7cff,0x221122,.6));
const sun=new T.DirectionalLight(0xffa060,1.4);sun.position.set(-12,20,-8);sun.castShadow=true;scene.add(sun);
const std=(color,roughness=.5,metalness=0,o={})=>new T.MeshStandardMaterial({color,roughness,metalness,...o});
function add(p,geo,mat,x=0,y=0,z=0){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);p.add(m);return m}
const box=(w,h,d)=>new T.BoxGeometry(w,h,d);
// road
const roadT=tex(512,512,g=>{g.fillStyle='#23232b';g.fillRect(0,0,512,512);for(let i=0;i<9000;i++){g.fillStyle=R()<.5?'#2d2d36':'#1b1b22';g.fillRect(R()*512,R()*512,2,2)}g.fillStyle='#e8e8e8';[10,494].forEach(x=>g.fillRect(x,0,8,512));[133,256,379].forEach(x=>g.fillRect(x-3,0,6,230))});
roadT.wrapT=T.RepeatWrapping;roadT.repeat.set(1,50);roadT.anisotropy=8;
const flat=(w,m,x,y)=>{const p=add(scene,new T.PlaneGeometry(w,600),m,x,y,-250);p.rotation.x=-Math.PI/2;p.receiveShadow=true};
flat(15,std(0xffffff,.38,.25,{map:roadT}),0,0);
flat(600,std(0x15101f,1),0,-.06);
// scenery
const moving=[];
const winT=['#ffd58a','#7fe3ff','#ff8ac0'].map(c=>tex(64,128,g=>{g.fillStyle='#0d0b1c';g.fillRect(0,0,64,128);g.fillStyle=c;for(let y=4;y<124;y+=10)for(let x=4;x<60;x+=12)if(R()<.4)g.fillRect(x,y,6,5)}));
const bm=winT.map(t=>new T.MeshBasicMaterial({map:t}));
for(let i=0;i<60;i++){const h=8+R()*34,s=i%2?1:-1,m=add(scene,box(7+R()*5,h,8),bm[i%3],s*(18+R()*22),h/2,-i*7);moving.push(m)}
const pole=std(0x555566,.4,.8),glow=new T.MeshBasicMaterial({color:0xffe2a0}),rail=std(0x9999aa,.3,.9);
for(let i=0;i<24;i++){const s=i%2?1:-1,g=new T.Group();add(g,box(.18,7,.18),pole,s*8.6,3.5);add(g,box(2,.14,.14),pole,s*7.7,7);add(g,box(.8,.18,.4),glow,s*6.8,6.9);g.position.z=-i*17.5;scene.add(g);moving.push(g)}
[-7.9,7.9].forEach(x=>add(scene,box(.15,.3,600),rail,x,.7,-250));
for(let i=0;i<84;i++){const g=add(scene,box(.2,.7,.2),rail,i%2?7.9:-7.9,.35,-i*5);moving.push(g)}
// cars
const glass=std(0x0a1020,.05,.9),tyre=std(0x0c0c0e,.9),chrome=std(0xdddde8,.2,1),
 red=new T.MeshBasicMaterial({color:0xff1438}),white=new T.MeshBasicMaterial({color:0xfff4d0});
function shape(pts,w,mat){const s=new T.Shape();pts.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));const g=new T.ExtrudeGeometry(s,{depth:w,bevelThickness:.14,bevelSize:.12,bevelSegments:4});g.translate(0,0,-w/2);const m=new T.Mesh(g,mat);m.rotation.y=Math.PI/2;m.castShadow=true;return m}
function car(color){const g=new T.Group(),paint=new T.MeshPhysicalMaterial({color,metalness:.75,roughness:.28,clearcoat:1,clearcoatRoughness:.08});
 g.add(shape([[-2.2,.4],[2.15,.4],[2.3,.68],[1.1,.96],[-1.6,1.1],[-2.25,1.04]],1.8,paint));
 g.add(shape([[-1.35,1.1],[.95,1],[.15,1.52],[-.65,1.54]],1.36,glass));
 add(g,box(1.2,.08,.8),paint,0,1.65,.25);
 add(g,box(2,.08,.42),paint,0,1.42,2.05);[-.7,.7].forEach(x=>add(g,box(.08,.3,.15),tyre,x,1.25,2.05));
 g.wheels=[];[-1,1].forEach(x=>[-1.4,1.4].forEach(z=>{const w=new T.Group();w.position.set(x*.98,.45,z);
  add(w,new T.CylinderGeometry(.45,.45,.36,28),tyre).rotation.z=Math.PI/2;
  add(w,new T.CylinderGeometry(.29,.29,.38,20),chrome).rotation.z=Math.PI/2;
  for(let i=0;i<3;i++)add(w,box(.4,.54,.07),tyre).rotation.x=i*Math.PI/3;
  g.add(w);g.wheels.push(w)}));
 [-.62,.62].forEach(x=>{add(g,box(.5,.13,.06),red,x,.9,2.36);add(g,box(.42,.12,.06),white,x,.68,-2.4)});
 add(g,box(1.5,.22,.1),tyre,0,.48,2.33);return g}
const me=car(0xe0102f);scene.add(me);
const flames=[-.45,.45].map(x=>{const f=add(me,new T.ConeGeometry(.14,1.3,10),new T.MeshBasicMaterial({color:0x2ee6ff,transparent:true,opacity:.85}),x,.5,3);f.rotation.x=Math.PI/2;return f});
const lanes=[-5.4,-1.8,1.8,5.4];
const traffic=[0x1677ff,0xffc400,0xf0f0f5,0x111118,0x12b886,0x8a2be2,0xff6a00].map(c=>{const t=car(c);scene.add(t);return t});
// state
let run=false,speed=0,x=1.8,vx=0,dist,score,hp,nitro,hit,best=0,key={},ac,osc,gain,shake=0;
try{best=+localStorage.getItem('raatBest')||0}catch(e){}
function place(t,z){let lane,n=0;do{lane=lanes[R()*4|0];n++}while(n<20&&traffic.some(o=>o!==t&&Math.abs(o.position.z-z)<22&&o.position.x===lane));t.position.set(lane,0,z);t.spd=17+R()*14;t.passed=false}
function reset(){speed=25;x=1.8;vx=0;dist=score=hit=0;hp=3;nitro=60;traffic.forEach((t,i)=>place(t,-60-i*38))}
reset();
function sound(){try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();osc=ac.createOscillator();gain=ac.createGain();const f=ac.createBiquadFilter();f.frequency.value=600;osc.type='sawtooth';osc.connect(f);f.connect(gain);gain.connect(ac.destination);osc.start()}ac.resume()}catch(e){}}
$('go').onclick=()=>{reset();run=true;key={};$('menu').style.display='none';$('go').blur();sound()};
const map={ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r',ArrowDown:'b',s:'b',' ':'n'};
const onKey=v=>e=>{const k=map[e.key]||map[e.key.toLowerCase()];if(k){key[k]=v;e.preventDefault()}};
addEventListener('keydown',onKey(true));addEventListener('keyup',onKey(false));
document.querySelectorAll('[data-k]').forEach(b=>{const k=b.dataset.k;b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);key[k]=true};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>key[k]=false});
function size(){ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?82:62;cam.updateProjectionMatrix()}
addEventListener('resize',size);size();
function over(){run=false;key={};best=Math.max(best,score|0);try{localStorage.setItem('raatBest',best)}catch(e){}
 $('msg').textContent=`Game over. Score ${score|0}, best ${best}.`;$('go').textContent='Dobara race karo';$('menu').style.display='flex'}
let last=performance.now();
function loop(now){requestAnimationFrame(loop);const dt=Math.min((now-last)/1000,.05);last=now;
 const boost=run&&key.n&&nitro>0;
 if(run){const max=boost?95:Math.min(55+dist/250,72);
  speed+=key.b?-45*dt:(max-speed)*(boost?1.6:.5)*dt;speed=Math.max(14,speed);
  nitro=Math.max(0,Math.min(100,nitro+(boost?-28:3)*dt));
  vx+=(((key.r?1:0)-(key.l?1:0))*13-vx)*Math.min(1,9*dt);x=Math.max(-6.2,Math.min(6.2,x+vx*dt));
  dist+=speed*dt;score+=speed*dt*(boost?.4:.2);hit-=dt}
 else speed+=((hp?20:0)-speed)*dt*2;
 const d=speed*dt;roadT.offset.y=(roadT.offset.y+d/12)%1;
 moving.forEach(m=>{m.position.z+=d;if(m.position.z>20)m.position.z-=420});
 traffic.forEach(t=>{const before=t.position.z;t.position.z+=(speed-t.spd)*dt;
  t.wheels.forEach(w=>w.rotation.x-=t.spd*dt/.45);
  const gap=Math.abs(t.position.x-x);
  if(run&&hit<=0&&gap<2.1&&Math.abs(t.position.z)<4.5){hp--;hit=1.6;shake=1;speed*=.4;place(t,-250);if(!hp)over();return}
  if(run&&!t.passed&&before<0&&t.position.z>=0){t.passed=true;if(gap<4){nitro=Math.min(100,nitro+15);score+=100}}
  if(t.position.z>22||t.position.z<-320)place(t,-240-R()*60)});
 me.position.x=x;me.rotation.y=-vx*.018;me.rotation.z=vx*.004;me.visible=hit<=0||(now/90|0)%2>0;
 me.wheels.forEach(w=>w.rotation.x-=d/.45);
 flames.forEach(f=>{f.visible=!!boost;f.scale.y=.7+R()*.7});
 shake*=.92;
 cam.position.set(x*.75+(R()-.5)*shake,3.6+(R()-.5)*shake,boost?10.4:9);cam.lookAt(x*.85,1.2,-8);
 $('v').textContent=Math.round(speed*3.6);$('nit').firstChild.style.width=nitro+'%';
 $('sc').textContent='Score '+(score|0)+'  Best '+best;$('hp').textContent='❤'.repeat(hp);
 if(gain){osc.frequency.value=45+(speed%24)*4+speed;gain.gain.value=run?.05:0}
 ren.render(scene,cam)}
requestAnimationFrame(loop);
