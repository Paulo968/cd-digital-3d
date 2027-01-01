// Sound is opted in by default; only explicit mute changes persist.
export const soundKey='horizonte.sound.v1';
export function createSoundPreference(storage){
 let wanted=true;
 try{wanted=storage?.getItem(soundKey)!=='off'}catch{}
 return {get wanted(){return wanted},set(value){wanted=!!value;try{storage?.setItem(soundKey,wanted?'on':'off')}catch{}return wanted}}
}
export function soundLabel(wanted,audible){return !wanted?'Som desligado':audible?'Som ligado':'Som automático'}
