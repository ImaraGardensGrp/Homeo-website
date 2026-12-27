// Homeo HPW10 — server-side prelaunch form processing. No personal data is logged.
const RECIPIENT = 'info@gethomeo.co';
const SENDER = 'Homeo Website <notifications@gethomeo.co>';
const ROLES = new Set(['landlord','host','agency','manager']);
const MAX_BYTES = 8192;
const reply = (status, body) => new Response(JSON.stringify(body), {status,headers:{
  'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',
  'X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, noarchive'
}});
const error = (status, message) => reply(status,{ok:false,message});
const ready = env => env.FORM_ENABLED === 'true' && env.PRIVACY_APPROVED === 'true' && env.RELEASE_QA_MODE !== 'true'
  && typeof env.PRIVACY_VERSION === 'string' && env.PRIVACY_VERSION.length > 0
  && Boolean(env.TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET_KEY && env.RESEND_API_KEY)
  && env.PUBLIC_ORIGIN === 'https://gethomeo.co';
const STAGING = 'https://homeo-prelaunch-staging.imaragardensgrp.workers.dev';
const PRODUCTION = 'https://gethomeo.co';
const qaEnvironment = (req,env) => {
  if(env.FORM_ENABLED !== 'false' || !env.TURNSTILE_SITE_KEY || !env.TURNSTILE_SECRET_KEY || !env.RESEND_API_KEY) return null;
  const origin=new URL(req.url).origin;
  const stage=env.QA_MODE==='true' && env.PUBLIC_ORIGIN===STAGING && origin===STAGING;
  const production=env.RELEASE_QA_MODE==='true' && env.QA_MODE==='false' && env.PRIVACY_APPROVED==='true'
    && env.PUBLIC_ORIGIN===PRODUCTION && origin===PRODUCTION && Date.parse(env.RELEASE_QA_EXPIRES_AT)>Date.now();
  if(!stage&&!production)return null;
  const expected=stage?env.QA_ACCESS_CODE:env.RELEASE_QA_ACCESS_CODE;
  if(typeof expected!=='string'||expected.length<24)return null;
  const supplied=req.headers.get('x-homeo-qa')||'';
  if(supplied.length!==expected.length)return null;
  let diff=0;for(let i=0;i<supplied.length;i++)diff|=supplied.charCodeAt(i)^expected.charCodeAt(i);
  return diff===0?(stage?'staging':'production'):null;
};
const synthetic = (kind,data,qa) => data.Name==='Homeo QA' && data.Email==='qa@example.invalid' && data.Phone==='+12025550143'
  && (kind==='contact' ? data.Message==='Synthetic Homeo '+qa+' enquiry.' :
      data.Role==='manager' && data.City==='QA city' && data.Organisation==='Not supplied');
const clean = (value,max,min=1) => typeof value === 'string'
  && value.trim().length >= min && value.trim().length <= max
  && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value) ? value.trim() : null;
