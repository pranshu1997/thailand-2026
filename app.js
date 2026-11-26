(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s);},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s));};
var tabs=["plan","stays","explore","group","essentials"];
function show(){
  var h=(location.hash||"#plan").slice(1);if(tabs.indexOf(h)<0)h="plan";
  tabs.forEach(function(t){var e=document.getElementById(t);if(t===h){e.hidden=false;e.classList.remove("in");void e.offsetWidth;e.classList.add("in");}else e.hidden=true;});
  $$("#tabs a").forEach(function(a){var on=a.getAttribute("href")==="#"+h;a.classList.toggle("on",on);if(on)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});
  window.scrollTo(0,0);
}
window.addEventListener("hashchange",show);show();

/* Now / Next */
var EV=JSON.parse($("#events").textContent).map(function(e){return {at:new Date(e[0]).getTime(),t:e[1],ti:e[2]};});
function dur(ms){var m=Math.max(0,Math.round(ms/60000)),d=Math.floor(m/1440),h=Math.floor(m%1440/60);m=m%60;return d?d+"d "+h+"h":h?h+"h "+m+"m":m+"m";}
function bkk(d){return new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok"}).format(d);}
var DAYS=["2026-11-27","2026-11-28","2026-11-29","2026-11-30","2026-12-01","2026-12-02"];
function row(l,e,ms){return '<p class="nrow">'+(l?'<span class="nl">'+l+'</span>':'')+'<span class="nt">'+e.t+'</span><span class="nm">'+e.ti+(ms!=null?'<em>in '+dur(ms)+'</em>':'')+'</span></p>';}
function now(){
  var n=Date.now(),i=0,h;
  while(i<EV.length&&EV[i].at<=n)i++;
  var box=$("#nowbody");
  if(n<EV[0].at){h='<p class="big2">Trip starts in '+dur(EV[0].at-n)+'</p><p class="sub">Leave home at 01:00 on Fri 27 Nov (India time). Next steps:</p>';
    for(var k=0;k<4;k++)h+=row("",EV[k],EV[k].at-n);}
  else if(n>EV[EV.length-1].at+2*36e5){h='<p class="big2">Hope it was epic.</p><p class="sub">Thailand 2026, 27 Nov to 2 Dec.</p>';}
  else{var di=DAYS.indexOf(bkk(new Date(n)));
    h='<p class="big2">'+(di>=0?'Day '+(di+1)+' of 6':'Trip on')+'</p>';
    if(i>0)h+=row("Now",EV[i-1]);
    if(i<EV.length)h+=row("Next",EV[i],EV[i].at-n);else h+='<p class="sub">Last step done. Safe travels.</p>';}
  box.innerHTML=h;
}
now();setInterval(now,30000);
var todayD=bkk(new Date()),el=$('.day[data-date="'+todayD+'"]');
if(el){el.classList.add("today");$(".today-tag",el).hidden=false;}

/* Grab deep link with store fallback */
document.addEventListener("click",function(e){
  var a=e.target.closest("a[data-grab]");if(!a)return;
  var ios=/iPhone|iPad|iPod/.test(navigator.userAgent);
  setTimeout(function(){if(!document.hidden)location.href=ios?"https://apps.apple.com/th/app/id647268330":"https://play.google.com/store/apps/details?id=com.grabtaxi.passenger";},1500);
});

/* Share */
$("#share").addEventListener("click",function(){
  var u=location.href.split("#")[0],b=this;
  if(navigator.share){navigator.share({title:"Thailand 2026",url:u}).catch(function(){});return;}
  if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){b.setAttribute("aria-label","Link copied");b.classList.add("done");setTimeout(function(){b.classList.remove("done");b.setAttribute("aria-label","Share app link");},1800);});
});

/* Show driver */
var drv=$("#drv");
document.addEventListener("click",function(e){
  var b=e.target.closest(".show");if(b){$("#drvt").textContent=b.getAttribute("data-th");$("#drve").textContent=b.getAttribute("data-en");drv.hidden=false;document.body.classList.add("lock");$("#drvx").focus();}
});
function closeDrv(){drv.hidden=true;document.body.classList.remove("lock");}
$("#drvx").addEventListener("click",closeDrv);drv.addEventListener("click",function(e){if(e.target===drv)closeDrv();});
document.addEventListener("keydown",function(e){if(e.key==="Escape")closeDrv();});

