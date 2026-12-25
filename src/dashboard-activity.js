import {selectReportData,isReportDate} from './report-period.js?v=757f64b8ac611b2880445f544a03de7defa8576e';
import {informationalTaxPayments} from './payment-information.js?v=757f64b8ac611b2880445f544a03de7defa8576e';
import {closingIncomeAmount,expenseCostAmount} from './calculations.js?v=757f64b8ac611b2880445f544a03de7defa8576e';
import {esc,money,fmtDate} from './utils.js?v=757f64b8ac611b2880445f544a03de7defa8576e';
export function activitySeries(data,filters){
 const {from,to}=filters;
 if(!isReportDate(from)||!isReportDate(to)||from>to)throw new Error('Selecciona un periodo de fechas válido.');
 const days=Math.round((Date.parse(to+'T12:00:00Z')-Date.parse(from+'T12:00:00Z'))/86400000)+1;
 if(days>36600)throw new Error('Selecciona un periodo de hasta cien años.');
 const monthly=days>93,selected=selectReportData(data,filters),map=new Map();
 if(monthly){for(let y=Number(from.slice(0,4)),m=Number(from.slice(5,7));y*12+m<=Number(to.slice(0,4))*12+Number(to.slice(5,7));){const key=y+'-'+String(m).padStart(2,'0');map.set(key,{key,sales:0,fiscal:0,internal:0});if(++m>12){m=1;y++}}}
 else for(let time=Date.parse(from+'T12:00:00Z');time<=Date.parse(to+'T12:00:00Z');time+=86400000){const key=new Date(time).toISOString().slice(0,10);map.set(key,{key,sales:0,fiscal:0,internal:0})}
 const add=(date,field,value)=>{const point=map.get(String(date).slice(0,monthly?7:10));if(point)point[field]+=Number(value||0)};
 for(const row of selected.closings)if(row.include_in_income!==false)add(row.business_date,'sales',closingIncomeAmount(row));
 for(const row of selected.invoices)if(row.document_type==='factura'&&row.status==='emitida'&&row.include_in_income===true)add(row.issue_date,'sales',row.total_amount);
 for(const row of selected.fiscalAdjustments)if(row.kind==='ingreso_extra')add(row.adjustment_date,'sales',row.amount);
 for(const row of selected.incomeAdjustments)add(row.income_date,'sales',row.amount);
 for(const row of selected.expenses)add(row.expense_date,row.management_only?'internal':'fiscal',expenseCostAmount(row));
 for(const row of informationalTaxPayments(data.taxPayments,filters))add(row.payment_date,'internal',row.amount);
 const points=[...map.values()].map(p=>Object.fromEntries(Object.entries(p).map(([k,v])=>[k,k==='key'?v:Math.round((v+Number.EPSILON)*100)/100])));
 const totals={sales:0,fiscal:0,internal:0};for(const p of points)for(const k of Object.keys(totals))totals[k]+=p[k];
 for(const k of Object.keys(totals))totals[k]=Math.round((totals[k]+Number.EPSILON)*100)/100;
 return {points,totals,monthly};
}
export function activityStoreComparisons(data,filters,stores){
 return stores.filter(s=>!filters.store||filters.store==='all'||filters.store===s.id).map((store,index)=>({key:'shop-sales-'+index,label:'Ventas · '+store.name,color:['#0369a1','#db2777','#16a34a','#d97706'][index%4],points:activitySeries(data,{...filters,store:store.id}).points}));
}
function smoothCurvePath(coords, minY, maxY){
 if(!coords.length)return '';
 if(coords.length===1)return `M${coords[0][0].toFixed(1)},${coords[0][1].toFixed(1)}`;
 if(coords.length===2)return `M${coords[0][0].toFixed(1)},${coords[0][1].toFixed(1)} L${coords[1][0].toFixed(1)},${coords[1][1].toFixed(1)}`;
 const clampY=v=>Math.max(minY,Math.min(maxY,v));
 let d=`M${coords[0][0].toFixed(1)},${coords[0][1].toFixed(1)}`;
 for(let i=0;i<coords.length-1;i++){
  const p0=coords[Math.max(0,i-1)],p1=coords[i],p2=coords[i+1],p3=coords[Math.min(coords.length-1,i+2)];
  const cp1x=p1[0]+(p2[0]-p0[0])/6,cp1y=clampY(p1[1]+(p2[1]-p0[1])/6);
  const cp2x=p2[0]-(p3[0]-p1[0])/6,cp2y=clampY(p2[1]-(p3[1]-p1[1])/6);
  d+=` C${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
 }
 return d;
}
function niceAxisScale(values){
 const finite=values.filter(Number.isFinite);
 let rawMin=finite.length?Math.min(0,...finite):0;
 let rawMax=finite.length?Math.max(0,...finite):100;
 if(rawMin===rawMax)rawMax=rawMin+100;
 const rawSpan=Math.max(1,rawMax-rawMin);
 const roughStep=rawSpan/4;
 const pow=Math.pow(10,Math.floor(Math.log10(roughStep)));
 const norm=roughStep/pow;
 const niceNorm=norm<=1?1:norm<=2?2:norm<=2.5?2.5:norm<=5?5:10;
 const step=niceNorm*pow;
 const min=rawMin>=0?0:Math.floor(rawMin/step)*step;
 const max=Math.max(min+step,Math.ceil(rawMax/step)*step);
 const ticks=[];
 for(let v=min;v<=max+step*0.001;v+=step)ticks.push(Math.round(v*100)/100);
 return {min,max,span:max-min,ticks};
}
function renderGridHtml(scale,left,right,top,bottom){
 const y=v=>bottom-(v-scale.min)/scale.span*(bottom-top);
 return scale.ticks.map(value=>{
  const py=y(value),isZero=Math.abs(value)<0.005;
  return '<line x1="'+left+'" x2="'+right+'" y1="'+py.toFixed(1)+'" y2="'+py.toFixed(1)+'" stroke="'+(isZero?'var(--line-strong,#cbd5e1)':'var(--line,#e2e8f0)')+'" stroke-width="'+(isZero?'1.2':'1')+'"'+(isZero?'':' stroke-dasharray="3 3"')+'/><text x="'+(left-10)+'" y="'+(py+4).toFixed(1)+'" text-anchor="end">'+esc(money(value))+'</text>';
 }).join('');
}
function dayLabelText(key,monthly,total){
 if(monthly)return key.slice(5,7)+'/'+key.slice(2,4);
 const parts=String(key).split('-');
 if(parts.length!==3)return key;
 return total<=15?parts[2]+'/'+parts[1]:parts[2];
}
export function rescaleActivityChart(interactive){
 const chart=interactive?.querySelector?.('.activity-chart[data-activity-chart]')||(interactive?.hasAttribute?.('data-activity-chart')?interactive:null);
 const svg=chart?.querySelector?.(':scope > svg');
 if(!chart||!svg)return;
 let data;try{data=JSON.parse(chart.dataset.activityChart||'null');}catch{return;}
 if(!data?.points?.length||!data?.series?.length)return;
 const {left,right,top,bottom,points,series}=data;
 const checkedKeys=series.filter(s=>{
  const cb=interactive.querySelector?.(`[data-activity-toggle="${CSS.escape(s.key)}"]`);
  return !cb||cb.checked;
 }).map(s=>s.key);
 const activeKeys=checkedKeys.length?checkedKeys:series.map(s=>s.key);
 const values=points.flatMap(p=>activeKeys.map(k=>p.raw?.[k])).filter(Number.isFinite);
 const scale=niceAxisScale(values);
 const x=i=>left+(points.length===1?.5:i/(points.length-1))*(right-left);
 const y=v=>bottom-(v-scale.min)/scale.span*(bottom-top);
 const zeroY=y(Math.max(scale.min,Math.min(scale.max,0)));
 const gridGroup=svg.querySelector('[data-activity-grid]');
 if(gridGroup)gridGroup.innerHTML=renderGridHtml(scale,left,right,top,bottom);
 for(const s of series){
  const g=svg.querySelector(`[data-activity-series="${CSS.escape(s.key)}"]`);
  if(!g)continue;
  const segments=[];let segment=[];
  for(let i=0;i<points.length;i++){
   const v=points[i].raw?.[s.key];
   if(Number.isFinite(v))segment.push([v,i]);
   else if(segment.length){segments.push(segment);segment=[];}
  }
  if(segment.length)segments.push(segment);
  const segPaths=g.querySelectorAll('path[data-activity-line]');
  const segAreas=g.querySelectorAll('path[data-activity-area]');
  segments.forEach((items,idx)=>{
   const coords=items.map(([v,i])=>[x(i),y(v)]);
   const curve=smoothCurvePath(coords,top,bottom);
   if(segPaths[idx])segPaths[idx].setAttribute('d',curve);
   if(segAreas[idx]&&coords.length>1){
    segAreas[idx].setAttribute('d',`${curve} L${coords.at(-1)[0].toFixed(1)},${zeroY.toFixed(1)} L${coords[0][0].toFixed(1)},${zeroY.toFixed(1)} Z`);
   }
  });
  for(const circle of g.querySelectorAll('.activity-point')){
   const idx=Number(circle.dataset.pointIndex),v=points[idx]?.raw?.[s.key];
   if(Number.isFinite(v))circle.setAttribute('cy',y(v).toFixed(1));
  }
 }
 chart.dispatchEvent(new CustomEvent('totus:activity-rescaled'));
}
export function activityChartHtml(series,{comparisons=[],largePlot=false}={}){
 const {monthly}=series,points=series.points.map(p=>({...p,balance:Math.round((p.sales-p.fiscal+Number.EPSILON)*100)/100})),keys=[['sales','Ventas e ingresos','#2367d1'],['fiscal','Gastos de actividad','#14815b'],['internal','Gastos internos','#c66b08'],['balance','Ingresos menos gastos','#7c3aed']];
 if(series.includeMargin)keys.push(['margin','Ganancia comercial','#db2777']);
 for(const comparison of comparisons){keys.push([comparison.key,comparison.label,comparison.color]);const own=new Map(comparison.points.map(p=>[p.key,p[comparison.valueKey||'sales']]));for(const point of points)point[comparison.key]=own.has(point.key)?own.get(point.key):0;}
 const values=points.flatMap(p=>keys.map(([key])=>p[key])).filter(Number.isFinite),scale=niceAxisScale(values);
 const left=largePlot?78:92,right=largePlot?886:876,top=largePlot?14:28,bottom=largePlot?266:245,vbH=largePlot?302:290,labelY=largePlot?294:274,x=i=>left+(points.length===1?.5:i/(points.length-1))*(right-left),y=v=>bottom-(v-scale.min)/scale.span*(bottom-top);
 const zeroY=y(Math.max(scale.min,Math.min(scale.max,0)));
 const defs='<defs>'+keys.map(([key,,color])=>`<linearGradient id="actGrad-${esc(key)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${color}" stop-opacity="0.22"/><stop offset="100%" stop-color="${color}" stop-opacity="0.01"/></linearGradient>`).join('')+'</defs>';
 const grid='<g data-activity-grid>'+renderGridHtml(scale,left,right,top,bottom)+'</g>';
 const lines=keys.map(([key,label,color])=>{const segments=[];let segment=[];for(let i=0;i<points.length;i++){if(Number.isFinite(points[i][key]))segment.push([points[i],i]);else if(segment.length){segments.push(segment);segment=[];}}if(segment.length)segments.push(segment);return '<g data-activity-series="'+key+'">'+segments.map(items=>{const coords=items.map(([,i])=>[x(i),y(points[i][key])]);const curve=smoothCurvePath(coords,top,bottom);const area=coords.length>1?`<path data-activity-area fill="url(#actGrad-${esc(key)})" d="${curve} L${coords.at(-1)[0].toFixed(1)},${zeroY.toFixed(1)} L${coords[0][0].toFixed(1)},${zeroY.toFixed(1)} Z"/>`:'';return area+'<path data-activity-line fill="none" stroke="'+color+'" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" d="'+curve+'"/>'+items.map(([p,i])=>'<circle class="activity-point" data-point-index="'+i+'" cx="'+x(i).toFixed(1)+'" cy="'+y(p[key]).toFixed(1)+'" r="'+(points.length>100?1.8:3.2)+'" fill="'+color+'" stroke="var(--panel,#fff)" stroke-width="1.5"><title>'+esc((monthly?p.key:fmtDate(p.key))+' · '+label+': '+money(p[key]))+'</title></circle>').join('');}).join('')+'</g>';}).join('');
 const maxLabels=points.length<=35?points.length:11;
 const step=points.length<=maxLabels?1:Math.ceil((points.length-1)/(maxLabels-1));
 const indexes=[];for(let i=0;i<points.length;i+=step)indexes.push(i);if(indexes.at(-1)!==points.length-1)indexes.push(points.length-1);
 const ticks=points.map((_,i)=>{const px=x(i).toFixed(1);return '<line class="activity-day-tick" x1="'+px+'" x2="'+px+'" y1="'+bottom+'" y2="'+(bottom+4)+'" stroke="var(--line-strong,#cbd5e1)" stroke-width="1"/>';}).join('');
 const labels=indexes.map(i=>'<text class="activity-day-label" x="'+x(i).toFixed(1)+'" y="'+labelY+'" text-anchor="'+(i===0?'start':i===points.length-1?'end':'middle')+'">'+esc(dayLabelText(points[i].key,monthly,points.length))+'</text>').join('');
 const crosshair=`<line class="activity-crosshair" x1="${left}" x2="${left}" y1="${top}" y2="${bottom}" hidden/>`;
 const hitBands=points.map((p,i)=>{const px=x(i),prevX=i>0?x(i-1):left,nextX=i<points.length-1?x(i+1):right;const bandStart=i===0?left:(prevX+px)/2,bandEnd=i===points.length-1?right:(px+nextX)/2;return `<rect class="activity-hit-band" data-point-index="${i}" x="${bandStart.toFixed(1)}" y="${top}" width="${Math.max(4,bandEnd-bandStart).toFixed(1)}" height="${bottom-top}" fill="transparent"/>`;}).join('');
 const payload=esc(JSON.stringify({monthly,left,right,top,bottom,points:points.map((p,i)=>({i,label:monthly?p.key:fmtDate(p.key),xPct:(x(i)/900)*100,raw:Object.fromEntries(keys.map(([key])=>[key,Number.isFinite(p[key])?p[key]:null])),values:Object.fromEntries(keys.map(([key])=>[key,Number.isFinite(p[key])?money(p[key]):'Faltan costes']))})),series:keys.map(([key,label,color])=>({key,label,color}))}));
 const choice=([key,label,color],caption=label)=>'<label><input type="checkbox" aria-label="'+esc(label)+'" data-draft-ignore data-activity-toggle="'+key+'" checked><i style="background:'+color+'"></i><span>'+esc(caption)+'</span></label>';
 const totals=keys.filter(([key])=>!comparisons.some(c=>c.key===key));
 const groups=[...new Set(comparisons.map(c=>c.group).filter(Boolean))];
 const compactLegend=series.includeMargin?'<fieldset class="activity-total-series"><legend>Totales</legend><div>'+totals.map(k=>choice(k)).join('')+'</div></fieldset>'+(groups.length?'<fieldset class="activity-store-series"><legend>Comparar tiendas</legend>'+groups.map(group=>'<div class="activity-store-row"><strong>'+esc(group)+'</strong><div>'+comparisons.filter(c=>c.group===group).map(c=>choice(keys.find(k=>k[0]===c.key),c.valueKey==='margin'?'Ganancia':'Ventas')).join('')+'</div></div>').join('')+'</fieldset>':''):null;
 return '<section class="activity-interactive" aria-label="Series económicas del periodo"><fieldset class="activity-legend"><legend>Mostrar en la gráfica</legend>'+(compactLegend||keys.map(k=>choice(k)).join(''))+'</fieldset><div class="activity-chart" data-activity-chart="'+payload+'"><svg viewBox="0 0 900 '+vbH+'" role="img" aria-label="Evolución de ventas, gastos y resultado de ingresos menos gastos fiscalizables. Consulta los valores en la tabla de detalle.">'+defs+grid+ticks+crosshair+lines+labels+hitBands+'</svg><div class="home-chart-tooltip" role="status" aria-live="polite" hidden></div></div><p class="small muted">'+(monthly?'Agrupado por meses.':'Agrupado por días.')+' La línea morada «Ingresos menos gastos» resta los gastos de actividad registrados como fiscalizables (deducibles según su clasificación) a los ingresos; no es el margen comercial de los productos. Los gastos internos incluyen los impuestos pagados y se muestran aparte. No reducen el beneficio fiscal. Las referencias históricas mensuales aparecen en su fecha registrada.</p><details class="activity-data"><summary>Ver cifras de la gráfica</summary><div class="table-wrap"><table class="data-table"><thead><tr><th>Periodo</th>'+keys.map(([,label])=>'<th class="num">'+esc(label)+'</th>').join('')+'</tr></thead><tbody>'+points.map(p=>'<tr><td>'+esc(monthly?p.key:fmtDate(p.key))+'</td>'+keys.map(([key])=>'<td class="num">'+(Number.isFinite(p[key])?money(p[key]):'Faltan costes')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></details></section>';
}