const single = (v,max,min=1) => { const s=clean(v,max,min);return s !== null && !/[\r\n]/.test(s) ? s : null; };
// Permit common national and international formats without assuming every number is Kenyan.
const phone = v => {
  if(v===undefined||v==='')return '';
  if(typeof v!=='string'||v.length>32)return null;
  const s=v.trim();if(!s)return '';
  if(!/^\+?[0-9() .-]+$/.test(s))return null;
  const digits=s.replace(/[^0-9]/g,'');
  if(digits.length<7||digits.length>15)return null;
  return (s.startsWith('+')?'+':'')+digits;
};
const email = v => {const s=single(v,254);return s && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) ? s : null;};
async function boundedJson(req){
  if(Number(req.headers.get('content-length')) > MAX_BYTES) throw new Error('size');
  const reader=req.body?.getReader();if(!reader)throw new Error('empty');
  const chunks=[];let total=0;
  try {while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX_BYTES){await reader.cancel();throw new Error('size');}chunks.push(value);}}
  finally {reader.releaseLock();}
  const payload=new Uint8Array(total);let offset=0;for(const c of chunks){payload.set(c,offset);offset+=c.length;}
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(payload));
}
async function submit(req,env,kind,fetcher){
  if(req.method!=='POST')return error(405,'Method not allowed.');
  const qa=qaEnvironment(req,env);
  if(!ready(env)&&!qa)return error(503,'Submissions are not yet available.');
  if(req.headers.get('origin')!==env.PUBLIC_ORIGIN || new URL(req.url).origin!==env.PUBLIC_ORIGIN)return error(403,'Request not permitted.');
  if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type')||''))return error(415,'Unsupported request.');
  let d;try{d=await boundedJson(req);}catch{return error(400,'Invalid or oversized submission.');}
  if(!d || typeof d!=='object'||Array.isArray(d))return error(400,'Invalid submission.');
  const permitted=new Set(['name','email','phone','consent','website','token',...(kind==='contact'?['message']:['role','city','organisation'])]);
  if(Object.keys(d).some(k=>!permitted.has(k))||d.website!=='')return error(400,'Invalid submission.');
  const name=single(d.name,100), address=email(d.email), token=single(d.token,2048);
  if(!name||!address||!token||d.consent!==true)return error(400,'Please complete the required fields and privacy acknowledgement.');
  const number=phone(d.phone);
  if(number===null||(kind==='interest'&&!number))return error(400,'Please enter a valid phone number.');
  const data={Name:name,Email:address,Phone:number||'Not supplied'};
  if(kind==='contact'){const message=clean(d.message,2000);if(!message)return error(400,'Please enter a message of up to 2,000 characters.');data.Message=message;}
  else {const city=single(d.city,120),org=single(d.organisation??'',120,0);if(!ROLES.has(d.role)||!city||org===null)return error(400,'Please select a role and enter your city or area.');Object.assign(data,{Role:d.role,City:city,Organisation:org||'Not supplied'});}
  if(qa&&!synthetic(kind,data,qa))return error(400,'Private QA accepts only the prefilled synthetic test data.');
  let verify;try{
    const response=await fetcher('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:env.TURNSTILE_SECRET_KEY,response:token}),signal:AbortSignal.timeout(10000)});
    if(!response.ok)throw new Error('Verification unavailable');verify=await response.json();
  }catch{return error(503,'Verification unavailable. Please try again.');}
  if(verify.success!==true||verify.action!==kind||verify.hostname!==new URL(env.PUBLIC_ORIGIN).hostname)return error(403,'Verification failed. Please try again.');
  // Release acceptance only: prove a real token cannot be reused before queuing the fixed test message.
  if(qa==='production'){
    let replay;try{
      const r=await fetcher('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:env.TURNSTILE_SECRET_KEY,response:token}),signal:AbortSignal.timeout(10000)});
      if(!r.ok)throw new Error('Replay check unavailable');replay=await r.json();
    }catch{return error(503,'QA replay verification unavailable.');}
    if(replay.success!==false||!Array.isArray(replay['error-codes'])||!replay['error-codes'].includes('timeout-or-duplicate'))return error(503,'QA replay verification did not pass.');
  }
  const reference=crypto.randomUUID();
  const lines=[`Reference: ${reference}`,`Received: ${new Date().toISOString()}`,`Privacy acknowledgement: ${qa?'synthetic QA — not public consent':env.PRIVACY_VERSION}`,...(qa==='production'?['Turnstile: real hostname and action matched; replay rejected.']:[]),...Object.entries(data).map(([k,v])=>`${k}: ${v}`)];
  try{
    const response=await fetcher('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${env.RESEND_API_KEY}`,'Content-Type':'application/json','Idempotency-Key':reference},body:JSON.stringify({from:SENDER,to:[RECIPIENT],...(qa?{}:{reply_to:address}),subject:qa?('Homeo '+qa+' QA — '+kind):(kind==='contact'?'Homeo website — new enquiry':'Homeo website — professional interest'),text:lines.join('\n')}),signal:AbortSignal.timeout(10000)});
    if(!response.ok)throw new Error('Delivery rejected');const result=await response.json();if(typeof result.id!=='string'||!result.id)throw new Error('Missing delivery reference');
  }catch{return error(503,'We could not send your submission. Please try again later.');}
  return reply(202,{ok:true,message:kind==='contact'?'Thank you. Your enquiry has been accepted for delivery.':'Thank you. Your interest has been registered for delivery.',reference});
}
export async function handle(req,env,fetcher=fetch){
  const url=new URL(req.url);
  if(url.pathname==='/api/forms/status'){
    if(req.method!=='GET')return error(405,'Method not allowed.');
    const qa=qaEnvironment(req,env);
    const enabled=Boolean((ready(env)&&url.origin===env.PUBLIC_ORIGIN)||qa);
    return reply(200,{enabled,siteKey:enabled?env.TURNSTILE_SITE_KEY:null,privacyVersion:enabled?(qa?'synthetic-qa':env.PRIVACY_VERSION):null,...(qa?{qa:true,qaEnvironment:qa}:{})});
  }
  if(url.pathname==='/api/forms/contact')return submit(req,env,'contact',fetcher);
  if(url.pathname==='/api/forms/interest')return submit(req,env,'interest',fetcher);
  if(url.pathname.startsWith('/api/'))return error(404,'Not found.');
  return env.ASSETS.fetch(req);
}
export default {fetch(req,env){return handle(req,env);}};
