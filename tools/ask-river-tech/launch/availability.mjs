// One shared verdict for the service, never a model call per page view.
import {readEvents} from '../../../ask/stream.js';

const minute = 60_000;
export function availability({clock, limits, indexLoader, fetchImpl, apiKey, answer, logger}) {
  let ready = false, pending = false, next = 0, failures = 0, generation = 0;
  let lastVisit = clock(), needsAnswer = true;
  function current() {
    try {
      const index = indexLoader();
      return index.sources.length > 0 && Date.parse(index.expiresAt) > clock() && limits.hasRoom();
    } catch { return false; }
  }
  function down() {
    if (ready) logger({answersAvailable:false});
    generation++;
    ready = false;
    needsAnswer = true;
    next = clock() + [1, 3, 10, 30, 60][Math.min(failures++, 4)] * minute;
  }
  function up() {
    if (!ready) logger({answersAvailable:true});
    ready = true;
    needsAnswer = false;
    failures = 0;
    next = clock() + 15 * minute;
  }

  // Tiny streamed check between real questions. It uses the same model, key,
  // endpoint, concurrency limit and spend ledger, without visitor content.
  async function ping() {
    const request = {model:'gpt-6-astra', store:false, stream:true, reasoning:{effort:'low'},
      max_output_tokens:128, input:'Reply with just the number: what is 2 + 3?'};
    const lease = limits.admitMonitor();
    let reservation, result;
    try {
      reservation = limits.reserve(request, lease);
      const response = await fetchImpl('https://api.openai.com/v1/responses',{
        method:'POST', headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json'},
        body:JSON.stringify(request), signal:AbortSignal.timeout(20_000)
      });
      if (!response.ok) { await response.body?.cancel(); return false; }
      for await (const event of readEvents(response.body)) {
        if (event.type === 'response.completed') result = event.response;
        if (event.type === 'error' || event.type === 'response.failed') return false;
      }
      return result?.status === 'completed' && result.output?.some(item =>
        item.type === 'message' && item.content?.some(c=>c.type === 'output_text' && c.text.trim() === '5'));
    } finally {
      limits.release(lease);
      if (reservation) limits.settle(reservation,result?.usage);
    }
  }

  async function check() {
    if (pending || clock() < next || clock()-lastVisit > 2*minute) return;
    if (!current()) { ready=false; needsAnswer=true; return; }
    pending=true;
    const version=generation;
    try {
      if (!await ping()) throw Error('Stream check failed');
      if (needsAnswer && version === generation) {
        const test=await answer({question:'What programs does River Tech offer? Answer in one short sentence.'},
          ()=>{},AbortSignal.timeout(45_000),'gpt-6-astra',null);
        if (test.mode!=='live' || !test.sources.length || !test.paragraphs.some(p=>p.trim())) throw Error('Incomplete test');
      }
      if (version===generation && current()) up();
    } catch (error) {
      if (version===generation) {
        if (error.localLimit) next=clock()+minute;
        else down();
      }
    } finally { pending=false; }
  }
  function status() {
    lastVisit=clock();
    if (!current()) {
      if (ready) { ready=false; needsAnswer=true; next=0; generation++; }
      return {answersAvailable:false,checking:false};
    }
    // After long idle periods wait for a fresh result, not an old green light.
    if (clock()>next+minute) ready=false;
    void check();
    return {answersAvailable:ready,checking:pending};
  }
  async function respond(input,send,signal,model,address) {
    const version=generation;
    try {
      const result=await answer(input,send,signal,model,address);
      if (result.mode==='live' && !result.paragraphs.some(p=>p.trim())) throw Error('Blank answer');
      if (result.mode==='live' && version===generation && current()) { generation++; up(); }
      return result;
    } catch (error) {
      if (!signal.aborted && !error.localLimit && !error.invalidInput && version===generation) down();
      throw error;
    }
  }
  return {status, check, respond};
}
