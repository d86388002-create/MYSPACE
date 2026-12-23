/* Прогоняет обработчики tg-auth и club целиком: Telegram, база, хранилище и Firestore подменены. Запуск: npm run test:functions */
import crypto from "node:crypto";
const R=new URL("../supabase/functions/",import.meta.url).href;
const pair=crypto.generateKeyPairSync("rsa",{modulusLength:2048});
const pem=pair.privateKey.export({type:"pkcs8",format:"pem"});
Deno.env.set("BOT_TOKEN","1:t");Deno.env.set("SUPABASE_URL","https://sb.test");Deno.env.set("SUPABASE_SERVICE_ROLE_KEY","svc");
Deno.env.set("FIREBASE_SERVICE_ACCOUNT",JSON.stringify({project_id:"club",client_email:"a@b.c",private_key:pem}));
const T:any={tg_auth_codes:[],tg_kv:[],club_admins:[{nick:"ann_club",role:"admin",telegram_id:null}]};
const PK:any={tg_auth_codes:"code",tg_kv:"key",club_admins:"nick"};
let updates:any[]=[];const said:any[]=[],pushes:any[]=[],unknown:string[]=[];const FS:any={};
const J=(o:any,s=200,h:any={})=>new Response(s===204?null:JSON.stringify(o),{status:s,headers:{"content-type":"application/json",...h}});
const enc=(v:any):any=>v===null?{nullValue:null}:Array.isArray(v)?{arrayValue:{values:v.map(enc)}}:typeof v==="string"?{stringValue:v}:typeof v==="number"?{integerValue:String(v)}:typeof v==="boolean"?{booleanValue:v}:{mapValue:{fields:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,enc(x)]))}};
const fdoc=(k:string)=>({name:"projects/club/databases/(default)/documents/"+k,fields:enc(FS[k].d).mapValue.fields,updateTime:FS[k].t});
globalThis.fetch=(async(i:any,o:any={})=>{const req=i instanceof Request?i:new Request(String(i),o);const u=new URL(req.url);const body=await req.text();
 if(u.host==="api.telegram.org"){const m=u.pathname.split("/").pop();const b=JSON.parse(body||"{}");if(m==="getUpdates")return J({ok:true,result:updates.filter(x=>x.update_id>=b.offset)});if(m==="sendMessage")said.push(b);return J({ok:true})}
 if(u.host==="sb.test"&&u.pathname.startsWith("/rest/v1/")){const t=u.pathname.slice(9),rows=T[t];const P=req.headers.get("prefer")||"";
  const f=(r:any)=>[...u.searchParams].every(([k,v])=>{if(["select","on_conflict","columns","limit","order"].includes(k))return true;const [op,...x]=v.split(".");const a=x.join(".");return op==="eq"?String(r[k])===a:op==="is"?r[k]===null:v==="not.is.null"?r[k]!==null:op==="lt"?String(r[k])<a:op==="like"?String(r[k]).startsWith(a.replace(/[%*]$/,"")):(unknown.push(v),false)});
  const hit=rows.filter(f);
  if(req.method==="HEAD")return new Response(null,{headers:{"content-range":"*/"+hit.length}});
  if(req.method==="GET"){return (req.headers.get("accept")||"").includes("object")?hit.length===1?J(hit[0]):J({code:"PGRST116",details:"0 rows",message:""},406):J(hit)}
  if(req.method==="DELETE"){T[t]=rows.filter((r:any)=>!hit.includes(r));return J(hit,P.includes("representation")?200:204)}
  if(req.method==="PATCH"){hit.forEach((r:any)=>Object.assign(r,JSON.parse(body)));return J(hit,P.includes("representation")?200:204)}
  const n=[JSON.parse(body)].flat()[0],old=rows.find((r:any)=>r[PK[t]]===n[PK[t]]);if(old){if(!P.includes("merge"))return J({code:"23505",message:"dup"},409);Object.assign(old,n)}else rows.push({created_at:new Date().toISOString(),used_at:null,...n});return new Response(null,{status:201})}
 if(u.pathname.startsWith("/storage/v1/object/upload/sign/"))return J({url:u.pathname.replace("/storage/v1","")+"?token=x"});
 if(u.host==="oauth2.googleapis.com")return J({access_token:"at",expires_in:3600});
 if(u.host.endsWith("googleapis.com")&&u.pathname.includes("jwk"))return J({keys:[{...pair.publicKey.export({format:"jwk"}),kid:"k1"}]},200,{"cache-control":"max-age=100"});
 if(u.host==="firestore.googleapis.com"){const p=decodeURIComponent(u.pathname.split("/documents/")[1]||"");
  if(req.method==="PATCH"){const pre=u.searchParams.get("currentDocument.updateTime");if(pre!==FS[p].t)return J({error:{status:"FAILED_PRECONDITION"}},400);const b=JSON.parse(body).fields;for(const k in b)FS[p].d[k]=Object.values(b[k])[0];FS[p].t+="1";return J(fdoc(p))}
  if(p.includes("/"))return FS[p]?J(fdoc(p)):J({},404);return J({documents:Object.keys(FS).filter(k=>k.startsWith(p+"/")).map(fdoc)})}
 if(u.host.endsWith("workers.dev")){pushes.push(JSON.parse(body));return J({ok:true})}
 unknown.push(req.method+" "+u.href);return J({},500)}) as any;
