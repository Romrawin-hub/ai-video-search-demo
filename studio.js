'use strict';
const $=id=>document.getElementById(id), $$=s=>[...document.querySelectorAll(s)];
const enQuery=new URLSearchParams(location.search).get("lang");
let network=0;
let en=enQuery==='en',sample=0,filter=0,shelf=false,list=false,sec=0,running=false,stage=3, timer,started;
const fav=new Set(), reduce=matchMedia('(prefers-reduced-motion: reduce)');
const T=(th,eng)=>en?eng:th;
const icons={search:'M17 17l5 5 M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0',heart:'M12 21 3 12C-3 4 7-1 12 6 17-1 27 4 21 12Z',moon:'M20 15A9 9 0 0 1 9 3 9 9 0 1 0 20 15Z',play:'M6 3 20 12 6 21Z',pause:'M7 4v16M17 4v16',again:'M3 10a9 9 0 1 1 1 7M3 4v6h6',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',list:'M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12',ok:'M4 12l5 5 11-11',partial:'m12 2 10 10-10 10L2 12z M12 7v5m0 4h.01',review:'M3 12Q12-3 21 12 12 27 3 12Zm12 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0',next:'M4 12h16m-7-7 7 7-7 7',close:'M6 6l12 12M6 18 18 6',text:'M4 5h16M12 5v14M8 19h8',clip:'M3 5h13v14H3zM16 10l5-4v12l-5-4',plus:'M4 12h16M12 4v16'};
const icon=k=>'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>';
const btn=(a,v,s,on=false,cls='')=>'<button data-'+a+'="'+v+'" class="'+cls+(on?' active':'')+'" aria-pressed="'+on+'">'+s+'</button>';
const pad=n=>('0'+n).slice(-2);
const file=i=>'clips/'+pad(i);
const field=(color,tint)=>'style="--color:'+color+';--tint:'+tint+'"';
const tone=[field('#791e42','#f9e9ee'),field('#17664f','#e6f4ec'),field('#925016','#fff0dc'),field('#315f99','#e8f0ff')];
const cats=()=>[T('ทั้งหมด','All clips'),T('ตรงโจทย์','Exact'),T('ใกล้เคียง','Partial'),T('รอตรวจ','Review')];
const symbol=['grid','ok','partial','review'];
const things=()=>[T('เสื้อเชิ้ต','Shirt'),T('กางเกงยีนส์','Jeans'),T('แว่นกันแดด','Shades'),T('เบลเซอร์','Blazer'),T('กระเป๋า','Bag'),T('หมวก','Hat'),T('เดรส','Dress')];
const city=()=>['',T('ลอนดอน','London'),T('กรุงเทพฯ','Bangkok'),T('ปารีส','Paris')];
// Prewritten examples. No index, model, remote API, or user query.
const clips=[null,['Soho in ivory','012',1,'18.6K'],['Coffee break','034',1,'9.3K'],['Weekend uniform','051',0,'43.5K'],['River market','5264',2,'28K'],['After hours','324',3,'15K'],['Cloud cover','052',3,'—'],['Gallery walk','320',0,'64.5K'],['Sun on the pier','562',2,'10K'],['Crosswalk','125',1,'27K'],['Studio morning','014',2,'0'],['The long lunch','64',3,'5.4K'],['On the move','154',2,'35.1K']];
const cases=()=>[
 [T('เสื้อเชิ้ตกับแว่นกันแดดในลอนดอน','A shirt and sunglasses in London'),0,'02',1,[[1,1,96],[7,3,88],[6,2,79],[9,2,73],[2,2,71],[3,2,68],[10,2,61],[5,2,54]]],
 [T('ใช้คลิปนี้เป็นต้นแบบลุคหน้าร้อน','Use this summer look as a visual reference'),8,'56',0,[[4,1,95],[11,2,83],[6,2,80],[3,2,76],[9,2,74],[12,2,69]]],
 [T('ลุคเบลเซอร์แบบต้นฉบับ แต่ถ่ายที่ลอนดอน','Match the reference blazer look, filmed in London'),5,'3',1,[[2,1,94],[7,3,86],[1,2,74],[9,2,70],[10,2,59],[6,2,53]]]
];
const current=()=>cases()[sample],chapterNames=()=>[T('โจทย์','Brief'),T('วิเคราะห์','Analyze'),T('จัดอันดับ','Rank'),T('หลักฐาน','Evidence')];
const anchors=[0,6,14,23],total=32;
const asset=(id)=>'<img alt="" src="'+file(id)+'.jpg">';
const styles=()=>[T('ข้อความ','Text'),T('คลิปอ้างอิง','Reference'),T('ทั้งคู่','Both')];
const chips=a=>'<div class="labels">'+a.map(x=>'<span>'+x+'</span>').join('')+'</div>';
function folds(){
 let lines='';
 for(let i=0;i<108;i++){
 const j=i/107;
 lines+='<path d="M'+(80+j*340)+' 315 C'+(344+j*326)+' '+(195-j*80)+' '+(140+j*530)+' '+(70+j*143)+' '+(338+j*358)+' -45" stroke="hsl('+(345+19*j)+' 85% '+(72+16*Math.cos(i*.127))+'%)" opacity="'+(.14+.5*Math.pow(Math.sin(i*.059),2))+'"/>';
 }
 $('fold').innerHTML='<g fill="none" stroke-width="1.2">'+lines+'</g>';
}
function nav(){
 $('stash').innerHTML=icon('heart')+'<span>'+T('บันทึกไว้','Saved')+'</span> '+fav.size;
 $('stash').setAttribute('aria-label',T('คลิปที่บันทึก','Saved clips')+' '+fav.size);
 $('stash').setAttribute('aria-pressed',shelf);
 $('night').innerHTML=icon('moon');$('lang').textContent=en?'TH':'EN';
}
function draw(){
 document.documentElement.lang=en?'en':'th';nav();
 $('headline').textContent=T('วันนี้อยากหา Reel แบบไหน','What kind of reel are you looking for?');
 const [q,r]=current();
 $('brief').innerHTML=(r?asset(r):icon('search'))+'<div class="prompt">'+q+'</div><span class="src">Instagram + TikTok</span><button class="primary" id="start">'+icon('play')+T('เล่นตัวอย่าง','Play example')+'</button>';
 $('samples').innerHTML=styles().map((s,i)=>btn('sample',i,icon(['text','clip','plus'][i])+s,i===sample)).join('');
 $('notice').textContent=T('ข้อมูลสมมติ · ไม่มีการค้นหาจริง','Sample data · No live search');
 $('footer').textContent=T('ตัวอย่างในเครื่อง · คลิปและคะแนนสมมติทั้งหมด','Offline walkthrough · All clips and scores are fictional');
 $('again').innerHTML=icon('again');$('again').setAttribute('aria-label',T('เล่นใหม่','Replay'));
 $('chapters').innerHTML=chapterNames().map((c,i)=>btn('chapter',i,'<b>'+(i+1)+'</b>'+c)).join('');
 paint();tick();
}
function storyboard(mode){
 const [,ref,must,place,rows]=current(),first=rows[0][0],alt=rows[1][0];
 const steps=[
 [T('อ่านโจทย์','Read the brief'),T('แยกสิ่งที่ต้องเห็น','Identify the pieces'),T('กำหนดเงื่อนไข','Set the checks')],
 [T('ดูเฟรมตัวอย่าง','Sample the frames'),T('ตรวจเสื้อผ้าในเฟรมเดียวกัน','Check pieces in the same frame'),T('เทียบกับเงื่อนไข','Compare against requirements')],
 [T('คะแนนตัวอย่าง','Sample scores'),T('แยกผลที่ตรงบางส่วน','Separate partial matches'),T('ตรวจข้อมูลที่ยังขาด','Flag missing evidence')],
 [T('ตรงตามโจทย์','Exact match'),T('เทียบอีกคลิป','Compare a second clip'),T('เลือกดูเหตุผลรายคลิป','Explore individual checks')]
 ][mode];
 const id=mode===0?(ref||first):mode===3?alt:first;
 const picture=mode<2?'<video src="'+file(id)+'.mp4" poster="'+file(id)+'.jpg" loop muted playsinline></video>':'<div class="duo">'+asset(first)+asset(alt)+'</div>';
 const left=clips[first][0]+' · '+rows[0][2]+'%',right=clips[alt][0]+' · '+rows[1][2]+'%';
 const descriptions=[
 [current()[0],[...must].map(x=>things()[x]).join(' + '),place?T('เมืองที่ระบุ','Required city')+' · '+city()[place]:T('ใช้เฉพาะลักษณะที่เห็นในต้นแบบ','Use visual cues from the reference')],
 [clips[first][0]+' · 00:01',[...must].map(x=>things()[x]).join(' + '),why(first)],
 [left,right,why(alt)],
 [left+' · '+why(first),right+' · '+why(alt),T('เลือกภาพด้านล่างเพื่อเปิดคลิปและดูหลักฐาน','Open any result below to review the clip and evidence')]
 ][mode];
 return '<div class="story">'+picture+'<div class="storytext">'+steps.map((x,j)=>'<div><b>0'+(j+1)+' &nbsp; '+x+'</b><span>'+descriptions[j]+'</span></div>').join('')+'</div></div>';
}
function tick(){
 const line=document.querySelector('.prompt'),words=current()[0];
 if(line&&typeof Intl.Segmenter==='function'&&(stage===0||line.textContent!==words)){
 const parts=Array.from(new Intl.Segmenter(en?'en':'th',{granularity:'grapheme'}).segment(words),z=>z.segment);
 const next=stage===0&&running&&!reduce.matches?parts.slice(0,Math.max(1,Math.ceil(parts.length*sec/1.8))).join(''):words;
 if(line.textContent!==next)line.textContent=next;
 }
 const portion=(sec-anchors[stage])/((anchors[stage+1]||total)-anchors[stage]);
 $$('.storytext>div').forEach((e,i)=>e.classList.toggle('lit',i===Math.min(2,Math.floor(portion*3))));
 const v=document.querySelector('.story video');
 if(v&&running&&v.paused&&!reduce.matches)v.play().catch(()=>{});
 if(v&&!running&&!v.paused)v.pause();
 $('toggle').innerHTML=icon(running?'pause':'play')+(running?T('หยุดชั่วคราว','Pause'):sec>0&&sec<total?T('เล่นต่อ','Resume'):T('ดูเดโม','Play demo'));
 $('clock').textContent='00:'+pad(Math.floor(sec))+' / 00:32';
 $('elapsed').style.width=sec/total*100+'%';
 $$('[data-chapter]').forEach((el,i)=>{const v=i===stage&&(sec>0||stage===0);el.classList.toggle('on',v);el.setAttribute('aria-pressed',v)});
 if($('fill')){
 let percent=Math.max(0,Math.min(100,Math.floor(100*(sec-6)/8)));
 $('fill').style.width=percent+'%';$('rate').textContent=percent+'%';
 }
}
function focusStory(){
 const panel=document.querySelector('.player');
 if(panel.getBoundingClientRect().top+580>innerHeight)panel.scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'});
}
function pause(){running=false;clearInterval(timer);tick()}
function go(to,play){
 pause();shelf=false;network=0;nav();filter=0;sec=to;stage=anchors.findLastIndex(a=>a<=sec);paint();tick();
 if(!play)return;
 running=true;started=performance.now()-1000*sec;tick();
 timer=setInterval(()=>{
 sec=Math.min(total,(performance.now()-started)/1000);
 let k=anchors.findLastIndex(x=>x<=sec);
 if(stage!==k){stage=k;paint()}
 if(sec>=total){pause();paint()}else tick();
 },125)
}
const networkChips=()=>'<div class="channels">'+[T('ทุกแพลตฟอร์ม','All platforms'),'Instagram','TikTok'].map((name,k)=>btn('platform',k,name,network===k)).join('')+'</div>';
const matches=(id,k)=>clips[id][1].includes(k);
function why(i){
 const [,,must,place]=current(),missing=[...must].filter(k=>!matches(i,k)).map(k=>things()[k]);
 if(missing.length)return T('ขาด','Missing')+' '+missing.join(' · ');
 if(place&&!clips[i][2])return T('ยังยืนยันเมืองไม่ได้','City unconfirmed');
 if(place&&place!==clips[i][2])return T('คนละเมือง','Different city')+' · '+city()[clips[i][2]];
 return T('ครบทุกเงื่อนไข','All criteria met');
}
function paint(){
 const [q,ref,must,place,all]=current(),results=all.filter(([i])=>(!shelf||fav.has(i))&&(!network||network===(i%2?1:2))),mode=shelf?2:stage;
 $('heading').innerHTML=(shelf?T('ที่บันทึกในโจทย์นี้','Saved for this brief'):T('ผลการค้นหา','Search results'))+'<span>'+T('เดโม · ข้อมูลสมมติ','Demo · Fictional data')+'</span>';
 $('views').innerHTML=mode<2?'':btn('layout',0,icon('grid'),!list)+btn('layout',1,icon('list'),list);
 $('views').style.visibility=mode<2?'hidden':'visible';
 $$('[data-layout]').forEach((e,i)=>e.setAttribute('aria-label',i?'List':'Grid'));
 const values=[...must].map(k=>things()[k]);if(place)values.push(city()[place]);
 const sub=values.join(' &nbsp; · &nbsp; ')+' &nbsp; / &nbsp; Instagram + TikTok';
 let intro='<div class="intro"><div><div class="kicker"><i></i>'+[T('รับโจทย์แล้ว','Brief received'),T('กำลังวิเคราะห์ตัวอย่าง','Analyzing sample'),T('จัดอันดับแล้ว','Ranking complete'),T('ตรวจผลลัพธ์ได้','Ready for review')][mode]+'</div><h3>'+q+'</h3><p>'+sub+'</p></div><div class="btns">'+(ref?'<button id="reference">'+icon('clip')+T('ดูต้นแบบ','Reference')+'</button>':'')+(shelf?'<button id="back">'+T('กลับผลลัพธ์','Back to results')+'</button>':'<button id="logic">'+icon('review')+T('เกณฑ์การตรวจ','Match criteria')+'</button>')+'</div></div>';
 let bar=mode===0?'<div class="trace">'+T('แยกเงื่อนไขจาก','Extract criteria from')+' '+styles()[sample]+chips(values)+'</div>':mode===1?'<div class="meter"><i id="fill"></i></div><div class="meta">'+T('ตรวจเฟรม ภาพต้นแบบ และข้อมูลสถานที่จำลอง','Checking frames, reference cues and simulated location metadata')+'<b id="rate"></b></div>':'<div class="stats">'+cats().map((c,k)=>'<button data-filter="'+k+'" '+tone[k]+' class="'+(k===filter?'active':'')+'" aria-pressed="'+(k===filter)+'"><em>'+icon(symbol[k])+'</em><span>'+c+'<small>'+[T('ทุกผลลัพธ์','Candidates'),T('ครบตามเงื่อนไข','Meets criteria'),T('ขาดบางเงื่อนไข','Some gaps'),T('หลักฐานไม่พอ','Needs evidence')][k]+'</small></span><b>'+results.filter(r=>!k||r[1]===k).length+'</b></button>').join('')+'</div>';
 if(mode===3&&sec>=23&&sec<total&&!network&&!filter)bar+='<div class="trace"><b>'+T('ตรวจหลักฐานก่อนเลือกคลิป','Inspect the evidence')+'</b><p>'+T('ตัวอย่างแรกผ่านเพราะ','The first clip qualifies because it includes')+' '+values.join(' + ')+' · '+T('กดที่ภาพเพื่อดูทีละเงื่อนไข','Select a clip to inspect each check')+'</p><button class="ghost" data-open="'+all[0][0]+'">'+T('เปิดหลักฐาน','Open evidence')+icon('next')+'</button></div>';
 $('summary').innerHTML=intro+((!shelf&&!network&&!filter&&(sec>0||mode===0)&&sec<total)?storyboard(mode):'')+bar+(mode>=2?networkChips():'');
 tick();
 const rows=results.filter(r=>!filter||filter===r[1]);
 $('results').className=list?'list':'';
 $('results').innerHTML=mode<2?'':rows.map(([i,k,score],j)=>{
 const [name,,,views]=clips[i];
 return '<article class="result" style="animation-delay:'+j*.055+'s"><button class="still" aria-label="'+name+'" data-open="'+i+'">'+asset(i)+'<video muted playsinline loop preload="none" aria-hidden="true" data-clip="'+i+'"></video><span class="chip" '+tone[k]+'>'+cats()[k]+'</span><span class="play">'+icon('play')+' 00:04</span></button><button class="heart" data-save="'+i+'" aria-label="'+T('เก็บ','Save')+' '+name+'" aria-pressed="'+fav.has(i)+'">'+icon('heart')+'</button><div class="info"><div class="meta">'+(i%2?'Instagram':'TikTok')+'<strong>'+score+'%</strong></div><h3>'+name+'</h3><div class="explain">'+why(i)+'</div><div class="bottom"><span>'+views+' '+T('วิว','views')+'</span><button data-open="'+i+'">'+T('ดูหลักฐาน','Evidence')+icon('next')+'</button></div></div></article>';
 }).join('')||'<div class="empty">'+(shelf?T('กดหัวใจในผลการค้นหาเพื่อเก็บคลิปในรอบนี้','Use the heart on a result to save it for this session.'):T('ไม่มีคลิปในกลุ่มนี้','No clips in this group'))+'</div>';
 $$('video[data-clip]').forEach(v=>{
 v.parentNode.onpointerenter=e=>{if(reduce.matches||e.pointerType!=='mouse')return;if(!v.src)v.src=file(+v.dataset.clip)+'.mp4';v.play().then(()=>{if(!v.paused)v.classList.add('show')}).catch(()=>{})};
 v.parentNode.onpointerleave=()=>{v.pause();v.classList.remove('show')};
 });
}
function openPanel(i){
 pause();$$('video').forEach(v=>v.pause());
 const [q,r,must,place,rows]=current(),ref=r===i,[,k,score]=rows.find(x=>x[0]===i)||[];
 let content='<h2>'+q+'</h2>'+chips([...must].map(x=>things()[x]).concat(place?[city()[place]]:[]))+
 '<div class="trace"><b>'+T('ตรวจภาพและบริบทแยกกัน','Visual and contextual checks')+'</b><p>'+T('เสื้อผ้าต้องปรากฏด้วยกันในเฟรม หากโจทย์ระบุเมือง ต้องมีหลักฐานสถานที่ด้วย บรรยากาศที่คล้ายกันยังไม่เพียงพอ','Required pieces must appear together. For city-specific briefs, a similar atmosphere alone cannot verify a location.')+'</p><p>'+T('เดโมนี้ใช้คลิปภาพประกอบและผลที่เตรียมไว้ล่วงหน้า ไม่มีการเรียกโมเดลหรือค้นหาออนไลน์','This walkthrough uses illustrated clips and prepared outcomes. It runs offline without a model.')+'</p></div>';
 if(i){
 const [name,items,loc]=clips[i];
 const status=ref?'':('<span class="chip" '+tone[k]+'>'+cats()[k]+' · '+score+'%</span>');
 const checks=[...must].map(x=>'<div class="step"><button data-jump="1">'+icon('play')+'0:01</button>'+things()[x]+'<strong>'+(matches(i,x)?T('พบในภาพ','Visible'):T('ไม่พบ','Absent'))+'</strong></div>').join('');
 content='<div class="split"><video controls muted playsinline poster="'+file(i)+'.jpg" src="'+file(i)+'.mp4"></video><div>'+status+'<h2>'+name+'</h2>'+chips([...items].map(x=>things()[x]))+
 (ref?'<p>'+q+'</p>':'<h3>'+T('ตรวจในเฟรมเดียวกัน','Same-frame check')+'</h3>'+checks+(place?'<div class="step">'+icon('review')+T('เมืองจากข้อมูลจำลอง','Sample city tag')+'<strong>'+(city()[loc]||T('ไม่มีข้อมูล','Unknown'))+'</strong></div>':'')+'<div class="trace"><b>'+why(i)+'</b><p>'+T('โจทย์','Brief')+' · '+q+'</p></div>')+'</div></div>';
 }
 $('detail').innerHTML='<div class="stagehead"><h2>'+(i?ref?T('คลิปอ้างอิง','Reference clip'):T('หลักฐานรายคลิป','Clip evidence'):T('เกณฑ์การตรวจ','Match criteria'))+'</h2><button id="close" aria-label="Close">'+icon('close')+'</button></div>'+content+'<p class="sub" style="margin-top:17px">'+$('footer').textContent+'</p>';
 $('detail').showModal();$('detail').scrollTop=0;
}
$('detail').onclose=()=>{$('detail').innerHTML=''};
document.addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el)return;const d=el.dataset;
 if(el.id==='night')document.body.classList.toggle('dark');
 if(el.id==='lang'){en=!en;draw()}
 if(el.id==='start'||el.id==='again'){go(0,true);focusStory()}
 if(el.id==='toggle'){if(running)pause();else {go(sec>=total?0:sec,true);focusStory()}}
 if('chapter'in d){go(anchors[+d.chapter],false);focusStory()}
 if('sample'in d){pause();sample=+d.sample;filter=0;network=0;shelf=false;sec=0;stage=3;draw()}
 if('platform'in d){pause();network=+d.platform;filter=0;paint()}
 if('filter'in d){pause();filter=+d.filter;paint()}
 if('layout'in d){list=!!+d.layout;paint()}
 if('save'in d){const i=+d.save;fav.has(i)?fav.delete(i):fav.add(i);el.setAttribute('aria-pressed',fav.has(i));nav();if(shelf){filter=0;paint()}}
 if(el.id==='stash'||el.id==='back'){pause();shelf=!shelf;filter=0;network=0;nav();paint()}
 if('open'in d)openPanel(+d.open);
 if(el.id==='reference')openPanel(current()[1]);
 if(el.id==='logic')openPanel(0);
 if(el.id==='close')$('detail').close();
 if('jump'in d){const v=$('detail').querySelector('video');v.currentTime=+d.jump;v.play().catch(()=>{})}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
folds();draw();
