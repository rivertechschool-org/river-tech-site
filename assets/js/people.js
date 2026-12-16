(() => {
  const root = document.querySelector('.people');
  const all = q => [...root.querySelectorAll(q)];
  const get = q => root.querySelector(q);
  const search = get('#tp-search');
  const normalize = s => s.toLowerCase().replaceAll('.', '').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const filters = all('[data-grade]');
  let grade = '';
  function apply(){
    const terms = normalize(search.value).split(' ');
    filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.grade === grade)));
    let count = 0;
    for(const card of all('.tp-card')){
      const text = ' '+normalize(card.dataset.search)+' ';
      card.hidden = !!(grade && !card.dataset.grades.split(' ').includes(grade)) ||
          !terms.every(t=>t==='ai' ? text.includes(' ai ') : text.includes(t));
      if(!card.hidden)count++;
    }
    all('.group').forEach(group=>group.hidden=!group.querySelector('.tp-card:not([hidden])'));
    get('#no-results').hidden=!!count;
    get('#tp-answer').textContent = grade || search.value ? count+' '+(count===1?'match':'matches') : '';
  }
  function reset(){grade='';search.value='';apply();search.focus()}
  filters.forEach(b=>b.onclick=()=>{grade=b.dataset.grade===grade?'':b.dataset.grade;apply()});
  search.oninput=apply;
  get('#clear').onclick=reset;
  const team = get('#team'), candid = get('#candid');
  candid.hidden=false;
  candid.onclick=()=>{
    const photo=team.src.includes('normal')?'silly':'normal';
    team.src='/assets/images/teachers/2026-27/group-'+photo+'.jpg';
    team.alt=photo==='normal'?'River Tech teaching team outside the school':'The team making faces for a candid group photo';
    candid.textContent=photo==='normal'?'See the outtake ↗':'Back to the original ↩';
  };
  for(const bio of all('.bio')){
    if(bio.textContent.length < 270)continue;
    const button=document.createElement('button');
    button.type='button';button.className='more';button.setAttribute('aria-controls',bio.id);
    function expand(open){
      bio.classList.toggle('short',!open);
      button.setAttribute('aria-expanded',String(open));
      button.textContent=open?'Less ↑':'Read more ↓';
    }
    button.onclick=()=>expand(button.getAttribute('aria-expanded')!=='true');
    expand(false);
    bio.after(button);
  }
  function week(id,scroll){
    const selected = all('.tpw-panel').find(panel=>panel.id==='tpw-'+id);
    if(!selected)return;
    all('.tpw-panel').forEach(panel=>panel.hidden=panel!==selected);
    all('.schedule-tab').forEach(b=>{
      b.setAttribute('aria-pressed',String(b.dataset.who===id));
      b.classList.toggle('active',b.dataset.who===id);
    });
    if(scroll){selected.querySelector('h3').focus({preventScroll:true});selected.scrollIntoView({block:'start'})}
  }
  all('.tpw [data-who]').forEach(b=>b.onclick=()=>week(b.dataset.who,false));
  all('a[data-who]').forEach(a=>a.onclick=event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();history.replaceState(null,'',a.hash);week(a.dataset.who,true)
  });
  const follow=()=>{if(location.hash.startsWith('#tpw-'))week(location.hash.slice(5),true)};
  week(all('.schedule-tab')[0].dataset.who,false);
  follow();window.addEventListener('hashchange',follow);
})();
