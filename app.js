const $=i=>document.getElementById(i),day=(n=0)=>{const d=new Date();d.setDate(d.getDate()+n);return d.toLocaleDateString('sv')};
let S={u:0,c:{},done:{}};
try{const old=JSON.parse(localStorage.getItem('gau'));if(old)S.c=old.c;S={...S,...JSON.parse(localStorage.getItem('pax'))}}catch(e){}
const save=()=>{try{localStorage.setItem('pax',JSON.stringify(S))}catch(e){}};
const U=[];for(const w of WORDS){const n=`HSK ${w.l} · ${w.b?'Bài '+w.b:'Từ bổ sung'}`;if(U.at(-1)?.n!=n)U.push({n,w:[]});U.at(-1).w.push(w.w)}
const W=Object.fromEntries(WORDS.map(w=>[w.w,w]));
function el(t,x,c){const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e}
const add=(p,...k)=>(p.append(...k),p),btn=(t,f,c)=>{const b=el('button',t,c);b.onclick=f;return b};
function say(t,pitch=1){if(!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(t);u.lang='zh-CN';u.rate=.8;u.pitch=pitch;speechSynthesis.speak(u)}
const speak=t=>{window.speechSynthesis?.cancel();say(t)};
const shuffle=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const due=()=>Object.keys(S.c).filter(k=>W[k]&&S.c[k].due<=day());
const trans=t=>{const a=el('a','Dịch tiếng Việt ↗','btn');a.href='https://translate.google.com/?sl=zh-CN&tl=vi&text='+encodeURIComponent(t);a.target='_blank';a.rel='noopener';return a};
function stat(){$('stat').textContent=`${Object.keys(S.c).length}/1000 từ · ${Object.values(S.c).filter(c=>c.k>=5).length} thuộc chắc · ${due().length} cần ôn`}
function grade(k,ok){const c=S.c[k];c.k=ok?c.k+1:0;c.due=day(ok?[0,1,1,2,3,14,30][Math.min(c.k,6)]:0);save();stat()}
function card(w){const c=el('div',null,'c'),x=el('div',w.p,'py px');add(c,el('div',w.w,'zh big'),x,el('b',w.v,'vx'),el('div','💡 '+w.m,'m tip tx'));
if(w.s){add(c,add(el('div',null,'ex'),el('div',w.s,'zh'),el('small',w.sp,'m px'),el('div',w.en?'(EN) '+w.t:w.t,'vx')));if(w.en)c.append(trans(w.s))}
add(c,el('br'),btn('🔊 Từ',()=>speak(w.w)));if(w.s)c.append(btn('🔊 Câu',()=>speak(w.s)));add(c,btn('✍️ Viết',()=>write(w,()=>show('home'))));return c}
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
function quiz(list,end,max=20){const q=shuffle(list).slice(0,max);let n=0,right=0;
function next(){const v=$('v');v.textContent='';const k=q.shift();if(!k){add(v,add(el('div',null,'c'),el('div','🎉','big'),el('b',`Đúng ${right}/${n} câu`),el('br'),end?end():btn('Về trang chính',()=>show('home'),'p')));return}
const w=W[k];const types=['nghia','han','nghe','pinyin','viet'];if(w.s&&w.s.includes(k))types.push('dien');const t=types[(n+S.c[k].k)%types.length];n++;
const answer=ok=>{grade(k,ok);if(ok)right++;else if(q.length<40)q.splice(2,0,k)};
if(t=='viet')return write(w,ok=>{answer(ok);next()},true);
const toHan=t!='nghia',c=el('div',null,'c');
const ask={nghia:'Chữ này nghĩa là gì?',han:'Chọn chữ Hán: '+w.v,nghe:'Nghe và chọn chữ',pinyin:'Chọn chữ đọc là: '+w.p,dien:'Điền vào chỗ trống'}[t];
add(c,el('small',`Câu ${n} · còn ${q.length}`,'m'),el('b',ask));
if(t=='nghia')c.append(el('div',k,'zh big'));if(t=='dien')c.append(el('p',w.s.replace(k,'＿＿'),'zh'));
if(t=='nghe'){c.append(el('br'),btn('🔊 Nghe',()=>speak(k)));speak(k)}
const opts=shuffle([w,...shuffle(WORDS.filter(x=>x.w!=k&&x.v!=w.v&&x.p!=w.p&&x.l==w.l)).slice(0,3)]);
opts.forEach(o=>{const b=btn(toHan?o.w:o.v,()=>{if(c.done)return;c.done=1;const ok=o==w;b.classList.add(ok?'ok':'no');answer(ok);speak(k);
add(c,el('p',(ok?'✅ ':'❌ ')+`${w.w} · ${w.p} · ${w.v}`),el('div','💡 '+w.m,'m'),btn('Tiếp ➜',next,'p'))},'o'+(toHan?' zh':''));c.append(b)});v.append(c)}
next()}
function picker(view){const s=el('select');U.forEach((x,i)=>s.add(new Option((S.done[i]?'✅ ':'')+x.n+' ('+x.w.length+' từ)',i)));s.value=S.u;s.onchange=()=>{S.u=+s.value;save();show(view)};return s}
function writeAll(list,i=0){if(i>=list.length)return show('quiz');const k=list[i];write(W[k],ok=>{grade(k,ok);writeAll(list,i+1)},true);$('v').prepend(el('small',`Từ ${i+1}/${list.length}`,'m'))}
const V={
home(v){const u=U[S.u],sel=picker('home');
const c=add(el('div',null,'c hero'),el('div','🐼🌸','emo'),sel,el('div'),btn('✏️ Làm bài trắc nghiệm',()=>{learn(u);stat();quiz([...u.w,...u.w],finish,99)},'p'),btn('Đã thuộc, sang bài tiếp ➜',()=>{learn(u);S.done[S.u]=1;go(S.u+1)}));v.append(c);u.w.forEach(k=>v.append(card(W[k])))},
quiz(v){const u=U[S.u],c=add(el('div',null,'c hero'),el('div','🎯','emo'),el('b','Ôn theo bài đang học'),picker('quiz'),
btn(`✏️ Trắc nghiệm ${u.w.length} từ`,()=>{learn(u);stat();quiz(u.w,null,99)},'p'),btn('✍️ Luyện viết cả bài',()=>{learn(u);stat();writeAll(shuffle(u.w))}));
const d=due();if(d.length)c.append(btn(`Ôn từ đến hạn của mọi bài (${d.length})`,()=>quiz(d)));v.append(c)},
talk(v){const bar=el('div',null,'bar'),list=U[S.u].w.map(k=>W[k]).filter(w=>w.s);v.append(picker('talk'),bar);
bar.append(btn('▶ Nghe cả bài',()=>{window.speechSynthesis?.cancel();list.forEach((w,i)=>say(w.s,i%2?.8:1.2))}));
if(!list.length)v.append(el('p','Bài này chưa có câu mẫu.'));
list.forEach((w,i)=>{const d=add(el('div',null,'line'+(i%2?' r':'')),el('small',w.w,'py zh'),el('div',w.s,'zh'));d.append(el('small',w.sp,'m px'),el('small',w.en?'(EN) '+w.t:w.t,'m vx'));d.onclick=()=>speak(w.s);v.append(d)})},
more(v){const k=Object.keys(S.c).filter(x=>W[x]);v.append(el('b',`Từ đã học (${k.length}). Chạm vào chữ để xem nghĩa.`));const info=el('div',null,'c info');info.hidden=true;
U.forEach(u=>{const l=u.w.filter(x=>S.c[x]);if(!l.length)return;const g=el('div',null,'grid');l.forEach(x=>g.append(btn(x,()=>{const w=W[x];info.textContent='';add(info,el('div',x,'zh big'),el('div',w.p,'py px'),el('b',w.v,'vx'),w.s?add(el('div',null,'ex'),el('div',w.s,'zh'),el('small',w.sp,'m px'),el('div',w.en?'(EN) '+w.t:w.t,'vx'),btn('🔊 Câu',()=>speak(w.s))):el('div','Chưa có câu mẫu','m'),btn('🔊 Từ',()=>speak(x)),btn('Đóng',()=>info.hidden=true));info.hidden=false},'zh chip')));add(v,el('small',u.n,'m'),g)});
const out=el('textarea');out.placeholder='Mã sao lưu';
add(v,info,add(el('div',null,'c'),el('b','Sao lưu tiến độ'),out,btn('Sao lưu',()=>{out.value=JSON.stringify(S);out.select()}),btn('Khôi phục',()=>{try{const x=JSON.parse(out.value);if(!x.c||!x.done)throw 0;S=x;save();show('home')}catch(e){out.value='Mã không hợp lệ'}})))}};
function show(n){window.speechSynthesis?.cancel();const v=$('v');v.textContent='';V[n](v);stat();scrollTo(0,0)}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>show(b.dataset.v));show('home');
if('serviceWorker'in navigator&&location.hostname.endsWith('github.io'))navigator.serviceWorker.register('sw.js');
S.hide??={};
for(const[k,n]of[['px','Pinyin'],['tx','Tips'],['vx','Nghĩa Việt']]){const b=btn('',()=>{S.hide[k]=!S.hide[k];save();paint()});
const paint=()=>{const h=!!S.hide[k];document.body.classList.toggle('no-'+k,h);b.textContent=(h?'🙈 ':'👀 ')+n;b.className=h?'':'p';b.setAttribute('aria-pressed',!h)};paint();$('tg').append(b)}
