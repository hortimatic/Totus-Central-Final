import {esc} from './utils.js?v=b2a30c3b14e13af4af2b28ca4bd597720b68d33d';

export function tablePagination({label,classes='',controls='',position='',previous,next,compact=false}){
 const button=(name,arrow,{attributes,disabled,ariaLabel=name})=>
  '<button type="button" class="btn secondary" aria-label="'+esc(ariaLabel)+'" '+attributes+(disabled?' disabled':'')+'>'+(compact?arrow:name)+'</button>';
 return '<nav class="totus-table-pagination '+esc(classes)+'" aria-label="'+esc(label)+'">'+controls
  +'<div class="totus-table-pagination-nav">'+button('Anterior','‹',previous)+position+button('Siguiente','›',next)+'</div></nav>';
}
