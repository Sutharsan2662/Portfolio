(function(){
 var R=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 document.getElementById('theme').onclick=function(){var d=R.getAttribute('data-theme')==='dark'||(!R.getAttribute('data-theme')&&matchMedia('(prefers-color-scheme: dark)').matches);R.setAttribute('data-theme',d?'light':'dark')};

 /* journey pipeline: many signals converge into one output */
 var c=document.getElementById('noise'),x=c.getContext('2d'),W,H,dpr,mx=-999,my=-999,vis=true,last=0;
 function size(){dpr=Math.min(2,devicePixelRatio||1);W=c.clientWidth;H=c.clientHeight;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0)}
 function rgb(h){h=h.trim();return[parseInt(h.substr(1,2),16),parseInt(h.substr(3,2),16),parseInt(h.substr(5,2),16)]}
 function rs(a,al){return'rgba('+a[0]+','+a[1]+','+a[2]+','+al+')'}
 function mix(p,q,t){return[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t].map(Math.round)}
 var names=['Physics','Imaging','Machine learning','GenAI'],nu=[.06,.35,.65,.94];
 function xAt(u){return W*(.04+.92*u)}
 function yAt(u,l){return H*.78+H*.04*Math.sin(u*Math.PI*2.2)+(l-1)*H*.09*Math.pow(1-u,1.5)}
 var pk=[];for(var i=0;i<26;i++)pk.push({l:i%3,u:Math.random(),v:.04+Math.random()*.05});
 c.parentElement.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top});
 new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(c);
 function draw(now){
  var dt=Math.min(.05,(now-last)/1000||0);last=now;
  var cs=getComputedStyle(R),A=rgb(cs.getPropertyValue('--accent')),S=rgb(cs.getPropertyValue('--signal')),M=cs.getPropertyValue('--ink-rgb').split(',').map(Number);
  x.clearRect(0,0,W,H);
  var g=x.createLinearGradient(0,0,W,0);g.addColorStop(0,rs(M,.22));g.addColorStop(.5,rs(A,.45));g.addColorStop(1,rs(S,.7));
  x.lineWidth=1.6;x.strokeStyle=g;
  for(var l=0;l<3;l++){x.beginPath();for(var k=0;k<=70;k++){var u=k/70;x[k?'lineTo':'moveTo'](xAt(u),yAt(u,l))}x.stroke()}
  pk.forEach(function(p){
   if(!reduce){p.u+=p.v*dt;if(p.u>1){p.u=0;p.l=Math.floor(Math.random()*3)}}
   var col=p.u<.5?mix(M,A,p.u*2):mix(A,S,(p.u-.5)*2),r=2.5+p.u*2.5;
   x.fillStyle=rs(col,.95);x.beginPath();x.arc(xAt(p.u),yAt(p.u,p.l),r,0,7);x.fill();
  });
  x.font='500 14px "Bricolage Grotesque",sans-serif';x.textAlign='center';
  nu.forEach(function(u,k){
   var X=xAt(u),Y=yAt(u,1),near=Math.hypot(mx-X,my-Y)<90,pulse=reduce?.4:.5+.5*Math.sin(now/600+k*1.4),col=mix(A,S,k/3);
   x.fillStyle=rs(col,.18+.25*pulse+(near?.3:0));x.beginPath();x.arc(X,Y,16+6*pulse+(near?6:0),0,7);x.fill();
   x.fillStyle=rs(col,1);x.beginPath();x.arc(X,Y,7,0,7);x.fill();
   x.fillStyle=rs(M,.75);x.fillText(names[k],X,Y+34);
  });
 }
 function loop(now){if(vis)draw(now);requestAnimationFrame(loop)}
 size();addEventListener('resize',function(){size();if(reduce)draw(0)});
 if(reduce)draw(0);else requestAnimationFrame(loop);

 /* reveals and chapter dots */
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.25});
 document.querySelectorAll('.ch,.rv').forEach(function(el){io.observe(el)});

 /* counters */
 var co=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;co.unobserve(e.target);
  var b=e.target,n=+b.dataset.n,s=b.dataset.suf||'',st=performance.now();
  (function s2(now){var p=reduce?1:Math.min(1,(now-st)/1200);b.textContent=Math.round(n*(1-Math.pow(1-p,3)))+s;if(p<1)requestAnimationFrame(s2)})(st)})},{threshold:.6});
 document.querySelectorAll('[data-n]').forEach(function(b){co.observe(b)});

 /* scroll progress, spine fill, active nav */
 var bar=document.getElementById('bar'),fill=document.getElementById('fill'),sp=document.getElementById('spine'),links=[].slice.call(document.querySelectorAll('nav a[data-s]'));
 var secs=links.map(function(a){return document.getElementById(a.dataset.s)});
 function onScroll(){
  var h=R.scrollHeight-innerHeight;bar.style.width=(h>0?scrollY/h*100:0)+'%';
  var r=sp.getBoundingClientRect(),p=(innerHeight*.6-r.top);fill.style.height=Math.max(0,Math.min(r.height,p))+'px';
  var cur=0;secs.forEach(function(s,i){if(s.getBoundingClientRect().top<innerHeight*.35)cur=i});
  links.forEach(function(a,i){a.classList.toggle('on',i===cur)});
 }
 addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);onScroll();

 /* growth HUD, avatar, marquee, resume */
 var av=document.getElementById('av'),ht=document.getElementById('hudt'),hn=document.getElementById('hudn');
 function grow(){
  var r=sp.getBoundingClientRect(),prog=Math.max(0,Math.min(1,(innerHeight*.6-r.top)/r.height));
  av.style.top=fill.style.height||'0px';av.style.setProperty('--s',(.7+.55*prog).toFixed(2));
  var chs=[].slice.call(document.querySelectorAll('.ch')),cur=chs[0];
  chs.forEach(function(c){if(c.getBoundingClientRect().top<innerHeight*.55)cur=c});
  ht.textContent=cur.dataset.stage;hn.textContent=document.querySelectorAll('.ch.in .skl li').length;
 }
 addEventListener('scroll',grow,{passive:true});addEventListener('resize',grow);grow();
 document.querySelectorAll('.mq .tr').forEach(function(t){t.innerHTML+=t.innerHTML});
 var rm=document.getElementById('rm'),rf=document.getElementById('rf'),rurl='';
 function openR(){
  if(!rurl){rurl='resume.pdf';rf.src=rurl;document.getElementById('rdl').href=rurl}
  rm.hidden=false;document.getElementById('rx').focus();
 }
 function closeR(){rm.hidden=true}
 document.getElementById('resumeBtn').onclick=openR;document.getElementById('rx').onclick=closeR;
 rm.addEventListener('click',function(e){if(e.target===rm)closeR()});
 addEventListener('keydown',function(e){if(e.key==='Escape')closeR()});
})();