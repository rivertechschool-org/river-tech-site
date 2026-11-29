/** Skate add-on for the existing Field Trip Backend.
 * Uses a dedicated tab in the existing private signup spreadsheet.
 * Registration closes after December 6, Pacific time; the owner may close it earlier.
 * The existing Hidden Acres hourly recovery also runs reconcileSkatePayments.
 * No email is sent by this module.
 */
const SK_TRIP_ID = 'skate-2026-12-09';
const SK_TAB = 'Skate Plaza 2026-12-09';
const SK_PRICE_USD = 12;
const SK_CLOSE_AT = '2026-12-07T08:00:00Z'; // Midnight after Sunday, Pacific Standard Time.
let SK_RUNTIME_CONFIG = null; // Owner-run isolated verification only; never set from public input.
function skCfg_(key) { return SK_RUNTIME_CONFIG ? SK_RUNTIME_CONFIG[key] : cfg(key); }
function skTab_() { return SK_RUNTIME_CONFIG && SK_RUNTIME_CONFIG.SK_QA_TAB ? SK_RUNTIME_CONFIG.SK_QA_TAB : SK_TAB; }
const SK_HEADERS = ['Registration ID','Submitted (UTC)','Status','Student Program','Parent First','Parent Last','Parent Email','Parent Phone','Participant First','Participant Last','Participant Age','Participant Type','Transportation','Price (USD)','Registration Total (USD)','Paid','Request Hash','Stripe Session ID','Checkout URL','Chaperone Phone'];