/* Explore search and filter */
var qi=$("#q"),bch=$("#bch");
function filt(){
  var s=qi.value.trim().toLowerCase(),b=bch.getAttribute("aria-pressed")==="true",any=false,act=!!s||b;
  $$("#explore .area").forEach(function(a){
    var av=false;
    $$("details",a).forEach(function(d){
      var v=0;$$("li",d).forEach(function(li){var ok=(!s||li.getAttribute("data-s").indexOf(s)>=0)&&(!b||li.getAttribute("data-b")==="1");li.hidden=!ok;if(ok)v++;});
      d.hidden=!v;if(v)av=true;if(act)d.open=!!v;
    });
    a.hidden=!av;if(av)any=true;
  });
  $("#none").hidden=any;
}
qi.addEventListener("input",filt);
bch.addEventListener("click",function(){bch.setAttribute("aria-pressed",bch.getAttribute("aria-pressed")==="true"?"false":"true");filt();});

/* Converter */
var thb=$("#thb"),rate=$("#rate");
function conv(){var v=(parseFloat(thb.value)||0)*(parseFloat(rate.value)||0);$("#inr").textContent=Math.round(v).toLocaleString("en-IN");}
thb.addEventListener("input",conv);rate.addEventListener("input",conv);conv();

/* Maps */
var STOPS=JSON.parse($("#stops").textContent),COL=["#0a7d7a","#e4572e","#7b5ea7","#d99a00","#2a6fdb","#c2185b"],reg={};
var DN={"2026-11-27":"Fri 27","2026-11-28":"Sat 28","2026-11-29":"Sun 29","2026-11-30":"Mon 30","2026-12-01":"Tue 1","2026-12-02":"Wed 2"};
function mlink(s){return "https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(s.q);}
function mercY(l){return Math.log(Math.tan(Math.PI/4+l*Math.PI/360));}
function bearing(a,b){return Math.atan2(b.lng-a.lng,(mercY(b.lat)-mercY(a.lat))*180/Math.PI)*180/Math.PI;}
function groups(key){return key==="trip"?DAYS.map(function(d,i){return {d:d,c:COL[i],s:STOPS[d]||[]};}):[{d:key,c:COL[0],s:STOPS[key]||[]}];}
function svgMap(box,key,why){
  var G=groups(key),all=[];G.forEach(function(g){all=all.concat(g.s);});
  var W=340,H=key==="trip"?300:240,p=36,la=all.map(function(s){return s.lat;}),lo=all.map(function(s){return s.lng;});
  var mnla=Math.min.apply(0,la),mxla=Math.max.apply(0,la),mnlo=Math.min.apply(0,lo),mxlo=Math.max.apply(0,lo),k=Math.cos((mnla+mxla)/2*Math.PI/180);
  var dx=Math.max((mxlo-mnlo)*k,1e-4),dy=Math.max(mxla-mnla,1e-4),sc=Math.min((W-2*p)/dx,(H-2*p)/dy),ox=(W-dx*sc)/2,oy=(H-dy*sc)/2;
  function X(s){return ox+(s.lng-mnlo)*k*sc;}function Y(s){return H-oy-(s.lat-mnla)*sc;}
  var o='<svg class="offmap" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Route map, offline view">';
  G.forEach(function(g){g.s.forEach(function(s,i){if(!i)return;var a=g.s[i-1],x1=X(a),y1=Y(a),x2=X(s),y2=Y(s);
    o+='<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+g.c+'" stroke-width="3" '+(s.sea?'stroke-dasharray="6 5"':'')+' opacity=".8"/>';
    var ang=Math.atan2(x2-x1,-(y2-y1))*180/Math.PI;o+='<path d="M0-6L5 5-5 5z" fill="'+g.c+'" transform="translate('+(x1+x2)/2+' '+(y1+y2)/2+') rotate('+ang+')"/>';});});
  G.forEach(function(g){g.s.forEach(function(s){var x=X(s),y=Y(s);
    o+='<g class="pt" data-k="'+g.d+':'+s.n+'"><circle cx="'+x+'" cy="'+y+'" r="11" fill="'+g.c+'"/><text x="'+x+'" y="'+(y+4)+'" text-anchor="middle">'+s.n+'</text></g>';});});
  o+='</svg><p class="help">'+(why||"Offline view. Positions are rough.")+' Dashed line is a boat leg.</p>';
  var wrap=box.querySelector(".mapin")||box;wrap.innerHTML=o;
  reg[key]=function(n,d){$$(".pt",wrap).forEach(function(g){g.classList.toggle("hl",g.getAttribute("data-k")===d+":"+n);});};
}
var lfP;
function loadLeaflet(){
  if(window.L)return Promise.resolve();
  if(lfP)return lfP;
  lfP=new Promise(function(res,rej){var c=document.createElement("link");c.rel="stylesheet";c.href="vendor/leaflet.css";document.head.appendChild(c);
    var s=document.createElement("script");s.src="vendor/leaflet.js";s.onload=res;s.onerror=rej;document.head.appendChild(s);});
  return lfP;
}
function liveMap(box,key){
  var G=groups(key),wrap=box.querySelector(".mapin"),map=L.map(wrap,{zoomControl:true,attributionControl:true}),loaded=0,bad=0,bounds=[],mk={};
  var tl=L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:18,attribution:"&copy; OpenStreetMap contributors"}).addTo(map);
  tl.on("tileload",function(){loaded++;});
  tl.on("tileerror",function(){bad++;if(!loaded&&bad>3&&!box.dataset.fb){box.dataset.fb=1;map.remove();wrap.className="mapin";svgMap(box,key,"Map tiles did not load.");}});
  G.forEach(function(g){g.s.forEach(function(s,i){
    var ll=[s.lat,s.lng];bounds.push(ll);
    if(i){var a=g.s[i-1];L.polyline([[a.lat,a.lng],ll],{color:g.c,weight:4,opacity:.85,dashArray:s.sea?"8 8":null}).addTo(map);
      var ang=bearing(a,s);L.marker([(a.lat+s.lat)/2,(a.lng+s.lng)/2],{interactive:false,icon:L.divIcon({className:"arw",iconSize:[16,16],iconAnchor:[8,8],html:'<svg viewBox="-8 -8 16 16" width="16" height="16" style="transform:rotate('+ang+'deg)"><path d="M0-7L6 6-6 6z" fill="'+g.c+'" stroke="#fff" stroke-width="1.5"/></svg>'})}).addTo(map);}
  });});
  G.forEach(function(g){g.s.forEach(function(s){
    var m=L.marker([s.lat,s.lng],{icon:L.divIcon({className:"mk",iconSize:[28,28],iconAnchor:[14,14],html:'<span style="background:'+g.c+'">'+s.n+'</span>'})}).addTo(map);
    m.bindPopup('<b>'+s.ti+'</b><br>'+s.t+'<br><a href="'+mlink(s)+'" target="_blank" rel="noopener">Open in Maps</a>');mk[g.d+":"+s.n]=m;});});
  if(bounds.length)map.fitBounds(bounds,{padding:[32,32],maxZoom:14});
  reg[key]=function(n,d){Object.keys(mk).forEach(function(k){var e=mk[k].getElement();if(e)e.classList.toggle("hl",k===d+":"+n);});var m=mk[d+":"+n];if(m){map.panTo(m.getLatLng());m.openPopup();}};
  box._map=map;
}
function build(box,key){
  box.innerHTML='<div class="mapin"></div><button class="btn ghost sm fs" type="button">Full screen</button><div class="legend"></div>';
  if(key==="trip")$(".legend",box).innerHTML=DAYS.map(function(d,i){return '<span><i style="background:'+COL[i]+'"></i>'+DN[d]+'</span>';}).join("")+'<small>Delhi to Phuket is by air, not on the map. Boat legs are dashed.</small>';
  else $(".legend",box).innerHTML='<small>Numbers match the list. Dashed line is a boat leg.</small>';
  $(".fs",box).addEventListener("click",function(){var f=box.classList.toggle("full");this.textContent=f?"Close":"Full screen";document.body.classList.toggle("lock",f);if(box._map)setTimeout(function(){box._map.invalidateSize();},50);});
  if(!navigator.onLine){svgMap(box,key,"You are offline.");return;}
  loadLeaflet().then(function(){liveMap(box,key);}).catch(function(){svgMap(box,key,"Map library did not load.");});
}
document.addEventListener("click",function(e){
  var b=e.target.closest(".mapbtn");
  if(b){var k=b.getAttribute("data-day"),box=document.getElementById("map-"+k),open=box.hidden;box.hidden=!open;b.setAttribute("aria-expanded",open);
    if(open&&!box.dataset.built){box.dataset.built=1;build(box,k);}else if(open&&box._map)setTimeout(function(){box._map.invalidateSize();},50);return;}
  var li=e.target.closest("li[data-stop]");
  if(li&&!e.target.closest("a,button")){var p=li.getAttribute("data-stop").split(":"),d=p[0],n=+p[1];
    $$(".tl li.on").forEach(function(x){x.classList.remove("on");});li.classList.add("on");
    var box=document.getElementById("map-"+d);if(box&&!box.hidden&&reg[d])reg[d](n,d);}
});
if("serviceWorker" in navigator)window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){});});
})();
