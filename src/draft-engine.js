// Basketball draft runtime adapted from StatSplice v9 to use fictional data.
import {rng, POOL} from './fixture-data.js';import {keys,stat,score,assertCompletablePool,nextOffer} from './v6-stats.js';
export {POOL};
export const VERSION='synthetic-demo-v1';
export const FINGERPRINT='e6867646b199652be38c009d273bd2f168cb769f45688befbf62c6cb654bbf50';
assertCompletablePool(POOL);
const ids=new Map(POOL.map(p=>[p.id,p]));
export function fresh(seed,mode='hidden'){if(!Number.isInteger(seed)||seed<0||seed>0xffffffff||!['hidden','visible'].includes(mode))throw Error('Invalid candidate run');const r=rng(seed),deck=POOL.map(p=>p.id);for(let i=deck.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}return {version:VERSION,fingerprint:FINGERPRINT,seed,mode,deck,cursor:0,picks:{},rerolled:false,actions:[],skipped:[]};}
export const complete=g=>Object.keys(g.picks).length===10;
export const current=g=>complete(g)?null:ids.get(g.deck[g.cursor]);
export function act(g,a){if(g.version!==VERSION||g.fingerprint!==FINGERPRINT)throw Error('Candidate dataset mismatch');if(complete(g))throw Error('Run complete');let n;if(a?.type==='reroll'){if(g.rerolled)throw Error('Reroll already used');n={...g,rerolled:true};}else if(a?.type==='pick'&&keys.includes(a.key)&&!g.picks[a.key]&&stat(current(g),a.key).assignable){n={...g,picks:{...g.picks,[a.key]:current(g).id}};}else throw Error('Invalid or unavailable pick');n={...n,cursor:g.cursor+1,actions:[...g.actions,a.type==='reroll'?{type:'reroll'}:{type:'pick',key:a.key}]};if(!complete(n)){const remaining=keys.filter(k=>!n.picks[k]),offer=nextOffer(n.deck.map(id=>ids.get(id)),n.cursor,remaining);n={...n,cursor:offer.cursor,skipped:[...g.skipped,...offer.skipped]};}return n;}
export const total=g=>keys.reduce((sum,k)=>sum+(g.picks[k]?score(ids.get(g.picks[k]),k,POOL):0),0)/10;
export const save=g=>({version:VERSION,fingerprint:FINGERPRINT,seed:g.seed,mode:g.mode,actions:g.actions});
export function restore(raw){if(raw?.version!==VERSION||raw.fingerprint!==FINGERPRINT||!Array.isArray(raw.actions)||raw.actions.length>11)throw Error('Invalid or outdated candidate run');return raw.actions.reduce(act,fresh(raw.seed,raw.mode));}
export function display(p,key){const s=stat(p,key);if(!s.assignable)return 'Unavailable';if(s.value===null)return '—';return ['fg','ft','tp'].includes(key)?(100*s.value).toFixed(1)+'%':s.value.toFixed(1);}
