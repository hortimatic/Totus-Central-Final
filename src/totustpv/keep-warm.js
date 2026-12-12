/** Keeps the TPV edge function warm while a till is open and visible.
 * An idle instance is shut down by the platform; the first request that lands
 * on a fresh one pays its start-up (context, checks) in front of the cashier.
 * One cheap read at a time, never while the cashier is working, never in a
 * hidden tab, and everything stops with the workspace.
 *  - active(): the till is still mounted for this operator; false ends the loop.
 *  - canRun(): the till is idle and visible right now; false only skips a beat. */
export function createKeepWarm({ping,active,canRun,interval=45000}){
 let timer=null,running=false,epoch=0;
 const cancel=()=>{clearTimeout(timer);timer=null;};
 function stop(){epoch++;cancel();}
 function update(){
  if(timer||running)return;
  if(!active())return;
  timer=setTimeout(tick,interval);
 }
 async function tick(){
  timer=null;
  if(!active())return;
  if(!canRun()){update();return;}
  const run=epoch;running=true;
  try{await ping();}catch{/* a failed warm-up must never reach the cashier */}
  finally{running=false;if(run===epoch)update();}
 }
 return {update,stop};
}
