import {esc,fmtDate,isoToday} from './utils.js?v=043d0b239171f18113293c41b2855e09d2f7f40d';

export const SALES_COLUMN_WIDTHS={id:104,reference:115,images:94,customer:132,total:96,payment:107,state:99,date:135,invoice:112,employee:123,time:86,margin:99,shipping:100,discount:102};

function dateAt(value){return new Date(value+'T00:00:00Z');}
function day(date){return date.toISOString().slice(0,10);}
export function salesPeriod(mode,anchor=isoToday(),offset=0){
 const candidate=dateAt(anchor);
 const date=Number.isNaN(candidate.getTime())?dateAt(isoToday()):candidate;
 if(mode==='month'){
  const year=date.getUTCFullYear(),month=date.getUTCMonth()+offset;
  const end=new Date(Date.UTC(year,month+1,0));
  const next=new Date(Date.UTC(year,month,Math.min(date.getUTCDate(),end.getUTCDate())));
  return {anchor:day(next),from:day(new Date(Date.UTC(year,month,1))),to:day(end)};
 }
 date.setUTCDate(date.getUTCDate()+offset*(mode==='week'?7:1));
 const next=day(date);
 if(mode!=='week')return {anchor:next,from:next,to:next};
 date.setUTCDate(date.getUTCDate()-(date.getUTCDay()+6)%7);
 const from=day(date);
 date.setUTCDate(date.getUTCDate()+6);
 return {anchor:next,from,to:day(date)};
}
export function salesPeriodBar(filter,busy){
 const mode=filter.period||'custom';
 const label=filter.from===filter.to?fmtDate(filter.from):fmtDate(filter.from)+' – '+fmtDate(filter.to);
 return '<div class="sales-period"><div class="sales-period-tabs" role="group" aria-label="Periodo">'+
  [['day','Día'],['week','Semana'],['month','Mes'],['custom','Personalizado']].map(([id,title])=>
   '<button class="btn secondary" type="button" data-prestashop-action="sales-period" data-period="'+id+'" aria-pressed="'+(mode===id)+'" '+(busy?'disabled':'')+'>'+title+'</button>').join('')+'</div>'+
  (mode==='custom'?'':'<div class="sales-period-nav"><button type="button" class="btn secondary" data-prestashop-action="sales-period" data-offset="-1" aria-label="Periodo anterior" '+(busy?'disabled':'')+'>‹</button><output>'+esc(label)+'</output><button type="button" class="btn secondary" data-prestashop-action="sales-period" data-offset="1" aria-label="Periodo siguiente" '+(busy?'disabled':'')+'>›</button></div>')+'</div>';
}
export function salesAddresses(customer,customerName){
 const address=(label,value)=>{
  const lines=value?[value.company,value.name,value.address1,value.address2,[value.postcode,value.city].filter(Boolean).join(' '),value.country].filter(Boolean):[];
  return '<section><h4>'+label+'</h4><address>'+(lines.length?lines.map(esc).join('<br>'):'Sin dirección registrada')+'</address></section>';
 };
 return '<div class="sales-order-addresses"><section><h4>Cliente</h4><div>'+esc(customerName||'Cliente de mostrador')+'</div>'+
  (customer?.email?'<div>'+esc(customer.email)+'</div>':'')+'</section>'+
  address('Facturación de origen',customer?.invoice)+address('Entrega de origen',customer?.delivery)+'</div>';
}
