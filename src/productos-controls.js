import {positionColumnPanel} from './column-settings.js?v=d905d65ebf79c327ef2521254a9a3c69273f0e9d';
import {standardizeColumnPanels} from './column-settings.js?v=d905d65ebf79c327ef2521254a9a3c69273f0e9d';
// Preserve the select as the form's source of truth; stage multi-selection
// inside one keyboard-accessible dialog before dispatching the form change.
const fold=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es');
export function enhanceProductSelects(root){
 standardizeColumnPanels(root);
 const controller=new AbortController();
 const closeMenus=()=>root.querySelectorAll('.prd-columns[open],.prd-row-menu[open]').forEach(menu=>menu.open=false);
 const scrolling=event=>{if(!event.target?.closest?.('.prd-columns>div,.prd-row-menu>div,.prd-select-dialog'))closeMenus();};
 for(const name of ['wheel','touchmove'])document.addEventListener(name,scrolling,{capture:true,passive:true,signal:controller.signal});
 document.addEventListener('pointerdown',event=>{if(!event.target?.closest?.('.prd-columns,.prd-row-menu,.prd-select-dialog'))closeMenus();},{capture:true,signal:controller.signal});
 document.addEventListener('keydown',event=>{if(event.key==='Escape'||['PageDown','PageUp','Home','End'].includes(event.key)&&!event.target?.matches?.('input,textarea,select'))closeMenus();},{signal:controller.signal});
 window.addEventListener('resize',closeMenus,{signal:controller.signal});
 root.addEventListener('toggle',event=>{
  const menu=event.target;
  if(!menu?.matches?.('.prd-columns,.prd-row-menu')||!root.contains(menu))return;
  if(!menu.open){const panel=menu.querySelector(':scope>div');if(panel?.matches(':popover-open'))panel.hidePopover();return;}
  for(const other of root.querySelectorAll('.prd-columns[open],.prd-row-menu[open]'))if(other!==menu)other.open=false;
  const panel=menu.querySelector(':scope>div'),anchor=menu.querySelector('summary')?.getBoundingClientRect();
  if(!anchor)return;
  if(panel&&menu.matches('.prd-columns')){positionColumnPanel(panel,anchor);}
  else if(panel){const width=Math.min(220,innerWidth-24);Object.assign(panel.style,{position:'fixed',width:width+'px',left:Math.max(12,Math.min(anchor.left,innerWidth-width-12))+'px',top:Math.min(anchor.bottom+6,Math.max(12,innerHeight-Math.min(panel.scrollHeight,480)-16))+'px',right:'auto',maxHeight:'min(75dvh,480px)'});}
 },{capture:true,signal:controller.signal});
 enhanceSearchableSelects(root);
 return ()=>controller.abort();
}

