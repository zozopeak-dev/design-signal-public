const assert=require('node:assert/strict');
const http=require('node:http');
const {readFile,mkdir}=require('node:fs/promises');
const path=require('node:path');
const {chromium}=require('playwright-core');
const root=__dirname;
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.pdf':'application/pdf'};
const out=process.env.SCREENSHOT_DIR;
async function served(req,res){
 const url=new URL(req.url,'http://localhost');const target=path.resolve(root,'.'+url.pathname+(url.pathname.endsWith('/')?'index.html':''));
 if(!target.startsWith(root+path.sep)){res.writeHead(404).end();return;}
 try{const b=await readFile(target);res.writeHead(200,{'Content-Type':types[path.extname(target)]||'application/octet-stream'}).end(b)}catch{res.writeHead(404).end()}
}
async function until(fn){for(let i=0;i<90;i++){if(await fn())return;await new Promise(r=>setTimeout(r,35));}assert.fail('Expected state did not settle');}
(async()=>{
 const s=http.createServer(served);await new Promise(r=>s.listen(0,'127.0.0.1',r));const origin=`http://127.0.0.1:${s.address().port}`;
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/google-chrome',args:['--no-sandbox']});
 if(out)await mkdir(out,{recursive:true});
 const errors=[];
 async function configure(p){p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());}
 try{
  const p=await b.newPage({viewport:{width:1180,height:870},reducedMotion:'reduce',colorScheme:'dark'});await configure(p);await p.goto(origin+'/en/#projects');
  const q=p.getByRole('searchbox',{name:'Search projects'}), status=p.locator('#projects [role=status]');
  await until(async()=>await status.innerText()==='3 of 3 projects');
  await q.fill('typescript node');assert.equal(await status.innerText(),'1 of 3 projects');
  const side=p.getByRole('button',{name:'Side project',exact:true});await side.focus();await p.keyboard.press('Enter');assert.equal(await side.getAttribute('aria-pressed'),'true');
  assert.equal(await status.innerText(),'0 of 3 projects');assert(await p.getByText('No projects found.',{exact:false}).isVisible());
  await p.getByRole('button',{name:'Clear filters'}).click();assert.equal(await status.innerText(),'3 of 3 projects');assert(await q.evaluate(n=>n===document.activeElement));
  await p.getByRole('button',{name:'AI',exact:true}).click();assert.equal(await status.innerText(),'1 of 3 projects');
  const detail=p.getByRole('button',{name:'View project details: Project Three'});await detail.focus();await p.keyboard.press('Enter');
  const dialog=p.getByRole('dialog',{name:'Project Three'});assert(await dialog.isVisible());assert(await dialog.getByText('Python',{exact:true}).isVisible());
  if(out)await p.screenshot({path:path.join(out,'design-signal-project-details-trial.png')});
  await p.keyboard.press('Escape');await until(()=>detail.evaluate(n=>n===document.activeElement));
  await p.locator('.cv-dl a').click();assert(await p.locator('#cv-modal').isVisible());await p.keyboard.press('Escape');await until(()=>p.locator('#cv-modal').isHidden());
  const m=await b.newPage({viewport:{width:390,height:840},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce',colorScheme:'light'});await configure(m);await m.goto(origin+'/#projects');
  const toggle=m.getByRole('button',{name:'Menu',exact:true});await toggle.tap();assert.equal(await toggle.getAttribute('aria-expanded'),'true');await m.keyboard.press('Escape');assert.equal(await toggle.getAttribute('aria-expanded'),'false');assert(await toggle.evaluate(n=>n===document.activeElement));
  await m.getByRole('searchbox',{name:'Zoek projecten'}).fill('react');assert.equal(await m.locator('#projects [role=status]').innerText(),'1 van 3 projecten');
  await m.getByRole('searchbox',{name:'Zoek projecten'}).fill('zz onvindbaar');assert.equal(await m.locator('#projects [role=status]').innerText(),'0 van 3 projecten');
  assert(await m.getByText('Geen projecten gevonden.',{exact:false}).isVisible());assert(await m.locator('html').evaluate(n=>n.scrollWidth<=innerWidth));
  if(out){await m.locator('#projects .project-controls').scrollIntoViewIfNeeded();await m.screenshot({path:path.join(out,'design-signal-mobile-empty-trial.png')});}
  await m.getByRole('button',{name:'Wis filters'}).tap();assert.equal(await m.locator('#projects [role=status]').innerText(),'3 van 3 projecten');
  // Both languages and themes share the external controls without changing portfolio data.
  for(const locale of ['/','#projects','/en/']){
    if(locale[0]==='#')continue;
    for(const scheme of ['light','dark']){const x=await b.newPage({colorScheme:scheme,reducedMotion:'reduce'});await configure(x);await x.goto(origin+locale);assert.equal(await x.locator('html').getAttribute('data-theme'),scheme);assert.equal(await x.locator('#projects .projects-grid .card').count(),3);await x.close();}
  }
  assert.deepEqual(errors,[]);console.log('PASS: both locales/themes, keyboard filters and focus return, mobile navigation and empty state, and resume dialog under reduced motion with external networking disabled.');
 }finally{await b.close();await new Promise(r=>s.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1});
