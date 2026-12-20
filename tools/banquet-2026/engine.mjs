// Each track has personal thresholds and optional group requirements.
export function model(data) {
 const rows=['Realm','Alliance','Solo'].flatMap(track=>data[track].map(row=>({...row,track})))
 const refunds=rows.filter(row=>row.rewards.some(([item])=>item==='Units'))
 function groupOK(o,row){
  if(row.track==='Alliance')return o.eligible&&(o.allA||o.alliance>=row.group)
  return !row.group||o.allR||o.realm>=row.group
 }
 function plan(o){
  const [,price,buy,open]=data.rates[o.type]
  const free=data.rates.reduce((v,r,i)=>v+o['free'+i]*r[3],0)+o.doom*o.rate
  const initial=Math.floor(o.units/price)
  let count=initial,points,back
  // A refund can only finance the next round. Recompute cumulative rewards each pass.
  for(let i=0;i<=refunds.length;i++){
   points=count*(buy+open)+free
   back=0
   for(const row of refunds)if(points>=row.points&&groupOK(o,row))
    for(const [item,n] of row.rewards)if(item==='Units')back+=n
   const next=Math.floor((o.units+back)/price)
   if(!o.reinvest||count===next)break
   count=next
  }
  return {initial,count,points,back,spent:count*price,left:o.units+back-count*price,opens:count+o.doom+o.free0+o.free1+o.free2}
 }
 function extra(o,target){
  let lo=0,hi=Math.ceil(target/(data.rates[o.type][2]+data.rates[o.type][3]))*data.rates[o.type][1]
  while(lo<hi){
   const mid=Math.floor((lo+hi)/2)
   if(plan({...o,units:o.units+mid}).points>=target)hi=mid
   else lo=mid+1
  }
  return lo
 }
 return {rows,groupOK,plan,extra}
}