const main=document.querySelector('main'), $=id=>document.getElementById(id)
const seed=[
['Wie heißt das höchste Gebäude der Welt?',['Shanghai Tower','Burj Khalifa','Taipei 101','Merdeka 118'],[1]],
['Welche dieser Länder grenzen direkt an Österreich?',['Deutschland','Kroatien','Slowenien','Ungarn'],[0,2,3]],
['Welcher ist der höchste Berg Österreichs?',['Dachstein','Großvenediger','Großglockner','Wildspitze'],[2]],
['Was ist die Hauptstadt von Australien?',['Sydney','Melbourne','Brisbane','Canberra'],[3]],
['Welcher Planet ist der größte in unserem Sonnensystem?',['Jupiter','Saturn','Neptun','Erde'],[0]],
['Wie viele Bundesländer hat Österreich?',['7','8','9','10'],[2]],
['Wer hat die Mona Lisa gemalt?',['Michelangelo','Leonardo da Vinci','Pablo Picasso','Vincent van Gogh'],[1]],
['Welches ist das flächenmäßig größte Land der Welt?',['Russland','Kanada','China','USA'],[0]],
['In welchem Jahr fiel die Berliner Mauer?',['1985','1987','1990','1989'],[3]],
['Welche dieser Tiere gehören zu den Säugetieren?',['Delfin','Hai','Fledermaus','Pinguin'],[0,2]]
].map(([q,a,c])=>({q,a,c,img:''}))
function read(k,d){try{return JSON.parse(localStorage.getItem('ft1'+k))??d}catch{return d}}
function save(k,v){try{localStorage.setItem('ft1'+k,JSON.stringify(v));return true}catch{alert('Speichern fehlgeschlagen. Prüfe den freien Speicher und die Browser-Einstellungen.');return false}}
let bank=read('bank',seed),stats=read('stats',{count:0,last:[]}),timer,test,i,score,picks,locked,draft,pos,busy
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const paths=['M2 9l10-5 10 5-10 5z M6 12v5q6 5 12 0v-5 M22 9v7','M9 5H5v16h14V5h-4 M9 3h6v4H9z M8 14l3 3 5-6','M12 5H4v15h15v-8 M9 15l4-1 9-9-3-3-9 9z','M4 20v-7m8 7V4m8 16V9','M10 4H4v16h6 M9 12h13m-5-5 5 5-5 5']
const icon=n=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[n]+'"/></svg>'
const btn=(s,f,c='')=>'<button class="'+c+'" onclick="'+f+'">'+s+'</button>'
const logo='<img class="logo" src="512.png" alt="Weihnachts-Quiz">'
function show(s,title=''){clearTimeout(timer);main.innerHTML=(title?'<header>'+btn('‹ Menü','home()','plain')+'<em>'+title+'</em></header>':'')+s;scrollTo(0,0)}
const passed=(correct,total)=>total>0 && correct*10>=7*total
let bonusUnlocked=false

function bonusButton(){
 if(!bonusUnlocked)
  return '<button disabled style="background:#ebede9;color:#526063">🔒 Bonus Frage<small style="margin-left:auto">Ab 70 % im Test</small></button>'
 return btn('★ Bonus Frage<b>›</b>','bonusQuestion()','good')
}

function bonusQuestion(){
 if(!bonusUnlocked)return
 show('<h2>Ist Anna schwanger?</h2><section>'+
  btn('<span>A</span>Ja','answerBonus(true)')+
  btn('<span>B</span>Ja','answerBonus(true)')+
  btn('<span>C</span>Ja','answerBonus(true)')+
  btn('<span>D</span>Ja','answerBonus(true)')+
  '</section><div id="action" role="status"></div>','Bonus Frage')
}

function answerBonus(yes){
 if(!bonusUnlocked)return
 const [ja,nein]=document.querySelectorAll('section button')
 ja.disabled=nein.disabled=true
 ja.className='good'
 ja.firstChild.textContent='✓'
 if(!yes){nein.className='bad';nein.firstChild.textContent='×'}
 $('action').innerHTML='<p>'+(yes?'Richtig!':'Leider falsch. Die richtige Antwort ist „Ja“.')+'</p>'+btn('Zum Menü','home()','dark')
}

