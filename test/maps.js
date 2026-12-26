// Controlla ogni mappa senza browser: terra raggiungibile alla partenza e spazio per i punti d'interesse
const fs=require('fs'),path=require('path'),src=f=>fs.readFileSync(path.join(__dirname,'../js/'+f),'utf8');
const{MAPS,terrainOf,unitOf,mapOf}=new Function('document','let S=null;'+src('world.js')+src('geo.js')+src('data.js')+';return{MAPS,terrainOf,unitOf,mapOf}')({documentElement:{dataset:{}}});
const H=Math.sqrt(3)/2;let bad=0;
// geo 0: mappe della prima versione; geo 1: geografia vera, dove si parte nella zona di terra più ampia vicino al centro
for(const k in MAPS)for(const[C,R,geo]of[[34,24,0],[20,34,0],[48,34,1],[28,50,1],[34,34,1]]){const M=mapOf(k,geo);if(geo&&!M.geo)continue;const f=terrainOf(k,7,C,R,geo),U=unitOf(C,R),pos=(c,r)=>[(c+(r&1)*.5-C/2)/U,(r*H-R*H/2)/U],ok=t=>t===0||t===4,at=M.at||[0,0];
 let s=null,bd=9,land=0;for(let r=0;r<R;r++)for(let c=0;c<C;c++){const t=f(c,r);if(ok(t))land++;if(t===0){const[x,y]=pos(c,r),d=Math.hypot(x-at[0],y-at[1]);if(d<bd){bd=d;s=[c,r]}}}
 const seen=new Set([s+'']),q=[s];while(q.length){const[c,r]=q.pop(),o=r&1;for(const[a,b]of[[1,0],[-1,0],[o,-1],[o-1,-1],[o,1],[o-1,1]]){const x=c+a,y=r+b,z=x+','+y;if(x<0||y<0||x>=C||y>=R||seen.has(z)||f(x,y)===2)continue;seen.add(z);q.push([x,y])}}
 const miss=(M.poi||[]).filter(([n,x,y,F])=>{if(geo&&F==='bridge')return false;if(C===20&&Math.abs(x)>.9||geo&&(Math.abs(x)*U>C/2-1||Math.abs(y)*U>R*H/2-1))return false;let m=9;for(let r=0;r<R;r++)for(let c=0;c<C;c++)if(ok(f(c,r))){const p=pos(c,r);m=Math.min(m,Math.hypot(p[0]-x,p[1]-y)*U)}return m>(geo?3.2:1.6)}).map(p=>p[0]);
 if(land<170||seen.size<60||bd*U>(geo?11:2.5)||(M.poi&&miss.length)){bad++;console.log(k,C,R,'terra',land,'collegata',seen.size,'partenza a',(bd*U).toFixed(1),miss.join(', '))}}
console.log(Object.keys(MAPS).length,'mappe,',bad,'da rivedere');process.exit(bad?1:0);
