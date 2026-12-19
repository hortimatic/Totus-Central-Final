import {interfaceIcon} from './interface-icons.js?v=8bfddeb5836a87ca85e129f50f5d6f8b1c306f2c';
import {setTopbarTrail} from './components.js?v=8bfddeb5836a87ca85e129f50f5d6f8b1c306f2c';
let activeObserver=null;
export function syncTopbarFromContent(root,route){
 if(!root||route==='inicio')return;
 const tabBar=root.querySelector('.module-tabs, .ps-tabs');
 if(!tabBar){setTopbarTrail([],{route});return;}
 const tabs=[...tabBar.querySelectorAll('.tab, [data-prestashop-action="tab"]')];
 const activeTab=tabs.find(el=>el.classList.contains('active')||el.getAttribute('aria-pressed')==='true');
 if(!activeTab){setTopbarTrail([],{route});return;}
 const label=String(activeTab.textContent||'').trim();
 const firstTab=tabs[0]||null;
 setTopbarTrail(label?[{label}]:[],{
  route,
  onRoot:firstTab&&firstTab!==activeTab?()=>firstTab.click():null
 });
}
/** Presentation only. Existing nodes, event targets, forms and their state survive. */
export function applyStitchLayout(root,route,title){
 if(!root)return;
 root.dataset.module=route;
 let page=root.querySelector(':scope > .page');
 const stock=root.querySelector(':scope > .stock-page,:scope > .directory-workspace');
 if(!page&&stock){page=document.createElement('div');page.className='page';stock.before(page);page.append(stock);}
 if(page&&!page.querySelector(':scope > .module-heading')){
  // Move list actions, never clone them: IDs, draft protection and delegated handlers remain intact.
  const section=[...page.querySelectorAll(':scope > .table-card > .section-head')].find(el=>el.querySelector(':scope > .inline-actions'));
  const actions=section?.querySelector(':scope > .inline-actions');
  if(actions){
   const heading=document.createElement('header');
   heading.className='module-heading module-heading--actions-only';
   actions.classList.add('module-actions');
   heading.append(actions);
   page.prepend(heading);
  }
 }
 syncTopbarFromContent(root,route);
 activeObserver?.disconnect();
 if(route!=='inicio'&&typeof MutationObserver!=='undefined'){
  let scheduled=false;
  activeObserver=new MutationObserver(()=>{
   if(scheduled)return;
   scheduled=true;
   queueMicrotask(()=>{scheduled=false;if(root.isConnected&&root.dataset.module===route)syncTopbarFromContent(root,route);});
  });
  activeObserver.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['class','aria-pressed']});
 }else activeObserver=null;
 root.querySelectorAll('.btn[data-action]').forEach(button=>{
  if(button.querySelector('.ui-icon'))return;
  const action=button.dataset.action;
  const name=/(?:-new|^new-)$/.test(action)||/-new$/.test(action)?'plus':/export|download/.test(action)?'download':/preview|^closing-edit$/.test(action)?'eye':null;
  if(name==='plus'&&button.firstChild?.nodeType===3)button.firstChild.nodeValue=button.firstChild.nodeValue.replace(/^\+\s*/,'');
  if(name)button.insertAdjacentHTML('afterbegin',interfaceIcon(name));
 });
}