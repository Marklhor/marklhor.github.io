// SPDX-License-Identifier: MPL-2.0
import { materialDefaults } from './materials.mjs';
import { createElectricity } from './conductivity.mjs';
const chargeRanges={chargeMs:[300,5000,1350],pressurePercent:[5,100,35],decayMs:[50,1500,350],blastPercent:[10,150,100],glowPercent:[0,150,95],
 residualMs:[0,5000,1500],releasePercent:[0,100,95],transferPercent:[0,50,35],
 wallPercent:[0,100,85],buttonPercent:[0,100,90],contactPercent:[0,100,6],afterglowPercent:[0,150,90],
 strikeThresholdPercent:[0,100,24],strikePercent:[0,150,62],kickPercent:[0,150,80],
 chainLimit:[0,10,4],reachPercent:[100,500,240],delayMs:[40,400,110],
 propagationPercent:[0,100,80],relayPercent:[1,100,35],cooldownMs:[100,3000,850],
 pulseMs:[80,700,295],pulsePercent:[0,150,88],arcPercent:[0,150,90],blastRays:[0,24,9],fanAngle:[15,180,82],fanReachPercent:[50,400,240],fanTrailPercent:[0,100,24],fanStaggerPercent:[0,65,31],fanLightPercent:[0,150,104],fanMs:[100,800,355]};
function chargeOptions({enabled=false,...input}={}){
 if(typeof enabled!=='boolean')throw new TypeError('charge.enabled');
 const out={enabled};
 for(const [k,[lo,hi,base]] of Object.entries(chargeRanges)){
  const n=input[k]===undefined?base:input[k];
  if(!Number.isInteger(n)||n<lo||n>hi)throw new RangeError(k);
  out[k]=n
 }
 return Object.freeze(out)
}
const ranges=Object.freeze({
 intensityPercent:[0,160,105],arcIntensityPercent:[0,160,105],lengthPercent:[30,190,135],obstacleIntensityPercent:[0,160,105],obstacleLengthPercent:[30,190,135],branches:[0,7,3],
 durationMs:[90,650,310],reflectionPercent:[0,150,65],particles:[0,25,8],contactRays:[0,18,10]
});
function createSceneOptions({speedPercent=100,impacts={},charge,electricity}={}){
 const check=(name,value,min,max)=>{
  if(!Number.isInteger(value)||value<min||value>max)throw new RangeError(name);
  return value
 };
 const {enabled=false,style='fusion'}=impacts;
 if(typeof enabled!=='boolean'||!['arc','fusion','arcEdges','arcFusion'].includes(style))throw new TypeError('impacts');
 const options={enabled,style};
 for(const [name,[min,max,initial]] of Object.entries(ranges))
  options[name]=check(name,impacts[name]===undefined?({arcIntensityPercent:options.intensityPercent,obstacleIntensityPercent:options.arcIntensityPercent,obstacleLengthPercent:options.lengthPercent}[name]??initial):impacts[name],min,max);
 return Object.freeze({charge:chargeOptions(charge),electricity:createElectricity(electricity??materialDefaults),speedPercent:check('speedPercent',speedPercent,0,100),impacts:Object.freeze(options)})
}
const personal={enabled:true,style:'arc',intensityPercent:47,lengthPercent:57,branches:0,durationMs:324,reflectionPercent:26,particles:17};
const presets=Object.freeze([
 createSceneOptions({
  speedPercent:56,
  charge:{
   enabled:true,chargeMs:904,blastPercent:137,glowPercent:107,wallPercent:34,
   strikePercent:150,kickPercent:150,reachPercent:500,propagationPercent:100,fanReachPercent:307,
  },
  electricity:{
   enabled:true,
   materials:{...materialDefaults.materials,steel:147},
   bindings:{...materialDefaults.bindings,button:'steel'},
  },
  impacts:{
   enabled:true,style:'fusion',arcIntensityPercent:134,lengthPercent:138,
   obstacleIntensityPercent:42,obstacleLengthPercent:190,branches:1,contactRays:14,
  },
 }),
 ...['arcEdges','arcFusion'].map(style=>createSceneOptions({speedPercent:71,impacts:{...personal,style}})),
 createSceneOptions({impacts:{enabled:true}}),
 createSceneOptions({speedPercent:71,impacts:personal}),
 createSceneOptions({speedPercent:71,impacts:{...personal,style:'fusion'}})
]);
export { chargeRanges, ranges, createSceneOptions, presets };

for (const table of [ranges, chargeRanges]) {
  for (const row of Object.values(table)) Object.freeze(row)
  Object.freeze(table)
}
const playLimits = {
  minOpacity: [0, 1, 0.32],
  calmBoost: [1, 4, 2.4],
  calmSpeed: [0.1, 4, 1.6],
  drag: [0, 100, 1.35],
  recall: [0, 100, 0.055],
  restoreFloor: [0.01, 1, 0.4],
  minReturn: [1, 60000, 618],
  maxReturn: [1, 60000, 2618],
  idleDelay: [0, 60000, (1000 * (1 + Math.sqrt(5))) / 2],
}
export function createPlaySettings(input = {}) {
  const out = {}
  for (const [key, [min, max, base]] of Object.entries(playLimits)) {
    const value = input[key] === undefined ? base : input[key]
    if (!Number.isFinite(value) || value < min || value > max)
      throw new RangeError(key)
    out[key] = value
  }
  if (out.minReturn > out.maxReturn) throw new RangeError('minReturn')
  return Object.freeze(out)
}
export function createProfiles() {
  const saved = presets.slice()
  let index = 0
  return {
    get current() {
      return saved[index]
    },
    // Electrical motion needs both switches. Overload is a separate effect.
    get electric() {
      const { impacts, electricity } = saved[index]
      return impacts.enabled && electricity.enabled
    },
    get defaults() {
      return presets[index]
    },
    save(input) {
      const next = createSceneOptions(input)
      saved[index] = next
      return next
    },
    select(next, speedPercent) {
      if (!Number.isInteger(next) || next < 0 || next >= saved.length)
        throw new RangeError('profile')
      if (speedPercent !== 0)
        saved[index] = createSceneOptions({ ...saved[index], speedPercent })
      index = next
      return speedPercent === 0
        ? createSceneOptions({ ...saved[index], speedPercent: 0 })
        : saved[index]
    },
  }
}
