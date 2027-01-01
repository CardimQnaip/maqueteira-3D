{
let ctx=null;const calm=matchMedia("(prefers-reduced-motion: reduce)");
const W=1000,H=625; 
const P=(x,y,z=0)=>[405+(x-y)*33.8,170+(x+y)*16.8-z];
function poly(points,fill,stroke,line=1){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke()}}
const path3=(points,fill,stroke,line)=>poly(points.map(p=>P(...p)),fill,stroke,line);
function line3(a,b,color,width=1){const p=P(...a),q=P(...b);ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(...q);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
function shade(hex,m){if(!/^#[0-9a-fA-F]{6}$/.test(hex))return hex;return "#"+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*m))).toString(16).padStart(2,"0")).join("")}
function block(x,y,z,w,d,h,c,edges=true){const col=edges?"#0a192340":null;path3([[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]],shade(c,.75),col);path3([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]],shade(c,.55),col);path3([[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]],c,col)}
function ellipse(x,y,z,rx,ry,color){const a=P(x,y,z);ctx.beginPath();ctx.ellipse(a[0],a[1],rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()}
function wallY(y,x,z,w,h,fill,stroke){path3([[x,y,z],[x+w,y,z],[x+w,y,z+h],[x,y,z+h]],fill,stroke)}
function wallX(x,y,z,d,h,fill,stroke){path3([[x,y,z],[x,y+d,z],[x,y+d,z+h],[x,y,z+h]],fill,stroke)}
function plant(x,y,z=0,size=1){ellipse(x,y,z,14*size,5*size,"#0005");block(x-.22*size,y-.22*size,z,.44*size,.44*size,15*size,"#788d89");const a=P(x,y,z+15*size);ctx.strokeStyle="#487b58";ctx.lineWidth=2*size;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(a[0]+1,a[1]-22*size);ctx.stroke();for(let k=0;k<7;k++){const ang=k*2.4;ctx.save();ctx.translate(a[0]+Math.cos(ang)*9*size,a[1]-14*size+Math.sin(ang)*6*size);ctx.rotate(ang);ctx.fillStyle=["#367b58","#55a471","#78b981"][k%3];ctx.beginPath();ctx.ellipse(0,0,10*size,4.7*size,0,0,Math.PI*2);ctx.fill();ctx.restore()}}
function monitor(x,y,z,style,session,time){const live=session?.fresh&&session.status!=="offline";const active=live&&["working","waiting","shell"].includes(session.status);const light=active?(session.status==="waiting"?"#f4bf74":style.accent):live?"#7894a0":"#213d48";block(x-.17,y-.12,z,.34,.24,3,"#879b9d");block(x-.045,y-.03,z+3,.09,.08,10,"#647c85");block(x-.62,y-.08,z+12,1.24,.16,30,"#162933");
wallY(y+.081,x-.54,z+15,1.08,24,light,"#769398");
if(active){for(let i=0;i<3;i++){const pulse=0.35+0.15*Math.sin(time/270+i);wallY(y+.086,x-.46,z+17+i*6,.53+(i%2)*.25,2,"rgba(10,45,48,"+pulse+")");}}
if(!live){wallY(y+.086,x-.46,z+35,.60,1,"#42616a");}
}
function chair(x,y,style){ellipse(x,y,1,15,6,"#08151c88");for(let j=0;j<5;j++){const a=j*Math.PI*2/5;line3([x,y,6],[x+.34*Math.cos(a),y+.34*Math.sin(a),2],"#70828b",2)}block(x-.05,y-.05,5,.1,.1,13,"#7d8e92");block(x-.32,y-.31,18,.64,.63,5,style.seat||"#2a3e49");block(x-.33,y+.21,22,.66,.16,23,style.seatBack||"#344c59");block(x-.39,y-.22,25,.08,.45,3,"#60737b");block(x+.31,y-.22,25,.08,.45,3,"#60737b")}
function person(x,y,style,session,time){const col=session.status==="waiting"?"#eeb76d":style.accent;const pos=P(x,y,49+(session.status==="working"?Math.sin(time/230)*.8:0));ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(pos[0]-9,pos[1]+6,18,21,5);ctx.fill();ctx.fillStyle="#e1b69a";ctx.beginPath();ctx.arc(pos[0],pos[1]-1,9,0,Math.PI*2);ctx.fill();ctx.fillStyle="#23333a";ctx.beginPath();ctx.arc(pos[0],pos[1]-3,9,Math.PI,2*Math.PI);ctx.fill();if(session.status==="working"){ctx.strokeStyle=col;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(pos[0]-6,pos[1]+17);ctx.lineTo(pos[0]-17,pos[1]+21+2*Math.sin(time/100));ctx.moveTo(pos[0]+6,pos[1]+17);ctx.lineTo(pos[0]+14,pos[1]+21-2*Math.sin(time/120));ctx.stroke()}}
function planningPaper(x,y,z,scale=1){
 const w=.48*scale,d=.34*scale;
 block(x,y,z,w,d,1.3,"#dce9e1");
 for(let i=1;i<4;i++)line3([x+.045*scale,y+i*d/4,z+1.5],[x+w-.035*scale,y+i*d/4,z+1.5],"#84a9a2",.6);
 for(let j=1;j<4;j++)line3([x+j*w/4,y+.035*scale,z+1.5],[x+j*w/4,y+d-.03*scale,z+1.5],"#84a9a2",.55);
 line3([x+.025*scale,y+.04*scale,z+1.5],[x+w-.025*scale,y+.04*scale,z+1.5],"#309675",1.6);
}
function cantoReuniao(s){
 // An open consultation corner. The eight functional desks remain in place.
 const x=3.25,y=8.05;
 ellipse(x+1.35,y+.47,0,46,12,"#06131b55");
 block(x,y,1,2.72,.91,5,"#657a76");
 block(x+.05,y+.05,6,2.62,.81,10,"#3c8277");
 block(x+.04,y+.66,16,2.66,.21,18,"#326b63");
 block(x+.03,y+.12,16,.18,.61,10,"#326b63");
 block(x+2.5,y+.12,16,.18,.61,10,"#326b63");
 for(let i=0;i<3;i++)block(x+.25+i*.75,y+.12,16,.68,.47,4,shade(s.seat,1.18));
 const tx=6.51,ty=8.26;
 ellipse(tx+.77,ty+.34,0,28,9,"#07182066");
 block(tx+.17,ty+.13,1,.12,.12,22,"#718b8d");
 block(tx+1.25,ty+.13,1,.12,.12,22,"#718b8d");
 block(tx+.08,ty+.04,22,1.38,.66,4,shade(s.wood,1.18));
 planningPaper(tx+.25,ty+.14,26,1.25);
 block(tx+1.0,ty+.2,26,.24,.18,7,"#c9dad4");
 ellipse(tx+1.12,ty+.29,33,4,2,"#6b9b90");
}
function techTag(x,y,z,color="#a9dce4"){block(x,y,z,.48,.31,5,color);block(x+.055,y+.045,z+5,.13,.13,1,"#254c65");line3([x+.23,y+.1,z+5.1],[x+.41,y+.1,z+5.1],"#315572",1);}
function bancada(s){
 const x=3.05,y=8.02;
 ellipse(x+2.4,y+.48,0,83,15,"#071a2b65");
 for(const a of [x+.22,x+2.22,x+4.45]){block(a,y+.1,1,.17,.16,25,"#657b91");block(a,y+.69,1,.17,.16,25,"#657b91");}
 block(x,y,25,4.8,.93,5,shade(s.wood,1.26));
 line3([x,y+.93,26],[x+4.8,y+.93,26],s.accent,2);
 // Router prototype (unlit) and two example asset tags.
 block(x+.3,y+.19,30,1.14,.53,11,"#192e46");
 for(const a of [x+.39,x+1.34])line3([a,y+.25,41],[a,y+.25,61],"#8295ad",2.4);
 for(let i=0;i<3;i++)block(x+.49+i*.24,y+.67,35,.09,.04,2,"#58778a");
 techTag(x+1.59,y+.49,30);techTag(x+2.18,y+.49,30,"#8ba5ca");
 // A diagram on a tabletop demo panel; never represents a live monitored asset.
 block(x+2.85,y+.09,30,1.62,.15,30,"#152a3e");
 wallY(y+.245,x+2.94,33,1.44,24,"#0e2036","#4e7997");
 const [px,py]=P(x+3.66,y+.249,45);ctx.save();ctx.transform(1,16.8/33.8,0,1,px,py);
 ctx.strokeStyle="#5dadd1";ctx.lineWidth=.65;for(const rad of [4,8,12]){ctx.beginPath();ctx.ellipse(0,0,rad,rad*.7,0,0,Math.PI*2);ctx.stroke()}
 ctx.beginPath();ctx.moveTo(-12,0);ctx.lineTo(12,0);ctx.moveTo(0,-9);ctx.lineTo(0,9);ctx.stroke();ctx.restore();
 block(x+3.34,y+.31,30,.55,.31,3,"#668299");
}
function parcel(x,y,z,w,d,h,c){
 block(x,y,z,w,d,h,c);block(x+w*.39,y,z+h,w*.19,d,1.1,"#e8d7bf");
 wallY(y+d+.008,x+w*.12,z+h*.35,w*.28,h*.24,"#ece1cc");
}
function desk(d,style,session,time){const {x,y}=d,w=2.25,dep=1.15;ellipse(x+w/2,y+.7,1,44,15,"#06131b55");
for(const l of [[x+.12,y+.14],[x+w-.24,y+.14],[x+.12,y+dep-.21],[x+w-.24,y+dep-.21]])block(l[0],l[1],1,.13,.13,40,"#536b73");
block(x+.05,y+.07,39,w-.1,dep-.13,7,style.wood);block(x,y,45,w,dep,5,shade(style.wood,1.19));line3([x+.04,y+dep,45],[x+w-.04,y+dep,45],style.accent,2.2);
block(x+.12,y+.15,3,.38,.55,29,"#30434a");block(x+.18,y+.72,49,.27,.21,5,"#7e9192");plant(x+2.02,y+.23,50,.4);
monitor(x+1.10,y+.28,50,style,session,time);block(x+.69,y+.64,50,.82,.37,2.5,"#263c42");for(let k=0;k<4;k++)line3([x+.75,y+.69+k*.07,53],[x+1.43,y+.69+k*.07,53],"#75918e",.55);block(x+1.61,y+.71,50,.18,.29,2,"#263c42");if(style.papel)planningPaper(x+1.86,y+.63,50,.65);if(style.tech&&d.i%2)techTag(x+1.89,y+.65,50,"#a9dce4");if(style.commercial&&d.i%2===0){block(x+1.87,y+.63,50,.35,.36,3,"#deb579");line3([x+1.91,y+.68,53.1],[x+2.16,y+.68,53.1],"#7c694c",1);}if(style.operations&&d.i%2===0){block(x+1.86,y+.65,50,.36,.31,3,"#bca9cb");line3([x+1.91,y+.71,53.1],[x+2.17,y+.71,53.1],"#69587e",.9);}chair(x+1.09,y+1.44,style);
if(session?.person)person(x+1.09,y+1.44,style,session,time);
}
function wallText(x,z,text,font,color,align="center",max){const [px,py]=P(x,.09,z);ctx.save();ctx.transform(1,16.8/33.8,0,1,px,py);ctx.font=font;ctx.textAlign=align;ctx.fillStyle=color;ctx.fillText(text,0,0,max||1e4);ctx.restore()}
function cone(x,y,z0,r0,z1,r1,color){const a=P(x,y,z0),b=P(x,y,z1),k=47.8,q=.497,g=ctx.createLinearGradient(a[0]-r1*k,0,a[0]+r1*k,0);
  g.addColorStop(0,shade(color,.95));g.addColorStop(.35,shade(color,1.15));g.addColorStop(1,shade(color,.5));
  ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(a[0],a[1],r0*k,r0*k*q,0,0,Math.PI);ctx.lineTo(b[0]-r1*k,b[1]);ctx.ellipse(b[0],b[1],r1*k,r1*k*q,0,Math.PI,0,true);ctx.closePath();ctx.fill();
  ellipse(x,y,z1,r1*k,r1*k*q,shade(color,1.25));ellipse(x,y,z1,r1*k*.86,r1*k*q*.86,shade(color,.6))}
function ring(x,y,r,color,w=2,dash=[]){const a=P(x,y,2);ctx.save();ctx.setLineDash(dash);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.ellipse(a[0],a[1],r*47.8,r*23.76,0,0,Math.PI*2);ctx.stroke();ctx.restore()}
function sofa(x,y,w,c){ellipse(x+w/2,y+.5,0,w*17,12,"#06131b55");block(x,y,1,w,.95,14,c);block(x,y+.72,14,w,.23,17,shade(c,.85));block(x,y,14,.2,.75,10,shade(c,.85));block(x+w-.2,y,14,.2,.75,10,shade(c,.85));const n=Math.max(1,Math.round((w-.4)/.8));for(let i=0;i<n;i++)block(x+.22+i*(w-.44)/n,y+.06,15,(w-.5)/n,.62,4,shade(c,1.25))}
function windows(){for(let i=0;i<3;i++){const y=.55+i*2.65;wallX(.035,y,34,2.36,76,"#15204a","#7f83c9");wallX(.04,y+.04,36,2.28,72,"#1c617777");for(let k=1;k<5;k++){const yy=y+.08+k*.44,ht=10+((i*11+k*13)%38);wallX(.046,yy,37,.23,ht,"#193849");for(let j=0;j<3;j++)wallX(.05,yy+.04,40+j*7,.045,2,"#80bfc3")}line3([.06,y+1.18,34],[.06,y+1.18,110],"#83a8af",1.8);line3([.06,y,34],[.06,y+2.36,34],"#9bacaf",3)}}
function mapWall(s,time){ /* painel de rastreamento com ruas, área e tags de exemplo */
  wallX(.03,.7,28,7.8,88,"#0a1c30","#5caed5");wallX(.04,.85,31,7.5,82,"#0d2742");
  for(let i=1;i<10;i++)line3([.05,.85+i*.75,31],[.05,.85+i*.75,113],"#1d4a6a",.8);for(let i=1;i<6;i++)line3([.05,.85,31+i*13.6],[.05,8.35,31+i*13.6],"#1d4a6a",.8);
  for(const [a,b,c,d] of [[.85,52,8.35,66],[2.4,31,3.1,113],[5.6,31,5.1,113],[.85,96,8.35,88]])line3([.05,a,b],[.05,c,d],"#3a7fa8",4);
  const c=P(.05,4.1,74);ctx.save();ctx.transform(1,-16.8/33.8,0,1,c[0],c[1]);for(const r of [12,24,36]){ctx.strokeStyle=s.accent+(r===36?"":"88");ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.stroke()}
  const a=calm.matches?.6:time/1400;ctx.fillStyle=s.accent+"44";ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,36,a,a+.7);ctx.fill();ctx.restore();
  for(const [y,z,q] of [[3.5,82,"#7de7d6"],[4.7,64,"#7de7d6"],[4.2,96,"#7de7d6"],[7.2,58,"#ffb176"]]){const p=P(.05,y,z);ctx.fillStyle=q;ctx.beginPath();ctx.arc(p[0],p[1],4.5,0,7);ctx.fill();ctx.fillStyle="#0d2742";ctx.beginPath();ctx.arc(p[0],p[1],1.7,0,7);ctx.fill()}
}
function goalWall(s){ /* placar de metas: barras de exemplo, sem valores */
  wallX(.03,.7,28,7.8,88,"#1a2230","#b99a68");wallX(.04,.85,31,7.5,82,"#1d2c3f");
  [26,38,34,50,58,70].forEach((h,i)=>{wallX(.05,7.35-i*1.15,34,.75,h,i===5?s.accent:shade(s.accent,.45+i*.07));wallX(.055,7.35-i*1.15,34+h-3,.75,3,"#fff0d0")});
  ctx.save();ctx.setLineDash([6,5]);line3([.06,.95,92],[.06,8.25,92],"#ffe3ae",2);ctx.restore();
  const p=P(.06,1.95,108);ctx.fillStyle="#ffd76e";ctx.beginPath();for(let i=0;i<10;i++){const r=i%2?4:9,a=i*Math.PI/5-Math.PI/2;ctx.lineTo(p[0]+r*Math.cos(a),p[1]+r*Math.sin(a))}ctx.fill();
}
function stripeWall(s){for(let i=0;i<4;i++)wallX(.03,.4,58+i*17,8.6,9,["#e9b4ea","#b98ad0","#8568a8","#5d4a80"][i])}
function entryWall(){ /* fachada de vidro com a porta da rua */
  wallX(.03,.5,2,8.3,112,"#0d2f3d","#7f83c9");for(let k=0;k<14;k++){const h=22+(k*29)%52;wallX(.035,.6+k*.58,3,.5,h,"#15465680");wallX(.04,.75+k*.58,h-8,.12,3,"#ffd08a99")}
  for(let i=0;i<=5;i++)line3([.05,.5+i*1.66,2],[.05,.5+i*1.66,114],"#83a8af",2.4);
  wallX(.05,3.85,2,1.62,88,"#2a7f8c99","#9dfbe7");line3([.06,4.66,2],[.06,4.66,90],"#9dfbe7",2);line3([.06,4.5,38],[.06,4.5,56],"#ffd08a",3);line3([.06,4.82,38],[.06,4.82,56],"#ffd08a",3);
}
const MOVEIS={
  consultoria:s=>[[99,()=>cantoReuniao(s)]],
  tecnologia:(s,time)=>[[13.2,()=>{ /* torre do roteador com área de cobertura */
      const x=11.1,y=5,w=calm.matches?.5:(time/2600)%1;ellipse(x,y,2,2.05*47.8,2.05*23.76,s.accent+"1c");ring(x,y,2.05,s.accent,2.4);ring(x,y,1.35,s.accent+"99",1.6,[5,5]);ring(x,y,.5+w*1.5,s.accent+"66",2);
      cone(x,y,2,.6,12,.52,"#5b7690");cone(x,y,12,.09,92,.07,"#9db6c9");for(const z of [44,64,84]){block(x-.42,y-.05,z,.84,.1,3,"#b9cfdd")}
      block(x-.3,y-.22,24,.6,.44,16,"#1c3550");for(let i=0;i<3;i++)wallY(y+.23,x-.2+i*.16,30,.08,3,s.accent);const p=P(x,y,98);ctx.fillStyle="#ff9d7a";ctx.beginPath();ctx.arc(p[0],p[1],4.5,0,7);ctx.fill();
      techTag(x-1.2,y+.75,2);techTag(x+.7,y+1.05,2,"#8ba5ca")}],
    [99,()=>bancada(s)],
    [21,()=>{for(let i=0;i<2;i++){const x=9.1+i*1.15,y=8;block(x,y,0,1,.95,62,"#22384f");for(let j=0;j<5;j++){wallY(y+.96,x+.1,8+j*11,.8,7,"#0e2036");wallY(y+.97,x+.18,10+j*11,.1,3,s.accent);wallY(y+.97,x+.36,10+j*11,.3,3,"#3f7194")}}}]],
  comercial:s=>[[12.6,()=>{ /* funil gigante no centro */
      const x=8.1,y=5.8;ellipse(x,y,0,90,45,"#07101a66");cone(x,y,1,1.5,7,1.42,"#5a4a3a");ring(x,y,1.62,s.accent,2);cone(x,y,7,.2,24,.2,"#efbd70");
      [["#efbd70",.32,.55],["#c99a6a",.62,.88],["#7fa6b8",.95,1.22],["#a9c4d4",1.3,1.6]].forEach(([c,a,b],i)=>cone(x,y,26+i*24,a,46+i*24,b,c))}],
    [99,()=>{sofa(1.2,7.75,2.9,"#8a6a45")}],
    [98,()=>{const x=10.9,y=8.3;ellipse(x,y,0,52,22,"#07101a55");cone(x,y,0,.35,24,.12,"#6d7b85");cone(x,y,24,.95,28,.95,s.wood);for(let i=0;i<3;i++)block(x-.55+i*.42,y-.2+(i%2)*.25,29,.3,.22,1.5,["#f5e4c8","#e9c37e","#9eaeaf"][i])}],
    [97,()=>{const x=6.2,y=8.35;block(x,y,0,.95,.6,26,"#4a5d70");cone(x+.48,y+.3,26,.12,31,.05,"#c9932f");cone(x+.48,y+.3,31,.05,44,.22,"#ffd76e")}]],
  estoque:s=>[...[0,1,2].map(i=>[2.6+i*2.1,()=>{ /* estantes do estoque */
      const x=.4,y=2.1+i*2.15,B=["#c7a07c","#b9a4c8","#d6bd93","#a98f7a","#cbb2d8"];for(const [a,b] of [[0,0],[1.15,0],[0,1.9],[1.15,1.9]])block(x+a,y+b,0,.09,.09,88,"#8d8aa0");
      for(let l=0;l<4;l++){block(x,y,4+l*26,1.24,1.99,3,"#6c6886");if(l<3)for(let k=0;k<3;k++)parcel(x+.18,y+.08+k*.63,7+l*26,.88,.55,11+((i+l+k)*7)%9,B[(i*2+l+k)%5])}}]),
    [99,()=>{ /* esteira de expedição */
      const x=3,y=8.05,w=8.6;ellipse(x+w/2,y+.5,0,150,16,"#11142655");for(let i=0;i<6;i++)block(x+.2+i*1.62,y+.1,0,.14,.7,20,"#6d6a84");block(x,y,20,w,.9,6,"#4a4660");for(let i=0;i<22;i++)line3([x+.2+i*.39,y+.06,26.5],[x+.2+i*.39,y+.84,26.5],"#8d88a8",2);line3([x,y+.9,23],[x+w,y+.9,23],s.accent,2.4);
      [[.5,.9,16],[2.3,.7,12],[3.9,1.05,19],[6.1,.75,13],[7.3,.85,16]].forEach(([a,b,h],i)=>parcel(x+a,y+.16,27,b,.58,h,["#d6bd93","#b9a4c8","#c7a07c","#cbb2d8","#d6bd93"][i]))}],
    [17.5,()=>{ /* palete e carrinho */
      const x=10.6,y=5.1;block(x,y,0,2,1.7,5,"#8a6a4a");for(let l=0;l<2;l++)for(let a=0;a<2;a++)for(let b=0;b<2;b++)if(l<1||a+b<2)parcel(x+.08+a*.95,y+.06+b*.8,5+l*17,.88,.74,16,["#d6bd93","#c7a07c","#b9a4c8"][(l+a+b)%3])}]]
};
MOVEIS.galpao=s=>MOVEIS.estoque(s).slice(0,4);
MOVEIS.loja=s=>[...MOVEIS.estoque(s).slice(0,3),[99,()=>{ /* balcão com caixa */
  const x=3,y=8.1;ellipse(x+2.2,y+.5,0,80,15,"#07101a55");block(x,y,0,4.4,.8,32,shade(s.wood,.8));block(x-.08,y-.05,32,4.56,.92,4,shade(s.wood,1.2));line3([x,y+.81,5],[x+4.4,y+.81,5],s.accent,2.4);block(x+.5,y+.2,36,.8,.4,14,"#162933");for(let i=0;i<3;i++)block(x+2.2+i*.6,y+.2,36,.4,.35,12+i*3,["#efbd70","#b9a4c8","#7fa6b8"][i])}]];
MOVEIS.consultorio=s=>[[99,()=>sofa(1.2,7.9,3.4,"#4f7f8f")],[98,()=>{const x=6,y=8.1;block(x,y,0,3.2,.8,32,shade(s.wood,.85));block(x-.08,y-.05,32,3.36,.92,4,"#dfe9ea")}],
  [16.5,()=>{const x=10.2,y=4.8;ellipse(x+1.4,y+.6,0,60,20,"#07101a55");for(const [a,b] of [[.1,.1],[2.5,.1],[.1,.9],[2.5,.9]])block(x+a,y+b,0,.14,.14,18,"#8b9ab0");block(x,y,18,2.8,1.15,6,"#dfe9ea");block(x+.1,y+.1,24,2.6,.95,5,s.accent);block(x+2,y+.2,29,.6,.75,5,"#ffffff")}]];
MOVEIS.lanchonete=s=>MOVEIS.loja(s);
MOVEIS.varejo=s=>MOVEIS.loja(s);
const RETRATO=(()=>{const c=document.createElement("canvas");c.width=c.height=32;const g=c.getContext("2d");
  for(const [q,...l] of [["#2e1a14",[7,9,18,17]],["#54301f",[8,4,16,20],[7,8,2,15],[23,8,2,15]],["#f6cfae",[10,9,12,12],[12,21,8,1]],["#e5b592",[14,22,4,3]],["#54301f",[9,5,14,5],[9,9,3,4],[21,9,2,5]],["#8a5638",[12,4,7,1],[8,12,1,7]],["#ff7fa8",[8,6,16,2]],["#ffc1d5",[10,6,4,1]],
    ["#3a2118",[12,12,3,1],[18,12,3,1]],["#ffffff",[12,14,3,2],[18,14,3,2]],["#5a3420",[13,14,2,2],[18,14,2,2]],["#f0a08e",[11,17,2,1],[20,17,2,1]],["#dba27f",[16,16,1,1]],["#b23a48",[12,18,1,1],[20,18,1,1],[13,19,7,1]],
    ["#ef86a9",[5,26,22,6],[7,25,18,1]],["#ffffff",[13,25,6,7]],["#d9668d",[12,26,1,6],[19,26,1,6]],["#ffd76e",[8,27,2,2]]])for(const r of l){g.fillStyle=q;g.fillRect(...r)}
  return c.toDataURL()})();
function sentada(x,y){const p=P(x,y,74),k=1.35;ctx.save();ctx.translate(p[0],p[1]);ctx.scale(k,k);
  const e=(c,a,b,rx,ry)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(a,b,rx,ry,0,0,7);ctx.fill()},r=(c,...a)=>{ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(...a);ctx.fill()};
  r("#38201a",-11,-6,22,25,7);r("#ef86a9",-12,12,24,22,6);r("#fff",-3.5,12,7,18,2);e("#f6cfae",0,0,8.5,9);
  ctx.fillStyle="#54301f";ctx.beginPath();ctx.arc(0,-1.5,10,Math.PI,0);ctx.quadraticCurveTo(4,-5,-2,-4.5);ctx.quadraticCurveTo(-7,-4,-10,-1.5);ctx.fill();r("#54301f",-11,-3,4,19,2);r("#54301f",7,-3,4,19,2);
  ctx.strokeStyle="#ff7fa8";ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(0,-1.5,9.6,Math.PI*1.12,Math.PI*1.88);ctx.stroke();
  e("#2e1a14",-3,1,1.2,1.5);e("#2e1a14",3,1,1.2,1.5);ctx.strokeStyle="#b23a48";ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(0,3,3.2,.35,Math.PI-.35);ctx.stroke();ctx.restore()}
const mistura=(a,b,t)=>"#"+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,"0")).join("");
const MADEIRA={consultoria:"#b7a478",tecnologia:"#6c879c",comercial:"#a17a55",estoque:"#a6a395",loja:"#a17a55",galpao:"#a6a395",varejo:"#9fa8bd",consultorio:"#9fb7bd",lanchonete:"#a8703f"};
function estilo(m){const c=m.cor,k=(base,t)=>mistura(base,c,t);return {accent:c,wood:MADEIRA[m.decoracao],floor:k("#2c2c52",.12),floor2:k("#363663",.12),rug:k("#262650",.24),wallBack:k("#1d1d42",.14),wallSide:k("#26265a",.18),seat:k("#46467c",.4),seatBack:k("#33335f",.32),board:k("#14142f",.12),papel:m.decoracao==="consultoria",tech:m.decoracao==="tecnologia",commercial:m.decoracao==="comercial",operations:m.decoracao==="estoque"}}
const MESAS={
  consultoria:[0,1,2,3,4,5,6,7].map(i=>[1.45+(i%4)*3.13,2.35+Math.floor(i/4)*3.2]),
  tecnologia:[[1,2.2],[3.65,2.2],[6.3,2.2],[1,5.2],[3.65,5.2],[6.3,5.2]],
  comercial:[[1,2.2],[3.5,2.2],[10.7,2.2],[1,5.2],[3.5,5.2],[10.7,5.2]],
  estoque:[[3.7,2.2],[6.8,2.2],[9.9,2.2],[3.7,5],[6.8,5]],
  loja:[[2.9,2.2],[5.75,2.2],[8.6,2.2],[2.9,5.1],[5.75,5.1],[8.6,5.1]],
  galpao:[[2.4,2.2],[5.25,2.2],[8.1,2.2],[10.95,2.2],[2.4,5.1],[5.25,5.1],[8.1,5.1]],
  varejo:[[2.4,2.2],[5.25,2.2],[8.1,2.2],[10.95,2.2],[2.4,5.1],[5.25,5.1],[8.1,5.1]],
  consultorio:[[1,2.2],[3.65,2.2],[6.3,2.2],[8.95,2.2],[1,5.2],[3.65,5.2],[6.3,5.2]],
  lanchonete:[[2.4,2.2],[5.25,2.2],[8.1,2.2],[10.95,2.2],[2.4,5.1],[5.25,5.1],[8.1,5.1]]
};
const mesas=m=>MESAS[m.decoracao].slice(0,m.areas.length).map(([x,y],i)=>({x,y,i}));
const curto=(t,n)=>t.length>n?t.slice(0,n-1)+"…":t;
const pct=(x,y,z)=>{const p=P(x,y,z);return {x:p[0]/W*100,y:p[1]/H*100}};
const sessao=s=>s&&(s.aberto||s.atraso||s.trabalho)?{fresh:true,status:s.atraso?"waiting":s.trabalho?"working":"shell",person:!!s.trabalho}:null;

