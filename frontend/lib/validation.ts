export function normalizarSlug(valor:string){return valor.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,120)}
export function esUrlHttp(valor:string){if(!valor.trim())return true; try{const u=new URL(valor.trim()); return u.protocol==='https:'||u.protocol==='http:'}catch{return false}}
export function esEnteroPositivo(valor:unknown){const n=Number(valor); return Number.isInteger(n)&&n>0}
