const PARTY_ID = 'christmas-party-2026-12-17';
const PARTY_TAB = 'Christmas Party 2026-12-17';
const PARTY_FEE = 10;
const PARTY_FEE_UNIT = 'student';
const PARTY_CLOSE_AT = Date.parse('2026-12-14T08:00:00Z');
const PARTY_HEADERS = ['Registration ID','Submitted (UTC)','Status','Parent Name','Parent Email','Parent Phone','Students','Student Count','Total USD','Request Hash','Stripe Session ID'];
const PARTY_FORM = 'https://www.rivertechschool.com/pages/register-christmas-party.html';

function partyConfig_() {
  const closed = Date.now() >= PARTY_CLOSE_AT || cfg('PARTY_REGISTRATION_OPEN') === 'false';
  return {ok:true, closed:closed, fee:PARTY_FEE, feeUnit:PARTY_FEE_UNIT,
    ready:!closed && ['student','family'].includes(PARTY_FEE_UNIT) && !!cfg('SHEET_ID') &&
      /^sk_live_/.test(cfg('STRIPE_SECRET_KEY') || '')};
}

function partySheet_() {
  const book = SpreadsheetApp.openById(cfg('SHEET_ID'));
  const sheet = book.getSheetByName(PARTY_TAB) || book.insertSheet(PARTY_TAB);
  if (!sheet.getLastRow()) {
    sheet.appendRow(PARTY_HEADERS);
    sheet.setFrozenRows(1);
  }
  if (JSON.stringify(sheet.getRange(1,1,1,PARTY_HEADERS.length).getValues()[0]) !== JSON.stringify(PARTY_HEADERS))
    throw Error('Party sheet headers do not match.');
  return sheet;
}

function partyNormalize_(p) {
  if (!p || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(p.requestId || ''))
    throw Error('Please reload the form and try again.');
  if (![p.name,p.email,p.phone].every(value => skText_(value,150)) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email.trim()) || p.phone.replace(/\D/g,'').length < 7)
    throw Error('Please enter a parent name, valid email, and phone number.');
  if (p.eligibilityConfirmed !== true) throw Error('Please confirm that every student listed is enrolled in River Tech À La Carte.');
  if (!Array.isArray(p.students) || p.students.length < 1 || p.students.length > 20 ||
      !p.students.every(s => skText_(s,100))) throw Error('Please enter the full name of every student attending.');
  const students = p.students.map(s => s.trim().replace(/\s+/g,' '));
  if (new Set(students.map(s => s.normalize('NFKC').toLowerCase())).size !== students.length)
    throw Error('A student is listed twice. Please remove the duplicate.');
  return {id:'CP-'+p.requestId.toLowerCase(), name:p.name.trim(), email:p.email.trim().toLowerCase(), phone:p.phone.trim(), students:students};
}

function partyFind_(sheet, id) {
  if (sheet.getLastRow()<2) return null;
  const found = sheet.getRange(2,1,sheet.getLastRow()-1,1).createTextFinder(id).matchEntireCell(true).findNext();
  return found ? {index:found.getRow(), values:sheet.getRange(found.getRow(),1,1,PARTY_HEADERS.length).getValues()[0]} : null;
}

function partyCheckSession_(record, session) {
  if (!record || !session || !session.livemode || session.currency !== 'usd' ||
      session.client_reference_id !== record.values[0] || !session.metadata ||
      session.metadata.trip !== PARTY_ID || session.amount_total !== Number(record.values[8])*100)
    throw Error('Stripe session and registration do not match.');
}