let h:any;(Deno as any).serve=(x:any)=>{h=x};
await import(R+"tg-auth/index.ts");const tg=h;await import(R+"club/index.ts");const club=h;
const call=async(f:any,b:any,t="")=>{const r=await f(new Request("https://x/",{method:"POST",headers:{authorization:"Bearer "+t},body:JSON.stringify(b)}));return {s:r.status,...await r.json()}};
let bad=0;const ok=(n:string,c:any,x?:any)=>{if(!c)bad++;console.log(c?"ok  ":"FAIL",n,c?"":JSON.stringify(x))};
const claims=(t:string)=>JSON.parse(atob(t.split(".")[1].replace(/-/g,"+").replace(/_/g,"/")));
let r:any=await call(tg,{action:"ping"});ok("ping firebase",r.ok&&r.firebase,r);
const start=async(n:string)=>(await call(tg,{action:"start",nick:n})).code;let uid=1;
const msg=(from:any,c:string)=>updates.push({update_id:uid++,message:{from,chat:{id:from.id},text:"/start "+c,date:Date.now()/1000}});
let c=await start("ann_club");r=await call(tg,{action:"check",code:c,nick:"ann_club"});ok("pending",r.status==="pending",r);
msg({id:66,username:"evil_guy"},c);r=await call(tg,{action:"check",code:c,nick:"ann_club"});ok("чужой не входит",r.status==="pending",r);
msg({id:42,username:"Ann_Club",first_name:"Аня"},c);r=await call(tg,{action:"check",code:c,nick:"ann_club"});ok("вход и роль",r.status==="ok"&&claims(r.token).claims.role==="admin"&&claims(r.token).uid==="tg_42",r);
r=await call(tg,{action:"check",code:c,nick:"ann_club"});ok("ответ потерялся — можно спросить ещё раз",r.status==="ok"&&claims(r.token).uid==="tg_42",r);
let n0=said.length;msg({id:42,username:"ann_club"},c);await call(tg,{action:"check",code:await start("other_nick"),nick:"other_nick"});ok("повторный Start не путает человека",said.length===n0,said.slice(n0));
await call(tg,{action:"done",code:c});r=await call(tg,{action:"check",code:c,nick:"ann_club"});ok("после done код не работает",r.status==="expired",r);
c=await start("wait_club");await call(tg,{action:"done",code:c});r=await call(tg,{action:"check",code:c,nick:"wait_club"});ok("done не удаляет непринятый код",r.status==="pending",r);
c=await start("ann_club");msg({id:77,username:"ann_club"},c);r=await call(tg,{action:"check",code:c,nick:"ann_club"});ok("новый хозяин ника без роли",r.status==="ok"&&!claims(r.token).claims.role,r);
c=await start("bob_club");msg({id:5,username:"bob_club"},c);r=await call(tg,{action:"check",code:c,nick:"ann_club"});ok("код одного ника не подходит другому",r.status==="mismatch",r);
for(let i=0;i<12;i++)r=await call(tg,{action:"start",nick:"flood_me"});ok("лимит кодов",r.s===429,r);
r=await call(tg,{action:"verify",user:{id:1,hash:"00",auth_date:Date.now()/1000|0}});ok("подделка виджета",r.ok===false&&!r.token,r);
const n=Math.floor(Date.now()/1000),b64=(o:any)=>Buffer.from(JSON.stringify(o)).toString("base64url");
const tok=(id:string)=>{const s=b64({alg:"RS256",kid:"k1"})+"."+b64({iss:"https://securetoken.google.com/club",aud:"club",sub:id,iat:n,exp:n+3600,auth_time:n});return s+"."+crypto.sign("sha256",Buffer.from(s),pair.privateKey).toString("base64url")};
const A=tok("tg_42");
FS["chat/m1"]={d:{uid:"tg_42",name:"Аня",text:"привет",ts:Date.now()},t:"1"};
for(const [k,v] of [["a","tg_42"],["b","tg_5"]])FS["pushSubs/"+k]={d:{uid:v,endpoint:"https://p/"+k,keys:{p256dh:"x",auth:"y"}},t:"1"};
r=await call(club,{action:"push",id:"m1"});ok("пуш без входа",r.s===401,r);
r=await call(club,{action:"push",id:"m1"},tok("tg_5"));ok("пуш чужого сообщения",r.s===404,r);
r=await call(club,{action:"push",id:"m1"},A);ok("пуш всем, кроме автора",r.ok&&r.sent===1&&pushes[0]?.subs[0].endpoint==="https://p/b",r);
r=await call(club,{action:"push",id:"m1"},A);ok("пуш один раз",r.sent===0&&pushes.length===1,r);
FS["giveaways/g"]={d:{status:"active",limit:10,participants:["tg_42","tg_5"],endsAt:Date.now()+1e6},t:"1"};
r=await call(club,{action:"giveaway-draw",id:"g"},A);ok("розыгрыш рано",r.s===409,r);
FS["giveaways/g"].d.endsAt=Date.now()-1;const two=await Promise.all([call(club,{action:"giveaway-draw",id:"g"},A),call(club,{action:"giveaway-draw",id:"g"},tok("tg_5"))]);
ok("два запроса — один победитель",two[0].winner&&two[0].winner===two[1].winner&&FS["giveaways/g"].d.draw==="server",two);
r=await call(club,{action:"upload-url",kind:"img",type:"image/png"},A);ok("ссылка на загрузку",/token=/.test(r.url)&&/img\/tg_42_/.test(r.publicUrl),r);
r=await call(club,{action:"upload-url",kind:"img",type:"text/html"},A);ok("html не грузится",r.s===400,r);
r=await call(club,{action:"upload-url",kind:"constructor",type:"name"},A);ok("чужой тип",r.s===400,r);
console.log("bad",bad,"unknown",unknown);Deno.exit(bad?1:0);
