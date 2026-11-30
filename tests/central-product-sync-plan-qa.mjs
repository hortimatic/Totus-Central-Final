import assert from 'node:assert/strict';
import {centralProductSyncPlan,processCentralProductSync,equalCentralRemoteField} from '../src/central-product-sync-plan.js';
import {reconcileWebProductRemoval,synchronizeCentralProduct} from '../supabase/functions/totus-connections/central-product-sync.js';
const store=crypto.randomUUID(),product=crypto.randomUUID(),variant=crypto.randomUUID(),actor=crypto.randomUUID();
const before={id:product,store_id:store,source_website:'web-shop',source_id:12,name:'Before',sku:'REF',details:{metaTitle:'Old SEO'},variants:[],catalogue:[{id:product,price_cents:1210,tax_basis_points:2100,stock:4,active:true,revision:1}]};
const job={id:crypto.randomUUID(),store_id:store,product_id:product,website_key:'web-shop',external_request:crypto.randomUUID(),lease_id:crypto.randomUUID(),lease_actor:actor,destination:{origin:'https://shop.invalid',connectionId:'connection'},before_snapshot:before,desired_snapshot:structuredClone(before),changes:{resource:'products',recordId:product,changes:[{field:'meta_title',language_id:'1',value:'New SEO'}]}};
job.desired_snapshot.details.metaTitle='New SEO';job.desired_snapshot.details.sourceData={meta_title:[{id:'1',value:'New SEO'}]};
const plan=centralProductSyncPlan(job);assert.equal(plan.record_id,'12');assert.equal(plan.expected[0].before,'Old SEO');
assert.equal(centralProductSyncPlan({...job,desired_snapshot:{...job.desired_snapshot,source_id:null,source_website:null}}).kind,'create');
assert.throws(()=>centralProductSyncPlan({...job,store_id:crypto.randomUUID()}),/tienda/);
assert.throws(()=>centralProductSyncPlan({...job,changes:{...job.changes,recordId:variant}}),/pertenece/);
assert.throws(()=>centralProductSyncPlan({...job,changes:{...job.changes,changes:[{field:'meta_title',language_id:'1',value:'Not saved in Central'}]}}),/relectura/,'An outbound descriptor cannot send a value absent from the committed native snapshot');
assert.ok(equalCentralRemoteField('weight','1.000000','1'));assert.ok(!equalCentralRemoteField('ean13','001','1'));assert.ok(!equalCentralRemoteField('name',undefined,''));
const calls=[],finishes=[];
const run=async({value='Old SEO',changed=true,canCommit=true,lose=false}={})=>processCentralProductSync(job,{finish:async(status,notice,result)=>{finishes.push({status,notice,result});return {status};},invoke:async(action,args)=>{calls.push({action,args});if(action==='prestashop_product_prepare')return {ok:true,resource:'products',record_id:'12',persisted:false,can_commit:canCommit,fingerprint:'a'.repeat(64),changes:[{field:'meta_title',language_id:'1',before:value,after:'New SEO',changed}]};if(lose)throw Error('Response lost');return {ok:true,resource:'products',record_id:'12',persisted:true,verified:true};}});
assert.equal((await run()).status,'completed');assert.equal(calls.at(-1).args.request_id,job.external_request);
calls.length=0;assert.equal((await run({value:'Third-party edit'})).status,'conflict');assert.equal(calls.length,1,'Conflicting web edits never reach PUT');
calls.length=0;assert.equal((await run({value:'New SEO',changed:false})).status,'completed');assert.equal(calls.length,1,'Already-applied intent never repeats the PUT');
assert.equal((await run({canCommit:false})).status,'needs_configuration');
assert.equal((await run({lose:true})).status,'uncertain');await run();assert.equal(calls.at(-1).args.request_id,job.external_request,'Recovery retains the same remote journal request');
let claimed=0,acks=[];
const context={websites:[{key:'web-shop',business_id:store,connection_id:'connection',origin:'https://shop.invalid',status:'active'}],connections:[{id:'connection',enabled:true,configured:true,real_data_authorized:true,revision:3,verified_revision:3}]};
const scoped={rpc:async()=>({data:{job:claimed++?null:job}})},admin={rpc:async(name,args)=>{acks.push({name,args});return {data:{status:args.p_status}};}};
const result=await synchronizeCentralProduct({store,actor,context,scoped,admin,dispatch:async args=>({ok:true,body:{ok:true,store:'web-shop',resource:'products',record_id:'12',...(args.action.endsWith('prepare')?{persisted:false,can_commit:true,fingerprint:'a'.repeat(64),changes:[{field:'meta_title',language_id:'1',before:'Old SEO',changed:true}]}:{persisted:true,verified:true})}})});
assert.equal(result.processed,1);assert.equal(acks[0].name,'totus_central_product_sync_finish');assert.equal(acks[0].args.p_actor,actor);assert.equal(acks[0].args.p_status,'completed');
assert.equal((await synchronizeCentralProduct({store,actor,context,scoped,admin,dispatch:()=>assert.fail('Empty queue must not call the web')})).status,'idle');
assert.equal(acks[0].args.p_job,job.id,'Named SQL acknowledgement contract matches the deployed function');
const priceBefore=structuredClone(before);priceBefore.variants=[{id:variant,source_id:45,source_website:'web-shop',sku:'DEFAULT',attributes:{Size:'M'}}];priceBefore.details.defaultVariantId=variant;priceBefore.catalogue=[{...before.catalogue[0],id:variant,variant_id:variant,price_cents:1452}];
const priceJob={...job,before_snapshot:priceBefore,desired_snapshot:structuredClone(priceBefore),changes:{resource:'products',recordId:product,changes:[{field:'price',value:'20.000000'}]}};priceJob.desired_snapshot.catalogue[0].price_cents=2420;priceJob.desired_snapshot.details.sourceData={price:'20.000000'};
const priceCalls=[];
const priceRun=async remoteBase=>processCentralProductSync(priceJob,{finish:async(status)=>({status}),invoke:async(action,args)=>{priceCalls.push({action,args});if(action==='prestashop_item_read')return {resource:args.resource,record_id:args.record_id,item:args.resource==='products'?{id:'12',price:remoteBase}:{id:'45',id_product:'12',price:'2.000000'}};if(action.endsWith('prepare'))return {resource:'products',record_id:'12',persisted:false,can_commit:true,fingerprint:'a'.repeat(64),changes:[{field:'price',before:remoteBase,changed:remoteBase!=='18.000000'}]};return {resource:'products',record_id:'12',persisted:true,verified:true};}});
assert.equal((await priceRun('10.000000')).status,'completed');assert.equal(priceCalls.at(-1).args.changes[0].value,'18.000000','Default final net price is converted to PS base after subtracting default impact');
priceCalls.length=0;assert.equal((await priceRun('11.000000')).status,'conflict');assert.ok(!priceCalls.some(row=>row.action.endsWith('commit')));
priceCalls.length=0;assert.equal((await priceRun('18.000000')).status,'completed');assert.ok(!priceCalls.some(row=>row.action.endsWith('commit')),'A price already applied is reconciled without a second PUT');
console.log('Outgoing processor: explicit parent identity, exact language, source ownership, decimal comparison, web conflicts, idempotent recovery, disabled writes and server-only acknowledgement verified.');
const deletion={...job,desired_snapshot:{id:product,store_id:store,removed:true},changes:{lifecycle:'delete'}};
assert.deepEqual(centralProductSyncPlan(deletion),{kind:'delete',record_id:'12'});
assert.throws(()=>centralProductSyncPlan({...deletion,before_snapshot:{...before,source_website:'web-other'}}),/vinculado/);
assert.throws(()=>centralProductSyncPlan({...deletion,desired_snapshot:{...deletion.desired_snapshot,removed:false}}),/confirmado/);
const deletionCalls=[];
const runDeletion=async (result,rows=[{id:"12"}],possibly_more=false,remaining=[])=>{
 let committed=false;
 return processCentralProductSync(deletion,{
 finish:async(status)=>status,
 invoke:async(action,args)=>{
  deletionCalls.push({action,args});
  if(action==='prestashop_read')return {resource:'products',rows:committed?remaining:rows,possibly_more};
  const identity={kind:'remove_product',resource:'products',record_id:'12'};
  if(action.endsWith('_prepare'))return {...identity,persisted:false,can_commit:true,fingerprint:'a'.repeat(64)};
  committed=true;
  return {...identity,...result};
 }
 });
};
assert.equal(await runDeletion({persisted:true,verified:true,deleted:true}),'completed');
assert.equal(deletionCalls.at(-2).args.parent_request_id,deletion.external_request);
assert.equal(deletionCalls.at(-2).args.record_id,'12');
assert.equal(await runDeletion({persisted:true,verified:true,deleted:true},[{id:'12'}],false,[{id:'12'}]),'uncertain');
assert.equal(await runDeletion({persisted:true,verified:false,deleted:true}),'uncertain');
assert.equal(await runDeletion({persisted:true,verified:true,deleted:true,record_id:'13'}),'uncertain');
deletionCalls.length=0;
assert.equal(await runDeletion({},[]),'completed');
assert.deepEqual(deletionCalls.map(entry=>entry.action),['prestashop_read']);
assert.equal(await runDeletion({},[],true),'uncertain');
assert.equal(await runDeletion({},[{id:'13'}]),'uncertain');

const inboundWrites=[];
const inspectRemoval=async (rows,overrides={})=>reconcileWebProductRemoval({
 store,websiteKey:'web-shop',remoteId:12,context,
 admin:{rpc:async(name,args)=>{inboundWrites.push({name,args});return {data:{retired:true}};}},
 dispatch:async(args,destination)=>{
  assert.deepEqual(args.product_ids,['12']);
  assert.equal(destination.connectionId,'connection');
  return {ok:true,body:{ok:true,resource:'products',store:'web-shop',rows,possibly_more:false,...overrides}};
 }
});
assert.equal((await inspectRemoval([{id:12}])).retired,false);
await assert.rejects(()=>inspectRemoval([],{store:'web-other'}),/verificar/);
await assert.rejects(()=>inspectRemoval([],{possibly_more:true}),/ausencia/);
assert.equal(inboundWrites.length,0);
assert.equal((await inspectRemoval([])).retired,true);
assert.deepEqual(inboundWrites,[{name:'totus_central_accept_web_product_absence',args:{p_store:store,p_website:'web-shop',p_connection:'connection',p_remote_id:12}}]);
