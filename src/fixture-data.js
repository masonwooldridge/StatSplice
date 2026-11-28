// Authored synthetic fixtures. No real players, NBA records, logos, or scraped data.
// Fixed seed + fixed names make this pool reproducible across runs and versions.
export const DATA_VERSION = 'fixture-v1';
export function rng(seed) { let x = seed >>> 0 || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) / 4294967296; }; }
const first = ['Adrian','Miles','Theo','Julian','Noah','Elias','Cameron','Isaiah','Luca','Dorian','Micah','Jalen'];
const last = ['Vale','Mercer','Holloway','Keene','Ashford','Rowan'];
const archetypes = [
  { role:'Floor general', pos:'PG', pts:17, reb:4, ast:9, stl:1.8, blk:.2, three:1.7, fg:.46, ft:.85, tp:.36, tov:2.4 },
  { role:'Deep-range specialist', pos:'SG', pts:22, reb:4.1, ast:3.8, stl:1.1, blk:.3, three:3.7, fg:.45, ft:.91, tp:.43, tov:2.1 },
  { role:'Two-way wing', pos:'SF', pts:20, reb:6.8, ast:4.1, stl:2.0, blk:.8, three:2, fg:.48, ft:.80, tp:.37, tov:2.0 },
  { role:'Paint protector', pos:'C', pts:14, reb:12.1, ast:1.9, stl:.7, blk:2.5, three:.1, fg:.63, ft:.60, tp:.23, tov:1.8 },
  { role:'Versatile big', pos:'PF', pts:21, reb:9.8, ast:5.9, stl:1.1, blk:1.2, three:1.5, fg:.53, ft:.78, tp:.35, tov:3.0 },
  { role:'Bench spark', pos:'G', pts:10, reb:2.7, ast:2.8, stl:.8, blk:.2, three:1.3, fg:.43, ft:.81, tp:.36, tov:1.4 },
];
const random = rng(820010);
const vary = (base, width=.35) => base * (1 + (random()-.5)*width*2);
export const POOL = Array.from({ length:72 }, (_,i) => {
  const a = archetypes[i%6], games = 48+Math.floor(random()*35);
  const tpa = Math.max(3, Math.round(vary(a.three)*games / a.tp));
  const tpm = Math.round(tpa * Math.min(.50,vary(a.tp,.15)));
  const fta = Math.round(vary(i%6===5 ? 1.1 : 4.8,.55)*games);
  const ftm = Math.round(fta * Math.min(.96,vary(a.ft,.10)));
  const fga = Math.max(tpa+100,Math.round(vary(a.pts)*games/(a.fg*2.25)));
  const fgm = Math.max(tpm,Math.round(fga*Math.min(.72,vary(a.fg,.12))));
  return Object.freeze({id:`dev-${i+1}`, name:`${first[Math.floor(i/6)]} ${last[i%6]}`,
    season:'2024–25', team:'Development League', number: i+1, role:a.role, position:a.pos, games,
    minutes:Math.round(vary(i%6===5 ? 18:32,.16)*games), points:2*fgm+tpm+ftm,
    rebounds:Math.round(vary(a.reb)*games), assists:Math.round(vary(a.ast)*games),
    steals:Math.round(vary(a.stl)*games), blocks:Math.round(vary(a.blk)*games),
    turnovers:Math.round(vary(a.tov)*games), fgm,fga,ftm,fta,tpm,tpa});
});
