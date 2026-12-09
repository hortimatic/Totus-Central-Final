export const PIPER_VOICES=[
 {id:'piper:female',label:'👩 Sofía · Chica española natural',model:'es_ES-sharvard-medium',speakerId:1,pitchFactor:1.0},
 {id:'piper:male',label:'👨 David · Chico español natural',model:'es_ES-davefx-medium',speakerId:0,pitchFactor:1.0},
 {id:'piper:claude',label:'👩 Claudia · Chica expresiva (Alta calidad)',model:'es_MX-claude-high',speakerId:0,pitchFactor:1.0},
 {id:'piper:ald',label:'👨 Alejandro · Chico amigable',model:'es_MX-ald-medium',speakerId:0,pitchFactor:1.0},
 {id:'piper:carlos',label:'🧑 Carlos · Chico español ágil',model:'es_ES-carlfm-x_low',speakerId:0,pitchFactor:1.0},
 {id:'piper:mascot-female',label:'🐱 Mascota Femenina · Alegre',model:'es_ES-sharvard-medium',speakerId:1,pitchFactor:1.12},
 {id:'piper:mascot-male',label:'🐶 Mascota Masculina · Alegre',model:'es_ES-davefx-medium',speakerId:0,pitchFactor:1.10},
 {id:'piper:funny-female',label:'🐿 Mascota Traviesa · Femenina graciosa',model:'es_MX-claude-high',speakerId:0,pitchFactor:1.30},
 {id:'piper:funny-male',label:'🐸 Mascota Pícaro · Masculina graciosa',model:'es_ES-carlfm-x_low',speakerId:0,pitchFactor:1.28}
];

const ONNX_WASM='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.27.0/dist/';
let piperMod=null;
const sessions=new Map();

async function getPiper(){
 if(!piperMod){
  piperMod=await import('./vendor/piper/piper-tts-web.js?v=01a0c256a04d23553bf3f81648eb95261bb630b5');
 }
 return piperMod;
}

export function getPiperVoiceSpec(id){
 return PIPER_VOICES.find(v=>v.id===id)||null;
}

export async function speakPiper(text,voiceId='piper:female',onProgress=null){
 const spec=getPiperVoiceSpec(voiceId)||PIPER_VOICES[0];
 const tts=await getPiper();
 let session=sessions.get(spec.model);
 if(!session){
  session=await tts.TtsSession.create({
   voiceId:spec.model,
   progress:p=>{if(typeof onProgress==='function'&&p?.total)onProgress(Math.round((p.loaded/p.total)*100));},
   wasmPaths:{
    onnxWasm:ONNX_WASM,
    piperData:`${tts.WASM_BASE}.data`,
    piperWasm:`${tts.WASM_BASE}.wasm`
   }
  });
  sessions.set(spec.model,session);
 }
 session.speakerId=spec.speakerId;
 const wav=await session.predict(String(text||'').trim());
 return {wav,pitchFactor:spec.pitchFactor};
}

export function playPiperAudio({wav,pitchFactor=1.0},userRate=1.0,onEnded=null,onError=null){
 const url=URL.createObjectURL(wav);
 const audio=new Audio(url);
 const shiftPitch=Math.abs((Number(pitchFactor)||1.0)-1.0)>0.01;
 if('preservesPitch' in audio)audio.preservesPitch=!shiftPitch;
 if('mozPreservesPitch' in audio)audio.mozPreservesPitch=!shiftPitch;
 if('webkitPreservesPitch' in audio)audio.webkitPreservesPitch=!shiftPitch;
 audio.playbackRate=Math.min(1.4,Math.max(0.75,(Number(pitchFactor)||1.0)*(Number(userRate)||1.0)));
 audio.onended=()=>{URL.revokeObjectURL(url);onEnded?.();};
 audio.onerror=()=>{URL.revokeObjectURL(url);onError?.();};
 return audio;
}
