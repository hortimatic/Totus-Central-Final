import {esc} from './utils.js?v=be626ea0098089bc29a5b5b2c43aeeb2b84b1854';

export function tablePagination({label,classes='',controls='',position='',previous,next,compact=false}){
 const button=(name,arrow,{attributes,disabled})=>
  '<button type="button" class="btn secondary" aria-label="'+name+'" '+attributes+(disabled?' disabled':'')+'>'+(compact?arrow:name)+'</button>';
 return '<nav class="totus-table-pagination '+esc(classes)+'" aria-label="'+esc(label)+'">'+controls
  +'<div class="totus-table-pagination-nav">'+button('Anterior','‹',previous)+position+button('Siguiente','›',next)+'</div></nav>';
}
