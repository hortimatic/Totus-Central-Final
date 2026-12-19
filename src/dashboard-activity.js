import {selectReportData,isReportDate} from './report-period.js?v=7c01ab4a7ed31eba7fdb01a689b4d306d61f7bf5';
import {informationalTaxPayments} from './payment-information.js?v=7c01ab4a7ed31eba7fdb01a689b4d306d61f7bf5';
import {closingIncomeAmount,expenseCostAmount} from './calculations.js?v=7c01ab4a7ed31eba7fdb01a689b4d306d61f7bf5';
import {esc,money,fmtDate} from './utils.js?v=7c01ab4a7ed31eba7fdb01a689b4d306d61f7bf5';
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
export function activityChartHtml(series,{comparisons=[],largePlot=false}={}){
 const {monthly}=series,points=series.points.map(p=>({...p,balance:Math.round((p.sales-p.fiscal+Number.EPSILON)*100)/100})),keys=[['sales','Ventas e ingresos','#2367d1'],['fiscal','Gastos de actividad','#14815b'],['internal','Gastos internos','#c66b08'],['balance','Ingresos menos gastos','#7c3aed']];
 if(series.includeMargin)keys.push(['margin','Ganancia comercial','#db2777']);
 for(const comparison of comparisons){keys.push([comparison.key,comparison.label,comparison.color]);const own=new Map(comparison.points.map(p=>[p.key,p[comparison.valueKey||'sales']]));for(const point of points)point[comparison.key]=own.has(point.key)?own.get(point.key):0;}
 const values=points.flatMap(p=>keys.map(([key])=>p[key])).filter(Number.isFinite),min=Math.min(0,...values),max=Math.max(1,...values),span=max-min;
 const left=largePlot?76:92,right=largePlot?890:876,top=largePlot?12:28,bottom=largePlot?276:245,vbH=largePlot?302:290,labelY=largePlot?294:274,x=i=>left+(points.length===1?.5:i/(points.length-1))*(right-left),y=v=>bottom-(v-min)/span*(bottom-top);
 const zeroY=y(Math.max(min,Math.min(max,0)));
 const defs='<defs>'+keys.map(([key,,color])=>`<linearGradient id="actGrad-${esc(key)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${color}" stop-opacity="0.16"/><stop offset="100%" stop-color="${color}" stop-opacity="0.01"/></linearGradient>`).join('')+'</defs>';
 const grid=Array.from({length:5},(_,i)=>{const value=min+span*i/4,py=y(value);return '<line x1="'+left+'" x2="'+right+'" y1="'+py+'" y2="'+py+'" stroke="var(--line,#e3e8ef)" stroke-dasharray="'+(i===0?'none':'3 3')+'"/><text x="'+(left-10)+'" y="'+(py+4)+'" text-anchor="end">'+esc(money(value))+'</text>'}).join('');
 const lines=keys.map(([key,label,color])=>{const segments=[];let segment=[];for(let i=0;i<points.length;i++){if(Number.isFinite(points[i][key]))segment.push([points[i],i]);else if(segment.length){segments.push(segment);segment=[];}}if(segment.length)segments.push(segment);const isPrimary=['sales','fiscal','balance'].includes(key);return '<g data-activity-series="'+key+'">'+segments.map(items=>{const coords=items.map(([,i])=>[x(i),y(points[i][key])]);const curve=smoothCurvePath(coords,top,bottom);const area=isPrimary&&coords.length>1?`<path fill="url(#actGrad-${esc(key)})" d="${curve} L${coords.at(-1)[0].toFixed(1)},${zeroY.toFixed(1)} L${coords[0][0].toFixed(1)},${zeroY.toFixed(1)} Z"/>`:'';return area+'<path fill="none" stroke="'+color+'" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" d="'+curve+'"/>'+items.map(([p,i])=>'<circle class="activity-point" data-point-index="'+i+'" cx="'+x(i).toFixed(1)+'" cy="'+y(p[key]).toFixed(1)+'" r="'+(points.length>100?1.8:3.5)+'" fill="'+color+'" stroke="var(--panel,#fff)" stroke-width="1.5"><title>'+esc((monthly?p.key:fmtDate(p.key))+' · '+label+': '+money(p[key]))+'</title></circle>').join('');}).join('')+'</g>';}).join('');
 const indexes=[...new Set([0,Math.floor((points.length-1)/2),points.length-1])];
 const labels=indexes.map(i=>'<text x="'+x(i)+'" y="'+labelY+'" text-anchor="'+(i===0?'start':i===points.length-1?'end':'middle')+'">'+esc(monthly?points[i].key:fmtDate(points[i].key))+'</text>').join('');
 const crosshair=`<line class="activity-crosshair" x1="${left}" x2="${left}" y1="${top}" y2="${bottom}" hidden/>`;
 const hitBands=points.map((p,i)=>{const px=x(i),prevX=i>0?x(i-1):left,nextX=i<points.length-1?x(i+1):right;const bandStart=i===0?left:(prevX+px)/2,bandEnd=i===points.length-1?right:(px+nextX)/2;return `<rect class="activity-hit-band" data-point-index="${i}" x="${bandStart.toFixed(1)}" y="${top}" width="${Math.max(4,bandEnd-bandStart).toFixed(1)}" height="${bottom-top}" fill="transparent"/>`;}).join('');
 const payload=esc(JSON.stringify({monthly,left,right,points:points.map((p,i)=>({i,label:monthly?p.key:fmtDate(p.key),xPct:(x(i)/900)*100,values:Object.fromEntries(keys.map(([key])=>[key,Number.isFinite(p[key])?money(p[key]):'Faltan costes']))})),series:keys.map(([key,label,color])=>({key,label,color}))}));
 const choice=([key,label,color],caption=label)=>'<label><input type="checkbox" aria-label="'+esc(label)+'" data-draft-ignore data-activity-toggle="'+key+'" checked><i style="background:'+color+'"></i><span>'+esc(caption)+'</span></label>';
 const totals=keys.filter(([key])=>!comparisons.some(c=>c.key===key));
 const groups=[...new Set(comparisons.map(c=>c.group).filter(Boolean))];
 const compactLegend=series.includeMargin?'<fieldset class="activity-total-series"><legend>Totales</legend><div>'+totals.map(k=>choice(k)).join('')+'</div></fieldset>'+(groups.length?'<fieldset class="activity-store-series"><legend>Comparar tiendas</legend>'+groups.map(group=>'<div class="activity-store-row"><strong>'+esc(group)+'</strong><div>'+comparisons.filter(c=>c.group===group).map(c=>choice(keys.find(k=>k[0]===c.key),c.valueKey==='margin'?'Ganancia':'Ventas')).join('')+'</div></div>').join('')+'</fieldset>':''):null;
 return '<section class="activity-interactive" aria-label="Series económicas del periodo"><fieldset class="activity-legend"><legend>Mostrar en la gráfica</legend>'+(compactLegend||keys.map(k=>choice(k)).join(''))+'</fieldset><div class="activity-chart" data-activity-chart="'+payload+'"><svg viewBox="0 0 900 '+vbH+'" role="img" aria-label="Evolución de ventas, gastos y resultado de ingresos menos gastos fiscalizables. Consulta los valores en la tabla de detalle.">'+defs+grid+crosshair+lines+labels+hitBands+'</svg><div class="home-chart-tooltip" role="status" aria-live="polite" hidden></div></div><p class="small muted">'+(monthly?'Agrupado por meses.':'Agrupado por días.')+' La línea morada «Ingresos menos gastos» resta los gastos de actividad registrados como fiscalizables (deducibles según su clasificación) a los ingresos; no es el margen comercial de los productos. Los gastos internos incluyen los impuestos pagados y se muestran aparte. No reducen el beneficio fiscal. Las referencias históricas mensuales aparecen en su fecha registrada.</p><details class="activity-data"><summary>Ver cifras de la gráfica</summary><div class="table-wrap"><table class="data-table"><thead><tr><th>Periodo</th>'+keys.map(([,label])=>'<th class="num">'+esc(label)+'</th>').join('')+'</tr></thead><tbody>'+points.map(p=>'<tr><td>'+esc(monthly?p.key:fmtDate(p.key))+'</td>'+keys.map(([key])=>'<td class="num">'+(Number.isFinite(p[key])?money(p[key]):'Faltan costes')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></details></section>';
}
