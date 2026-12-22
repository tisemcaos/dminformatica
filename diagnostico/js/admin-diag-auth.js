(() => {
'use strict';
const PIN='34581199', SESSION_KEY='dm_admin_pin_session_v1', SESSION_DURATION=2*60*60*1000;
const $=id=>document.getElementById(id);
const gate=$('adminPinGate'), protectedContent=$('adminProtectedContent'), pinForm=$('adminPinForm'), pinInput=$('adminPinInput'), pinError=$('adminPinError');
if(!gate||!protectedContent||!pinForm||!pinInput||!pinError)return;
const editor=$('jsonEditor'), status=$('status');
const files={diagnosticos:'data/diagnosticos.json',ferramentas:'data/ferramentas.json','codigos-erros':'data/codigos-erros.json',modulos:'data/modulos.json',checklists:'data/checklists.json'};
let current='diagnosticos',attempts=0,lockedUntil=0,diagnosticsData=[],modulesData=[],modulesChanged=false;
const newBtn=$('newDiagnosticBtn'), newChecklistBtn=$('newChecklistBtn'), checklistModal=$('checklistModal'), checklistForm=$('checklistForm'), modal=$('diagnosticModal'), diagForm=$('diagnosticForm'), moduleSelect=$('diagnosticModule'), createToggle=$('createModuleToggle'), newFields=$('newModuleFields'), downloadModulesBtn=$('downloadModulesBtn');
const say=msg=>{status.textContent=msg;};
const validSession=()=>{try{const s=JSON.parse(sessionStorage.getItem(SESSION_KEY)||'null');return !!s&&typeof s.authenticatedAt==='number'&&Date.now()-s.authenticatedAt>=0&&Date.now()-s.authenticatedAt<SESSION_DURATION;}catch(_){return false;}};
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function slug(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');}
function lines(s){return String(s||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);}
function refreshModules(){
 if(!moduleSelect)return;
 const keep=moduleSelect.value;
 moduleSelect.innerHTML='';
 const first=document.createElement('option');first.value='';first.textContent=modulesData.length?'Selecione um módulo':'Nenhum módulo carregado';moduleSelect.appendChild(first);
 modulesData.forEach(m=>{const o=document.createElement('option');o.value=m.id;o.textContent=m.title||m.id;moduleSelect.appendChild(o);});
 if(modulesData.some(m=>m.id===keep))moduleSelect.value=keep;
}
async function getJson(path){const r=await fetch(path,{cache:'no-store'});if(!r.ok)throw Error(`${path}: HTTP ${r.status}`);const d=await r.json();if(!Array.isArray(d))throw Error(`${path}: formato JSON inválido`);return d;}
async function loadInitial(){
 say('Carregando diagnósticos e módulos...');
 const [d,m]=await Promise.allSettled([getJson(files.diagnosticos),getJson(files.modulos)]);
 if(d.status==='fulfilled'){diagnosticsData=d.value;if(current==='diagnosticos')editor.value=JSON.stringify(diagnosticsData,null,2);}
 if(m.status==='fulfilled'){modulesData=m.value;refreshModules();}
 if(d.status==='fulfilled'&&m.status==='fulfilled')say(`${diagnosticsData.length} fichas e ${modulesData.length} módulos carregados.`);
 else say('Falha ao carregar um ou mais JSON. Verifique os arquivos em diagnostico/data/ e tente recarregar.');
}
async function loadCurrent(){
 say('Carregando arquivo publicado...');
 try{const d=await getJson(files[current]);editor.value=JSON.stringify(d,null,2);
 if(current==='diagnosticos')diagnosticsData=d;
 if(current==='modulos'){modulesData=d;refreshModules();}
 say(`${files[current]} carregado (${d.length} registros).`);
 }catch(e){say(`Erro ao carregar ${files[current]}: ${e.message}`);}
}
function download(data,name){
 const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
}
function enter(){gate.hidden=true;protectedContent.hidden=false;if(newBtn)newBtn.hidden=current!=='diagnosticos';if(newChecklistBtn)newChecklistBtn.hidden=current!=='checklists';loadInitial();}
function logout(){sessionStorage.removeItem(SESSION_KEY);location.reload();}
$('adminLogoutBtn')?.addEventListener('click',logout);
pinForm.addEventListener('submit',e=>{e.preventDefault();const now=Date.now();if(now<lockedUntil){pinError.textContent=`Aguarde ${Math.ceil((lockedUntil-now)/1000)} segundos.`;return;}
if(pinInput.value.trim()===PIN){sessionStorage.setItem(SESSION_KEY,JSON.stringify({authenticatedAt:now}));pinError.textContent='';enter();return;}
attempts++;pinInput.value='';if(attempts>=5){attempts=0;lockedUntil=now+30000;pinError.textContent='Muitas tentativas. Aguarde 30 segundos.';}else pinError.textContent=`PIN incorreto. Tentativa ${attempts} de 5.`;});
document.querySelectorAll('.admin-tab').forEach(b=>b.addEventListener('click',()=>{current=b.dataset.file;if(newBtn)newBtn.hidden=current!=='diagnosticos';if(newChecklistBtn)newChecklistBtn.hidden=current!=='checklists';document.querySelectorAll('.admin-tab').forEach(x=>x.classList.toggle('active',x===b));loadCurrent();}));
$('loadBtn')?.addEventListener('click',()=>{loadInitial();loadCurrent();});
$('validateBtn')?.addEventListener('click',()=>{try{const d=JSON.parse(editor.value);if(!Array.isArray(d))throw Error('A raiz deve ser uma lista.');say(`JSON válido: ${d.length} registros.`);}catch(e){say('JSON inválido: '+e.message);}});
$('importFile')?.addEventListener('change',async e=>{const f=e.target.files?.[0];if(!f)return;try{const d=JSON.parse(await f.text());if(!Array.isArray(d))throw Error('A raiz deve ser uma lista.');editor.value=JSON.stringify(d,null,2);if(current==='diagnosticos')diagnosticsData=d;if(current==='modulos'){modulesData=d;refreshModules();}say(`${f.name} importado.`);}catch(err){say('Falha na importação: '+err.message);}e.target.value='';});
$('downloadBtn')?.addEventListener('click',()=>{try{const d=JSON.parse(editor.value);if(!Array.isArray(d))throw Error('A raiz deve ser uma lista.');download(d,files[current].split('/').pop());say(`${files[current].split('/').pop()} baixado.`);}catch(e){say('Não foi possível baixar: '+e.message);}});
newBtn?.addEventListener('click',()=>{
 try{const d=JSON.parse(editor.value);if(!Array.isArray(d))throw Error('JSON de diagnósticos inválido.');diagnosticsData=d;}catch(e){say('Corrija o JSON antes de cadastrar: '+e.message);return;}
 if(!modulesData.length){say('Módulos ainda não carregados. Clique em Recarregar JSON publicado e tente novamente.');return;}
 diagForm.reset();createToggle.checked=false;newFields.hidden=true;moduleSelect.disabled=false;moduleSelect.required=true;refreshModules();$('diagnosticFormStatus').textContent='';modal.showModal();
});
createToggle?.addEventListener('change',()=>{newFields.hidden=!createToggle.checked;moduleSelect.disabled=createToggle.checked;moduleSelect.required=!createToggle.checked;});
function close(){if(modal.open)modal.close();}
$('closeDiagnosticModal')?.addEventListener('click',close);$('cancelDiagnostic')?.addEventListener('click',close);
diagForm?.addEventListener('submit',e=>{
 e.preventDefault();const fd=new FormData(diagForm),formStatus=$('diagnosticFormStatus'),title=String(fd.get('title')||'').trim(),summary=String(fd.get('summary')||'').trim();
 if(!title||!summary){formStatus.textContent='Preencha título e resumo.';return;}
 let moduleId=String(fd.get('moduleId')||'');
 if(createToggle.checked){
  const moduleTitle=$('newModuleTitle').value.trim();if(!moduleTitle){formStatus.textContent='Informe o nome do novo módulo.';return;}
  moduleId=slug(moduleTitle);if(!moduleId||modulesData.some(m=>m.id===moduleId)){formStatus.textContent='Já existe módulo com esse identificador.';return;}
  modulesData.push({id:moduleId,title:moduleTitle,icon:$('newModuleIcon').value.trim()||'fa-folder',description:$('newModuleDescription').value.trim(),scope:'',keywords:[],page:'modulo.html'});
  modulesChanged=true;if(downloadModulesBtn)downloadModulesBtn.hidden=false;
 }
 if(!moduleId){formStatus.textContent='Selecione um módulo.';return;}
 let id=slug(title);if(!id){formStatus.textContent='Título inválido.';return;}if(diagnosticsData.some(x=>x.id===id))id+='-'+Date.now().toString(36);
 const references=lines(fd.get('references')).map(line=>{const p=line.split('|').map(x=>x.trim());const bare=/^https?:\/\//i.test(p[0]||'');return bare?{title:p[0],url:p[0],description:''}:{title:p[0]||'Referência',url:p[1]||'',description:p.slice(2).join(' | ')};}).filter(x=>/^https?:\/\//i.test(x.url));
 const interpretations=lines(fd.get('interpretations')).map(line=>{const p=line.split('|').map(x=>x.trim());return {result:p[0]||line,meaning:p[1]||'',next:p.slice(2).join(' | ')};});
 const causes=lines(fd.get('causes')).map(line=>{const p=line.split('|').map(x=>x.trim());return {name:p[0],detail:p.slice(1).join(' | ')};});
 const record={id,title,category:String(fd.get('category')||'').trim(),keywords:String(fd.get('keywords')||'').split(',').map(x=>x.trim()).filter(Boolean),summary,severity:String(fd.get('severity')||'').trim(),time:String(fd.get('time')||'').trim(),causes,tests:lines(fd.get('tests')),actions:lines(fd.get('actions')),tools:lines(fd.get('tools')),cautions:lines(fd.get('cautions')),interpretations,solution:String(fd.get('solution')||'').trim(),references,video_search:String(fd.get('video_search')||'').trim(),moduleId,icon:'fa-stethoscope'};
 diagnosticsData.push(record);editor.value=JSON.stringify(diagnosticsData,null,2);
 // Download immediately so "Salvar" produces files without an additional hidden step.
 download(diagnosticsData,'diagnosticos.json');
 if(modulesChanged){download(modulesData,'modulos.json');modulesChanged=false;if(downloadModulesBtn)downloadModulesBtn.hidden=true;}
 say(`Ficha salva e diagnosticos.json baixado. Total: ${diagnosticsData.length}.`+(moduleId?' Módulo: '+moduleId+'.':''));
 close();diagForm.reset();newFields.hidden=true;moduleSelect.disabled=false;refreshModules();
});
newChecklistBtn?.addEventListener('click',()=>{try{const d=JSON.parse(editor.value);if(!Array.isArray(d))throw Error('JSON de checklists inválido.');}catch(e){say('Corrija o JSON antes de cadastrar: '+e.message);return;}checklistForm.reset();$('checklistFormStatus').textContent='';checklistModal.showModal();});
function closeChecklist(){if(checklistModal?.open)checklistModal.close();}
$('closeChecklistModal')?.addEventListener('click',closeChecklist);$('cancelChecklist')?.addEventListener('click',closeChecklist);
checklistForm?.addEventListener('submit',e=>{e.preventDefault();const fd=new FormData(checklistForm),title=String(fd.get('title')||'').trim(),category=String(fd.get('category')||'').trim(),description=String(fd.get('description')||'').trim(),steps=lines(fd.get('items')),formStatus=$('checklistFormStatus');if(!title||!category||!description||!steps.length){formStatus.textContent='Preencha título, categoria, descrição e pelo menos uma etapa.';return;}let data;try{data=JSON.parse(editor.value);if(!Array.isArray(data))throw Error('A raiz deve ser uma lista.');}catch(err){formStatus.textContent='JSON inválido: '+err.message;return;}let id=slug(title);if(data.some(x=>x.id===id))id+='-'+Date.now().toString(36);data.push({id,title,category,description,time:String(fd.get('time')||'').trim(),items:steps});editor.value=JSON.stringify(data,null,2);download(data,'checklists.json');say(`Checklist salvo e checklists.json baixado. Total: ${data.length}.`);closeChecklist();checklistForm.reset();});
downloadModulesBtn?.addEventListener('click',()=>{if(!modulesData.length){say('Nenhum módulo disponível.');return;}download(modulesData,'modulos.json');say('modulos.json baixado.');});
if(validSession())enter();else{sessionStorage.removeItem(SESSION_KEY);gate.hidden=false;protectedContent.hidden=true;pinInput.focus();}
window.setTimeout(()=>{if(!validSession()){sessionStorage.removeItem(SESSION_KEY);location.reload();}},SESSION_DURATION);
})();