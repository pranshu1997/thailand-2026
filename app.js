(function(){
var tabs=["plan","stays","explore","group","essentials"];
function show(){
  var h=(location.hash||"#plan").slice(1);if(tabs.indexOf(h)<0)h="plan";
  tabs.forEach(function(t){document.getElementById(t).hidden=t!==h;});
  document.querySelectorAll("#tabs a").forEach(function(a){a.classList.toggle("on",a.getAttribute("href")==="#"+h);});
  window.scrollTo(0,0);
}
window.addEventListener("hashchange",show);show();
var today=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok"}).format(new Date());
var el=document.querySelector('.day[data-date="'+today+'"]');
if(el){el.classList.add("today");el.querySelector(".today-tag").hidden=false;
  if(!location.hash||location.hash==="#plan")setTimeout(function(){el.scrollIntoView();},0);}
if("serviceWorker" in navigator)window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){});});
})();
