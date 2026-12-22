/* Projects remain readable without JavaScript. The browser adds the trial controls. */
(() => {
  const nl = document.documentElement.lang === 'nl';
  const t = nl ? {filter:'Filter op categorie',search:'Zoek projecten',placeholder:'Naam, techniek of onderwerp',all:'Alle projecten',reset:'Wis filters',none:'Geen projecten gevonden. Pas je zoekopdracht of categorie aan.',count:(a,b)=>`${a} van ${b} projecten`,view:'Bekijk projectdetails',demo:'Voorbeeldproject · geen live projectlink ingesteld',close:'Sluiten'}
               : {filter:'Filter by category',search:'Search projects',placeholder:'Name, technology or topic',all:'All projects',reset:'Clear filters',none:'No projects found. Try a different search or category.',count:(a,b)=>`${a} of ${b} projects`,view:'View project details',demo:'Sample project · no live project link configured',close:'Close'};
  const section=document.querySelector('#projects'),grid=section?.querySelector('.projects-grid');
  if(!grid)return;
  const cards=[...grid.querySelectorAll('.card')].map(card=>({card,title:card.querySelector('h3')?.textContent.trim()||'',description:card.querySelector('p')?.textContent.trim()||'',kind:card.querySelector('.card-badge')?.textContent.trim()||'',tags:[...card.querySelectorAll('.tag')].map(x=>x.textContent.trim())}));
  if(!cards.length)return;
  const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
  const button=text=>{const n=el('button',text);n.type='button';return n;};
  const controls=el('div');controls.className='project-controls';
  const label=el('label',t.search),input=el('input');input.type='search';input.placeholder=t.placeholder;input.autocomplete='off';label.append(input);controls.append(label);
  const filters=el('div');filters.className='project-filters';filters.setAttribute('role','group');filters.setAttribute('aria-label',t.filter);
  const categories=[null,...new Set(cards.map(x=>x.kind).filter(Boolean))];let category=null;
  const buttons=categories.map(k=>{const b=button(k||t.all);b.onclick=()=>{category=k;update();};filters.append(b);return b;});
  const clear=button(t.reset);clear.className='project-clear';clear.onclick=()=>{category=null;input.value='';update();input.focus();};filters.append(clear);controls.append(filters);
  const status=el('p');status.setAttribute('role','status');status.setAttribute('aria-live','polite');controls.append(status);
  const empty=el('p',t.none);empty.className='projects-empty';empty.hidden=true;
  grid.before(controls);grid.after(empty);
  const normalized=s=>s.normalize('NFKD').replace(/\p{Mark}/gu,'').toLocaleLowerCase(nl?'nl':'en');
  function update(){
    const terms=normalized(input.value.trim()).split(/\s+/).filter(Boolean);
    let n=0;cards.forEach(x=>{const found=(!category||x.kind===category)&&terms.every(q=>normalized([x.title,x.description,x.kind,...x.tags].join(' ')).includes(q));x.card.hidden=!found;if(found)n++;});
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(categories[i]===category)));status.textContent=t.count(n,cards.length);empty.hidden=n!==0;clear.disabled=!category&&!input.value;
  }
  input.oninput=update;update();
  const dialog=el('dialog');dialog.className='project-dialog';dialog.setAttribute('aria-labelledby','project-dialog-title');
  const shell=el('div');const close=button(t.close);close.className='project-close';close.onclick=()=>dialog.close();const title=el('h3');title.id='project-dialog-title';const description=el('p');const tags=el('ul');const demo=el('p',t.demo);demo.className='project-demo';shell.append(close,title,description,tags,demo);dialog.append(shell);document.body.append(dialog);
  let opener;
  dialog.addEventListener('close',()=>opener?.focus());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  cards.forEach(x=>{
    const link=x.card.querySelector('.card-link[href="#"]');if(!link)return; // Leave configured URLs unchanged.
    const b=button(t.view);b.className='card-link project-open';b.setAttribute('aria-label',`${t.view}: ${x.title}`);link.replaceWith(b);
    b.onclick=()=>{opener=b;title.textContent=x.title;description.textContent=x.description;tags.replaceChildren(...x.tags.map(tag=>el('li',tag)));dialog.showModal();close.focus();};
  });
})();
