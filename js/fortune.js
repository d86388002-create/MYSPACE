(function(){
var P=["Сегодня тебя ждёт приятная неожиданность 🎁","Напиши другу первым, он будет рад 💬","Удача на твоей стороне, смело берись за новое 🍀","Хороший день, чтобы наконец сделать то, что откладывал 🚀","Тебя сегодня кто-то вспомнит с теплом 💜","Маленькая победа ждёт тебя к вечеру 🏆","Улыбнись, и день сложится лучше 😊","Сегодня твои идеи особенно хороши 💡","Отличный день для общения и смеха 😄","Тебя ждёт хорошая новость 📬","Доверься интуиции, она не подведёт 🔮","Вместе всё получится: позови друзей 👥"];
function hash(t){var h=0;for(var i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))|0;return Math.abs(h)}
function day(){return new Date().toLocaleDateString("sv")}
function who(){try{return String((typeof user!=="undefined"&&user&&(user.username||user.name))||"гость")}catch(e){return"гость"}}
function boom(){try{if(typeof confetti==="function")confetti(innerWidth/2,innerHeight*.4,["🥠","✨","⭐"])}catch(e){}}
var out=null,btn=null,key="",saved="";
function show(t){if(out)out.textContent=t}
function fcInit(){
  out=document.getElementById("fcOut");btn=document.getElementById("fcBtn");
  if(!out||!btn||btn.dataset.i)return;btn.dataset.i="1";
  key="fortune_"+day()+"_"+who();saved="";try{saved=localStorage.getItem(key)||""}catch(e){}
  if(saved){show(saved);btn.textContent="Печенье уже открыто ✓";btn.disabled=true}
  btn.onclick=function(){var t=P[hash(day()+who())%P.length];show(t);btn.textContent="Печенье уже открыто ✓";btn.disabled=true;boom();try{localStorage.setItem(key,t)}catch(e){}};
}
window.__fcInit=fcInit;fcInit();
})();
