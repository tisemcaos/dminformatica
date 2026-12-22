(() => {
  'use strict';
  const grid = document.getElementById('checklistGrid');
  const search = document.getElementById('checkSearch');
  const category = document.getElementById('categoryFilter');
  const printAll = document.getElementById('printAll');
  if (!grid) { console.error('Elemento #checklistGrid não encontrado.'); return; }
  let records = [];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  function render() {
    const q = (search?.value || '').trim().toLocaleLowerCase('pt-BR');
    const cat = category?.value || '';
    const shown = records.filter(r => {
      const text = [r.title, r.description, r.category, ...(Array.isArray(r.items) ? r.items : [])].join(' ').toLocaleLowerCase('pt-BR');
      return (!cat || r.category === cat) && (!q || text.includes(q));
    });
    if (!shown.length) { grid.innerHTML = '<div class="empty">Nenhum checklist encontrado para esse filtro.</div>'; return; }
    grid.innerHTML = shown.map((r, n) => {
      const steps = Array.isArray(r.items) ? r.items : [];
      return `<article class="card"><span class="tag">${esc(r.category || 'Geral')}</span><h2>${esc(r.title || 'Checklist sem título')}</h2><p>${esc(r.description || '')}</p><div class="meta"><span>◷ ${esc(r.time || 'Tempo variável')}</span><span>☷ ${steps.length} verificações</span></div><div class="progress"><span class="progress-fill"></span></div><small class="progress-label">0/${steps.length} concluídos</small><ul class="list">${steps.map((s,i)=>`<li><label><input type="checkbox" data-index="${i}"><span>${esc(s)}</span></label></li>`).join('')}</ul><div class="actions"><button class="btn reset" type="button">Reiniciar</button><button class="btn primary print" type="button">Imprimir</button></div></article>`;
    }).join('');
    grid.querySelectorAll('.card').forEach(card => {
      const update = () => { const boxes=[...card.querySelectorAll('input[type=checkbox]')]; const done=boxes.filter(b=>b.checked).length; card.querySelector('.progress-fill').style.width=(boxes.length?done/boxes.length*100:0)+'%'; card.querySelector('.progress-label').textContent=`${done}/${boxes.length} concluídos`; };
      card.addEventListener('change', update);
      card.querySelector('.reset').addEventListener('click',()=>{card.querySelectorAll('input[type=checkbox]').forEach(b=>b.checked=false);update();});
      card.querySelector('.print').addEventListener('click',()=>window.print());
    });
  }
  async function init() {
    grid.innerHTML = '<div class="empty">Carregando os checklists...</div>';
    try {
      const response = await fetch('./data/checklists.json', {cache:'no-store'});
      if (!response.ok) throw new Error(`Falha ao abrir data/checklists.json (HTTP ${response.status}).`);
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error('O JSON precisa conter uma lista (array).');
      records = data.filter(x => x && typeof x === 'object');
      const cats = [...new Set(records.map(x=>x.category).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
      cats.forEach(c=>{const o=document.createElement('option');o.value=c;o.textContent=c;category.appendChild(o);});
      render();
    } catch (e) {
      console.error('Erro ao inicializar checklists:', e);
      grid.innerHTML = `<div class="empty error"><strong>Não foi possível carregar os checklists.</strong><br>${esc(e.message)}<br><small>Confirme se o arquivo está em diagnostico/data/checklists.json e recarregue com Ctrl+F5.</small></div>`;
    }
  }
  search?.addEventListener('input',render);
  category?.addEventListener('change',render);
  printAll?.addEventListener('click',()=>window.print());
  init();
})();