function caixa(s){
  ctx.clearRect(0,0,W,H);
  ctx.save();ctx.shadowBlur=26;ctx.shadowColor="#000b";path3([[0,0,-23],[14,0,-23],[14,9.3,-23],[0,9.3,-23]],"#0a1720");ctx.restore();
  block(0,0,-23,14,9.3,23,"#2a414b",false);
  for(let x=0;x<14;x++)for(let y=0;y<10;y++)path3([[x,y,0],[x+1,y,0],[x+1,Math.min(y+1,9.3),0],[x,Math.min(y+1,9.3),0]],(x+y)%2?s.floor:s.floor2,"#20323e",.7);
  line3([0,9.3,-6],[14,9.3,-6],s.accent,2);line3([14,0,-6],[14,9.3,-6],s.accent,2);
  wallY(0,0,0,14,132,s.wallBack,"#0a1923");wallX(0,0,0,9.3,132,s.wallSide,"#0a1923");
  for(let x=0;x<14;x+=2)line3([x,0,0],[x,0,130],"#ffffff18",1.2);for(let y=0;y<9.3;y+=2)line3([0,y,0],[0,y,130],"#ffffff18",1.2);
  wallY(.015,.22,2,13.56,9,shade(s.wallBack,1.4));wallX(.015,.22,2,8.86,9,shade(s.wallSide,1.4));
  line3([0,0,132],[14,0,132],"#839aa2",4);line3([0,0,132],[0,9.3,132],"#839aa2",4);line3([.1,.022,122],[13.8,.022,122],s.accent,2.4);line3([.022,.15,122],[.022,9.05,122],s.accent,2.4);
}
function sala(canvas,m,situacoes,quadro,time=0){
  ctx=canvas.getContext("2d");const s=estilo(m);caixa(s);
  ({consultoria:windows,tecnologia:mapWall,comercial:goalWall,estoque:stripeWall,loja:stripeWall,galpao:stripeWall,varejo:stripeWall,consultorio:windows,lanchonete:stripeWall})[m.decoracao](s,time);
  wallY(.04,.66,30,2.2,83,"#152a34","#65828a");wallY(.06,.78,33,1.96,77,shade(s.wallBack,1.25),s.accent+"66");line3([1.75,.065,34],[1.75,.065,110],"#8ba9ad",2);line3([1.68,.065,67],[1.68,.065,80],"#f0c58c",3);
  const bx=4.8,bw=4.6,bz=45,bh=62;wallY(.075,bx-.17,bz-5,bw+.34,bh+10,"#132a32","#778f92");wallY(.085,bx,bz,bw,bh,s.board,s.accent);wallY(.095,bx+.18,bz+bh-10,bw-.36,4,s.accent);
  quadro.slice(0,4).forEach((t,i)=>{wallY(.1,bx+.3,bz+33-i*9,.28,4.5,t.atraso?"#ffb27a":t.trabalho?s.accent:"#ffffff55");wallY(.1,bx+.8,bz+34-i*9,3.2-(i*13%9)/9,2.5,"#dff3ef")});
  wallText(bx+bw/2,bz+bh-20,"TRABALHO","bold 12px sans-serif","#eafaf6");
  for(let i=0;i<4;i++){const x=10.2+i*.77;wallY(.06,x,35,.61,72,"#17173a","#587d89");for(let j=0;j<3;j++){wallY(.07,x+.06,43+j*20,.49,13,shade(s.wallBack,1.5));wallY(.08,x+.13,46+j*20,.12,2,s.accent);wallY(.08,x+.32,46+j*20,.14,2,"#c5a879")}}
  wallText(11.7,112,"ARQUIVO","bold 11px sans-serif","#f2d4a4");
  wallY(.065,4.76,114,4.72,18,s.board,s.accent);wallText(7.12,119.2,curto(m.nome.toUpperCase(),30),"bold 13px sans-serif","#f4fbfb","center",148);
  const tapete=(a,b,c,d)=>path3([[a,b,1],[c,b,1],[c,d,1],[a,d,1]],s.rug,s.accent+"66",1.5);
  if(m.decoracao==="consultoria")tapete(.76,1.7,13.15,7.85);
  if(m.decoracao==="tecnologia"||m.decoracao==="consultorio")tapete(.6,1.8,8.9,7.3);
  if(m.decoracao==="loja"||m.decoracao==="varejo"||m.decoracao==="lanchonete")tapete(2.4,1.8,11.2,7.5);
  if(m.decoracao==="comercial"){tapete(.6,1.8,6,7.2);tapete(10.3,1.8,13.4,7.2)}
  const carga=["estoque","galpao"].includes(m.decoracao);
  if(carga)for(const y of [1.8,7.55])for(let i=0;i<14;i++)path3([[2.2+i*.8,y,1],[2.6+i*.8,y,1],[2.45+i*.8,y+.2,1],[2.05+i*.8,y+.2,1]],"#e9c37e");
  const itens=[...MOVEIS[m.decoracao](s,time),...mesas(m).map(d=>[d.x+d.y+1.7,()=>desk(d,s,m.aberta?sessao(situacoes[d.i]):null,time)]),[1,()=>plant(3.6,.95,0,1.1)],[12.5,()=>plant(13.35,.9,0,1.3)]];
  if(!carga)itens.push([100,()=>plant(13.2,8.5,1,.95)]);
  itens.sort((a,b)=>a[0]-b[0]).forEach(i=>i[1]());
  if(!m.aberta){ctx.save();ctx.globalCompositeOperation="source-atop";ctx.fillStyle="#050c15b8";ctx.fillRect(0,0,W,H);ctx.restore();ctx.save();ctx.fillStyle="#0c1a24e6";ctx.strokeStyle=s.accent;ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(360,300,250,56,10);ctx.fill();ctx.stroke();ctx.fillStyle="#f2fbfb";ctx.font="700 22px system-ui,sans-serif";ctx.textAlign="center";ctx.fillText("Escritório fechado",485,336);ctx.restore()}
}
function recepcao(canvas,e,time=0){
  ctx=canvas.getContext("2d");const c=e.predio.cor,s={accent:c,floor:"#3a3f49",floor2:"#444a55",rug:"#1d4f55",wallBack:"#33302f",wallSide:"#22404a"};caixa(s);entryWall();
  const bx=4.3,bw=5.6,n=e.empresas.length,passo=Math.min(17,72/Math.max(1,n)),fonte=Math.min(10,passo*.85);
  wallY(.075,bx-.17,32,bw+.34,92,"#0c1a24",c);wallText(bx+bw/2,110,"ESCRITÓRIOS","bold 13px sans-serif",c);
  e.empresas.slice().reverse().forEach((m,i)=>{const z=106-passo*(i+1)-1,on=m.aberta;wallY(.08,bx+.1,z-passo*.22,bw-.2,passo*.84,on?shade(m.cor,.3):"#14222c");const p=P(bx+.45,.09,z+fonte*.3);ctx.fillStyle=on?m.cor:"#4a5b66";ctx.beginPath();ctx.arc(p[0],p[1],fonte*.36,0,7);ctx.fill();
    wallText(bx+.85,z,curto(m.nome,30),"bold "+fonte+"px sans-serif",on?"#f2fbfb":"#8499a3","left",108);wallText(bx+bw-.3,z,on?"aberto":"fechado",fonte+"px sans-serif",on?m.cor:"#8499a3","right")});
  for(let i=0;i<2;i++){const x=10.5+i*1.65;wallY(.05,x,2,1.4,86,"#0f1e28",c);wallY(.06,x+.09,4,.6,80,"#8fa3ac");wallY(.06,x+.71,4,.6,80,"#7b9099");wallY(.06,x+.45,94,.5,8,c)}
  ring(7,6.3,1.75,c,3);ellipse(7,6.3,1,1.75*47.8,1.75*23.76,s.rug);ring(7,6.3,1.4,c,1.5);
  const p=P(7,6.3,1);ctx.save();ctx.transform(1,.497,-1,.497,p[0],p[1]);ctx.font="800 44px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle=c;ctx.fillText([...e.predio.nome.replace(/^edif[ií]cio\s+/i,"")][0]?.toUpperCase()||"P",0,0);ctx.restore();
  [[6.2,()=>{const x=5.2,y=2.6;ellipse(x+2,y+.8,0,96,30,"#06131b66");sentada(x+1.9,y-.35);block(x,y,0,4,.85,40,"#7a5638");block(x-.08,y-.05,40,4.16,1,5,"#d8b27a");wallY(y+.86,x+.2,8,3.6,24,"#5d3f28");line3([x,y+.86,5],[x+4,y+.86,5],c,3);
      const q=P(x+2,y+.88,14);ctx.save();ctx.transform(1,16.8/33.8,0,1,q[0],q[1]);ctx.font="800 13px sans-serif";ctx.textAlign="center";ctx.fillStyle="#ffe7bd";ctx.fillText(curto(e.predio.nome,26),0,0,116);ctx.restore();
      block(x+.5,y+.2,45,.8,.12,17,"#162933");block(x+2.9,y+.3,45,.5,.36,3,"#e8eef0");plant(x+3.7,y+.4,45,.5)}],
    [11,()=>sofa(1.1,6.6,3.1,"#a0623a")],[10,()=>{const x=2.65,y=5.4;ellipse(x,y,0,36,16,"#07101a55");cone(x,y,0,.5,16,.5,"#3c5a64");cone(x,y,16,.72,19,.72,"#d8b27a")}],
    [18.5,()=>{for(let i=0;i<4;i++){const x=9.7+i*1.05,y=5.3;block(x,y,0,.22,1.5,26,"#5d7480");block(x,y,26,.22,1.5,3,"#9fb5bd");wallY(y+1.51,x+.04,18,.14,5,"#6eeac0");if(i<3)wallY(y+.8,x+.24,12,.8,12,"#6fd6de55","#9dfbe7")}}],
    [20,()=>sofa(8.6,8,3,"#a0623a")],[19,()=>plant(7.7,8.5,0,1.5)],[9,()=>plant(.75,8.6,0,1.5)],[2,()=>plant(3.5,.9,0,1.4)]].sort((a,b)=>a[0]-b[0]).forEach(i=>i[1]());
}