function skateConfig_() {
  const closed = skCfg_('SK_REGISTRATION_OPEN') === 'false' || new Date().getTime() >= new Date(SK_CLOSE_AT).getTime();
  return {ok:true,tripId:SK_TRIP_ID,priceUSD:SK_PRICE_USD,deadline:'2026-12-06',closed:closed,
    ready:!closed && skCfg_('SK_REGISTRATION_OPEN')!=='false' && !!skCfg_('SHEET_ID') && (skCfg_('STRIPE_SECRET_KEY') || '').startsWith(SK_RUNTIME_CONFIG?'sk_test_':'sk_live_'),mode:SK_RUNTIME_CONFIG?'test':'live'};
}
function skText_(value, max) { return typeof value==='string' && value.trim().length>0 && value.length<=(max || 250); }
function skNormalize_(p) {
  if(!p || !p.trip || p.trip.id!==SK_TRIP_ID)throw Error('Please reload the current Skate form and try again.');
  if(!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(p.requestId || ''))throw Error('Please refresh the form and try again.');
  if(!p.parent || !['firstName','lastName','email','phone'].every(function(k){return skText_(p.parent[k]);}))throw Error('Parent/guardian information is incomplete.');
  const parent={firstName:p.parent.firstName.trim(),lastName:p.parent.lastName.trim(),email:p.parent.email.trim().toLowerCase(),phone:p.parent.phone.trim()};
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(parent.email))throw Error('Please enter a valid email address.');
  if(!Array.isArray(p.participants) || p.participants.length<1 || p.participants.length>50)throw Error('Please add between one and fifty participants.');
  const seen=new Set();
  const participants=p.participants.map(function(part,i){
    if(!part || !skText_(part.firstName) || !skText_(part.lastName) || ['student','adult','chaperone','chaperone-skater','guest'].indexOf(part.type)<0)throw Error('Participant '+(i+1)+': please complete the required information.');
    if(part.type==='student' && (!/^\d{1,2}$/.test(String(part.age)) || Number(part.age)<1 || ['full-time','homeschool'].indexOf(part.program)<0))throw Error('Student '+(i+1)+': please enter an age and choose a program.');
    if(part.type==='student' && part.program==='homeschool' &&
      (!['adult','teacher','bus'].includes(part.supervision) ||
        (part.supervision!=='adult' && part.maryApproved!==true)))
      throw Error('Ask Mary for approval before choosing teacher drop-off or the school bus.');
    const normalized={firstName:part.firstName.trim(),lastName:part.lastName.trim(),type:part.type,age:part.type==='student'?Number(part.age):'',program:part.type==='student'?part.program:'',supervision:part.type==='student'&&part.program==='homeschool'?part.supervision:''};
    if(skIsChaperone_(part.type) && part.chaperonePhone != null && part.chaperonePhone !== '') {
      if(!skText_(part.chaperonePhone,40) || part.chaperonePhone.replace(/\D/g,'').length<7)
        throw Error('Participant '+(i+1)+': enter a valid chaperone phone number.');
      normalized.chaperonePhone=part.chaperonePhone.trim();
    }
    const key=[normalized.firstName,normalized.lastName,normalized.type,normalized.age].join('|').normalize('NFKC').toLowerCase();
    if(seen.has(key))throw Error('A participant is listed twice. Please remove the duplicate.');
    seen.add(key);return normalized;
  });
  return {requestId:p.requestId.toLowerCase(),parent:parent,participants:participants};
}
function skHash_(p) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,JSON.stringify({trip:SK_TRIP_ID,parent:p.parent,participants:p.participants}))
    .map(function(b){return ('0'+((b+256)%256).toString(16)).slice(-2);}).join('');
}
function skSheet_() {
  if(!skCfg_('SHEET_ID'))throw Error('Registration is not configured.');
  const ss=SpreadsheetApp.openById(skCfg_('SHEET_ID'));
  let sh=ss.getSheetByName(skTab_());
  if(!sh)sh=ss.insertSheet(skTab_());
  if(sh.getLastRow()===0){sh.appendRow(SK_HEADERS);sh.getRange(1,1,1,SK_HEADERS.length).setFontWeight('bold');sh.setFrozenRows(1);}
  const header=sh.getRange(1,1,1,SK_HEADERS.length).getValues()[0];
  if(header[19]==='' && JSON.stringify(header.slice(0,19))===JSON.stringify(SK_HEADERS.slice(0,19))) {
    sh.getRange(1,20).setValue(SK_HEADERS[19]).setFontWeight('bold');
    header[19]=SK_HEADERS[19];
  }
  if(JSON.stringify(header)!==JSON.stringify(SK_HEADERS))throw Error('Registration sheet needs attention.');
  return sh;
}
function skRows_(sh,id) {
  if(sh.getLastRow()<2)return [];
  return sh.getRange(2,1,sh.getLastRow()-1,SK_HEADERS.length).getValues().map(function(row,i){return {row:row,index:i+2};}).filter(function(item){return item.row[0]===id;});
}
function skCellText_(value) { const text=String(value==null?'':value);return /^\s*[=+@\-]/.test(text)?"'"+text:text; }
function skStripe_(path,params,key) {
  const secret=skCfg_('STRIPE_SECRET_KEY');
  if(!(secret || '').startsWith(SK_RUNTIME_CONFIG?'sk_test_':'sk_live_'))throw Error('Payment is not configured.');
  const options={method:params?'post':'get',headers:{Authorization:'Bearer '+secret},muteHttpExceptions:true};
  if(params)options.payload=params;
  if(key)options.headers['Idempotency-Key']=key;
  const response=UrlFetchApp.fetch('https://api.stripe.com/v1/'+path,options);
  if(response.getResponseCode()<200 || response.getResponseCode()>=300)throw Error('Payment service is unavailable. Please try again with the same details.');
  return JSON.parse(response.getContentText());
}
function skIsChaperone_(type) { return type==='chaperone' || type==='chaperone-skater'; }
function skPrice_(type) { return type==='chaperone' ? 0 : SK_PRICE_USD; }
function skTransport_(part) {
  if(part.program==='full-time')return 'School transportation';
  return {adult:'Own transportation and chaperone',teacher:'Parent reports Mary-approved teacher drop-off',bus:'Parent reports Mary-approved school bus'}[part.supervision] || '';
}
function skVerifySession_(rows,session) {
  const id=rows.length && rows[0].row[0],total=rows.reduce(function(sum,item){return sum+skPrice_(item.row[11]);},0);
  if(!id || !session || !/^cs_(test|live)_[a-zA-Z0-9]+$/.test(session.id || '') || session.currency!=='usd' ||
      !session.metadata || session.metadata.trip!==SK_TRIP_ID || session.metadata.registrationId!==id || session.client_reference_id!==id ||
      session.amount_total!==total*100 || session.livemode!==!SK_RUNTIME_CONFIG ||
      rows.some(function(item){return Number(item.row[13])!==skPrice_(item.row[11]) || Number(item.row[14])!==total || item.row[16]!==rows[0].row[16];}))
    throw Error('Payment could not be verified against this registration.');
}
function skSaveSession_(sh,rows,session) {
  rows.forEach(function(item){sh.getRange(item.index,18,1,2).setValues([[session.id,session.url || item.row[18]]]);});
  SpreadsheetApp.flush();
  if(skRows_(sh,rows[0].row[0]).some(function(item){return item.row[17]!==session.id;}))throw Error('Payment reference readback failed.');
}
function handleSkate_(payload) {
  let p;try{p=skNormalize_(payload);}catch(err){return {ok:false,error:err.message};}
  const config=skateConfig_();
  if(!config.ready)return {ok:false,error:'Skate registration is not open. Please contact Mary.'};
  const lock=LockService.getScriptLock();
  if(!lock.tryLock(20000))return {ok:false,error:'Registration is busy. Please try again with the same details.'};
  try {
    if(!skateConfig_().ready)return {ok:false,error:'Online signup is closed. Text Mary about an approved late place; pay Mary in cash.'};
    const sh=skSheet_(),id='SK-'+p.requestId,hash=skHash_(p),total=p.participants.reduce(function(sum,part){return sum+skPrice_(part.type);},0);
    let rows=skRows_(sh,id);
    if(rows.length && (rows.length!==p.participants.length || rows.some(function(item){return item.row[16]!==hash;})))return {ok:false,error:'These registration details have changed. Please refresh and try again.'};
    if(total && rows.length && rows.every(function(item){return item.row[2]==='Paid (verified with Stripe)' && (item.row[15]==='Yes' || item.row[15]==='Not required');}))return {ok:false,error:'This registration is already paid. Please do not pay again.'};
    let generation='initial';
    const savedSession=rows.map(function(item){return item.row[17];}).filter(String)[0];
    if(savedSession) {
      const session=skStripe_('checkout/sessions/'+encodeURIComponent(savedSession));
      skVerifySession_(rows,session);
      if(session.payment_status==='paid'){skMarkPaid_(sh,rows,session);return {ok:false,error:'This registration is already paid. Please do not pay again.'};}
      if(session.status==='complete')return {ok:false,error:'Your payment is processing. Please do not submit another payment; contact the school if you need help.'};
      if(session.status==='open' && /^https:\/\/checkout\.stripe\.com\//.test(session.url || '')){skSaveSession_(sh,rows,session);return {ok:true,registrationId:id,checkoutUrl:session.url};}
      if(session.status!=='expired')throw Error('Checkout state needs attention.');
      generation=session.id;
    }
    if(!rows.length) {
      if(p.participants.some(function(part){return skIsChaperone_(part.type) && !part.chaperonePhone;}))
        return {ok:false,error:'Enter a phone number for every adult chaperone. Reload the form if the field is missing.'};
      const submitted=new Date().toISOString();
      const values=p.participants.map(function(part){return [id,submitted,(total?'Submitted (awaiting payment)':'Confirmed (no payment required)'),part.program,skCellText_(p.parent.firstName),skCellText_(p.parent.lastName),skCellText_(p.parent.email),skCellText_(p.parent.phone),skCellText_(part.firstName),skCellText_(part.lastName),part.age,part.type,skTransport_(part),skPrice_(part.type),total,part.type==='chaperone'?'Not required':'No',hash,'','',skCellText_(part.chaperonePhone)];});
      const first=sh.getLastRow()+1;
      // Keep contact details and signed dates as entered; leave amount columns numeric.
      sh.getRange(first,2,values.length,1).setNumberFormat('@');
      sh.getRange(first,5,values.length,6).setNumberFormat('@');
      sh.getRange(first,20,values.length,1).setNumberFormat('@');
      sh.getRange(first,1,values.length,SK_HEADERS.length).setValues(values);
      SpreadsheetApp.flush();
      const saved=sh.getRange(first,1,values.length,SK_HEADERS.length).getValues();
      if(saved.some(function(row,i){return row.some(function(cell,j){const expected=values[i][j];return String(cell)!==String(expected) && !(typeof expected==='string' && expected[0]==="'" && String(cell)===expected.slice(1));});}))throw Error('Registration readback did not match.');
      rows=skRows_(sh,id);
    }
    if (!total) return {ok:true,registrationId:id,confirmed:true,paymentRequired:false};
    const session=skStripe_('checkout/sessions',{
      mode:'payment','payment_method_types[0]':'card',
      success_url:skCfg_('SK_SUCCESS_URL') || SUCCESS_URL+'&trip=skate-2026-12-09',
      cancel_url:(skCfg_('SK_FORM_URL') || FORM_PAGE_URL)+'?cancelled=1',
      customer_email:p.parent.email,client_reference_id:id,
      'metadata[registrationId]':id,'metadata[trip]':SK_TRIP_ID,'metadata[tripDate]':'2026-12-09','metadata[totalUSD]':String(total),
      'line_items[0][price_data][currency]':'usd',
      'line_items[0][price_data][product_data][name]':'Christmas Roller Skating at Skate Plaza — December 9, 2026',
      'line_items[0][price_data][product_data][description]':'$12 per skater, including skate rental.',
      'line_items[0][price_data][unit_amount]':String(SK_PRICE_USD*100),'line_items[0][quantity]':String(total/SK_PRICE_USD)
    },id+'-'+generation);
    skVerifySession_(rows,session);
    if(!/^https:\/\/checkout\.stripe\.com\//.test(session.url || ''))throw Error('Payment could not be opened. Please try again with the same details.');
    skSaveSession_(sh,rows,session);
    return {ok:true,registrationId:id,checkoutUrl:session.url};
  } catch(err){Logger.log('Skate registration failed: '+err.message);return {ok:false,error:'We could not complete registration. No payment is confirmed. Please retry with the same details or contact Mary.'};}
  finally{lock.releaseLock();}
}
function skMarkPaid_(sh,rows,session) {
  skVerifySession_(rows,session);
  if(session.payment_status!=='paid')throw Error('Payment has not completed.');
  skSaveSession_(sh,rows,session);
  rows.forEach(function(item){sh.getRange(item.index,3).setValue('Paid (verified with Stripe)');sh.getRange(item.index,16).setValue(skPrice_(item.row[11])?'Yes':'Not required');});
  SpreadsheetApp.flush();
  if(skRows_(sh,rows[0].row[0]).some(function(item){return item.row[2]!=='Paid (verified with Stripe)' || item.row[15]!== (skPrice_(item.row[11])?'Yes':'Not required');}))throw Error('Payment confirmation readback failed.');
}
function skateStatus_(sessionId) {
  if(!/^cs_(test|live)_[a-zA-Z0-9]+$/.test(sessionId || ''))return {ok:false,error:'Invalid payment reference.'};
  try {
    const session=skStripe_('checkout/sessions/'+encodeURIComponent(sessionId));
    if(!session.metadata || session.metadata.trip!==SK_TRIP_ID)return {ok:false,error:'Payment reference does not match this trip.'};
    const lock=LockService.getScriptLock();
    if(!lock.tryLock(10000))return {ok:false,error:'Please refresh shortly.'};
    try {
      const sh=skSheet_(),rows=skRows_(sh,session.client_reference_id);
      if(!rows.length || !rows.some(function(item){return item.row[17]===sessionId;}))return {ok:false,error:'Registration not found for this payment.'};
      skVerifySession_(rows,session);
      if(session.payment_status==='paid')skMarkPaid_(sh,rows,session);
      return {ok:true,tripId:SK_TRIP_ID,paid:session.payment_status==='paid',registrationId:session.client_reference_id};
    }finally{lock.releaseLock();}
  }catch(err){Logger.log('Skate payment check failed: '+err.message);return {ok:false,error:'Unable to verify payment. Please refresh shortly.'};}
}
function reconcileSkatePayments() {
  // Read existing records only; do not create a tab before the launch switch is enabled.
  if(!skCfg_('SHEET_ID'))return;
  const sh=SpreadsheetApp.openById(skCfg_('SHEET_ID')).getSheetByName(skTab_());
  if(!sh || sh.getLastRow()<2)return;
  const sessions=new Set(),registrations={};
  sh.getRange(2,1,sh.getLastRow()-1,SK_HEADERS.length).getValues().forEach(function(row){
    const group=registrations[row[0]] || (registrations[row[0]]={pending:false,sessions:[]});
    if(row[15]==='No')group.pending=true;
    if(row[17])group.sessions.push(row[17]);
  });
  Object.keys(registrations).forEach(function(id){const group=registrations[id];if(group.pending)group.sessions.forEach(function(session){sessions.add(session);});});
  sessions.forEach(function(id){skateStatus_(id);});
}
