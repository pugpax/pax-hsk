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
function card(w){const c=el('div',null,'c'),x=el('div',w.p,'py px');add(c,el('div',w.w,'zh big'),x,el('b',w.v,'vx'),el('div','💡 '+w.m,'m tip tx'));
if(w.s){add(c,add(el('div',null,'ex'),el('div',w.s,'zh'),el('small',w.sp,'m px'),el('div',w.en?'(EN) '+w.t:w.t,'vx')));if(w.en)c.append(trans(w.s))}
add(c,el('br'),w.s?btn('🔊 Nghe câu',()=>speak(w.s)):btn('🔊 Nghe từ',()=>speak(w.w)));add(c,btn('✍️ Viết',()=>write(w,()=>show('home'))));return c}
function go(i){S.u=Math.max(0,Math.min(U.length-1,i));save();show('home')}
function finish(){S.done[S.u]=1;save();const d=el('div');if(S.u<U.length-1)d.append(btn('Học bài tiếp theo ➜',()=>go(S.u+1),'p'));d.append(btn('Ở lại bài này',()=>show('home')));return d}
function learn(u){u.w.forEach(k=>S.c[k]??={k:0,due:day()});save()}
function write(w,done,graded){const v=$('v');v.textContent='';const box=el('div',null,'c'),pad=el('div'),msg=el('p',null,'m');pad.id='pad';
add(box,el('b',graded?`Viết chữ: ${w.p} — ${w.v}`:`Tập viết ${w.w} (${w.p})`),pad,msg);v.append(box);
const chars=[...w.w].filter(c=>STROKES[c]);let i=0,miss=0;
function one(){pad.textContent='';msg.textContent=`Chữ ${i+1}/${chars.length}. Viết đúng thứ tự nét bằng ngón tay.`;
const h=HanziWriter.create(pad,chars[i],{width:256,height:256,padding:10,showCharacter:false,showOutline:!graded,strokeColor:'#43303a',charDataLoader:c=>STROKES[c]});
const q=()=>h.quiz({showHintAfterMisses:3,onComplete:r=>{miss+=r.totalMistakes;if(++i<chars.length)setTimeout(one,600);else{msg.textContent=`Xong! Sai ${miss} nét.`;box.append(btn('Tiếp ➜',()=>done(miss<=2),'p'))}}});
if(graded)q();else h.animateCharacter({onComplete:q})}
if(chars.length)one();else done(true)}
const N=20;
function quiz(list,end){const rank=k=>[S.c[k].x?0:1,S.c[k].n||0,power(S.c[k]),Math.random()];
const pool=[...new Set(list)].map(k=>[rank(k),k]).sort((a,b)=>{for(let i=0;i<4;i++)if(a[0][i]!=b[0][i])return a[0][i]-b[0][i];return 0}).map(x=>x[1]).slice(0,N);
if(!pool.length)return;let q=shuffle(pool);while(q.length<N)q=q.concat(shuffle(pool));q=q.slice(0,N);let n=0,right=0;const wrong=new Set();
const fits=k=>W[k].s&&!W[k].en&&W[k].s.includes(k);
function next(){const v=$('v');v.textContent='';if(!q.length){const c=add(el('div',null,'c'),el('div','🎉','big'),el('b',`Đúng ${right}/${N} câu`));
if(wrong.size){c.append(el('p','Câu sai, lượt sau sẽ làm lại trước:','m'));wrong.forEach(k=>c.append(el('div',`${k} · ${W[k].p} · ${W[k].v}`)))}
add(c,el('br'),end?end():btn('Về trang chính',()=>show('home'),'p'));v.append(c);return}
let i=n%3==2?q.findIndex(fits):0;const forced=n%3==2&&i>=0;if(i<0)i=0;const k=q.splice(i,1)[0],w=W[k];n++;
const t=forced?'dien':['nghia','han','nghe','viet','pinyin'][(n+(S.c[k].n||0))%5];
const answer=ok=>{const c=S.c[k];c.n=(c.n||0)+1;if(ok)right++;else wrong.add(k);c.x=wrong.has(k)?1:0;grade(k,ok)};
const review=()=>w.s?add(el('div',null,'ex'),el('div',w.s,'zh'),el('small',w.sp,'m'),el('div',w.en?'(EN) '+w.t:w.t),btn('🔊 Nghe câu',()=>speak(w.s))):el('span');
if(t=='viet')return write(w,ok=>{answer(ok);v.textContent='';add(v,add(el('div',null,'c'),el('p',(ok?'✅ ':'❌ ')+`${w.w} · ${w.p} · ${w.v}`),review(),btn('Tiếp ➜',next,'p')))},true);
const toHan=t!='nghia',c=el('div',null,'c');
add(c,el('small',`Câu ${n}/${N}`,'m'),el('b',{nghia:'Chữ này nghĩa là gì?',han:'Chọn chữ Hán: '+w.v,nghe:'Nghe và chọn chữ',pinyin:'Chọn chữ đọc là: '+w.p,dien:'Điền từ vào chỗ trống'}[t]));
if(t=='nghia')c.append(el('div',k,'zh big'));if(t=='dien')c.append(el('p',w.s.replace(k,'＿＿'),'zh big2'));
if(t=='nghe'){c.append(el('br'),btn('🔊 Nghe',()=>speak(k)));speak(k)}
const opts=shuffle([w,...shuffle(WORDS.filter(x=>x.w!=k&&x.v!=w.v&&x.p!=w.p&&x.l==w.l)).slice(0,3)]);
opts.forEach(o=>{const b=btn(toHan?o.w:o.v,()=>{if(c.done)return;c.done=1;const ok=o==w;b.classList.add(ok?'ok':'no');answer(ok);
add(c,el('p',(ok?'✅ ':'❌ ')+`${w.w} · ${w.p} · ${w.v}`),review(),el('div','💡 '+w.m,'m'),btn('Tiếp ➜',next,'p'))},'o'+(toHan?' zh':''));c.append(b)});v.append(c)}
next()}
function picker(view){const s=el('select');U.forEach((x,i)=>s.add(new Option((S.done[i]?'✅ ':'')+x.n+' ('+x.w.length+' từ)',i)));s.value=S.u;s.onchange=()=>{S.u=+s.value;save();show(view)};return s}
function writeAll(list,i=0){if(i>=list.length)return show('quiz');const k=list[i];write(W[k],ok=>{grade(k,ok);writeAll(list,i+1)},true);$('v').prepend(el('small',`Từ ${i+1}/${list.length}`,'m'))}
const V={
home(v){const u=U[S.u],sel=picker('home');
const c=add(el('div',null,'c hero'),el('div','🐼🌸','emo'),sel,el('div'),btn('✏️ Làm bài trắc nghiệm',()=>{learn(u);stat();quiz(u.w,finish)},'p'),btn('Đã thuộc, sang bài tiếp ➜',()=>{learn(u);S.done[S.u]=1;go(S.u+1)}));v.append(c);u.w.forEach(k=>v.append(card(W[k])))},
quiz(v){const u=U[S.u],c=add(el('div',null,'c hero'),el('div','🎯','emo'),el('b','Ôn theo bài đang học'),picker('quiz'),
btn('✏️ Trắc nghiệm 20 câu',()=>{learn(u);stat();quiz(u.w)},'p'),btn('✍️ Luyện viết cả bài',()=>{learn(u);stat();writeAll(shuffle(u.w))}));
const d=due();if(d.length)c.append(btn(`Ôn từ đến hạn của mọi bài (${d.length})`,()=>quiz(d)));v.append(c)},
talk(v){const w0=W[U[S.u].w[0]],g=DLG[w0.l+'-'+w0.b];v.append(picker('talk'));
const line=(z,p,t,i,who)=>{const d=add(el('div',null,'line'+(i%2?' r':'')),el('div',who+z,'zh'),el('small',p,'m px'),el('small',t,'m vx'));d.onclick=()=>speak(z);return d};
if(g){v.append(el('b',g.n));for(let s=0;s<g.l.length;s+=2){const part=g.l.slice(s,s+2),c=add(el('div',null,'c'),btn(`▶ Đoạn ${s/2+1}`,()=>{window.speechSynthesis?.cancel();part.forEach((x,i)=>say(x[0],i%2?.8:1.2))},'p'));part.forEach((x,i)=>c.append(line(...x,i,i%2?'B: ':'A: ')));v.append(c)}}
else{v.append(el('p','Nhóm từ bổ sung chưa có hội thoại, đây là câu mẫu của từng từ.','m'));U[S.u].w.map(k=>W[k]).filter(w=>w.s).forEach((w,i)=>v.append(line(w.s,w.sp,w.en?'(EN) '+w.t:w.t,i,'')))}},
more(v){const k=Object.keys(S.c).filter(x=>W[x]);v.append(el('b',`Từ đã học (${k.length}). Chạm vào chữ để xem nghĩa. Vạch dưới: xanh là thuộc chắc, vàng đang nhớ, đỏ cần ôn.`));const info=el('div',null,'c info');info.hidden=true;
U.forEach(u=>{const l=u.w.filter(x=>S.c[x]);if(!l.length)return;const g=el('div',null,'grid');l.forEach(x=>{const b=btn(x,()=>{const w=W[x];info.textContent='';add(info,el('div',x,'zh big'),el('div',w.p,'py px'),el('b',w.v,'vx'),w.s?add(el('div',null,'ex'),el('div',w.s,'zh'),el('small',w.sp,'m px'),el('div',w.en?'(EN) '+w.t:w.t,'vx'),btn('🔊 Nghe câu',()=>speak(w.s))):btn('🔊 Nghe từ',()=>speak(x)),btn('Đóng',()=>info.hidden=true));info.hidden=false},'zh chip'),p=power(S.c[x]),bar=el('i');bar.style.width=p+'%';bar.style.background=p>=80?'#4cc38a':p>=40?'#f5b942':'#ff6b6b';b.append(add(el('span',null,'pw'),bar));b.setAttribute('aria-label',x+', độ thuộc '+p+'%');g.append(b)});add(v,el('small',u.n,'m'),g)});
const out=el('textarea');out.placeholder='Mã sao lưu';
add(v,info,add(el('div',null,'c'),el('b','Sao lưu tiến độ'),out,btn('Sao lưu',()=>{out.value=JSON.stringify(S);out.select()}),btn('Khôi phục',()=>{try{const x=JSON.parse(out.value);if(!x.c||!x.done)throw 0;S=x;save();show('home')}catch(e){out.value='Mã không hợp lệ'}})))}};
function show(n){window.speechSynthesis?.cancel();const v=$('v');v.textContent='';V[n](v);stat();scrollTo(0,0)}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>show(b.dataset.v));show('home');
if('serviceWorker'in navigator&&location.hostname.endsWith('github.io'))navigator.serviceWorker.register('sw.js');
S.hide??={};
for(const[k,n]of[['px','Pinyin'],['tx','Tips'],['vx','Nghĩa Việt']]){const b=btn('',()=>{S.hide[k]=!S.hide[k];save();paint()});
const paint=()=>{const h=!!S.hide[k];document.body.classList.toggle('no-'+k,h);b.textContent=(h?'🙈 ':'👀 ')+n;b.className=h?'':'p';b.setAttribute('aria-pressed',!h)};paint();$('tg').append(b)}
