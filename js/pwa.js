(function(){
var bar=document.getElementById("pwaBar"),go=document.getElementById("pwaGo"),dp=null;
var standalone=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
var ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
function dismissed(){try{return localStorage.getItem("pwa_dismissed")==="1"}catch(e){return false}}
if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol)){window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})})}
if(standalone||dismissed())return;
window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();dp=e;bar.style.display="flex"});
window.addEventListener("appinstalled",function(){bar.style.display="none"});
if(ios){document.getElementById("pwaTxt").textContent="📲 Поделиться → «На экран Домой»";go.style.display="none";bar.style.display="flex"}
go.onclick=function(){if(!dp)return;dp.prompt();dp.userChoice.finally(function(){dp=null;bar.style.display="none"})};
document.getElementById("pwaX").onclick=function(){bar.style.display="none";try{localStorage.setItem("pwa_dismissed","1")}catch(e){}};
})();
