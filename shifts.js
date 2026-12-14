function shiftList(host,rows) {
  host.innerHTML='<style>.shiftview{max-width:980px;margin:auto;padding:16px;font:15px system-ui}.shiftview header,.shiftview article{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.shiftview label{display:grid;gap:5px;font-size:12px;flex:1}.shiftview input,.shiftview select{background:#82829216;color:inherit;border:1px solid #9994;padding:9px;border-radius:10px;font:inherit;width:100%;min-width:110px;box-sizing:border-box}.shiftview article{padding:13px 0;border-bottom:1px solid #9993}.shiftview article span{flex:1;overflow-wrap:anywhere;min-width:130px}.shiftview small{display:block;opacity:.7;margin-top:3px}.shiftview strong{float:right;font-variant-numeric:tabular-nums}.shiftview h3{margin:28px 0 2px;color:#2ba691}</style><section class="shiftview"><h1>Shifts</h1><header></header><h2></h2><div></div></section>'
  const el=host.querySelector('.shiftview'), filters={}, bar=el.querySelector('header')
  function field(key,title,options,type) {
    const l=document.createElement('label'), f=document.createElement(options?'select':'input')
    l.textContent=title
    if(options) for(const v of options) f.add(new Option(v||'All',v))
    else f.type=type||'search'
    l.append(f);bar.append(l);filters[key]=f;f.oninput=render
  }
  field('text','Search');field('start','From',null,'date');field('end','Until',null,'date')
  for(const key of ['company','task','status','location'])field(key,key[0].toUpperCase()+key.slice(1),['',...new Set(rows.map(r=>r[key]).filter(Boolean).sort())])
  field('group','Group by',['date','month','task','company','location','status'])
  const duration=rs=>{let n=rs.reduce((sum,r)=>sum+r.minutes,0);return Math.floor(n/60)+'h '+n%60+'m'}
  function render(){
    const f=Object.fromEntries(Object.entries(filters).map(([k,v])=>[k,v.value]))
    const matches=rows.filter(r=>(!f.start||r.date>=f.start)&&(!f.end||r.date<=f.end)&&['company','task','location','status'].every(k=>!f[k]||r[k]===f[k])&&Object.values(r).join(' ').toLowerCase().includes(f.text.toLowerCase()))
    const groups=new Map()
    for(const r of matches){const k=f.group==='month'?r.date.slice(0,7):r[f.group]||'Unassigned';if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r)}
    el.querySelector('h2').textContent=matches.length?duration(matches)+' · '+new Set(matches.map(r=>r.date)).size+' days':'No matching shifts'
    const list=el.querySelector('div');list.replaceChildren()
    const add=(parent,tag,text)=>{const a=document.createElement(tag);a.textContent=text;parent.append(a);return a}
    for(const [name,items] of [...groups].sort(([a],[b])=>['date','month'].includes(f.group)?b.localeCompare(a):a.localeCompare(b))){
      add(add(list,'h3',name),'strong',duration(items))
      for(const r of items){const line=add(list,'article','');add(line,'time',r.date);const title=add(line,'span',r.task);add(title,'small',[r.company,r.location,r.status].filter(Boolean).join(' · '));add(line,'b',duration([r]))}
    }
  }
  render()
}
window.showShifts=async()=>{
  if(!await flushSave())return
  lifePage('shifts','Shifts',false)
  const host=document.getElementById('main')
  try {const response=await fetch('/api/shifts');if(!response.ok)throw Error();const rows=await response.json();if(cur==='shifts')shiftList(host,rows)}
  catch { if(cur==='shifts')host.textContent='Unable to load shifts. Try again.' }
}
