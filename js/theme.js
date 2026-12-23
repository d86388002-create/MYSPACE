try{var t=localStorage.getItem("theme");if(t){try{t=JSON.parse(t)}catch(e){}if(t==="dark"||t==="light")document.documentElement.dataset.theme=t}}catch(e){}