function handleChristmasParty_(payload) {
  let data;
  try { data = partyNormalize_(payload); }
  catch (error) { return {ok:false,error:error.message}; }
  if (!partyConfig_().ready) return {ok:false,error:'Online party signup is unavailable. Please contact Mary.'};
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return {ok:false,error:'Signup is busy. Please retry.'};
  try {
    if (!partyConfig_().ready) return {ok:false,error:'Online party signup is closed.'};
    const sheet = partySheet_();
    const hash = Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,JSON.stringify(data)));
    const quantity = PARTY_FEE_UNIT === 'student' ? data.students.length : 1;
    let record = partyFind_(sheet,data.id);
    if (!record) {
      const row = [data.id,new Date().toISOString(),'Awaiting payment',skCellText_(data.name),skCellText_(data.email),
        skCellText_(data.phone),skCellText_(data.students.join('\n')),data.students.length,quantity*PARTY_FEE,hash,''];
      const index = sheet.getLastRow()+1;
      sheet.getRange(index,4,1,4).setNumberFormat('@');
      sheet.getRange(index,1,1,row.length).setValues([row]);
      SpreadsheetApp.flush();
      record = partyFind_(sheet,data.id);
    }
    if (!record || record.values[9] !== hash) return {ok:false,error:'Please refresh and start again if your signup details changed.'};
    if (record.values[2] === 'Paid (verified with Stripe)')
      return {ok:true,paid:true,registrationId:data.id};
    let generation = 'first';
    if (record.values[10]) {
      const old = skStripe_('checkout/sessions/'+encodeURIComponent(record.values[10]));
      partyCheckSession_(record,old);
      if (old.payment_status === 'paid') {
        sheet.getRange(record.index,3).setValue('Paid (verified with Stripe)');
        return {ok:true,paid:true,registrationId:data.id};
      }
      if (old.status === 'open' && /^https:\/\/checkout\.stripe\.com\//.test(old.url || ''))
        return {ok:true,checkoutUrl:old.url};
      if (old.status !== 'expired') return {ok:false,error:'Your payment may still be processing. Please contact Mary before paying again.'};
      generation = old.id;
    }
    const session = skStripe_('checkout/sessions',{
      mode:'payment','payment_method_types[0]':'card',customer_email:data.email,client_reference_id:data.id,
      'metadata[trip]':PARTY_ID,success_url:PARTY_FORM+'?session_id={CHECKOUT_SESSION_ID}',cancel_url:PARTY_FORM+'?cancelled=1',
      'line_items[0][price_data][currency]':'usd',
      'line_items[0][price_data][product_data][name]':'River Tech Christmas Party — December 17',
      'line_items[0][price_data][unit_amount]':String(PARTY_FEE*100),'line_items[0][quantity]':String(quantity)
    },data.id+'-'+generation);
    partyCheckSession_(record,session);
    if (!/^https:\/\/checkout\.stripe\.com\//.test(session.url || '')) throw Error('Missing Stripe checkout URL.');
    sheet.getRange(record.index,11).setValue(session.id);
    SpreadsheetApp.flush();
    return {ok:true,checkoutUrl:session.url};
  } catch(error) {
    Logger.log('Christmas party signup: '+error.message);
    return {ok:false,error:'We couldn’t complete signup. Please retry with the same details or contact Mary.'};
  } finally { lock.releaseLock(); }
}

function christmasPartyStatus_(id) {
  if (!/^cs_live_[a-zA-Z0-9]+$/.test(id || '')) return {ok:false,error:'Invalid payment reference.'};
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return {ok:false,error:'Please refresh shortly.'};
  try {
    const session = skStripe_('checkout/sessions/'+encodeURIComponent(id));
    if (!session.metadata || session.metadata.trip !== PARTY_ID) return {ok:false,error:'Payment does not match this event.'};
    const sheet = partySheet_();
    const record = partyFind_(sheet,session.client_reference_id);
    partyCheckSession_(record,session);
    if (record.values[10] !== id) return {ok:false,error:'Payment reference does not match.'};
    const paid = session.payment_status === 'paid';
    if (paid) sheet.getRange(record.index,3).setValue('Paid (verified with Stripe)');
    return {ok:true,paid:paid,registrationId:record.values[0]};
  } catch(error) {
    Logger.log('Christmas party payment verification: '+error.message);
    return {ok:false,error:'We couldn’t check payment yet. Refresh shortly or contact Mary.'};
  } finally { lock.releaseLock(); }
}

function reconcileChristmasPartyPayments() {
  const sheet = SpreadsheetApp.openById(cfg('SHEET_ID')).getSheetByName(PARTY_TAB);
  if (!sheet || sheet.getLastRow()<2) return;
  sheet.getRange(2,1,sheet.getLastRow()-1,PARTY_HEADERS.length).getValues()
    .filter(row => row[2]==='Awaiting payment' && row[10])
    .forEach(row => christmasPartyStatus_(row[10]));
}
