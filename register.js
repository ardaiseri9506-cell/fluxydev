export async function onRequestPost({request,env}) {
  const body=await request.json().catch(()=>({}));
  const username=String(body.username||"").trim(), email=String(body.email||"").trim().toLowerCase(), password=String(body.password||"");
  if(!/^[a-zA-Z0-9_]{3,24}$/.test(username)) return json({error:"Kullanıcı adı 3-24 karakter olmalı; harf, rakam ve _ kullanılabilir."},400);
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>160) return json({error:"Geçerli bir e-posta gir."},400);
  if(password.length<8||password.length>128) return json({error:"Şifre en az 8 karakter olmalı."},400);
  const exists=await env.DB.prepare("SELECT id FROM users WHERE email=? OR username=?").bind(email,username).first();
  if(exists)return json({error:"Bu e-posta veya kullanıcı adı zaten kayıtlı."},409);
  const salt=crypto.getRandomValues(new Uint8Array(16)), hash=await passwordHash(password,salt);
  const id=crypto.randomUUID();
  await env.DB.prepare("INSERT INTO users(id,username,email,password_hash,salt,created_at) VALUES(?,?,?,?,?,?)").bind(id,username,email,hash,b64(salt),new Date().toISOString()).run();
  return createSession(id,env);
}
async function passwordHash(p,s){const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(p),"PBKDF2",false,["deriveBits"]);const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt:s,iterations:210000,hash:"SHA-256"},k,256);return b64(new Uint8Array(bits))}
function b64(a){return btoa(String.fromCharCode(...a))}
async function createSession(id,env){const token=b64(crypto.getRandomValues(new Uint8Array(32)));await env.DB.prepare("INSERT INTO sessions(token,user_id,expires_at) VALUES(?,?,?)").bind(token,id,Date.now()+604800000).run();return new Response(JSON.stringify({ok:true}),{headers:{"Content-Type":"application/json","Set-Cookie":`fluxy_session=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800`}})}
function json(d,s=200){return Response.json(d,{status:s})}