const entityNames=/(?:supplier|provider|customer|client|brand|manufacturer|category|family|product|employee|seller|channel|member|usuario|proveedor|cliente|marca|familia|categoria|producto|empleado|canal)/i;
const alphabetical=new Intl.Collator('es',{numeric:true,sensitivity:'base'});
export function sortEntitySelect(select){
 if(select.hasAttribute('data-preserve-option-order'))return false;
 const context=[select.name,select.id,select.getAttribute('aria-label'),...Object.entries(select.dataset).flat(),select.closest('label')?.childNodes[0]?.textContent].join(' ');
 if(!entityNames.test(context)||select.closest('.prd-columns,.tc-settings-panel'))return false;
 const groups=[select,...select.querySelectorAll('optgroup')];
 for(const group of groups){const options=[...group.children].filter(el=>el.tagName==='OPTION'),pinned=o=>!o.value||['all','both'].includes(o.value)||/^(?:Todas? |Todos? |Sin |Selecciona )/i.test(o.textContent.trim()),ordered=[...options.filter(pinned),...options.filter(o=>!pinned(o)).sort((a,b)=>alphabetical.compare(a.textContent,b.textContent))];
  if(ordered.some((o,i)=>o!==options[i])){const selected=[...select.selectedOptions];group.append(...ordered);for(const option of selected)option.selected=true;}
 }
 return true;
}
const processedSelects=new WeakMap();
export function enhanceSearchableSelects(root){
 for(const select of root.querySelectorAll('select')){
  if(select.hasAttribute('data-preserve-option-order'))continue;
  const optCount=select.options.length,firstText=select.options[0]?.textContent||'',lastText=optCount?select.options[optCount-1].textContent:'';
  const prev=processedSelects.get(select);
  if(prev&&prev.optCount===optCount&&prev.firstText===firstText&&prev.lastText===lastText&&(prev.wrapped||!select.closest('.prd-columns,.tc-settings-panel,.prd-select-control')))continue;
  const entity=sortEntitySelect(select);
  if((select.options.length<12&&(!entity||select.options.length<3))||select.closest('.prd-columns,.tc-settings-panel,.prd-select-control')){processedSelects.set(select,{optCount,firstText,lastText,wrapped:false});continue;}
  processedSelects.set(select,{optCount:select.options.length,firstText:select.options[0]?.textContent||'',lastText:select.options.length?select.options[select.options.length-1].textContent:'',wrapped:true});
  const title=select.getAttribute('aria-label')||select.closest('label')?.querySelector('b,span')?.textContent?.trim()||select.closest('label')?.childNodes[0]?.textContent?.trim()||select.name||'Opciones';
  const wrap=document.createElement('div');wrap.className='prd-select-control';select.before(wrap);wrap.append(select);
  const trigger=document.createElement('button');trigger.type='button';trigger.className='prd-select-trigger';trigger.textContent='⌕';trigger.setAttribute('aria-label','Buscar en '+title);trigger.setAttribute('aria-haspopup','dialog');wrap.append(trigger);
  const open=(initialSearch='')=>{
   if(select.disabled)return;
   document.querySelectorAll('.tpv-catalogue-options[open]').forEach(el=>el.open=false);
   sortEntitySelect(select);
   const dialog=document.createElement('dialog');dialog.className='prd-select-dialog';dialog.setAttribute('aria-label',title);
   const header=document.createElement('header'),heading=document.createElement('h3'),close=document.createElement('button');heading.textContent=title;close.type='button';close.textContent='×';close.setAttribute('aria-label','Cerrar selector');header.append(heading,close);
   const search=document.createElement('input');search.type='search';search.dataset.draftIgnore='';search.dataset.prSelectSearch='';search.className='prd-select-search';search.placeholder='Buscar por nombre…';search.setAttribute('aria-label','Filtrar '+title);search.value=initialSearch;
   const list=document.createElement('div');list.className='prd-select-options';const selected=new Set([...select.selectedOptions].map(o=>o.value));
   const status=document.createElement('p');status.className='prd-picker-status';status.setAttribute('role','status');
   const entries=[];const hasTree=[...select.options].some(o=>o.dataset.catDepth!==undefined);
   const collapsed=new Set();
   if(hasTree){for(const o of select.options)if(o.dataset.catHasChildren==='1'&&o.value!=='0')collapsed.add(o.value);}
   const finish=()=>{dialog.close();dialog.remove();trigger.focus();};
   close.onclick=finish;dialog.addEventListener('cancel',e=>{e.preventDefault();finish();});dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)finish();}});
   const apply=()=>{for(const o of select.options)o.selected=selected.has(o.value);dialog.close();dialog.remove();select.focus({preventScroll:true});select.dispatchEvent(new Event('change',{bubbles:true}));};
   const byId=new Map();
   for(const option of select.options){
    const group=option.parentElement.tagName==='OPTGROUP'?option.parentElement.label:'';
    const rawName=option.dataset.catName||option.textContent;
    const name=(group?group+' · ':'')+rawName;
    const depth=Number(option.dataset.catDepth||0);
    const parentId=option.dataset.catParent||'0';
    const hasChildren=option.dataset.catHasChildren==='1';
    const isParent=hasTree&&(depth===0||hasChildren)&&option.value!=='0';
    const rowWrap=hasTree?document.createElement('div'):null;
    if(rowWrap){rowWrap.className='prd-select-tree-row'+(isParent?' is-parent':'');rowWrap.style.paddingLeft=`${depth*16}px`;}
    let toggle=null;
    if(hasTree&&hasChildren){
     toggle=document.createElement('button');toggle.type='button';toggle.className='prd-select-tree-toggle';
     toggle.setAttribute('aria-label','Desplegar subcategorías de '+rawName);
     toggle.textContent=collapsed.has(option.value)?'▸':'▾';
     rowWrap.append(toggle);
    }else if(hasTree&&depth>0){
     const spacer=document.createElement('span');spacer.className='prd-select-tree-spacer';rowWrap.append(spacer);
    }
    const row=document.createElement(select.multiple?'label':'button');row.className='prd-select-option'+(isParent?' is-parent':'');
    if(select.multiple){const check=document.createElement('input');check.type='checkbox';check.checked=selected.has(option.value);check.disabled=option.disabled;check.dataset.draftIgnore='';check.onchange=event=>{event.stopPropagation();check.checked?selected.add(option.value):selected.delete(option.value);status.textContent=selected.size+' seleccionadas';};row.append(check,document.createTextNode(name));}
    else{row.type='button';row.textContent=name;row.disabled=option.disabled;row.setAttribute('aria-pressed',String(selected.has(option.value)));row.onclick=()=>{selected.clear();selected.add(option.value);apply();};}
    const container=rowWrap||row;
    if(rowWrap)rowWrap.append(row);
    const entry={row:container,button:row,toggle,name,value:option.value,parentId,depth,hasChildren};
    entries.push(entry);byId.set(option.value,entry);list.append(container);
    if(toggle){
     toggle.onclick=e=>{
      e.preventDefault();e.stopPropagation();
      if(collapsed.has(option.value))collapsed.delete(option.value);else collapsed.add(option.value);
      toggle.textContent=collapsed.has(option.value)?'▸':'▾';
      search.oninput();
     };
    }
   }
   const isCollapsedAncestor=entry=>{
    let pid=entry.parentId;
    while(pid&&pid!=='0'&&byId.has(pid)){
     if(collapsed.has(pid))return true;
     pid=byId.get(pid).parentId;
    }
    return false;
   };
   const empty=document.createElement('p');empty.textContent='Sin coincidencias';empty.hidden=true;list.append(empty);
   search.oninput=event=>{
    event?.stopPropagation();
    const q=fold(search.value.trim());
    let count=0;
    for(const entry of entries){
     const match=!q||entry.value==='0'||fold(entry.name).includes(q);
     const hiddenByTree=!q&&hasTree&&isCollapsedAncestor(entry);
     entry.row.hidden=!match||hiddenByTree;
     if(!entry.row.hidden)count++;
    }
    empty.hidden=count>0;status.textContent=count+' opciones'+(select.multiple?' · '+selected.size+' seleccionadas':'');
   };
   search.onchange=event=>event.stopPropagation();
   search.onkeydown=event=>{event.stopPropagation();if(event.key==='Enter'){event.preventDefault();if(!select.multiple){const hit=entries.find(entry=>!entry.row.hidden&&!entry.button.disabled);(hit?.button||hit?.row)?.click();}}if(event.key==='ArrowDown'){event.preventDefault();const hit=entries.find(entry=>!entry.row.hidden&&!entry.button.disabled);const target=hit?.button||hit?.row;(target?.querySelector('input')||target)?.focus();}};
   dialog.append(header,search,list,status);
   if(select.multiple){const footer=document.createElement('footer'),clear=document.createElement('button'),save=document.createElement('button');clear.type=save.type='button';clear.textContent='Limpiar selección';save.textContent='Aplicar selección';save.className='prd-primary-action';clear.onclick=()=>{selected.clear();for(const input of list.querySelectorAll('input'))input.checked=false;status.textContent='0 seleccionadas';};save.onclick=apply;footer.append(clear,save);dialog.append(footer);}
   wrap.append(dialog);dialog.showModal();search.focus();search.oninput();
  };
  trigger.onclick=e=>{e.preventDefault();e.stopPropagation();open();};
  select.addEventListener('keydown',e=>{if(e.key.length===1&&e.key!==' '&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();open(e.key);}});
 }

}
const hasAddedSelect=mutations=>{for(const m of mutations)for(const n of m.addedNodes)if(n.nodeType===1&&(n.tagName==='SELECT'||n.querySelector?.('select')))return true;return false;};
export function installSearchableSelects(root=document){let frame=0;const scan=()=>{frame=0;enhanceSearchableSelects(root);};const observer=new MutationObserver(mutations=>{if(!frame&&hasAddedSelect(mutations))frame=requestAnimationFrame(scan);});observer.observe(root,{childList:true,subtree:true});scan();return ()=>{observer.disconnect();cancelAnimationFrame(frame);};}
