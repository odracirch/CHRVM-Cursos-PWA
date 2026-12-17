type ErrorLike={message?:string;code?:string}
const known:Record<string,string>={'invalid login credentials':'Correo o contraseña incorrectos.','email not confirmed':'Confirma tu correo antes de iniciar sesión.','user already registered':'Ya existe una cuenta con ese correo.','duplicate key value violates unique constraint':'Ese registro ya existe. Revisa los datos e intenta de nuevo.','row-level security policy':'No tienes permiso para realizar esta acción.','permission denied':'No tienes permiso para realizar esta acción.','jwt expired':'Tu sesión venció. Inicia sesión otra vez.','auth session missing':'Tu sesión venció. Inicia sesión otra vez.','failed to fetch':'No se pudo conectar. Revisa tu conexión e intenta de nuevo.'}
export function mensajeError(error:unknown,fallback='Ocurrió un error. Intenta de nuevo.'){
 const e=(error&&typeof error==='object'?error:{}) as ErrorLike; const raw=String(e.message??error??'').trim(); const lower=raw.toLowerCase();
 for(const [needle,message] of Object.entries(known)) if(lower.includes(needle)) return message;
 if(e.code==='23505') return known['duplicate key value violates unique constraint'];
 if(e.code==='42501') return known['permission denied'];
 // Solo se muestran mensajes cortos creados por la propia interfaz/RPC en español; nunca detalles internos largos.
 if(raw && raw.length<=180 && /^(no |debes |has |este |esta |tu |la |el |ya |completa |responde |necesitas )/i.test(raw) && !/(sql|postgres|supabase|constraint|policy|relation|column|function)/i.test(raw)) return raw;
 return fallback;
}
