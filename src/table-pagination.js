import {esc} from './utils.js?v=bd6a685a61b7c3369285fe9c975cc86e5cc72243';

export function tablePagination({label,classes='',controls='',position='',previous,next,compact=false}){
 const button=(name,arrow,{attributes,disabled})=>
  '<button type="button" class="btn secondary" aria-label="'+name+'" '+attributes+(disabled?' disabled':'')+'>'+(compact?arrow:name)+'</button>';
 return '<nav class="totus-table-pagination '+esc(classes)+'" aria-label="'+esc(label)+'">'+controls
  +'<div class="totus-table-pagination-nav">'+button('Anterior','‹',previous)+position+button('Siguiente','›',next)+'</div></nav>';
}
