// SPDX-License-Identifier: MPL-2.0
// Artistic coefficients, not physical measurements. No dependency on DOM or physics.
export function createElectricity({enabled=false,materials={neutral:100},bindings={},lengthResponse=40,durationResponse=25}={}){
 function percent(n,max=200){
  if(!Number.isInteger(n)||n<0||n>max)throw new RangeError('conductivity');
  return n
 }
 function table(input,validate){
  if(!input||typeof input!=='object'||Array.isArray(input))throw new TypeError('material table');
  const result=Object.create(null);
  for(const [key,value] of Object.entries(input)){
   if(!/^[a-z][a-z0-9_-]{0,47}$/i.test(key))throw new TypeError('material key');
   result[key]=validate(value)
  }
  return Object.freeze(result)
 }
 if(typeof enabled!=='boolean')throw new TypeError('electricity.enabled');
 const values=table(materials,n=>percent(n));
 const roles=table(bindings,key=>{
  if(typeof key!=='string'||!Object.hasOwn(values,key))throw new RangeError('material binding');
  return key
 });
 return Object.freeze({enabled,materials:values,bindings:roles,lengthResponse:percent(lengthResponse,100),durationResponse:percent(durationResponse,100)})
}
// A missing binding is neutral even when a material is named "undefined".
export function coefficient(config, role) {
  const key = config.bindings[role];
  return key === undefined ? 100 : config.materials[key];
}

export function electricalResponse(config, a, b, out = {}) {
  const gain = config.enabled
    ? Math.sqrt(coefficient(config, a) * coefficient(config, b)) / 100
    : 1;
  out.gain = gain;
  out.length = 1 + (gain - 1) * config.lengthResponse / 100;
  out.duration = 1 + (gain - 1) * config.durationResponse / 100;
  return out;
}