function home(){show('<div class="hero">'+logo+'<h1>Weihnachts-Quiz</h1><small>'+bank.length+' Fragen im Quiz</small></div><div class="menu">'+['Übungsmodus starten','Test starten','Quiz erstellen','Statistik'].map((s,j)=>btn(icon(j)+s+'<b>›</b>',['start(false)','start(true)','editor()','historyView()'][j],['red','dark'][j])).join('')+bonusButton()+'</div><footer>'+btn(icon(4)+' Exit','leave()','plain')+'</footer>')}
function leave(){show('<div class="center">'+logo+'<h2>Training beendet</h2><p>Du kannst die App jetzt schließen.</p>'+btn('Zurück zum Menü','home()','dark')+'</div>');window.close()}
function start(t){if(!bank.length)return editor();test=t;if(test)bonusUnlocked=false;i=score=0;question()}
function question(){
 let {q,a,c,img}=bank[i];picks=[];locked=false
 show('<small>Frage '+(i+1)+' von '+bank.length+'</small><progress value="'+(i+1)+'" max="'+bank.length+'"></progress>'+(img?'<img class="photo" alt="Fragebild" src="'+img+'">':'')+'<h2>'+esc(q)+'</h2><p>'+(c.length>1?'Wähle alle zutreffenden Antworten.':'Wähle eine Antwort.')+'</p><section>'+a.map((v,j)=>btn('<span>'+String.fromCharCode(65+j)+'</span>'+esc(v),'pick('+j+')')).join('')+'</section><div id="action">'+(c.length>1?btn('Antwort abgeben','submitAnswer()','dark'):'')+'</div>',test?'Test':'Übungsmodus')
}
function pick(j){
 if(locked)return
 if(bank[i].c.length===1){picks=[j];return submitAnswer()}
 let b=document.querySelectorAll('section button')[j]
 if(picks.includes(j))picks=picks.filter(x=>x!==j);else picks.push(j)
 b.classList.toggle('selected');b.setAttribute('aria-pressed',picks.includes(j))
}
function submitAnswer(){
 if(locked||!picks.length)return
 locked=true
 let c=bank[i].c,ok=c.length===picks.length&&c.every(x=>picks.includes(x))
 if(ok)score++
 if(test)return next()
 document.querySelectorAll('section button').forEach((b,j)=>{
 b.disabled=true
 if(c.includes(j)){b.className=ok?'good':'good blink';b.firstChild.textContent='✓'}
 else if(picks.includes(j)){b.className='bad';b.firstChild.textContent='×'}
 })
 $('action').innerHTML=ok?'':'<p>Die richtigen Antworten sind mit ✓ markiert.</p>'
 if(ok)timer=setTimeout(next,720)
 else timer=setTimeout(()=>{$('action').innerHTML+=btn('Weiter','next()','dark');$('action').lastChild.scrollIntoView({block:'nearest'})},980)
}
const pct=(s,n)=>(Math.floor(1000*s/n)/10).toLocaleString('de-AT')+' %'
function next(){
 if(++i<bank.length)return question()
 if(test){
  bonusUnlocked=passed(score,i)
  stats.count++;stats.last.unshift({date:Date.now(),score,n:i});stats.last.length=Math.min(10,stats.last.length);save('stats',stats)}
 show('<div class="center"><h1>'+(test?(passed(score,i)?'Bestanden':'Nicht bestanden'):'Übung beendet')+'</h1><strong>'+pct(score,i)+'</strong><p>'+score+' von '+i+' Fragen richtig beantwortet</p>'+(test?bonusButton():'')+btn('Noch einmal','start('+test+')','red')+btn('Zum Menü','home()','dark')+'</div>',test?'Testergebnis':'Übungsmodus')
}
function historyView(){show('<h1>Statistik</h1><p>Du hast '+stats.count+(stats.count===1?' Test':' Tests')+' gemacht.</p><h2>Letzte 10 Versuche</h2>'+(stats.count?'<table><tr><th>Datum</th><th>Richtig</th><th>Ergebnis</th></tr>'+stats.last.map(x=>'<tr><td>'+new Date(x.date).toLocaleString('de-AT',{dateStyle:'short',timeStyle:'short'})+'</td><td>'+x.score+'/'+x.n+'</td><td>'+(passed(x.score,x.n)?'✓ ':'')+pct(x.score,x.n)+'</td></tr>').join('')+'</table>':'<p>Noch keine abgeschlossenen Tests.</p>'),'Testverlauf')}
function replaceBank(v){if(save('bank',v)){bank=v;editor()}}
function editor(){show('<h1>Quiz erstellen</h1><p>Übung und Test verwenden dieselben Fragen.</p>'+btn('+ Frage hinzufügen','edit(-1)','red')+'<details><summary>Quiz teilen oder laden</summary>'+btn('Quiz als Datei speichern','download()')+'Quizdatei laden<input type="file" accept=".json,application/json" onchange="loadQuiz(this)">'+btn('Beispielfragen wiederherstellen','restore()')+'</details><small>'+bank.length+' Fragen · zum Bearbeiten antippen</small>'+bank.map((x,j)=>btn((j+1)+'. '+esc(x.q)+'<b>›</b>','edit('+j+')')).join(''),'Fragenkatalog')}
function restore(){if(confirm('Aktuelle Fragen durch Beispiele ersetzen?'))replaceBank(seed)}
function edit(j){pos=j;busy=false;draft=j<0?{q:'',a:['','','',''],c:[],img:''}:structuredClone(bank[j]);draft.multi=draft.c.length>1;form()}
function form(){
 show('<h2>'+(pos<0?'Neue Frage':'Frage bearbeiten')+'</h2>Fragetext<input id="q" value="'+esc(draft.q)+'">Bild (optional)<input type="file" accept="image/*" onchange="upload(this)"><div id="preview"></div><select id="mode" onchange="sync();draft.multi=this.selectedIndex===1;draft.c=[];form()"><option>Eine richtige Antwort</option><option>Mehrere richtige Antworten</option></select><p>Markiere die richtigen Antworten. Leere Felder entfallen.</p>'+draft.a.map((v,j)=>'<div class="row"><input aria-label="Richtig '+(j+1)+'" name="correct" type="'+(draft.multi?'checkbox':'radio')+'" '+(draft.c.includes(j)?'checked':'')+'><input placeholder="Antwort '+(j+1)+'" value="'+esc(v)+'"></div>').join('')+btn('+ Antwort','sync();draft.a.push(\'\');form()')+btn('Speichern','commit()','red')+btn('Abbrechen','editor()','plain')+(pos>=0?btn('Frage löschen','removeQ()','plain'):''),'Quiz erstellen')
 $('mode').selectedIndex=Number(draft.multi);preview()
}
function sync(){draft.q=$('q').value;draft.c=[];draft.a=Array.from(document.getElementsByName('correct'),(el,j)=>{if(el.checked)draft.c.push(j);return el.nextSibling.value})}
function preview(){$('preview').innerHTML=draft.img?'<img class="photo" src="'+draft.img+'">'+btn('Bild entfernen','draft.img=String();preview()'):''}
async function upload(el){
 if(!el.files.length)return
 let target=draft;busy=true;el.disabled=true
 try{let im=await createImageBitmap(el.files[0]),can=document.createElement('canvas'),s=Math.min(1,900/Math.max(im.width,im.height));can.width=im.width*s;can.height=im.height*s;can.getContext('2d').drawImage(im,0,0,can.width,can.height);target.img=can.toDataURL('image/jpeg',.76);im.close();if(target===draft&&$('preview'))preview()}catch{alert('Bild konnte nicht geladen werden.')}finally{if(target===draft)busy=false;el.disabled=false}
}
function valid(x){return typeof x.q==='string'&&x.q.trim()&&Array.isArray(x.a)&&x.a.length>=2&&x.a.every(v=>typeof v==='string'&&v.trim())&&Array.isArray(x.c)&&x.c.length&&new Set(x.c).size===x.c.length&&x.c.every(j=>Number.isInteger(j)&&j>=0&&j<x.a.length)&&typeof x.img==='string'&&(!x.img||/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(x.img))}
function commit(){
 if(busy)return alert('Bild wird noch geladen.')
 sync();let x={q:draft.q.trim(),a:[],c:[],img:draft.img}
 draft.a.forEach((v,j)=>{if(v.trim()){if(draft.c.includes(j))x.c.push(x.a.length);x.a.push(v.trim())}})
 if(!valid(x)||x.c.length!==draft.c.length||(draft.multi&&x.c.length<2))return alert('Bitte Frage und mindestens zwei Antworten eingeben. Markiere je nach Modus eine oder mehrere ausgefüllte Antworten als richtig.')
 let v=bank.slice();v[pos<0?v.length:pos]=x;replaceBank(v)
}
function removeQ(){if(confirm('Diese Frage löschen?'))replaceBank(bank.filter((_,j)=>j!==pos))}
function download(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(bank)],{type:'application/json'}));a.download='Weihnachts-Quiz.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
async function loadQuiz(el){try{let v=JSON.parse(await el.files[0].text());if(!Array.isArray(v)||!v.every(valid))throw Error();if(confirm('Aktuelles Quiz durch '+v.length+' Fragen ersetzen?'))replaceBank(v)}catch{alert('Ungültige Quizdatei.')}el.value=''}
home()
if(location.protocol!=='file:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
