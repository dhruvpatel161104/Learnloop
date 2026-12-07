import {getDb,currentUser,digest,hashPassword,verifyPassword,sameOrigin} from '../../../lib/local-db';
import {randomBytes,randomUUID} from 'node:crypto';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET(req:Request){return Response.json({user:currentUser(req)||null});}
export async function POST(req:Request){
 if(!sameOrigin(req))return Response.json({error:'Invalid request origin'},{status:403});
 let body;try{body=await req.json()}catch{return Response.json({error:'Invalid request'},{status:400})}
 const {mode}=body;const email=typeof body.email==='string'?body.email.trim().toLowerCase():'';const password=body.password;
 if(!['register','login'].includes(mode)||!email.includes('@')||email.length>254||typeof password!=='string'||password.length<8||password.length>128)return Response.json({error:'Enter an email and a password of 8–128 characters.'},{status:400});
 let user=getDb().prepare('SELECT * FROM users WHERE email=?').get(email) as {id:string,email:string,password:string}|undefined;
 if(mode==='register'){
 if(user)return Response.json({error:'An account already exists. Please sign in.'},{status:409});
 user={id:randomUUID(),email,password:hashPassword(password)};getDb().prepare('INSERT INTO users VALUES(?,?,?)').run(user.id,email,user.password);
 }else if(!user||!verifyPassword(password,user.password)){return Response.json({error:'Incorrect email or password.'},{status:401})}
 const token=randomBytes(32).toString('hex');getDb().prepare('DELETE FROM sessions WHERE expires<?').run(Date.now());getDb().prepare('INSERT INTO sessions VALUES(?,?,?)').run(digest(token),user.id,Date.now()+604800000);
 return Response.json({user:{id:user.id,email}}, {headers:{'Set-Cookie':`learnloop_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800`}});
}
export async function DELETE(req:Request){if(!sameOrigin(req))return new Response(null,{status:403});const user=currentUser(req);if(user){const token=req.headers.get('cookie')?.split(';').map(x=>x.trim()).find(x=>x.startsWith('learnloop_session='))?.slice(18);if(token)getDb().prepare('DELETE FROM sessions WHERE token=?').run(digest(token));}return Response.json({ok:true},{headers:{'Set-Cookie':'learnloop_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0'}});}
