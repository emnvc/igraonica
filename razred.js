/* Zajednička top 10 za razred (Firebase Firestore). Učitava se prije koda igre.
   Igra i dalje čuva rezultate u localStorage; ovaj modul:
   - novi rezultat koji uđe u listu šalje u bazu (ako nema interneta, čeka i šalje kasnije),
   - kad stranica dobije listu iz baze, lokalnu listu zamijeni zajedničkom top 10,
   - kad se u igri otvori rang lista, povuče najnovije rezultate i osvježi prikaz.
   Imena lista (data-igra) moraju proći pravila baze, vidi firestore.rules. */
(function(){
  var P='pametnaigraonica', K='AIzaSyDE8fPahrGMEPHvjRLketz_2zUCzuRMP9w';
  var me=document.currentScript, G=me.dataset.igra, KEY=me.dataset.key;
  if(!G||!KEY||!window.localStorage)return;
  var B='https://firestore.googleapis.com/v1/projects/'+P+'/databases/(default)/documents';
  var LS=window.localStorage, set0=Storage.prototype.setItem, PK='razred.cekaju.'+G;
  /* jedno ime za sve igre: ako ga još nema, uzmi ono koje je dijete već upisalo u nekoj igri */
  try{if(!LS.getItem('igraonica.ime'))['mg','po','tm','zs','lo','mt','mb','hr','ci','vj','ma','ne','uh','pc','ms','du'].some(function(k){
    var o=JSON.parse(LS.getItem(k+(k==='ne'?'.set':'.set2'))||'null');if(o&&o.name){set0.call(LS,'igraonica.ime',JSON.stringify(o.name));return true}})}catch(e){}
  function rd(k){try{return JSON.parse(LS.getItem(k)||'[]')||[]}catch(e){return[]}}
  function wr(k,v){try{set0.call(LS,k,JSON.stringify(v))}catch(e){}}
  function srt(a){var seen={},o=[];a.forEach(function(e){if(e&&e.id!=null&&!seen[e.id]){seen[e.id]=1;o.push(e)}});
    return o.sort(function(a,b){return (b.s-a.s)||((a.ts||0)-(b.ts||0))}).slice(0,10)}
  Storage.prototype.setItem=function(k,v){
    if(this===LS&&k===KEY){try{
      var old={};rd(KEY).forEach(function(e){old[e.id]=1});
      var nw=(JSON.parse(v)||[]).filter(function(e){return e&&!old[e.id]});
      if(nw.length){wr(PK,rd(PK).concat(nw));novi(nw[0],JSON.parse(v).findIndex(function(e){return e.id===nw[0].id})+1);setTimeout(sync,0)}
    }catch(e){}}
    return set0.call(this,k,v);
  };
  function doc(e){var d=JSON.stringify(e);if(d.length>600)d=JSON.stringify({id:e.id,n:e.n,s:e.s,ts:e.ts});
    return {fields:{igra:{stringValue:G},ime:{stringValue:(String(e.n||'?').trim()||'?').slice(0,20)},
      bodovi:{integerValue:String(Math.max(0,Math.min(999999,Math.round(+e.s||0))))},
      vrijeme:{integerValue:String(Math.round(+e.ts||Date.now()))},podaci:{stringValue:d}}}}
  /* ime dokumenta je uvijek isto za isti rezultat, pa ga dvije kartice ili ponovljeno slanje ne mogu upisati dvaput.
     400 = neispravan zapis, ne šalji ponovo; 409 = već je upisan; 403 može značiti isto, pa provjeri; ostalo pokušaj kasnije */
  function send(e){var id=G+'-'+String(e.id).replace(/[^\w-]/g,'').slice(0,60);
    return fetch(B+'/rezultati?documentId='+id+'&key='+K,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(doc(e))})
    .then(function(r){if(r.status===400)odbijeni[e.id]=1;if(r.ok||r.status===400||r.status===409)return;if(r.status!==403)throw r.status;
      return fetch(B+'/rezultati/'+id+'?key='+K).then(function(x){if(!x.ok)throw 403})})}
  function upit(q,bod){var f=function(p,v){return{fieldFilter:{field:{fieldPath:p},op:'EQUAL',value:v}}},gdje=f('igra',{stringValue:G});q.from=[{collectionId:'rezultati'}];
    q.where=bod==null?gdje:{compositeFilter:{op:'AND',filters:[gdje,f('bodovi',{integerValue:String(bod)})]}};
    return fetch(B+':runQuery?key='+K,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({structuredQuery:q})})}
  function citaj(r){if(!r.ok)throw r.status;return r.json().then(function(rows){var out=[];(rows||[]).forEach(function(x){var f=x.document&&x.document.fields;if(!f)return;
      var e={};try{e=JSON.parse(f.podaci.stringValue)||{}}catch(_){}
      e.n=f.ime.stringValue;e.s=+f.bodovi.integerValue;e.ts=+(f.vrijeme&&f.vrijeme.integerValue)||e.ts||0;
      if(e.id==null)e.id=x.document.name;out.push(e)});return out})}
  /* čita samo najboljih 10. Za to baza treba indeks (rezultati: igra rastuće, bodovi opadajuće); dok ga nema, vrati 400 pa čitamo po starom */
  function fetchTop(){return upit({orderBy:[{field:{fieldPath:'bodovi'},direction:'DESCENDING'}],limit:10})
    .then(function(r){return r.status===400?upit({limit:3000}):r})
    .then(citaj).then(function(out){
      /* baza reže na 10 samo po bodovima: dovuci sve s istim brojem bodova kao deseti, pa srt() da prednost ranijem rezultatu */
      if(out.length!==10)return out;
      return upit({limit:100},out[9].s).then(citaj).then(function(jos){return out.concat(jos)},function(){return out})})}
  /* poruka ispod rezultata: samo kad rezultat još nije stigao na zajedničku listu ili kad se mjesto promijenilo */
  var TX={bs:['Rezultat još nije stigao na zajedničku listu. Mjesto se može promijeniti.','Na zajedničkoj listi ovo je {m}. mjesto.','Na zajedničkoj listi sada ima deset boljih rezultata.','Rezultat nije prihvaćen na zajedničku listu.'],
    hr:['Rezultat još nije stigao na zajedničku ljestvicu. Mjesto se može promijeniti.','Na zajedničkoj ljestvici ovo je {m}. mjesto.','Na zajedničkoj ljestvici sada ima deset boljih rezultata.','Rezultat nije prihvaćen na zajedničku ljestvicu.'],
    sr:['Rezultat još nije stigao na zajedničku listu. Mesto se može promeniti.','Na zajedničkoj listi ovo je {m}. mesto.','Na zajedničkoj listi sada ima deset boljih rezultata.','Rezultat nije prihvaćen na zajedničku listu.'],
    en:['Your result has not reached the shared list yet. Your place may change.','On the shared list this is number {m}.','The shared list now has ten better results.','The shared list did not accept this result.']};
  var moj=null,odbijeni={};
  function poruka(i,m){['wm','ovm'].forEach(function(id){var e=document.getElementById(id);if(!e)return;var p=document.getElementById(id+'-l');
    if(!p){if(i==null)return;p=document.createElement('p');p.id=id+'-l';p.setAttribute('role','status');p.style.cssText='margin:6px 0 10px;font-size:17px;line-height:1.3;text-align:center';e.after(p)}
    p.textContent=i==null?'':(TX[document.documentElement.lang.slice(0,2)]||TX.bs)[i].replace('{m}',m);p.style.display=i==null?'none':''})}
  function novi(e,m){moj={id:e.id,m:m,t:Date.now()};poruka(null);var ja=moj;setTimeout(function(){if(moj===ja&&!ja.gotov)poruka(0)},3000)}
  function stanje(lista){if(!moj)return;
    if(odbijeni[moj.id]){moj.gotov=1;return poruka(3)}
    if(rd(PK).some(function(e){return e.id===moj.id}))return poruka(0);
    if(!lista)return;moj.gotov=1;var m=lista.findIndex(function(e){return e.id===moj.id})+1;
    if(!m)poruka(2);else if(m!==moj.m)poruka(1,m);else poruka(null)}
  /* kad dijete ode s ekrana s rezultatom, poruka se briše */
  addEventListener('DOMContentLoaded',function(){var ek=['win','over','board'].map(function(i){return document.getElementById(i)}).filter(Boolean);
    var o=new MutationObserver(function(){if(moj&&Date.now()-moj.t>300&&!ek.some(function(e){return e.classList.contains('on')})){moj=null;poruka(null)}});
    ek.forEach(function(e){o.observe(e,{attributes:true,attributeFilter:['class']})})});
  /* otvorena rang lista: ponovo je iscrtaj klikom na već izabrani nivo */
  function prikazi(){var b=document.querySelector('#board.on #btabs [aria-pressed="true"]');if(b)b.click()}
  var busy=false,opet=false;
  function sync(){if(busy){opet=true;return}busy=true;opet=false;
    var q=rd(PK),left=[];
    q.reduce(function(p,e){return p.then(function(){return send(e).catch(function(){left.push(e)})})},Promise.resolve())
    .then(function(){var now=rd(PK).filter(function(e){return q.indexOf(e)<0&&!q.some(function(x){return x.id===e.id})});wr(PK,left.concat(now));
      return fetchTop()})
    .then(function(remote){var n=srt(remote.concat(rd(PK))),st=LS.getItem(KEY);wr(KEY,n);if(JSON.stringify(n)!==st)prikazi();stanje(n)})
    .catch(function(){stanje()}).then(function(){busy=false;if(opet)sync()})}
  sync();
  window.addEventListener('online',sync);
  var bila=false;
  document.addEventListener('click',function(){setTimeout(function(){
    var sad=!!document.querySelector('#board.on');if(sad&&!bila)sync();bila=sad},0)});
  document.addEventListener('visibilitychange',function(){if(!document.hidden)sync()});
})();