const F={larg:240,topo:34,andar:50,terreo:58,base:12};
const alturaFachada=n=>F.topo+n*F.andar+F.terreo+F.base;
function faixas(n){const t=alturaFachada(n),f=(y,h)=>({topo:y/t*100,altura:h/t*100});return {placa:f(5,22),andares:Array.from({length:n},(_,i)=>f(F.topo+(n-1-i)*F.andar+3,F.andar-4)),recepcao:f(F.topo+n*F.andar+3,F.terreo-3)}}
function fachada(canvas,e,situacoes){
  const n=e.empresas.length,alt=alturaFachada(n),K=4;canvas.width=F.larg*K;canvas.height=alt*K;ctx=canvas.getContext("2d");ctx.scale(K,K);
  const q=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)},c0=e.predio.cor;
  const folha=(x,y,s=1)=>{q(x-2*s,y,4*s,4*s,"#8b9a9c");for(const [a,b,c] of [[-4,-4,"#3f8a5c"],[1,-5,"#58a873"],[-2,-8,"#7cbf83"],[-5,-1,"#58a873"],[2,-1,"#3f8a5c"]])q(x+a*s,y+b*s,3.4*s,3.4*s,c)};
  q(8,F.topo-4,224,alt-F.topo-4,"#1a1a3a");for(const x of [10,222]){q(x,F.topo-4,8,alt-F.topo-6,"#34345f");q(x+1,F.topo-4,1,alt-F.topo-6,"#5a5a92")}
  q(5,F.topo-6,230,5,"#3f3f70");q(5,F.topo-6,230,1,"#7a78b8");
  for(let x=14;x<228;x+=7)if(x<62||x>172){q(x,F.topo-10,6,4,x%2?"#3f8a5c":"#58a873");q(x+2,F.topo-12,4,3,"#7cbf83")}
  q(66,4,108,24,mistura("#1b2530",c0,.12));ctx.strokeStyle=c0;ctx.lineWidth=1.2;ctx.strokeRect(66.6,4.6,106.8,22.8);for(const x of [82,156])q(x,28,3,3,"#5a5a92");
  e.empresas.forEach((m,i)=>{
    const y=F.topo+(n-1-i)*F.andar,s=estilo(m),chao=y+F.andar-4;
    q(18,y,204,F.andar,s.wallBack);q(18,y,204,3,"#3f3f70");q(40,y+3,160,.8,m.cor);
    for(let x=30;x<215;x+=30)q(x,y+3,10,1,"#ffe2a8");
    q(18,chao-3,204,4,s.floor2);q(18,chao+1,204,3,"#34345f");
    q(20,y+8,32,chao-y-11,"#15204a");for(let k=0;k<8;k++){const h=7+(k*11+i*7)%17;q(21+k*3.8,chao-3-h,3,h,"#0b1030");q(22+k*3.8,chao-1-h+2,1,1,"#ffd08a")}for(let k=0;k<4;k++)q(20+k*10.4,y+8,.8,chao-y-11,"#7f83c9");
    const px=100,pw=82,py=y+8,ph=14;q(px,py,pw,ph,s.board);ctx.strokeStyle=m.cor+"99";ctx.lineWidth=.6;ctx.strokeRect(px,py,pw,ph);
    if(m.decoracao==="comercial")for(let k=0;k<11;k++){const h=2+k*.8+(k%3);q(px+5+k*7,py+ph-1-h,4.5,h,k===10?m.cor:shade(m.cor,.55))}
    if(m.decoracao==="consultoria")for(let k=0;k<4;k++){q(px+4+k*20,py+2.5,15,9.5,"#dce9e1");q(px+4+k*20,py+2.5,15,2,m.cor);q(px+6+k*20,py+6,10,.8,"#84a9a2");q(px+6+k*20,py+8.5,7,.8,"#84a9a2")}
    if(m.decoracao==="tecnologia"){for(let k=1;k<9;k++)q(px+k*9.3,py+1,.4,ph-2,shade(m.cor,.4));ctx.strokeStyle=m.cor;ctx.lineWidth=.6;for(const r of [2.2,4.2,6]){ctx.beginPath();ctx.arc(px+42,py+7,r,0,7);ctx.stroke()}for(const [a,b] of [[16,5],[28,10],[60,4],[72,9]])q(px+a,py+b,1.8,1.8,m.cor)}
    if(m.decoracao==="consultorio"){q(px+37,py+5.5,8,3,m.cor);q(px+39.5,py+3,3,8,m.cor);for(const a of [8,58])q(px+a,py+6.5,18,1,shade(m.cor,.6))}
    if(["estoque","loja","galpao"].includes(m.decoracao)){q(px,py,pw,ph,s.wallBack);for(let l=0;l<2;l++){q(px,py+6.5+l*7,pw,.9,"#8d8aa0");for(let k=0;k<9;k++){const h=3.4+(k*7+l*3)%3;q(px+2+k*9.2,py+6.5+l*7-h,6.8,h,["#d6bd93","#b9a4c8","#c7a07c"][(k+l)%3])}}}
    q(192,y+10,26,chao-y-13,"#17173a");for(let l=0;l<3;l++)for(let k=0;k<3;k++){q(194+k*8,y+12+l*9,6,7,shade(s.wallBack,1.7));q(196+k*8,y+15+l*9,2,1,m.cor)}
    folha(60,chao-7);folha(184,chao-7);
    const at=m.areas.slice(0,6),v=112/Math.max(1,at.length);
    at.forEach((a,k)=>{const x=66+k*v+(v-14)/2,st=m.aberta?situacoes[m.id]?.[k]:null,luz=st?.atraso?"#ffb27a":st?.trabalho||st?.aberto?m.cor:"#2b2b5a";
      if(st?.trabalho){q(x+10,chao-17,4,4,"#e1b69a");q(x+10,chao-18,4,1.6,"#23333a");q(x+9,chao-13,6,6,m.cor)}
      q(x-1,chao-9,16,2,s.wood);q(x,chao-7,1.4,5,"#536b73");q(x+12.6,chao-7,1.4,5,"#536b73");q(x+1,chao-16,8,5.6,"#0d1a22");q(x+1.7,chao-15.3,6.6,4.2,luz);q(x+4,chao-10.4,2,1.4,"#647c85")});
    if(!m.aberta)q(18,y+3,204,F.andar-6,"#050c15b8");
  });
  const y=F.topo+n*F.andar,chao=y+F.terreo-4;q(18,y,204,F.terreo,"#25234a");q(18,y,204,3,"#3f3f70");q(40,y+3,160,.8,c0);q(18,chao-3,204,4,"#45457c");
  q(84,y+9,72,chao-y-12,"#14183f");for(const x of [86,121]){q(x,y+11,33,chao-y-14,"#3a3a86");q(x+3,y+14,3,chao-y-22,"#8f8be0")}q(117,y+28,1.4,8,c0);q(121,y+28,1.4,8,c0);
  q(164,y+8,46,14,"#0c1a24");ctx.strokeStyle=c0;ctx.strokeRect(164,y+8,46,14);e.empresas.forEach((m,i)=>q(167+i*5.2,y+13,3.6,4,m.aberta?m.cor:"#4a5b66"));
  q(181,chao-24,8,3,"#54301f");q(181,chao-22,8,7,"#54301f");q(182.5,chao-21,5,5,"#f6cfae");q(180,chao-16,10,6,"#ef86a9");q(164,chao-13,44,3,"#d8b27a");q(166,chao-10,40,8,"#7a5638");q(168,chao-20,8,6,"#0d1a22");q(168.7,chao-19.3,6.6,4.4,"#52dfc1");
  q(24,chao-11,30,5,"#a0623a");q(24,chao-15,30,5,"#8a5230");q(22,chao-12,4,9,"#8a5230");q(52,chao-12,4,9,"#8a5230");q(30,y+12,18,12,"#dce9e1");q(32,y+14,14,8,"#5f97a0");folha(68,chao-7,1.2);folha(216,chao-7,1.2);
  q(0,alt-F.base,240,F.base,"#25254b");q(0,alt-F.base,240,1.4,"#6b68ab");for(const x of [40,118,196])q(x,alt-7,5,3,"#ffd08a");for(let x=10;x<52;x+=6){q(x,alt-F.base-4,6,4,"#3f8a5c");q(x+178,alt-F.base-4,6,4,"#58a873")}
}
function casa(canvas,m,situacoes){
  const K=4,alt=170;canvas.width=F.larg*K;canvas.height=alt*K;ctx=canvas.getContext("2d");ctx.scale(K,K);const q=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)},c=m.cor,base=mistura({galpao:"#5b58a4",varejo:"#d9d8f2",consultorio:"#d9d8f2",lanchonete:"#a35d48"}[m.decoracao],c,.12),y=62,chao=150;
  q(0,chao,240,20,"#25254b");q(0,chao,240,1.4,"#6b68ab");q(24,y,192,chao-y,base);
  if(m.decoracao==="galpao"){poly([[16,y+2],[120,34],[224,y+2]],shade(base,.75),c,1.5);for(let x=30;x<214;x+=8)q(x,y+2,1,chao-y-2,shade(base,.85));for(let i=0;i<3;i++){q(34+i*42,104,34,46,c);q(36+i*42,106,30,44,"#15152f");for(let k=0;k<(i===1?2:9);k++)q(36+i*42,106+k*5,30,4,"#6d6bb8")}q(162,72,50,78,"#3b3980")}
  else if(m.decoracao==="varejo"){q(18,20,204,42,base);q(18,16,204,5,"#56529c");for(let k=0;k<5;k++)q(30+k*38,28,28,24,"#ffe2b0");q(18,y-3,204,4,c);q(30,100,72,44,"#8fb6e6");q(144,100,66,44,"#8fb6e6");for(let l=0;l<2;l++)for(let k=0;k<6;k++)q(34+k*11,132-l*18,6,10,[c,"#49d9ff","#ffd76e","#ff9fc4"][(k+l)%4]);q(108,100,30,50,c);q(111,103,11,47,"#5a5fb0");q(124,103,11,47,"#5a5fb0")}
  else if(m.decoracao==="consultorio"){q(18,y-6,204,7,"#eef0ff");q(18,y-1,204,1.5,c);q(34,24,110,32,shade(base,.85));q(30,94,180,56,"#8fb6e6");q(104,100,32,50,c);q(107,103,12,47,"#5a5fb0");q(121,103,12,47,"#5a5fb0");q(178,28,8,26,c);q(169,37,26,8,c)}
  else{q(18,y-6,204,7,"#56406a");q(30,100,132,36,"#ffe2b0");for(let i=0;i<14;i++)q(34+i*9,126+(i%3),7,6,["#e2a55c","#cf8a43","#f0c27e"][i%3]);q(174,100,28,50,"#6a4a7c");for(let i=0;i<20;i++)q(20+i*10,86,10,12,i%2?"#fff6e6":c);q(40,24,16,34,base)}
  ctx.font="800 11px system-ui,sans-serif";const nome=m.placa||m.nome,w=Math.min(150,ctx.measureText(nome).width+20);q(120-w/2,y+4,w,17,"#14142f");ctx.fillStyle="#fff";ctx.textAlign="center";ctx.fillText(curto(nome,26),120,y+16,w-8);
  situacoes.slice(0,8).forEach((s,i)=>{q(40+i*21,y+25,14,9,"#15152f");q(41+i*21,y+26,12,7,s.atraso?"#ffb27a":s.trabalho||s.aberto?c:"#4b4d92")});
  if(!m.aberta){ctx.globalCompositeOperation="source-atop";q(0,0,240,alt,"#050c15b8")}
}
globalThis.Desenho={casa,estilo,sala,recepcao,fachada,faixas,mesas,pct,calmo:()=>calm.matches,RETRATO,larguraFachada:F.larg,alturaFachada};
}
