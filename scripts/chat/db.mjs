// Local chat and tests use a new in-memory SQLite database per server.
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
export function previewDatabase(){
 const db=new DatabaseSync(':memory:')
 db.exec('PRAGMA foreign_keys=ON')
 db.exec(readFileSync(new URL('./circles.sql',import.meta.url),'utf8'))
 return {
  prepare(sql){
   const stmt=db.prepare(sql)
   return {bind(...a){return {
     query:/^SELECT /i.test(sql.trim()),first:()=>stmt.get(...a),all:()=>({results:stmt.all(...a)}),run:()=>({meta:stmt.run(...a)})
   }}}
  },
  batch(ops){
   db.exec('BEGIN IMMEDIATE')
   try{
    const out=ops.map(op=>op.query?op.all():op.run())
    db.exec('COMMIT');return out
   }catch(e){db.exec('ROLLBACK');throw e}
  }
 }
}
