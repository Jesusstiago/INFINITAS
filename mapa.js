// El mapa de Progreso: bolitas unidas por afinidad, con el total en el centro. Al tocar una, el camino de sus subtemas.
window.Mapa=(()=>{
const W=760,H=1215,HUB=[380,582,122];
const POS={espacio:[100,105],ciencia:[285,75],inventos:[475,105],economia:[660,80],tierra:[88,307],naturaleza:[255,280],bulos:[450,290],politica:[665,297],gastronomia:[112,532],historia:[652,527],cuerpo:[92,722],geografia:[668,717],ideas:[265,827],mitos:[465,832],deporte:[88,927],arte:[665,912],lengua:[222,1027],literatura:[385,1047],cine:[535,1067],musica:[675,1102]};
const LINES='espacio-ciencia ciencia-inventos inventos-economia economia-politica espacio-tierra tierra-naturaleza ciencia-naturaleza naturaleza-bulos inventos-bulos bulos-politica politica-historia historia-geografia tierra-gastronomia naturaleza-gastronomia gastronomia-cuerpo cuerpo-deporte cuerpo-ideas ideas-mitos mitos-geografia geografia-arte mitos-arte ideas-lengua lengua-literatura literatura-mitos literatura-cine cine-musica musica-arte deporte-lengua'.split(' ').map(l=>l.split('-'));
const SPOKES=['naturaleza','bulos','historia','geografia','gastronomia','cuerpo','ideas','mitos'];
const wrap=(t,n)=>t.split(' ').reduce((a,w)=>{const l=a.at(-1);if(l&&(l+' '+w).length<=n)a[a.length-1]=l+' '+w;else a.push(w);return a},[]);
const pct=(n,h)=>n?Math.round(h/n*100):null;
const ring=(r,p,w,on,off)=>`<circle r="${r}" fill="none" stroke="${off}" stroke-width="${w}"/>`+(p?`<circle r="${r}" fill="none" stroke="${on}" stroke-width="${w}" pathLength="100" stroke-dasharray="${p} 100" transform="rotate(-90)"/>`:'');
let box,z=1,base=1,view=null,moved=false;

function board({T,COL,G,esc,tot:[n,h,l]}){
  const f=n-h,p=pct(n,h),of=v=>n?` (${pct(n,v)} %)`:'',line=(a,b)=>`<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}"/>`;
  const st=[[n,'contestadas'],[f,'falladas'+of(f)],[l,'consultadas'+of(l)]];
  return `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Mapa de materias"><g stroke="#121214" stroke-width="6">${LINES.map(([a,b])=>line(POS[a],POS[b])).join('')}${SPOKES.map(a=>line(HUB,POS[a])).join('')}</g>
<g transform="translate(${HUB[0]} ${HUB[1]})" text-anchor="middle"><circle r="${HUB[2]}" fill="#121214"/><text class="pc" y="-26" style="fill:#fff;font-size:${p===null?34:58}px">${p===null?'Sin jugar':p+' %'}</text>${p===null?'':'<text y="0" style="fill:#fff;font-size:17px">de acierto</text>'}${st.map(([v,t],i)=>`<text y="${30+i*23}" style="fill:#fff;font-size:16px;font-weight:500">${v.toLocaleString('es')} ${t}</text>`).join('')}</g>
${G.map(({t,s})=>{const [x,y]=POS[t.id],q=pct(s[0],s[1]),r=36+Math.min(14,Math.sqrt(s[0])*1.6),nm=wrap(t.name.replace(/:.*/,''),16);
  return `<g data-g="${t.id}" role="button" tabindex="0" aria-label="${esc(t.name)}: ${q===null?'sin jugar':q+' % de acierto en '+s[0]+' preguntas'}. Ver subtemas" transform="translate(${x} ${y})" text-anchor="middle"><circle class="foc" r="${r+13}" fill="#ffcf1f"/>${q===null?'':ring(r+7,q,7,'#121214','#fff')}<circle r="${r}" fill="${COL[t.id]}"/><svg x="${-r*.56}" y="${-r*.56}" width="${r*1.12}" height="${r*1.12}" viewBox="0 0 100 100" style="--p1:#fff;--p2:${COL[t.id]}">${t.art}</svg><path d="M0 ${r+10}v26" stroke="#ffcf1f" stroke-width="22"/><g>${q===null?'':`<text class="pc halo" y="${r+36}" style="font-size:25px">${q} %</text>`}${nm.map((w,i)=>`<text class="halo" y="${r+(q===null?31:55)+i*18}" style="font-size:16.5px">${esc(w)}</text>`).join('')}</g></g>`}).join('')}</svg>`}

function path({T,COL,G,BANK,S,key,esc,open}){
  const {t,s}=G.find(g=>g.t.id===open),c=COL[open],q=pct(s[0],s[1]),L=BANK.filter(b=>b.g===open),X=[78,122,150,122],P=[];let y=232,out='',cat='';
  L.forEach((b,i)=>{if(b.c!==cat){cat=b.c;y+=i?20:0;out+=`<text x="${X[i%4]+44}" y="${y-28}" style="font-size:15px;font-weight:500">${esc(cat)}</text>`}
    const [n,h]=S.st[key(b)]||[0,0],p=pct(+n,+h),x=X[i%4],nm=wrap(b.n.replace(/\+$/,''),x>140?18:21),y0=y-(nm.length-1)*9.5-4;P.push([x,y]);
    out+=`<g data-k="${esc(key(b))}" role="button" tabindex="0" aria-label="${esc(b.n)}: ${p===null?'sin jugar':p+' % de acierto, '+h+' de '+n}. Ver libros"><rect x="0" y="${y-36}" width="390" height="72" fill="#0000"/><circle class="foc" cx="${x}" cy="${y}" r="35" fill="${c}"/><g transform="translate(${x} ${y})">${p===null?`<circle r="24" fill="${c}" stroke="#fff" stroke-width="5"/>`:`<circle r="27" fill="#fff"/>${ring(29,p,7,'#ffcf1f','#ffffff55')}<text class="pc" text-anchor="middle" y="6" style="fill:${c};font-size:${p>99?15:18}px">${p}</text>`}</g>${nm.map((w,j)=>`<text x="${x+44}" y="${y0+j*19}" style="font-size:18px">${esc(w)}</text>`).join('')}<text x="${x+44}" y="${y0+nm.length*19}" style="font-size:14.5px;font-weight:500">${p===null?'sin jugar':`${h} de ${n}`}</text></g>`;y+=88});
  return `<svg viewBox="0 0 390 ${y}" role="group" aria-label="Subtemas de ${esc(t.name)}"><path d="M195 80L${P.map(p=>p.join(' ')).join('L')}" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><g transform="translate(195 84)"><circle r="72" fill="${c}"/>${ring(64,q||0,10,'#ffcf1f','#fff')}<svg x="-34" y="${q===null?-34:-42}" width="68" height="${q===null?68:50}" viewBox="0 0 100 100" style="--p1:#fff;--p2:${c}">${t.art}</svg>${q===null?'':`<text class="pc" text-anchor="middle" y="38" style="font-size:27px">${q} %</text>`}</g>${out}</svg>`}

const size=()=>{const s=box.firstElementChild;if(!s)return;const sub=view!=='';s.style.width=sub?Math.min(box.clientWidth,520)+'px':W*z+'px';s.style.height='auto'};
function zoom(n,cx=box.clientWidth/2,cy=box.clientHeight/2){if(view!=='')return;n=Math.max(base,Math.min(1.6,n));const k=n/z,x=box.scrollLeft+cx,y=box.scrollTop+cy;z=n;size();box.scrollLeft=x*k-cx;box.scrollTop=y*k-cy}
function center(){box.scrollLeft=(HUB[0]*z)-box.clientWidth/2;box.scrollTop=(HUB[1]*z)-box.clientHeight/2}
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
  addEventListener('resize',()=>{if(box.clientWidth)fit(false)})}
function fit(first){base=Math.min(1,box.clientWidth/W,box.clientHeight/H);if(first)z=Math.max(base,Math.min(1.15,Math.max(Math.min(.86,box.clientWidth/453),box.clientHeight/H)));else z=Math.max(base,z);size()}
let back=null;
return {draw(el,o){if(!box){box=el;hook()}const v=o.open||'',was=view;if(was===''&&v)back=[box.scrollLeft,box.scrollTop];view=v;const d=el.closest('dialog');d.classList.toggle('sub',!!v);d.style.setProperty('--k',v?o.COL[v]:'#ffcf1f');
    const x=box.scrollLeft,y=box.scrollTop;box.innerHTML=v?path(o):board(o);size();
    if(v&&v!==was)box.scrollTop=box.scrollLeft=0;else if(!v&&was&&back)[box.scrollLeft,box.scrollTop]=back;else{box.scrollLeft=x;box.scrollTop=y}},
  start(){view='';fit(true);center()},all(){const far=z>base*1.05;zoom(far?base:1);if(!far)center();return far}}})();
