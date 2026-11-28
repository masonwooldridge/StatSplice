// Pure NBA stat primitives, extracted unchanged from game.js.
export const MODES={hidden:'Blind Draft',visible:'Open Book'};
export const LEGACY_CATEGORIES=[
 {key:'points',label:'Points',abbr:'PTS',unit:'per game'}, {key:'rebounds',label:'Rebounds',abbr:'REB',unit:'per game'},
 {key:'assists',label:'Assists',abbr:'AST',unit:'per game'}, {key:'steals',label:'Steals',abbr:'STL',unit:'per game'},
 {key:'blocks',label:'Blocks',abbr:'BLK',unit:'per game'}, {key:'threes',label:'Made threes',abbr:'3PM',unit:'per game'},
 {key:'fg',label:'Field goal %',abbr:'FG%',unit:'250+ attempts'}, {key:'ft',label:'Free throw %',abbr:'FT%',unit:'100+ attempts'},
 {key:'tp',label:'Three-point %',abbr:'3P%',unit:'100+ attempts'}, {key:'ratio',label:'Assist / turnover',abbr:'AST/TO',unit:'100+ AST · 50+ TO'},
];
export const CATEGORIES=[...LEGACY_CATEGORIES.slice(0,9),{key:'turnovers',label:'Turnovers',abbr:'TO',unit:'per game · lower is better'}];
const finite=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0;
export const scale=p=>p.history?p.scheduleScale:1;
export const baseEligible=p=>p.games>=Math.ceil(40*scale(p))&&(p.minutesLowerBound??p.minutes)>=600*scale(p);
const required=key=>({fg:['fgm','fga'],ft:['ftm','fta'],tp:['tpm','tpa'],ratio:['assists','turnovers'],threes:['tpm']}[key]||[key]);
export const available=(p,key)=>!!p&&finite(p.games)&&p.games>0&&required(key).every(k=>finite(p[k]));
export function categoryUnit(p,key){const s=p?scale(p):1;if(key==='fg')return `${Math.ceil(250*s)}+ attempts`;if(key==='ft'||key==='tp')return `${Math.ceil(100*s)}+ attempts`;if(key==='ratio')return `${Math.ceil(100*s)}+ AST · ${Math.ceil(50*s)}+ TO`;return key==='turnovers'?'per game · lower is better':'per game';}
export function qualifies(p,key){
 if(!baseEligible(p)||!available(p,key))return false;const s=scale(p);
 if(key==='fg')return p.fga>=Math.ceil(250*s);
 if(key==='ft')return p.fta>=Math.ceil(100*s);
 if(key==='tp')return p.tpa>=Math.ceil(100*s);
 if(key==='ratio')return p.assists>=Math.ceil(100*s)&&p.turnovers>=Math.ceil(50*s);
 return true;
}
export function value(p,key){
 if(!available(p,key))return null;
 if(key==='fg')return p.fga?p.fgm/p.fga:null;
 if(key==='ft')return p.fta?p.ftm/p.fta:null;
 if(key==='tp')return p.tpa?p.tpm/p.tpa:null;
 if(key==='ratio')return p.turnovers?p.assists/p.turnovers:null;
 return (key==='threes'?p.tpm:p[key])/p.games;
}
export function format(p,key){const v=value(p,key);if(v===null)return available(p,key)?'—':'N/A';return ['fg','ft','tp'].includes(key)?(v*100).toFixed(1)+'%':v.toFixed(key==='ratio'?2:1);}
export function sample(p,key){if(!available(p,key))return 'Not recorded';if(key==='fg')return `${p.fgm} / ${p.fga} FG`;if(key==='ft')return `${p.ftm} / ${p.fta} FT`;if(key==='tp')return `${p.tpm} / ${p.tpa} 3P`;if(key==='ratio')return `${p.assists} AST / ${p.turnovers} TO`;return `${p.games} games`;}
