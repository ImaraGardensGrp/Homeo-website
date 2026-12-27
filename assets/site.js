const b=document.querySelector('[data-menu-toggle]'),m=document.querySelector('[data-mobile-menu]');if(b&&m){b.addEventListener('click',()=>{const open=m.dataset.open!=='true';m.dataset.open=String(open);b.setAttribute('aria-expanded',String(open));b.setAttribute('aria-label',open?'Close navigation':'Open navigation')});m.addEventListener('click',e=>{if(e.target.closest('a')){m.dataset.open='false';b.setAttribute('aria-expanded','false')}})}
;(() => {
  const form=document.querySelector('[data-homeo-form]');
  if(!form)return;
  const status=document.querySelector('[data-form-status]'),note=document.querySelector('[data-gate-note]');
  const button=form.querySelector('button[type=submit]');let widget, token='', busy=false,qaCode='';
  const setStatus=text=>{status.hidden=false;status.textContent=text;};
  form.addEventListener('submit',async event=>{
    event.preventDefault(); if(busy||!token||!form.reportValidity())return;
    busy=true;button.disabled=true;
    const fields=Object.fromEntries(new FormData(form));fields.consent=form.elements.consent.checked;fields.token=token;
    try{
      const response=await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json',...(qaCode?{'X-Homeo-QA':qaCode}:{})},body:JSON.stringify(fields)});
      const result=await response.json();setStatus(result.message||'Please try again.');
      if(response.ok&&result.ok&&!qaCode)form.reset();
    }catch{setStatus('Unable to send your submission. Please try again later.');}
    finally{busy=false;token='';button.disabled=true;window.turnstile?.reset(widget);}
  });
  const connect=()=>fetch('/api/forms/status',{cache:'no-store',headers:qaCode?{'X-Homeo-QA':qaCode}:{}}).then(r=>r.ok?r.json():null).then(config=>{
    if(!config?.enabled||!config.siteKey){if(qaCode)setStatus('QA is unavailable. Check the access code and QA configuration.');return;}
    const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;
    script.onload=()=>{
      try{
        widget=window.turnstile.render(form.querySelector('[data-turnstile]'),{sitekey:config.siteKey,action:form.dataset.homeoForm,'response-field':false,
          callback:t=>{token=t;button.disabled=busy;},'expired-callback':()=>{token='';button.disabled=true;},'error-callback':()=>{token='';button.disabled=true;setStatus('Verification unavailable. Please reload and try again.');}});
        for(const control of form.querySelectorAll('input,select,textarea'))control.disabled=false;
        if(config.qa){
          form.elements.name.value='Homeo QA';form.elements.email.value='qa@example.invalid';form.elements.phone.value='+1 202 555 0143';
          if(form.dataset.homeoForm==='contact')form.elements.message.value='Synthetic Homeo '+config.qaEnvironment+' enquiry.';
          else{form.elements.role.value='manager';form.elements.city.value='QA city';form.elements.organisation.value='';}
          form.elements.consent.checked=true;setStatus('Private '+config.qaEnvironment+' QA: synthetic data only. Do not enter any personal information.');
          if(note)note.hidden=true;
        }else{status.hidden=true;if(note)note.hidden=true;}
      }catch{setStatus('Verification unavailable. Please try again later.');}
    };
    script.onerror=()=>setStatus('Verification unavailable. Please reload and try again.');
    document.head.append(script);
  }).catch(()=>{if(qaCode)setStatus('QA is unavailable.');});
  if(['homeo-prelaunch-staging.imaragardensgrp.workers.dev','gethomeo.co'].includes(location.hostname)&&location.hash==='#qa'){
    const panel=document.createElement('div');panel.className='field';
    const label=document.createElement('label');label.htmlFor='qa-code';label.textContent='Private QA access code';
    const input=document.createElement('input');input.id='qa-code';input.type='password';input.autocomplete='off';
    const unlock=document.createElement('button');unlock.type='button';unlock.className='btn';unlock.textContent='Open synthetic QA';
    panel.append(label,input,unlock);form.before(panel);
    unlock.addEventListener('click',()=>{qaCode=input.value;input.value='';panel.remove();history.replaceState(null,'',location.pathname);connect();});
  }else connect();
})();
