import {getDb,currentUser,sameOrigin} from '../../../lib/local-db';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET(req:Request){const user=currentUser(req);if(!user)return Response.json({error:'Sign in first'},{status:401});const row=getDb().prepare('SELECT data FROM workspaces WHERE owner=?').get(user.id) as {data:string}|undefined;return Response.json({data:row?JSON.parse(row.data):null});}
export async function PUT(req:Request){const user=currentUser(req);if(!user)return Response.json({error:'Sign in first'},{status:401});if(!sameOrigin(req))return new Response('Forbidden',{status:403});const raw=await req.text();if(raw.length>150000)return new Response('Too large',{status:413});let d;try{d=JSON.parse(raw)}catch{return new Response('Invalid JSON',{status:400})}
const text=(s:unknown,n:number)=>typeof s==='string'&&s.length<=n;
if(!d||!text(d.name,60)||!d.name.trim()||!Array.isArray(d.articles)||!Array.isArray(d.tasks)||d.articles.length>150||d.tasks.length>300||!d.articles.every((a:any)=>a&&text(a.id,100)&&text(a.title,150)&&text(a.body,10000)&&text(a.category,100))||!d.tasks.every((t:any)=>t&&text(t.id,100)&&text(t.title,200)&&text(t.phase,200)&&typeof t.done==='boolean'))return new Response('Invalid workspace',{status:400});
getDb().prepare('INSERT INTO workspaces(owner,data) VALUES(?,?) ON CONFLICT(owner) DO UPDATE SET data=excluded.data').run(user.id,JSON.stringify(d));return Response.json({ok:true});}
