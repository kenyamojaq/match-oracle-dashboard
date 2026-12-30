const el = id => document.getElementById(id);
const names = ['HOME','DRAW','AWAY'];
const key = 'match-oracle-v1';
let records = [];
try { records = JSON.parse(localStorage.getItem(key) || '[]'); if (!Array.isArray(records)) records = []; } catch { records = []; }
let current = null;
const persist = () => { try { localStorage.setItem(key, JSON.stringify(records)); return true; } catch { el('status').textContent = 'Browser storage unavailable. Export your log before leaving.'; return false; } };
const percent = x => (x * 100).toFixed(1) + '%';
function analyze(odds) {
  const inv = odds.map(x => 1/x);
  const total = inv.reduce((a,b) => a+b,0);
  const market = inv.map(x => x/total);
  const neighbors = DB.map(m => ({r:m.r, d:Math.hypot(Math.log(odds[0]/m.h),Math.log(odds[1]/m.d),Math.log(odds[2]/m.a))})).sort((a,b) => a.d-b.d).slice(0,25);
  const counts = [0,0,0];
  let weight = 0;
  neighbors.forEach(n => { const w = 1/(0.05+n.d); counts[n.r] += w; weight += w; });
  const history = counts.map(x => x/weight);
  const strength = neighbors[0].d > 0.5 ? 0.05 : 0.20;
  const estimate = market.map((p,i) => (1-strength)*p + strength*history[i]);
  return {odds, market, estimate, history, strength, nearest:neighbors[0].d, margin:total-1, pick:estimate.indexOf(Math.max(...estimate))};
}
function renderAnalysis(a) {
  el('out').classList.add('active');
  el('verdict').textContent = 'Estimate · ' + names[a.pick];
  el('bars').replaceChildren();
  el('compare').replaceChildren();
  names.forEach((n,i) => {
    const label = document.createElement('div'); label.className='metric'; label.textContent=n+'  '+percent(a.estimate[i]);
    const bar = document.createElement('div'); bar.className='bar';
    const fill = document.createElement('i'); fill.style.width=percent(a.estimate[i]); bar.append(fill); el('bars').append(label,bar);
    const tr = document.createElement('tr');
    const delta = (a.estimate[i]-a.market[i])*100;
    [n,percent(a.market[i]),percent(a.estimate[i]),(delta>=0?'+':'')+delta.toFixed(1)].forEach(v=>{const td=document.createElement('td');td.textContent=v;tr.append(td);});
    el('compare').append(tr);
  });
  el('method').textContent = 'Market probabilities remove the overround ('+percent(a.margin)+'). The estimate blends '+Math.round((1-a.strength)*100)+'% market probability with '+Math.round(a.strength*100)+'% weighted outcomes from 25 nearby historical odds. Historical split: '+a.history.map(percent).join(' / ')+'. This heuristic has not been validated as a profitable forecasting model.';
}
el('form').addEventListener('submit',e=>{
  e.preventDefault();
  const odds=[0,1,2].map(i=>Number(el('od'+i).value));
  if (odds.some(x=>!Number.isFinite(x)||x<=1||x>1000)) {el('status').textContent='Enter decimal odds above 1.00.';return;}
  current={...analyze(odds), name:el('name').value.trim(), created:Date.now(), result:null};
  renderAnalysis(current); el('save').disabled=false; el('status').textContent='Analysis ready.';
});
el('save').addEventListener('click',()=>{
  if (!current) return;
  records.unshift({...current}); persist(); current=null; el('save').disabled=true; el('status').textContent='Prediction saved to this browser.'; renderLog();
});
function renderLog() {
  el('log').replaceChildren();
  const settled=records.filter(r=>Number.isInteger(r.result)&&r.result>=0&&r.result<3);
  if (!settled.length) el('score').textContent=records.length+' saved · No results entered yet.';
  else {
    const hits=settled.filter(r=>r.pick===r.result).length;
    const loss=(field)=>settled.reduce((s,r)=>s-Math.log(Math.max(r[field][r.result],1e-9)),0)/settled.length;
    el('score').textContent=records.length+' saved · '+settled.length+' settled\nEstimate hit rate: '+percent(hits/settled.length)+'\nLog loss (lower is better): estimate '+loss('estimate').toFixed(3)+' · market '+loss('market').toFixed(3);
  }
  records.forEach((r,idx)=>{
    const row=document.createElement('div');row.className='logrow';
    const title=document.createElement('div');title.textContent=(r.name||'Match')+' · '+r.odds.join(' / ')+' · '+names[r.pick]+' · '+new Date(r.created).toLocaleDateString();
    const select=document.createElement('select');select.setAttribute('aria-label','Match result');
    ['Pending',...names].forEach((n,i)=>{const o=document.createElement('option');o.textContent=n;o.value=i===0?'':String(i-1);select.append(o);});
    select.value=r.result===null?'':String(r.result);
    select.addEventListener('change',()=>{records[idx].result=select.value===''?null:Number(select.value);persist();renderLog();});
    row.append(title,select);el('log').append(row);
  });
}
el('export').addEventListener('click',()=>{
  const safe=x=>{let s=String(x??'');if (/^[=+\-@\t\r]/.test(s)) s="'"+s;return '"'+s.replaceAll('"','""')+'"';};
  const csv=[['Date','Match','Home odds','Draw odds','Away odds','Home estimate','Draw estimate','Away estimate','Pick','Result'],...records.map(r=>[new Date(r.created).toISOString(),r.name,...r.odds,...r.estimate.map(percent),names[r.pick],r.result===null?'':names[r.result]])].map(row=>row.map(safe).join(',')).join('\r\n');
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='match-oracle-results.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
el('clear').addEventListener('click',()=>{if(records.length&&confirm('Delete all predictions saved in this browser?')){records=[];persist();renderLog();}});
renderLog();
