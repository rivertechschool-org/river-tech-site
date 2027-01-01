// Keep offscreen images out of the initial film download. Hidden interest
// panels start loading when selected, and the panorama gets its still before play.
(() => {
  const media = document.querySelectorAll('[data-later-src], [data-later-poster]');
  const show = element => {
    if (element.dataset.laterSrc) element.src = element.dataset.laterSrc;
    if (element.dataset.laterPoster) element.poster = element.dataset.laterPoster;
    element.removeAttribute('data-later-src');
    element.removeAttribute('data-later-poster');
  };
  if (!('IntersectionObserver' in window)) return media.forEach(show);
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      show(entry.target);
    }
  }, {rootMargin:'350px 0px'});
  media.forEach(element => observer.observe(element));
})();

const $=s=>document.querySelector(s);
document.querySelectorAll('[data-video]').forEach(cover=>cover.querySelector('a').addEventListener('click',e=>{e.preventDefault();const frame=document.createElement('iframe');frame.src='https://www.youtube-nocookie.com/embed/'+cover.dataset.video+'?autoplay=1';frame.title='Introduction to River Tech';frame.allow='autoplay; encrypted-media; picture-in-picture';frame.allowFullscreen=true;cover.replaceChildren(frame)}));
const rates={full:{5:[699,1950,7999],4:[600,1679,6900]},home:{4:[430,1199,4999],3:[339,960,4019],2:[239,690,2855],1:[135,365,1500]}};
let days=5;const program=$('#program-choice'),payment=$('#payment-choice');
function renderDays(){if(!program)return;const choices=program.value==='full'?[4,5]:[1,2,3,4];if(!choices.includes(days))days=program.value==='full'?5:1;const box=$('#day-buttons');box.replaceChildren();choices.forEach(n=>{const b=document.createElement('button');b.type='button';b.textContent=n+' '+(n===1?'day':'days');b.setAttribute('aria-pressed',String(days===n));b.addEventListener('click',()=>{days=n;renderDays()});box.append(b)});updatePrice()}
function updatePrice(){const ix={month:0,quarter:1,year:2}[payment.value],count=[12,4,1][ix],cost=rates[program.value][days][ix],fmt=n=>'$'+n.toLocaleString('en-US');$('#plan-label').textContent=days+'-day '+(program.value==='full'?'full-time school':'homeschool');$('#plan-price').textContent=fmt(cost);$('#plan-total').textContent='per '+['month','quarter','year'][ix]+' · '+fmt(cost*count)+' tuition over the year';$('#week-preview').textContent=program.value==='home'?'Choose '+days+' of Monday, Tuesday, Thursday, and Friday.':'Core academics + performing arts + technology.'}
program?.addEventListener('change',renderDays);payment?.addEventListener('change',updatePrice);renderDays();

document.querySelector('.ticker-toggle')?.addEventListener('click',e=>{const paused=document.querySelector('.ticker').classList.toggle('paused');e.currentTarget.setAttribute('aria-pressed',String(paused));e.currentTarget.setAttribute('aria-label',paused?'Resume scrolling text':'Pause scrolling text');e.currentTarget.textContent=paused?'▶':'Ⅱ'});

// Keep the homepage shortcuts visible through March 31 in Post Falls.
const showSeasonalTaxCredit = Date.now() < Date.parse('2027-04-01T00:00:00-07:00');
document.querySelectorAll('[data-seasonal-tax-credit]').forEach(element => {
  element.hidden = !showSeasonalTaxCredit;
});
