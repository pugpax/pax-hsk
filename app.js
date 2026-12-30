const $=i=>document.getElementById(i),day=(n=0)=>{const d=new Date();d.setDate(d.getDate()+n);return d.toLocaleDateString('sv')};
let S={u:0,c:{},done:{}};
try{const old=JSON.parse(localStorage.getItem('gau'));if(old)S.c=old.c;S={...S,...JSON.parse(localStorage.getItem('pax'))}}catch(e){}
const save=()=>{try{localStorage.setItem('pax',JSON.stringify(S))}catch(e){}};
const U=[];for(const w of WORDS){const n=`HSK ${w.l} · ${w.b?'Bài '+w.b:'Từ bổ sung'}`;if(U.at(-1)?.n!=n)U.push({n,w:[]});U.at(-1).w.push(w.w)}
for(const w of WORDS){if(w.s&&!w.en)continue;const own=DLG[w.l+'-'+w.b];const h=own?.l.find(x=>x[0].includes(w.w))||(w.w.length>1&&Object.values(DLG).flatMap(g=>g.l).find(x=>x[0].includes(w.w)));if(h){[w.s,w.sp,w.t]=h;w.en=0}}
const W=Object.fromEntries(WORDS.map(w=>[w.w,w]));
function el(t,x,c){const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e}
const add=(p,...k)=>(p.append(...k),p),btn=(t,f,c)=>{const b=el('button',t,c);b.onclick=f;return b};
function say(t,pitch=1){if(!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(t);u.lang='zh-CN';u.rate=.8;u.pitch=pitch;speechSynthesis.speak(u)}
const speak=t=>{window.speechSynthesis?.cancel();say(t)};
const shuffle=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const due=()=>Object.keys(S.c).filter(k=>W[k]&&S.c[k].due<=day());
const trans=t=>{const a=el('a','Dịch tiếng Việt ↗','btn');a.href='https://translate.google.com/?sl=zh-CN&tl=vi&text='+encodeURIComponent(t);a.target='_blank';a.rel='noopener';return a};
function stat(){$('stat').textContent=`${Object.keys(S.c).length}/1000 từ · ${Object.values(S.c).filter(c=>c.k>=5).length} thuộc chắc · ${due().length} cần ôn`}
const ago=d=>Math.round((new Date(day())-new Date(d))/864e5);
function power(c){const m=c.m??Math.min(c.k,5)*20,late=ago(c.last||c.due)-[1,1,1,2,3,14,30][Math.min(c.k,6)];return Math.max(0,m-2*Math.max(0,late))}
function grade(k,ok){const c=S.c[k],m=power(c);c.m=ok?Math.min(100,m+20):Math.max(0,m-40);c.k=ok?c.k+1:0;c.last=day();c.due=day(ok?[0,1,1,2,3,14,30][Math.min(c.k,6)]:0);save();stat()}
const P={spk:'<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 8.500a5 5 0 010 7M18.500 6a9 9 0 010 12"/>',pen:'<path d="M4 20l1-4L16 5l3 3L8 19l-4 1zM14 7l3 3"/>',play:'<path d="M7 5l12 7-12 7z"/>',test:'<path d="M4 7l2 2 3-4M4 17l2 2 3-4M13 7h7M13 17h7"/>'};
function ico(name,label,f,c=''){const b=btn('',e=>{e.stopPropagation();f()},'ic '+c);b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${P[name]}</svg>`;b.setAttribute('aria-label',label);b.title=label;return b}
const UI={};U.forEach((u,i)=>u.w.forEach(k=>UI[k]=i));const order=w=>UI[w.w];
const seen={};for(const w of [...WORDS].sort((a,b)=>order(a)-order(b)))for(const ch of w.w)seen[ch]??=order(w);
const LINES=Object.values(DLG).flatMap(g=>g.l);
const BLANK={};
function blank(k){if(k in BLANK)return BLANK[k];const w=W[k],max=order(w);
const all=LINES.concat(w.s&&!w.en?[[w.s,w.sp,w.t]]:[]).filter(x=>x[0].includes(k)).map(x=>{const h=x[0].match(/[\u4e00-\u9fff]/g)||[];return{x,hard:h.filter(c=>!(seen[c]<=max)).length,len:h.length}})
.filter(a=>a.len>k.length&&a.len<=(w.l==1?14:w.l==2?18:24)&&!a.hard).sort((a,b)=>a.hard-b.hard||a.len-b.len);return BLANK[k]=all[0]?.x||null}
const listen=w=>w.s?ico('spk','Nghe câu ví dụ',()=>speak(w.s)):ico('spk','Nghe từ',()=>speak(w.w));
function card(w){const r=el('div',null,'word'),a=el('div',null,'col'),b=el('div',null,'col sent');
add(a,el('div',w.w,'zh hz'),el('div',w.p,'py px'),el('div',w.v,'vx'));
if(w.s)add(b,el('div',w.s,'zh st'),el('small',w.sp,'px'),el('small',w.en?'(EN) '+w.t:w.t,'vx'));
return add(r,a,b,add(el('div',null,'acts'),listen(w),ico('pen','Tập viết',()=>write(w,()=>show('home')))))}
S.un=Math.max(S.un||0,...Object.keys(S.done).map(i=>+i+1),0);S.un=Math.min(S.un,U.length-1);S.u=Math.min(S.u,S.un);save();
function go(i){S.u=Math.max(0,Math.min(U.length-1,i));save();show('home')}
function finish(right,total){const d=el('div');if(right<total){d.append(el('p','Đúng hết 20/20 câu mới mở khoá bài tiếp theo.','m'),btn('Làm lại',()=>quiz(U[S.u].w,finish),'p'),btn('Xem lại bài',()=>show('home')));return d}S.done[S.u]=1;S.un=Math.max(S.un,Math.min(S.u+1,U.length-1));save();if(S.u<U.length-1)d.append(btn('Học bài tiếp theo',()=>go(S.u+1),'p'));d.append(btn('Ở lại bài này',()=>show('home')));return d}
function learn(u){u.w.forEach(k=>S.c[k]??={k:0,due:day()});save()}
function write(w,done,graded){const v=$('v');v.textContent='';const box=el('div',null,'c'),pad=el('div'),msg=el('p',null,'m');pad.id='pad';
add(box,el('b',graded?`Viết chữ: ${w.p} — ${w.v}`:`Tập viết ${w.w} (${w.p})`),pad,msg);v.append(box);
const chars=[...w.w].filter(c=>STROKES[c]);let i=0,miss=0;
function one(){pad.textContent='';msg.textContent=`Chữ ${i+1}/${chars.length}. Viết đúng thứ tự nét bằng ngón tay.`;
const h=HanziWriter.create(pad,chars[i],{width:256,height:256,padding:10,showCharacter:false,showOutline:!graded,strokeColor:'#43303a',charDataLoader:c=>STROKES[c]});
const q=()=>h.quiz({showHintAfterMisses:1,onMistake:()=>{h.showOutline();msg.textContent='Đây là chữ mẫu, viết theo nhé.'},onComplete:r=>{miss+=r.totalMistakes;if(++i<chars.length)setTimeout(one,600);else{msg.textContent=`Xong! Sai ${miss} nét.`;box.append(btn('Tiếp',()=>done(true),'p'))}}});
if(graded)q();else h.animateCharacter({onComplete:q})}
if(chars.length)one();else done(true)}
function quiz(list,end,types){const N=types?types.length:20;const rank=k=>[S.c[k].x?0:1,S.c[k].n||0,power(S.c[k]),Math.random()];
const pool=[...new Set(list)].map(k=>[rank(k),k]).sort((a,b)=>{for(let i=0;i<4;i++)if(a[0][i]!=b[0][i])return a[0][i]-b[0][i];return 0}).map(x=>x[1]).slice(0,N);
if(!pool.length)return;let q=shuffle(pool);while(q.length<N)q=q.concat(shuffle(pool));q=q.slice(0,N);let n=0,right=0;const wrong=new Set();
const fits=k=>!!blank(k);const line=w=>el('div',null,'ans');const info=(w,ok)=>add(el('div',null,'ans'),el('b',ok===undefined?'':ok?'Đúng':'Chưa đúng',ok?'good':'bad'),el('div',w.w,'zh hz'),el('div',w.p,'py px'),el('div',w.v,'vx'));
function next(){const v=$('v');v.textContent='';if(!q.length){const c=add(el('div',null,'c'),el('b',`Đúng ${right}/${N} câu`));
if(wrong.size){c.append(el('p','Câu sai, lượt sau sẽ làm lại trước:','m'));wrong.forEach(k=>c.append(add(el('div'),el('span',k,'zh'),el('span',' '+W[k].p,'px'),el('span',' '+W[k].v,'vx'))))}
add(c,el('br'),end?end(right,N):btn('Về trang chính',()=>show('home'),'p'));v.append(c);return}
let i=!types&&n%3==2?q.findIndex(fits):0;const forced=!types&&n%3==2&&i>=0;if(i<0)i=0;const k=q.splice(i,1)[0],w=W[k];n++;
let t=types?types[n-1]:forced?'dien':['nghia','han','nghe','viet','pinyin'][(n+(S.c[k].n||0))%5];if(t=='dien'&&!blank(k))t='han';const b0=t=='dien'?blank(k):null;
const answer=ok=>{const c=S.c[k];c.n=(c.n||0)+1;if(ok)right++;else wrong.add(k);c.x=wrong.has(k)?1:0;grade(k,ok)};
const review=()=>{const s=b0||(w.s?[w.s,w.sp,w.t]:null);if(!s)return el('span');return add(el('div',null,'ex'),el('div',s[0],'zh st'),el('small',s[1],'m px'),el('small',s[0]==w.s&&w.en?'(EN) '+s[2]:s[2],'vx'),ico('spk','Nghe câu',()=>speak(s[0])))};
if(t=='viet')return write(w,ok=>{answer(ok);v.textContent='';add(v,add(el('div',null,'c'),info(w,ok),review(),btn('Tiếp',next,'p')))},true);
const toHan=t!='nghia',c=el('div',null,'c');
add(c,el('small',`Câu ${n}/${N}`,'m'),el('b',{nghia:'Chữ này nghĩa là gì?',han:'Chọn chữ Hán: '+w.v,nghe:'Nghe và chọn chữ',pinyin:'Chọn chữ đọc là: '+w.p,dien:'Điền từ vào chỗ trống'}[t]));
if(t=='nghia')c.append(el('div',k,'zh big'));if(t=='dien')c.append(el('p',b0[0].replace(k,'＿＿'),'zh big2'));
if(t=='nghe'){c.append(el('br'),ico('spk','Nghe',()=>speak(k),'lg'));speak(k)}
const opts=shuffle([w,...shuffle(WORDS.filter(x=>x.w!=k&&x.v!=w.v&&x.p!=w.p&&order(x)<=order(w))).slice(0,3)]);
opts.forEach(o=>{const b=btn(toHan?o.w:o.v,()=>{if(c.done)return;c.done=1;const ok=o==w;b.classList.add(ok?'ok':'no');answer(ok);
add(c,info(w,ok),review(),btn('Tiếp',next,'p'))},'o'+(toHan?' zh':''));c.append(b)});v.append(c)}
next()}
function picker(){const s=$('lesson');s.textContent='';U.forEach((x,i)=>{const o=new Option((S.done[i]?'✓ ':'')+x.n+(i>S.un?' (khoá)':' ('+x.w.length+' từ)'),i);o.disabled=i>S.un;s.add(o)});s.value=S.u}
function writeAll(list,i=0){if(i>=list.length)return show('quiz');const k=list[i];write(W[k],ok=>{grade(k,ok);writeAll(list,i+1)},true);$('v').prepend(el('small',`Từ ${i+1}/${list.length}`,'m'))}
const V={
home(v){const u=U[S.u];
const c=add(el('div',null,'c'),btn('Làm bài trắc nghiệm',()=>{learn(u);stat();quiz(u.w,finish)},'p'),el('small',S.done[S.u]?'Đã qua bài này':'Đúng 20/20 để mở bài tiếp theo','m'));v.append(c);
v.append(add(el('div',null,'list'),...u.w.map(k=>card(W[k]))))},
quiz(v){const u=U[S.u],c=add(el('div',null,'c hero'),el('b','Ôn theo bài đang học'),
btn('Trắc nghiệm 20 câu',()=>{learn(u);stat();quiz(u.w)},'p'),btn('Luyện viết cả bài',()=>{learn(u);stat();writeAll(shuffle(u.w))}));
const d=due();if(d.length)c.append(btn(`Ôn từ đến hạn của mọi bài (${d.length})`,()=>quiz(d)));v.append(c)},
talk(v){const w0=W[U[S.u].w[0]],g=DLG[w0.l+'-'+w0.b];
const line=(z,p,t,i,who)=>{const d=add(el('div',null,'line'+(i%2?' r':'')),el('div',who+z,'zh'),el('small',p,'m px'),el('small',t,'m vx'));d.onclick=()=>speak(z);return d};
if(g){v.append(el('b',g.n));for(let s=0;s<g.l.length;s+=2){const part=g.l.slice(s,s+2),c=add(el('div',null,'c'),ico('play',`Nghe đoạn ${s/2+1}`,()=>{window.speechSynthesis?.cancel();part.forEach((x,i)=>say(x[0],i%2?.8:1.2))}));part.forEach((x,i)=>c.append(line(...x,i,i%2?'B: ':'A: ')));v.append(c)}}
else{v.append(el('p','Nhóm từ bổ sung chưa có hội thoại, đây là câu mẫu của từng từ.','m'));U[S.u].w.map(k=>W[k]).filter(w=>w.s).forEach((w,i)=>v.append(line(w.s,w.sp,w.en?'(EN) '+w.t:w.t,i,'')))}},
more(v){const k=Object.keys(S.c).filter(x=>W[x]);v.append(el('b',`Từ đã học (${k.length}). Chạm vào chữ để xem nghĩa. Vạch dưới: xanh là thuộc chắc, vàng đang nhớ, đỏ cần ôn.`));const info=el('div',null,'c info');info.hidden=true;
U.forEach(u=>{const l=u.w.filter(x=>S.c[x]);if(!l.length)return;const g=el('div',null,'grid');l.forEach(x=>{const b=btn(x,()=>{const w=W[x];info.textContent='';add(info,el('div',x,'zh big'),el('div',w.p,'py px'),el('b',w.v,'vx'),el('div',w.m,'m tip'),w.s?add(el('div',null,'ex'),el('div',w.s,'zh'),el('small',w.sp,'m px'),el('div',w.en?'(EN) '+w.t:w.t,'vx'),ico('spk','Nghe câu',()=>speak(w.s))):ico('spk','Nghe từ',()=>speak(x)),el('br'),btn('Ôn từ này',()=>quiz([x],()=>btn('Về kho từ',()=>show('more'),'p'),['nghia','nghe',blank(x)?'dien':'han','viet']),'p'),btn('Đóng',()=>info.hidden=true));info.hidden=false},'zh chip'),p=power(S.c[x]),bar=el('i');bar.style.width=p+'%';bar.style.background=p>=80?'#4cc38a':p>=40?'#f5b942':'#ff6b6b';b.append(add(el('span',null,'pw'),bar));b.setAttribute('aria-label',x+', độ thuộc '+p+'%');g.append(b)});add(v,el('small',u.n,'m'),g)});
const out=el('textarea');out.placeholder='Mã sao lưu';
add(v,info,add(el('div',null,'c'),el('b','Sao lưu tiến độ'),el('p','Sao lưu: bấm nút, chép toàn bộ mã vào Ghi chú. Khôi phục: dán mã vào ô rồi bấm Khôi phục.','m'),out,btn('Sao lưu',()=>{out.value=JSON.stringify(S);out.select()}),btn('Khôi phục',()=>{try{const x=JSON.parse(out.value);if(!x.c||!x.done)throw 0;S=x;save();show('home')}catch(e){out.value='Mã không hợp lệ'}})))}};
let view='home';function show(n){view=n;picker();document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v==n));window.speechSynthesis?.cancel();const v=$('v');v.textContent='';V[n](v);stat();scrollTo(0,0)}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>show(b.dataset.v));$('lesson').onchange=e=>{S.u=+e.target.value;save();show(view)};show('home');
if('serviceWorker'in navigator&&location.hostname.endsWith('github.io'))navigator.serviceWorker.register('sw.js');
S.hide??={};
for(const[k,n]of[['px','Pinyin'],['vx','Nghĩa Việt']]){const b=btn('',()=>{S.hide[k]=!S.hide[k];save();paint()});
const paint=()=>{const h=!!S.hide[k];document.body.classList.toggle('no-'+k,h);b.textContent=n;b.className=h?'':'p';b.setAttribute('aria-pressed',!h)};paint();$('tg').append(b)}
