import {esc} from './utils.js?v=767319d99276c2b3115fc432d5429e1745556622';

export function tablePagination({label,classes='',controls='',position='',previous,next,compact=false}){
 const button=(name,arrow,{attributes,disabled})=>
  '<button type="button" class="btn secondary" aria-label="'+name+'" '+attributes+(disabled?' disabled':'')+'>'+(compact?arrow:name)+'</button>';
 return '<nav class="totus-table-pagination '+esc(classes)+'" aria-label="'+esc(label)+'">'+controls
  +'<div class="totus-table-pagination-nav">'+button('Anterior','‹',previous)+position+button('Siguiente','›',next)+'</div></nav>';
}
