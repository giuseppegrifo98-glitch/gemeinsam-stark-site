/* Gemeinsam Stark: gerissene Papierkanten und Lesefortschritt. Keine Daten, keine Cookies. */
(function(){
  var NS='http://www.w3.org/2000/svg';
  function el(n,a){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);return e}
  var saat=11;function zuf(){saat=(saat*16807)%2147483647;return saat/2147483647}

  /* Risskanten zwischen den Abschnitten */
  document.querySelectorAll('main section:not(.hero), footer').forEach(function(sec){
    var n=Math.max(40,Math.round(sec.offsetWidth/9)),a='M0 30',b='M0 30',i,x;
    for(i=0;i<=n;i++){x=(i/n*1000).toFixed(1);var y=8+zuf()*12+(zuf()>.86?zuf()*7:0);a+='L'+x+' '+(y-2-zuf()*5).toFixed(1);b+='L'+x+' '+y.toFixed(1)}
    var s=el('svg',{'class':'kante',viewBox:'0 0 1000 30',preserveAspectRatio:'none','aria-hidden':'true'});
    s.appendChild(el('path',{'class':'faser',d:a+'L1000 30Z'}));s.appendChild(el('path',{'class':'flaeche',d:b+'L1000 30Z'}));
    sec.insertBefore(s,sec.firstChild);
  });

  /* Gerissene Ränder der Papierstücke (nach Größenänderung neu) */
  function risse(){
    document.querySelectorAll('.blatt,.brief,.fragen details,.karten li,.schritte li').forEach(function(e){
      var w=e.offsetWidth,h=e.offsetHeight,nx=Math.max(6,Math.round(w/13)),ny=Math.max(3,Math.round(h/13)),p=[],i,j=function(){return (zuf()*zuf()*5.5).toFixed(1)+'px'};
      for(i=0;i<=nx;i++)p.push((i/nx*100).toFixed(1)+'% '+j());
      for(i=1;i<ny;i++)p.push('calc(100% - '+j()+') '+(i/ny*100).toFixed(1)+'%');
      for(i=nx;i>=0;i--)p.push((i/nx*100).toFixed(1)+'% calc(100% - '+j()+')');
      for(i=ny-1;i>0;i--)p.push(j()+' '+(i/ny*100).toFixed(1)+'%');
      e.style.setProperty('--riss','polygon('+p.join(',')+')');
    });
  }
  risse();
  var t;addEventListener('resize',function(){clearTimeout(t);t=setTimeout(risse,200)});
  document.querySelectorAll('.fragen details').forEach(function(d){d.addEventListener('toggle',risse)});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(risse);

  var reisekarte = document.querySelector('.reisekarte');
  if (reisekarte && 'IntersectionObserver' in window) {
    var beobachter = new IntersectionObserver(function(eintraege) {
      if (eintraege[0].isIntersecting) {
        reisekarte.classList.add('angekommen');
        beobachter.disconnect();
      }
    });
    beobachter.observe(reisekarte);
  }

  /* Lesefortschritt oben */
  var doc=document.documentElement,warte=false;
  function stand(){warte=false;var max=doc.scrollHeight-innerHeight;doc.style.setProperty('--p',(max>0?scrollY/max:0).toFixed(4))}
  addEventListener('scroll',function(){if(!warte){warte=true;requestAnimationFrame(stand)}},{passive:true});
  stand();
})();
