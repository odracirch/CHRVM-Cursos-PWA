import {readFileSync,existsSync} from 'node:fs';
const required=['app/page.tsx','app/cursos/page.tsx','app/login/page.tsx','app/dashboard/page.tsx','app/admin/page.tsx','app/instructor/page.tsx','proxy.ts','lib/progress.ts','public/sw.js','public/manifest.webmanifest'];
for(const f of required){if(!existsSync(new URL('../'+f,import.meta.url))) throw new Error('Falta '+f)}
const sql=readFileSync(new URL('../../supabase/migrations/20261216000100_chrvm_initial_schema.sql',import.meta.url),'utf8');
for(const needle of ['issue_certificate','verify_certificate','get_evaluation_questions','submit_evaluation']){if(!sql.includes(needle)) throw new Error('SQL sin '+needle)}
if(sql.includes('on all tables in schema public')) throw new Error('SQL concede permisos sobre todo public');
console.log('Comprobaciones estáticas CHRVM: OK');
