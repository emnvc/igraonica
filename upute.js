/* Dugme „Kako se igra?“ u meniju svake igre. Uvod i komande čita iz menija igre (tamo su i na malom ekranu, samo skriveni),
   a ovdje su primjer i pravilo o životima. Nova igra: dodaj njen red u P. Učitava se na kraju stranice, poslije koda igre. */
(function(){
  var igra=document.currentScript.dataset.igra,L=document.documentElement.lang.slice(0,2),D=document;
  var X={
   bs:{k:'Kako se igra?',p:'Primjer',z:'Životi',t:'Komande',ok:'Jasno',ziv:'Imaš tri života, a greška uzima jedan. U vježbi ih ne gubiš.',vj:'U vježbi ne gubiš živote.'},
   hr:{k:'Kako se igra?',p:'Primjer',z:'Životi',t:'Komande',ok:'Jasno',ziv:'Imaš tri života, a pogreška uzima jedan. U vježbi ih ne gubiš.',vj:'U vježbi ne gubiš živote.'},
   sr:{k:'Kako se igra?',p:'Primer',z:'Životi',t:'Komande',ok:'Jasno',ziv:'Imaš tri života, a greška uzima jedan. U vežbi ih ne gubiš.',vj:'U vežbi ne gubiš živote.'},
   en:{k:'How to play',p:'Example',z:'Lives',t:'Controls',ok:'Got it',ziv:'You have three lives and a mistake takes one. In practice you do not lose any.',vj:'In practice you do not lose lives.'}};
  /* p: primjer, z: dodatak ili zamjena za pravilo o životima, t: komande kad ih nema u meniju. Tekst bez jezika važi za sve. */
  var P={
   galaxy:{p:'Zadatak je 3 + 6. Planete nose 8, 9 i 12. Tačno je 9, pa leti do planete 9.',z:'vj'},
   podmornica:{p:'Zadatak je 9 − 4. Morska bića nose 4, 5 i 8. Tačno je 5, pa zaroni do broja 5.',t:'Laptop: strelice ili miš. Tablet i telefon: vuci prstom.'},
   trka:{p:'Zadatak je 3 × 4. Na tablama piše 10, 12 i 16. Tačno je 12, pa pređi u traku ispod broja 12.'},
   zmija:{p:'Zadatak je 8 + 5. Na jabukama piše 12, 13 i 15. Tačno je 13, pa pojedi jabuku 13.'},
   lavirint:{p:'Zadatak je 13 − 5. Tačno je 8, pa odvedi mjesec do kugle s brojem 8.'},
   tettris:{p:'Zadatak je 7 + ? = 10. Na bloku koji pada piše 7. Spusti ga na broj 3, jer je 7 + 3 = 10.',z:'Imaš tri života. Pogrešan blok ostaje na polju, a kad se polje napuni, gubiš život. U vježbi ih ne gubiš.',t:'Laptop: strelice lijevo i desno pomjeraju, strelica gore okreće, razmak spušta. Tablet i telefon: dugmad na ekranu.'},
   most:{p:'Most je dug 12, a treba tri jednake daske. 12 : 3 = 4, pa izaberi dasku 4.'},
   hrcak:{p:'Zadatak je 8 + 6. Gore piše 14, a dolje 13. Tačno je 14, pa skoči.'},
   ciro:{p:'ku_a: na slici je kuća, pa dodaj vagon sa slovom ć.'},
   vjeverica:{p:'sn_g: kažemo snijeg, dugo, pa skoči na „ije“.'},
   macak:{p:{bs:'l_pt_: dodirni E, pa I i R. Riječ je leptir.',sr:'l_pt_: dodirni E, pa I i R. Reč je leptir.'},
    z:{bs:'Imaš tri života. Mačak se crta sa svakim pogrešnim slovom, a sedmo uzima život. U vježbi ih ne gubiš.',sr:'Imaš tri života. Mačak se crta sa svakim pogrešnim slovom, a sedmo uzima život. U vežbi ih ne gubiš.'}},
   neno:{p:{bs:'„Ne“ i „pada“: pada je glagol, pa pritisni Razmak. Pišemo ne pada.'},z:'vj'},
   uhvati:{p:{bs:'Na slici je pas. Dodirni marku na kojoj piše dog.',en:'The picture shows a dog. Tap the stamp that says dog.'}},
   pcela:{p:{bs:'Na slici je pas, a piše _og. Dodirni cvijet sa slovom d.',sr:'Na slici je pas, a piše _og. Dodirni cvet sa slovom d.',en:'The picture shows a dog and the word is _og. Tap the flower with the letter d.'},
    d:{bs:'Na nivou 2 i 3 prva greška u riječi se prašta.',hr:'Na razini 2 i 3 prva pogreška u riječi se oprašta.',sr:'Na nivou 2 i 3 prva greška u reči se prašta.',en:'On levels 2 and 3 the first mistake in a word is free.'}},
   majmun:{p:{bs:'Piše: The ball is under the table. Dodirni loptu, pa mjesto ispod stola.',sr:'Piše: The ball is under the table. Dodirni loptu, pa mesto ispod stola.',en:'It says: The ball is under the table. Tap the ball, then the place under the table.'},
    d:{bs:'Na nivou 3 prva greška u rečenici se prašta.',hr:'Na razini 3 prva pogreška u rečenici se oprašta.',sr:'Na nivou 3 prva greška u rečenici se prašta.',en:'On level 3 the first mistake in a sentence is free.'}},
   ducan:{p:{bs:'Kupac kaže: Three apples, please. Stavi tri jabuke u korpu i pritisni Gotovo.',hr:'Kupac kaže: Three apples, please. Stavi tri jabuke u košaru i pritisni Gotovo.',en:'The customer says: Three apples, please. Put three apples in the basket and press Done.'}}}[igra];
  var x=X[L]||X.bs,meni=D.getElementById('menu'),j=function(v){return v==null?'':typeof v==='string'?v:v[L]||v.bs};
  if(!P||!meni)return;
  var iz=function(s){var e=meni.querySelector(s);return e?e.textContent.trim():''};
  var ziv=j(P.z);ziv=(ziv==='vj'?x.vj:ziv||x.ziv)+(P.d?' '+j(P.d):'');
  /* pikselna i rukopisna pisma su sitnija, pa veličina ide prema uvodu igre */
  var ld=meni.querySelector('.lead'),v=ld?parseFloat(getComputedStyle(ld).fontSize):19,vp=Math.max(19,Math.min(25,v)),vk=Math.max(17,Math.min(22,v*.88));
  D.head.insertAdjacentHTML('beforeend','<style>#kako{display:inline-flex;align-items:center;justify-content:center;width:auto;min-height:44px;margin:8px 0 0;padding:4px 16px;font:inherit;font-size:'+vk+'px;line-height:1.1;color:inherit;background:none;border:2px solid;border-radius:14px;box-shadow:none;cursor:pointer}#kako:focus-visible{outline:4px solid;outline-offset:3px}#upute .panel{width:min(680px,100%);max-height:100%;overflow:auto;text-align:left}#upute h2{margin:0 0 8px;text-align:left}#upute p{margin:0 0 12px;font-size:'+vp+'px;line-height:1.4;max-width:none}#upute b{display:block}#upute .big{width:100%;margin-top:6px}@media(max-width:700px),(max-height:500px){#menu .toprow>div:first-child{display:flex;align-items:center;gap:4px 14px;flex-wrap:wrap}#menu .toprow h1{margin-bottom:0}#menu .lead{order:2;flex:1 1 100%}#kako{margin:0;padding:4px 12px}}@media(max-height:500px){#menu .lead{display:none}#upute p{margin-bottom:8px;font-size:'+(vp-2)+'px}}</style>');
  var b=D.createElement('button');b.type='button';b.id='kako';b.textContent=x.k;meni.querySelector('.toprow>div').append(b);
  var s=D.createElement('section'),p=D.createElement('div');s.className='scr';s.id='upute';s.setAttribute('aria-labelledby','uph');p.className=meni.querySelector('.panel').className;s.append(p);
  var h=D.createElement('h2');h.id='uph';h.textContent=x.k;p.append(h);
  [['',iz('.lead')],[x.p,j(P.p)],[x.z,ziv],[x.t,j(P.t)||iz('.keys')||iz('.hint2')]].forEach(function(r){if(!r[1])return;var e=D.createElement('p');if(r[0]){var n=D.createElement('b');n.textContent=r[0];e.append(n)}e.append(r[1]);p.append(e)});
  var z=D.createElement('button');z.type='button';z.className='big';z.textContent=x.ok;p.append(z);meni.after(s);
  var otvori=function(o){meni.classList.toggle('on',!o);s.classList.toggle('on',o);p.scrollTop=0;(o?z:b).focus({preventScroll:true})};
  b.onclick=function(){otvori(true)};z.onclick=function(){otvori(false)};
  s.addEventListener('keydown',function(e){if(e.key==='Escape')otvori(false)});
})();
