// El mapa de Progreso: una bola por materia, unidas por afinidad, con el total en el centro. Las que no has jugado salen huecas. Al tocar una, el camino de sus subtemas.
window.Mapa=(()=>{
const POS={espacio:[100,105],ciencia:[285,75],inventos:[475,105],economia:[660,80],tierra:[88,307],naturaleza:[255,280],bulos:[450,290],politica:[665,297],gastronomia:[112,532],historia:[652,527],cuerpo:[92,722],geografia:[668,717],ideas:[265,827],mitos:[465,832],deporte:[88,927],arte:[665,912],lengua:[222,1027],literatura:[385,1047],cine:[535,1067],musica:[675,1102]};
const LINES='espacio-ciencia ciencia-inventos inventos-economia economia-politica espacio-tierra tierra-naturaleza ciencia-naturaleza naturaleza-bulos inventos-bulos bulos-politica politica-historia historia-geografia tierra-gastronomia naturaleza-gastronomia gastronomia-cuerpo cuerpo-deporte cuerpo-ideas ideas-mitos mitos-geografia geografia-arte mitos-arte ideas-lengua lengua-literatura literatura-mitos literatura-cine cine-musica musica-arte deporte-lengua'.split(' ').map(l=>l.split('-'));
const SPOKES=['naturaleza','bulos','historia','geografia','gastronomia','cuerpo','ideas','mitos'];
const wrap=(t,n)=>t.split(' ').reduce((a,w)=>{const l=a.at(-1);if(l&&(l+' '+w).length<=n)a[a.length-1]=l+' '+w;else a.push(w);return a},[]);
const pct=(n,h)=>n?Math.round(h/n*100):null;
const ring=(r,p,w,on,off)=>`<circle r="${r}" fill="none" stroke="${off}" stroke-width="${w}"/>`+(p?`<circle r="${r}" fill="none" stroke="${on}" stroke-width="${w}" pathLength="100" stroke-dasharray="${p} 100" transform="rotate(-90)"/>`:'');
let box,z=1,base=1,view=null,moved=false;

let W=390,H=560;
// Coloca las bolas: parten de su sitio y se empujan hasta no pisarse, dentro de la pantalla
function pack(G){
  const B=G.map(({t,s})=>({id:t.id,x:POS[t.id][0]/760*W,y:POS[t.id][1]/1130*H,r:40+Math.min(8,Math.sqrt(s[0])*.8)})),hub={id:'',x:W/2,y:H/2,r:70};B.push(hub);
  const X=Object.fromEntries(B.map(b=>[b.id,[b.x,b.y]]));
  for(let k=0;k<700;k++){for(const b of B)if(b!==hub&&k<500){b.x+=(X[b.id][0]-b.x)*.01;b.y+=(X[b.id][1]-b.y)*.01}
    for(let i=0;i<B.length;i++)for(let l=i+1;l<B.length;l++){const p=B[i],q=B[l],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||1,m=p.r+q.r+5-d;if(m<=0)continue;const u=dx/d*m,v=dy/d*m;if(q===hub){p.x-=u;p.y-=v}else{p.x-=u/2;p.y-=v/2;q.x+=u/2;q.y+=v/2}}
    for(const b of B){b.x=Math.max(b.r+5,Math.min(W-b.r-5,b.x));b.y=Math.max(b.r+5,Math.min(H-b.r-5,b.y))}}
  return Object.fromEntries(B.map(b=>[b.id,b]))}
function board({COL,G,esc,tot:[n,h,l]}){
  const P=pack(G),c=P[''],p=pct(n,h),line=(a,b)=>`<path d="M${a.x} ${a.y}L${b.x} ${b.y}"/>`;
  const st=p===null?['Aquí verás','cómo vas en','cada materia']:[n.toLocaleString('es')+' contestadas',pct(n,n-h)+' % falladas',pct(n,l)+' % consultadas'];
  return `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Mapa de materias"><g class="lin">${LINES.map(([a,b])=>line(P[a],P[b])).join('')}${SPOKES.map(a=>line(c,P[a])).join('')}</g>
<g class="hub" transform="translate(${c.x} ${c.y})" text-anchor="middle"><circle r="${c.r}"/><text y="${p===null?-14:-20}" style="font-size:${p===null?20:36}px">${p===null?'Sin jugar':p+' %'}</text>${p===null?'':'<text y="-4" style="font-size:13px">de acierto</text>'}${st.map((v,i)=>`<text y="${(p===null?6:14)+i*15}" style="font-size:12.5px;font-weight:500">${v}</text>`).join('')}</g>
${G.map(({t,s})=>{const {x,y,r}=P[t.id],q=pct(s[0],s[1]),nm=wrap(t.name.replace(/:.*/,''),12),o=nm.length;
  return `<g class="bola${q===null?' vacia':''}" style="--m:${COL[t.id]}" data-g="${t.id}" role="button" tabindex="0" aria-label="${esc(t.name)}: ${q===null?'sin jugar':q+' % de acierto en '+s[0]+' preguntas'}. Ver subtemas" transform="translate(${x} ${y})" text-anchor="middle"><circle class="foc" r="${r+3}" fill="none"/><circle class="b" r="${r-1}"/>${q===null?'':`<text y="${[2,-5,-11][o-1]}" style="font-size:20px">${q} %</text>`}${nm.map((w,i)=>`<text y="${(q===null?[4,-3,-9][o-1]:[18,10,3][o-1])+i*13}" style="font-size:12.2px">${esc(w)}</text>`).join('')}</g>`}).join('')}</svg>`}

function path({T,COL,G,BANK,S,key,esc,open}){
  const {t,s}=G.find(g=>g.t.id===open),c=COL[open],q=pct(s[0],s[1]),L=BANK.filter(b=>b.g===open),X=[78,122,150,122],P=[];let y=232,out='',cat='';
  L.forEach((b,i)=>{if(b.c!==cat){cat=b.c;y+=i?20:0;out+=`<text x="${X[i%4]+44}" y="${y-28}" style="font-size:15px;font-weight:500">${esc(cat)}</text>`}
    const [n,h]=S.st[key(b)]||[0,0],p=pct(+n,+h),x=X[i%4],nm=wrap(b.n.replace(/\+$/,''),x>140?18:21),y0=y-(nm.length-1)*9.5-4;P.push([x,y]);
    out+=`<g data-k="${esc(key(b))}" role="button" tabindex="0" aria-label="${esc(b.n)}: ${p===null?'sin jugar':p+' % de acierto, '+h+' de '+n}. Jugar o ver libros"><rect x="0" y="${y-36}" width="390" height="72" fill="#0000"/><circle class="foc" cx="${x}" cy="${y}" r="35" fill="${c}"/><g transform="translate(${x} ${y})">${p===null?`<circle r="24" fill="${c}" stroke="#fff" stroke-width="5"/>`:`<circle r="27" fill="#fff"/>${ring(29,p,7,'#fff','#ffffff4d')}<text class="pc" text-anchor="middle" y="6" style="fill:${c};font-size:${p>99?15:18}px">${p}</text>`}</g>${nm.map((w,j)=>`<text x="${x+44}" y="${y0+j*19}" style="font-size:18px">${esc(w)}</text>`).join('')}<text x="${x+44}" y="${y0+nm.length*19}" style="font-size:14.5px;font-weight:500">${p===null?'sin jugar':`${h} de ${n}`}</text></g>`;y+=88});
  return `<svg viewBox="0 0 390 ${y}" role="group" aria-label="Subtemas de ${esc(t.name)}"><path d="M195 80L${P.map(p=>p.join(' ')).join('L')}" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><g transform="translate(195 84)"><circle r="72" fill="${c}"/>${ring(64,q||0,10,'#fff','#ffffff4d')}<svg x="-34" y="${q===null?-34:-42}" width="68" height="${q===null?68:50}" viewBox="0 0 100 100" style="--p1:#fff;--p2:${c}">${t.art}</svg>${q===null?'':`<text class="pc" text-anchor="middle" y="38" style="font-size:27px">${q} %</text>`}</g>${out}</svg>`}

const size=()=>{const s=box.firstElementChild;if(!s)return;s.style.width=view!==''?Math.min(box.clientWidth,520)+'px':W*z+'px';s.style.height='auto'};
function zoom(n,cx=box.clientWidth/2,cy=box.clientHeight/2){if(view!=='')return;n=Math.max(base,Math.min(base*2.4,n));const k=n/z,x=box.scrollLeft+cx,y=box.scrollTop+cy;z=n;size();box.scrollLeft=x*k-cx;box.scrollTop=y*k-cy;tag()}
// el mapa toma la forma de la pantalla: se ve entero al abrirlo
function shape(){const w=box.clientWidth,h=box.clientHeight,a=w/h,tel=a<1||w<600;if(!w)return;if(tel){W=390;H=Math.max(535,390/a)}else{H=560;W=Math.min(860,560*a)}base=tel?Math.max(.98,w/W):Math.min(w/W,h/H)}
const tag=()=>{const b=document.getElementById('mAll');if(b)b.textContent=z>base*1.05?'Ver todo':'Acercar'};
function hook(){
  let d=null,g=null;
  box.addEventListener('pointerdown',e=>{moved=false;if(e.pointerType==='mouse'&&e.button===0)d=[e.clientX,e.clientY,box.scrollLeft,box.scrollTop]});
  addEventListener('pointermove',e=>{if(!d)return;const x=e.clientX-d[0],y=e.clientY-d[1];if(Math.hypot(x,y)>5){moved=true;box.classList.add('drag')}box.scrollLeft=d[2]-x;box.scrollTop=d[3]-y});
  addEventListener('pointerup',()=>{d=null;box.classList.remove('drag')});
  box.addEventListener('click',e=>{if(moved){e.stopImmediatePropagation();moved=false}},true);
  const two=e=>[Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY),(e.touches[0].clientX+e.touches[1].clientX)/2,(e.touches[0].clientY+e.touches[1].clientY)/2-box.getBoundingClientRect().top];
  box.addEventListener('touchstart',e=>{g=e.touches.length===2?[two(e)[0],z]:null},{passive:true});
  box.addEventListener('touchmove',e=>{if(e.touches.length!==2||!g)return;e.preventDefault();const [l,x,y]=two(e);zoom(g[1]*l/g[0],x,y)},{passive:false});
  box.addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();zoom(z*Math.exp(-e.deltaY/200),e.offsetX,e.offsetY)},{passive:false});
  box.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('[data-g],[data-k]')){e.preventDefault();e.target.closest('[data-g],[data-k]').dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
  let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(!box.clientWidth||!last)return;shape();z=base;if(view==='')box.innerHTML=board(last);size();tag()},80)})}
let last=null;
let back=null;
return {draw(el,o){if(!box){box=el;hook()}const v=o.open||'',was=view;last=o;if(was===''&&v)back=[box.scrollLeft,box.scrollTop];view=v;const d=el.closest('dialog');d.classList.toggle('sub',!!v);d.style.setProperty('--k',v?o.COL[v]:'var(--bg)');
    const x=box.scrollLeft,y=box.scrollTop;box.innerHTML=v?path(o):board(o);size();
    if(v&&v!==was)box.scrollTop=box.scrollLeft=0;else if(!v&&was&&back)[box.scrollLeft,box.scrollTop]=back;else{box.scrollLeft=x;box.scrollTop=y}},
  start(){view='';shape();z=base;box.innerHTML=board(last);size();box.scrollLeft=(W*z-box.clientWidth)/2;box.scrollTop=(H*z-box.clientHeight)/2;tag()},
  all(){const far=z>base*1.05;zoom(far?base:base*1.8);return far}}})();
