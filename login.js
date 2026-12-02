export async function onRequestPost({request,env}) {
 const b=await request.json().catch(()=>({})), email=String(b.email||"").trim().toLowerCase(), password=String(b.password||"");
 const u=await env.DB.prepare("SELECT id,password_hash,salt FROM users WHERE email=?").bind(email).first();
 if(!u)return Response.json({error:"E-posta veya şifre hatalı."},{status:401});
 const salt=Uint8Array.from(atob(u.salt),c=>c.charCodeAt(0));const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]);const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt,iterations:210000,hash:"SHA-256"},k,256);const hash=btoa(String.fromCharCode(...new Uint8Array(bits)));
 if(hash!==u.password_hash)return Response.json({error:"E-posta veya şifre hatalı."},{status:401});
 const token=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))));await env.DB.prepare("INSERT INTO sessions(token,user_id,expires_at) VALUES(?,?,?)").bind(token,u.id,Date.now()+604800000).run();
 return new Response(JSON.stringify({ok:true}),{headers:{"Content-Type":"application/json","Set-Cookie":`fluxy_session=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800`}});
}