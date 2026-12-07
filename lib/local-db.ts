import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
let connection: DatabaseSync | undefined;

// Build workers import route modules without handling requests. Open SQLite only at runtime.
export function getDb(): DatabaseSync {
  if (connection) return connection;
  const root = join(process.cwd(), 'data');
  mkdirSync(root, {recursive:true});
  const db = new DatabaseSync(join(root, 'learnloop.sqlite'));
  db.exec(`PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
  CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,email TEXT UNIQUE NOT NULL,password TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id),expires INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS workspaces(owner TEXT PRIMARY KEY REFERENCES users(id),data TEXT NOT NULL);`);
  connection = db;
  return db;
}
export function hashPassword(password:string){const salt=randomBytes(16).toString('hex');return salt+':'+scryptSync(password,salt,64).toString('hex');}
export function verifyPassword(password:string,stored:string){const [salt,hash]=stored.split(':');return timingSafeEqual(Buffer.from(hash,'hex'),scryptSync(password,salt,64));}
export function digest(token:string){return createHash('sha256').update(token).digest('hex');}
export function currentUser(req:Request){const token=req.headers.get('cookie')?.split(';').map(x=>x.trim()).find(x=>x.startsWith('learnloop_session='))?.slice(18);if(!token)return null;return getDb().prepare('SELECT users.id,users.email FROM sessions JOIN users ON users.id=sessions.user_id WHERE sessions.token=? AND sessions.expires>?').get(digest(token),Date.now()) as {id:string,email:string}|undefined;}
export function sameOrigin(req:Request){try{const origin=new URL(req.headers.get('origin')||'');return ['http:','https:'].includes(origin.protocol)&&origin.host===(req.headers.get('host')||new URL(req.url).host);}catch{return false;}}
