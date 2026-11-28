// Shared NBA rank rules, including frozen historical replay support.
import {CATEGORIES,available,value,qualifies} from './nba-stat-rules.js';
export const keys=CATEGORIES.map(c=>c.key);
export function stat(p,key){if(!p.publishedPerGame)return available(p,key)?{value:value(p,key),assignable:true,qualified:qualifies(p,key),precision:'source-totals'}:{value:null,assignable:false,qualified:false,reason:'not recorded'};
 if(['fg','ft','tp'].includes(key))return {value:p.publishedPercentages[key],assignable:false,qualified:false,reason:'attempt totals unverified'};
 const v=key==='threes'?p.threesPerGame:key==='turnovers'?p.turnoversPerGame:p.publishedPerGame[key];return{value:v??null,assignable:typeof v==='number'&&Number.isFinite(v),qualified:typeof v==='number'&&Number.isFinite(v),precision:'published-rounded',reason:v==null?'not recorded or not sourced':null};}
export function score(p,key,pool){const s=stat(p,key);if(!s.assignable)return null;if(!s.qualified)return 0;const peers=pool.map(q=>stat(q,key)).filter(x=>x.assignable&&x.qualified),v=s.value;let rank=peers.length<2?50:100*(peers.filter(x=>x.value<v).length+(peers.filter(x=>x.value===v).length-1)/2)/(peers.length-1);if(key==='turnovers')rank=100-rank;return Math.min(110,Math.max(0,rank*1.1));}
export function assertCompletablePool(pool){if(new Set(pool.map(p=>p.athleteId??p.id)).size!==pool.length)throw Error('Duplicate identity/season');const universal=pool.filter(p=>keys.every(k=>stat(p,k).assignable));if(universal.length<11)throw Error('Need eleven distinct fully assignable offers for ten picks plus one reroll');return universal.length;}
export function nextOffer(deck,cursor,remaining){const skipped=[];for(let i=cursor;i<deck.length;i++){if(remaining.some(k=>stat(deck[i],k).assignable))return{cursor:i,player:deck[i],skipped};skipped.push(deck[i].id);}throw Error('No playable offer');}
// With >=11 universally assignable players, at most ten picks and one discarded
// offer can consume them. They can never be auto-skipped. Every incomplete run
// therefore has a playable offer even after any sequence of valid assignments.
