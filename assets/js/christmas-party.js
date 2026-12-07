(() => {
  'use strict';
  const endpoint = 'https://script.google.com/macros/s/AKfycbwhK9l0Ve9IVj9GU4F0BttzPtPD52tMxWNIBs2EUIf5Xg8prXlOQ8UD2Bon74K2aOtH/exec';
  const form = document.getElementById('party-form');
  const status = document.getElementById('party-status');
  const submit = document.getElementById('party-submit');
  const list = document.getElementById('party-students');
  const add = document.getElementById('party-add');
  const params = new URLSearchParams(location.search);
  let nextStudent = 1, config, busy = false;
  const preview = ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const retrySlot = 'christmas-party-2026-12-17';
  let retryHash, retryId;
  function notice(text) { status.textContent=text; status.hidden=false; status.focus(); }
  function updateTotal() {
    if (!config) return;
    const count=list.children.length;
    document.getElementById('party-total').textContent='$'+config.fee*(count);
    add.disabled=count>=20;
  }
  function relabelStudents() {
    Array.from(list.children).forEach((row,i)=>{ row.querySelector('label').textContent='Student '+(i+1)+' full name'; });
    updateTotal();
  }
  add.addEventListener('click',()=>{
    if (list.children.length>=20) return;
    const row=document.createElement('p');
    const id='party-student-'+(++nextStudent);
    row.innerHTML='<label class="reg-label" for="'+id+'"></label><input class="reg-input" name="student" id="'+id+'" maxlength="100" required> <button type="button" class="trip-add">Remove student</button>';
    row.querySelector('button').addEventListener('click',()=>{row.remove();relabelStudents();add.focus();});
    list.append(row);relabelStudents();row.querySelector('input').focus();
  });
  async function request(query,options) {
    const res=await fetch(endpoint+query,options);
    if (!res.ok) throw Error('Connection failed');
    return res.json();
  }
  function paid(reference) {
    form.hidden=true;
    try {sessionStorage.removeItem(retrySlot);} catch (_) {}
    notice('Your Christmas party signup and payment are confirmed. Registration reference: '+reference);
  }
  async function start() {
    if (preview) {notice('Local preview. No registration or payment will be submitted.');submit.disabled=false;return;}
    try {
      if (params.has('session_id')) {
        form.hidden=true;
        const result=await request('?action=christmas_party_status&session_id='+encodeURIComponent(params.get('session_id')));
        if (!result.ok) throw Error('Payment verification pending');
        if (result.paid) paid(result.registrationId);
        else notice('Payment is not confirmed yet. Refresh shortly or contact Mary.');
        return;
      }
      config=await request('?action=christmas_party_config');
      if (config.closed) {form.hidden=true;notice('Online signup is closed. Contact Mary with questions.');return;}
      if (!config.ready || config.fee!==10 || config.feeUnit!=='student') throw Error('Unavailable');
      updateTotal(); submit.disabled=false;
      if (params.get('cancelled')==='1') notice('Payment wasn’t completed. Enter the same signup details to try again.');
    } catch (_) {notice('We couldn’t connect to party signup. Refresh shortly or contact Mary.');}
  }
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if (busy || !form.reportValidity()) return;
    const fields=new FormData(form);
    const payload={action:'christmas_party_submit',name:fields.get('name').trim(),email:fields.get('email').trim().toLowerCase(),
      phone:fields.get('phone').trim(),eligibilityConfirmed:fields.get('eligibility')==='on',students:fields.getAll('student').map(n=>n.trim().replace(/\s+/g,' '))};
    if (!payload.name || payload.students.some(n=>!n) || payload.phone.replace(/\D/g,'').length<7) {
      notice('Please enter a valid phone number and the full names of everyone attending.'); return;
    }
    if (preview) {notice('The form is complete. This preview does not submit or charge.');return;}
    if (!config?.ready) return;
    busy=true;submit.disabled=true;
    try {
      const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(payload)));
      const key=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
      if (retryHash!==key) {
        let saved;
        try {saved=JSON.parse(sessionStorage.getItem(retrySlot));} catch (_) {}
        retryHash=key; retryId=saved?.hash===key ? saved.id : crypto.randomUUID();
        try {sessionStorage.setItem(retrySlot,JSON.stringify({hash:key,id:retryId}));} catch (_) {}
      }
      payload.requestId=retryId;
      const result=await request('',{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload)});
      if (!result.ok) {notice(result.error || 'Signup could not be completed.');return;}
      if (result.paid) {paid(result.registrationId);return;}
      const checkout=new URL(result.checkoutUrl);
      if (checkout.origin!=='https://checkout.stripe.com') throw Error('Invalid checkout');
      location.assign(checkout.href);
    } catch (_) {notice('We couldn’t open checkout. Retry with the same details or contact Mary.');}
    finally {busy=false;submit.disabled=false;}
  });
  start();
})();
