import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {centralSaleRow} from '../src/central-sales-data.js';
assert.throws(()=>centralSaleRow({total_cents:100,paid_cents:100,snapshot:{lines:[]}}),/incompleta/);
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:4199/tests/chat-harness.html');
 await page.evaluate(async()=>{
  window.supabase={createClient:()=>({})};
  const {createPrestashopUI}=await import('../src/prestashop-ui.js');const {createCentralStoreData}=await import('../src/central-store-data.js');
  const a='00000000-0000-0000-0000-000000000001',b='00000000-0000-0000-0000-000000000002';
  const sale=(store,id,total,name)=>({id,reference:id.endsWith("11")?"TC-11":"TC-12",store_id:store,created_at:new Date().toISOString(),total_cents:total,paid_cents:total,customer_id:null,
   snapshot:{currency:'EUR',productsNetCents:1000,lines:[{productId:'product',name,reference:'SKU',qty:1,unitCents:total,totalCents:total,netCents:1000,taxBasisPoints:2100}]},payments:[{method:'card',amount_cents:total}],refunds:[{status:'confirmed',total_cents:100}]});
  const records=new Map([[a,[sale(a,'00000000-0000-0000-0000-000000000011',1210,'Artículo online')]], [b,[sale(b,'00000000-0000-0000-0000-000000000012',2420,'Artículo físico')]]]);
  const connected={...sale(a,'00000000-0000-0000-0000-000000000021',1450,'Artículo TPV conectado'),reference:'TPV-21',source:'connected',refunds:[{status:'confirmed',total_cents:1450,reference:'D-21',confirmed_at:new Date().toISOString()}],mirror_id:records.get(a)[0].id};
  const event={id:'00000000-0000-0000-0000-000000000023',at:new Date().toISOString(),cents:350};
  window.salesNativeQA={calls:[]};
  const rpc=async(name,args)=>{salesNativeQA.calls.push({name,args});if(name==='totus_orders_table_layout')return null;if(name==='totus_central_sales_activity')return {storeId:args.p_store,items:args.p_store===a?[connected]:[],refunds:args.p_store===a?[{...event,reference:'D-21',sale_id:connected.id,sale_reference:'TPV-21',methods:['card']},{...event,id:'00000000-0000-0000-0000-000000000026',cents:200,reference:'D-18',sale_id:'00000000-0000-0000-0000-000000000018',sale_reference:'TPV-18',methods:['cash']}]:[],movements:args.p_store===a?[{...event,cents:1500,kind:'out'}]:[]};if(args.p_kind==='context')return {stores:[{id:a,name:'Hortimatic'},{id:b,name:'Tienda física'}]};if(args.p_kind==='sales')return {storeId:args.p_store,items:records.get(args.p_store)};throw Error('Unexpected RPC '+name);};
  document.querySelector('#chatHarness').innerHTML='<section id="salesRoot"></section>';
  const ui=createPrestashopUI({salesOnly:true,rpc,actor:()=> 'admin',allowed:()=>true,centralData:createCentralStoreData({rpc,actor:()=> 'admin'}),invoke:async()=>{throw Error('Unexpected remote API');}});
  await ui.mount(document.querySelector('#salesRoot'));
 });
 await page.locator('[data-prestashop-action="tab"][data-tab="orders"]').click();
 await page.getByRole('cell',{name:'TPV-21',exact:true}).first().waitFor();
 assert.equal(await page.getByRole('cell',{name:'TC-11',exact:true}).count(),0);
 const refund=page.getByRole('row').filter({hasText:'D-21'});
 await refund.getByText('Venta TPV-21',{exact:true}).waitFor();
 assert.match(await refund.innerText(),/[-−]3,50/);
 assert.equal(await refund.getByRole('button').count(),0);
 assert.match(await page.getByRole('row').filter({hasText:'D-18'}).innerText(),/Venta TPV-18/);
 await page.getByRole('searchbox',{name:'Buscar',exact:true}).fill('TPV-21');
 await page.getByRole('button',{name:'Aplicar',exact:true}).click();
 await page.getByRole('row').filter({hasText:'D-18'}).waitFor({state:'detached'});
 assert.equal(await refund.count(),1);
 await page.getByRole('button',{name:'Limpiar',exact:true}).click();
 const activity=page.getByRole('region',{name:'Actividad del periodo'});
 assert.match(await activity.innerText(),/Devoluciones confirmadas\s+5,50/);
 assert.match(await activity.innerText(),/Retiradas de caja\s+15,00/);
 assert.match(await activity.innerText(),/Ventas tras devoluciones\s+9,00/);
 await page.getByRole('combobox',{name:'Tienda de trabajo',exact:true}).selectOption('00000000-0000-0000-0000-000000000002');
 await page.getByRole('cell',{name:'TC-12',exact:true}).waitFor();
 assert.equal(await page.getByRole('cell',{name:'TPV-21',exact:true}).count(),0);
 assert.doesNotMatch(await activity.innerText(),/15,00/);
 await page.getByRole('button',{name:/Ver pedido 00000000-0000-0000-0000-000000000012/}).click();
 await page.getByRole('region',{name:'Devoluciones de este pedido'}).getByText('Devolución 1',{exact:true}).waitFor();
 await page.getByText('Artículo físico',{exact:true}).last().waitFor();
 assert.match(await page.locator('.ps-order-expanded').innerText(),/Devoluciones confirmadas/);
 assert.match(await page.locator('.ps-order-expanded').innerText(),/Tarjeta/);
 assert.ok(!(await page.evaluate(()=>salesNativeQA.calls)).some(c=>/prestashop|connections|sales_context/.test(c.name)));
 await page.addStyleTag({url:'http://127.0.0.1:4199/src/prestashop.css'});
 await page.addStyleTag({url:'http://127.0.0.1:4199/src/interface-controls.css'});
 await page.locator('[data-prestashop-action="tab"][data-tab="summary"]').click();
 for(const width of [969,1920]){await page.setViewportSize({width,height:900});const heights=await page.locator('.ps-kpis>.ps-kpi').evaluateAll(cards=>cards.map(c=>c.getBoundingClientRect().height));assert.equal(heights.length,4);assert.ok(Math.max(...heights)-Math.min(...heights)<2,JSON.stringify({width,heights}));assert.ok(Math.max(...heights)<190,JSON.stringify({width,heights}));}
 const gainText=await page.locator('.ps-native-summary').innerText();assert.match(gainText,/Margen de ganancia/i);assert.match(gainText,/Margen sobre venta/);assert.doesNotMatch(gainText,/Ventas brutas|Cobrado antes|Devoluciones/);
 assert.deepEqual(errors,[]);
 console.log('Existing Sales workspace: native totals, common store selector, period, isolation, line details, card payments and refunds verified without PrestaShop.');
}finally{await browser.close();}

