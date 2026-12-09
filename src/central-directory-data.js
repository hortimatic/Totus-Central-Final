// Adapt the existing directory presentation to Central records. This does not
// copy data, create another directory, or require an active website connection.
export const CENTRAL_DIRECTORY_KINDS={clientes:'customers',proveedores:'suppliers',marcas:'brands'};
export function completeConnectedCustomers(liveRows,centralRows,website){
 const rows=[...liveRows],seen=new Set(liveRows.map(row=>String(row.id)));
 for(const row of centralRows){
  const id=String(row.source_id??'');
  if(row.source_website!==website||!/^[1-9]\d{0,14}$/.test(id)||seen.has(id)||String(row.details?.sourceData?.deleted)==='1')continue;
  seen.add(id);
  rows.push({...centralDirectoryRow('clientes',row),id,fromCentralSnapshot:true});
 }
 return rows;
}
export function centralDirectoryRow(kind,row){
 const raw=structuredClone(row.details?.sourceData||{}),originalName=[raw.firstname,raw.lastname].filter(Boolean).join(' ').trim();
 const first=originalName===row.name?raw.firstname:row.name,last=originalName===row.name?raw.lastname:'';
 return {...raw,id:row.id,name:row.name,...(kind==='clientes'?{firstname:first||row.name,lastname:last||''}:{}),
  email:row.email??raw.email??'',phone:row.phone??'',address1:row.address??'',city:row.city??'',postcode:row.postal_code??'',
  province:row.province??'',country:row.country??'',dni:row.tax_id??'',company:row.details?.company??raw.company??'',
  active:row.active===undefined?String(raw.active??'1'):row.active?'1':'0',date_add:row.created_at,date_upd:row.updated_at,
  __native:row,__sourceWebsite:row.source_website||null,__addresses:row.details?.addresses||[]};
}
