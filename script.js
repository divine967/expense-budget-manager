// Expense & Budget Manager - logic (JavaScript)
// Developed by Krishna Kumar Bharti (BCA)
// Scratch se seekhne ke liye: data, calculations aur button actions yahin hain.
// Data browser ke LocalStorage me save hota hai, server ki zaroorat nahi.

function toast(m){let t=document.getElementById('toast');t.textContent=m;t.style.opacity=1;
setTimeout(()=>t.style.opacity=0,2600)}
function downloadCSV(name,rows){let csv=rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n');
let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
a.download=name;a.click();toast('CSV file download ho gayi')}
function barChart(id,labels,vals,color){let c=document.getElementById(id);if(!c)return;
let x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);
let max=Math.max(...vals,1),bw=c.width/(labels.length*1.6);
vals.forEach((v,i)=>{let h=v/max*(c.height-55),px=30+i*(bw*1.6);
x.fillStyle=color||'#4f46e5';x.beginPath();x.roundRect(px,c.height-32-h,bw,h,5);x.fill();
x.fillStyle='#1e293b';x.font='bold 13px Arial';x.fillText(v,px,c.height-38-h);
x.font='12px Arial';x.fillText(labels[i],px,c.height-12);});}

let data=JSON.parse(localStorage.getItem('expPro')||'null')||[
{desc:'Pocket money',amt:3000,type:'inc',cat:'Other',date:Date.now()},
{desc:'Canteen',amt:450,type:'exp',cat:'Food',date:Date.now()},
{desc:'Bus pass',amt:600,type:'exp',cat:'Travel',date:Date.now()},
{desc:'Books',amt:800,type:'exp',cat:'Study',date:Date.now()},
{desc:'Mobile recharge',amt:299,type:'exp',cat:'Recharge',date:Date.now()}];
let budget=+localStorage.getItem('budget')||5000;
function persist(){localStorage.setItem('expPro',JSON.stringify(data))}
function clearDemo(){if(!confirm('Demo entries hat jayengi. Apna data shuru karein?'))return;
 data=[];persist();render();toast('Demo band ho gaya — ab apni entry add karo')}
function loadDemo(){if(!confirm('Demo data wapas layein? Maujooda data demo se badal jayega.'))return;
 localStorage.removeItem('expPro');location.reload()}
function setBudget(){let b=prompt('Monthly budget (Rs.):',budget);
 if(b&&+b>0){budget=+b;localStorage.setItem('budget',budget);render();toast('Budget set ho gaya')}}
function add(){if(!desc.value.trim()||!amt.value||amt.value<=0)return toast('Sahi details bharein');
 data.unshift({desc:desc.value,amt:+amt.value,type:type.value,cat:cat.value,date:Date.now()});
 persist();render();desc.value=amt.value='';toast('Entry add ho gayi')}
function del(i){data.splice(i,1);persist();render()}
function exportCSV(){downloadCSV('expenses.csv',[['Date','Description','Category','Type','Amount'],
 ...data.map(x=>[new Date(x.date).toLocaleDateString('en-IN'),x.desc,x.cat,x.type,x.amt])])}
function render(){
 let inc=data.filter(x=>x.type=='inc').reduce((a,x)=>a+x.amt,0);
 let exp=data.filter(x=>x.type=='exp').reduce((a,x)=>a+x.amt,0);
 let top=data.filter(x=>x.type=='exp').sort((a,b)=>b.amt-a.amt)[0];
 stats.innerHTML=`<div class='stat'><b>Rs.${inc}</b><span>Income</span></div>
 <div class='stat'><b>Rs.${exp}</b><span>Expense</span></div>
 <div class='stat'><b>Rs.${inc-exp}</b><span>Savings</span></div>
 <div class='stat'><b style='font-size:17px'>${top?top.desc+' Rs.'+top.amt:'-'}</b><span>Sabse Bada Kharcha</span></div>`;
 budVal.textContent=budget;
 let pct=Math.min(100,Math.round(exp/budget*100));
 budBar.style.width=pct+'%';budBar.style.background=pct>=90?'#dc2626':pct>=70?'#d97706':'';
 budMsg.innerHTML=exp>budget?'<b style="color:#dc2626">Budget cross ho gaya! Rs.'+(exp-budget)+' zyada kharch.</b>'
 :'Budget ka '+pct+'% use hua, Rs.'+(budget-exp)+' bacha hai.';
 tb.innerHTML=data.map((x,i)=>({x,i})).filter(o=>!fcat.value||o.x.cat===fcat.value)
 .map(o=>`<tr><td>${new Date(o.x.date).toLocaleDateString('en-IN')}</td><td>${o.x.desc}</td>
 <td>${o.x.cat}</td><td style='color:${o.x.type=='inc'?'#16a34a':'#dc2626'};font-weight:700'>
 ${o.x.type=='inc'?'+':'-'} Rs.${o.x.amt}</td>
 <td><button class='red' onclick='del(${o.i})'>X</button></td></tr>`).join('');
 // pie chart
 let cats=['Food','Travel','Study','Recharge','Shopping','Other'];
 let colors=['#4f46e5','#22c55e','#f59e0b','#ef4444','#06b6d4','#a855f7'];
 let vals=cats.map(c=>data.filter(x=>x.type=='exp'&&x.cat==c).reduce((a,x)=>a+x.amt,0));
 let total=vals.reduce((a,b)=>a+b,0)||1,ctx=pie.getContext('2d'),start=-Math.PI/2;
 ctx.clearRect(0,0,300,300);
 vals.forEach((v,i)=>{if(!v)return;let ang=v/total*2*Math.PI;
  ctx.beginPath();ctx.moveTo(150,150);ctx.arc(150,150,130,start,start+ang);
  ctx.closePath();ctx.fillStyle=colors[i];ctx.fill();start+=ang;});
 ctx.beginPath();ctx.arc(150,150,62,0,2*Math.PI);ctx.fillStyle='#fff';ctx.fill();
 ctx.fillStyle='#1e293b';ctx.font='bold 16px Arial';ctx.textAlign='center';
 ctx.fillText('Rs.'+exp,150,146);ctx.font='12px Arial';ctx.fillText('Total Kharcha',150,166);
 legend.innerHTML=cats.map((c,i)=>vals[i]?`<p><span style='display:inline-block;width:14px;height:14px;background:${colors[i]};border-radius:3px'></span>
 <b>${c}</b>: Rs.${vals[i]} (${Math.round(vals[i]/total*100)}%)</p>`:'').join('');}
render();
