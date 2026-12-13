import {esc} from './utils.js?v=a93900361ca21499f07147a76063f8a4ae5b5bb8';

export function tablePagination({label,classes='',controls='',position='',previous,next,compact=false}){
 const button=(name,arrow,{attributes,disabled,ariaLabel=name})=>
  '<button type="button" class="btn secondary" aria-label="'+esc(ariaLabel)+'" '+attributes+(disabled?' disabled':'')+'>'+(compact?arrow:name)+'</button>';
 return '<nav class="totus-table-pagination '+esc(classes)+'" aria-label="'+esc(label)+'">'+controls
  +'<div class="totus-table-pagination-nav">'+button('Anterior','‹',previous)+position+button('Siguiente','›',next)+'</div></nav>';
}
