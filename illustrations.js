// Original scalable service diagrams. All mock identity cards contain fictitious marks.
function artwork(id){
 const gray=id.startsWith('bw')||id.startsWith('x-'),ink='#26395e',sky=gray?'#bcc3cb':'#82dafa',sun=gray?'#fff':'#ffe071',hill=gray?'#536070':'#2256c8',pink=gray?'#89929f':'#fe718b';
 const rect=(x,y,w,h,c,r=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
 const path=(d,c)=>`<path d="${d}" fill="${c}"/>`;
 const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const label=(x,y,t,n=11,c=ink)=>`<text text-anchor="middle" x="${x}" y="${y}" font-family="Arial,sans-serif" font-weight="bold" font-size="${n}" fill="${c}">${t}</text>`;
 const group=(x,y,k,a,content)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${content}</g>`;
 const pic=rect(0,0,60,43,sky,0)+circle(44,12,7,sun)+path('M0 39 17 13 44 43H0Z',pink)+path('M8 43 37 20 60 38V43Z',hill);
 const head=rect(0,0,30,38,'#addcff',1)+path('M1 38Q1 26 15 26T29 38Z',ink)+rect(12,20,6,10,'#df9664')+circle(15,16,9,'#ffbe8a')+path('M6 17Q2 3 14 4Q27 2 24 17L21 11Q15 14 9 11Z','#31283c')+circle(12,17,1,ink)+circle(18,17,1,ink)+path('M12 21Q15 25 18 21Z','#fff');
 const lines=rect(0,0,44,4,ink)+rect(0,9,35,3,'#99acca')+rect(0,17,42,3,'#99acca');
 const page=rect(-1,2,73,88,'#aabbd4')+rect(0,0,72,88,'white')+group(6,6,1,0,pic)+group(7,58,1,0,lines);
 const card=rect(0,0,88,51,'#d1e8ff')+group(5,7,1,0,head)+group(39,12,1,0,lines);
 const reverse=rect(0,0,88,51,'#eceef5')+rect(0,8,88,11,ink,0)+group(7,24,.85,0,lines)+rect(63,24,17,17,ink);
 const flip=path('M48 17Q80 -9 108 16L110 6L122 29L96 26L103 21Q80 4 48 17',hill);
 const shine=path('M0 34 26 0H44L0 59ZM0 66 50 0H55L0 74Z','#ffffff88');
 let art='',bg=id.startsWith('x-')?'#d1e7fd':'#e3ecfe';
 if(id==='x-combined')art=group(47,8,.98,0,rect(-4,2,78,108,'#acc1de')+rect(-4,0,78,108,'white')+group(0,8,.79,0,card)+group(0,59,.79,0,reverse));
 else if(id==='x-single')art=group(13,24,.93,-6,page)+group(88,16,.93,6,page)+circle(80,63,14,hill)+label(80,69,'→',19,'white');
 else if(id==='x-duplex'||id.endsWith('-double'))art=flip+group(8,34,.89,-4,page)+group(88,28,.89,5,rect(-1,2,73,88,'#aabbd4')+rect(0,0,72,88,'white')+group(9,13,1,0,lines)+group(9,46,1,0,lines));
 else if(id.startsWith('l-')){
 bg='#d9f4eb';
 const [w,h,title]={'l-small':[46,29,'ID'],'l-aadhaar':[32,62,'ID'],'l-medium':[49,70,'M'],'l-a4':[61,86,'A4'],'l-legal':[60,99,'Legal'],'l-jumbo':[88,106,'XL']}[id]||[60,80,''];
 const inside=id==='l-small'?group(0,1,.52,0,card):id==='l-aadhaar'?group(4,3,.8,0,head)+group(4,39,.56,0,lines):label(w/2,h*.46,title,Math.min(w/3,19))+group(w*.17,h*.6,w/70,0,lines);
 art=rect(13,36,134,52,'#1f4460',12)+rect(13,29,134,48,'#34827e',12)+rect(21,50,118,13,'#112e46')+circle(132,40,4,'#92ffbc')+group(80-w/2,61-h/2,1,0,rect(-5,-5,w+10,h+10,'#83c7cf',5)+rect(-4,-4,w+8,h+8,'#d3ffff',4)+rect(0,0,w,h,'white',1)+inside+path('M0 '+h*.68+' L'+w*.72+' 0H'+w+'L0 '+h*.96+'Z','#b6e8ff66'));
 }else if(id.startsWith('p-')){
 bg='#ffecd5';art=rect(10,15,140,92,'#fff');
 for(let i=0;i<8;i++)art+=group(15+i%4*33,21+Math.floor(i/4)*41,1,0,head);
 if(id==='p-a4')art=group(38,7,1,0,rect(0,0,80,110,'white')+group(6,7,1,0,head)+group(43,7,1,0,head)+group(6,51,1,0,head)+group(43,51,1,0,head)+label(40,103,'•••  A4',12));
 }else if(id==='custom-text'){
 bg='#ffe6ee';art=group(39,9,1.15,0,rect(0,0,72,88,'white')+label(33,34,'Aa',29)+group(12,47,1,0,lines))+group(127,22,1,34,rect(0,0,14,74,'#ffa82e')+rect(0,0,14,10,pink)+path('M0 73H14L7 91Z','#d49566')+path('M4 84H10L7 91Z',ink));
 }else if(id.endsWith('sticker')){
 art=group(25,18,1,-5,rect(0,0,104,94,'white')+circle(27,25,19,hill)+circle(76,25,19,pink)+circle(27,69,19,sun)+circle(76,69,19,sky)+path('M104 46V94H53Z',bg)+path('M104 46Q54 42 53 94Z','#abbcd5'));
 }else if(id.endsWith('gloss'))art=group(22,27,1.7,-6,rect(-4,-4,68,51,'white')+pic+path('M0 30 23 0H36L5 43H0ZM12 43 42 0H46L16 43Z','#ffffff99'))+label(135,37,'✦',35,'#fff');
 else art=rect(43,6,74,48,'white')+rect(16,31,128,60,ink,11)+rect(16,24,128,46,'#61769a',11)+circle(128,37,4,'#85ffd1')+rect(34,51,92,17,'#11213d')+group(42,59,1.26,0,rect(-3,-2,66,48,'white')+pic);
 // Orthographic projection of the paper, housing, trays and raised details.
 const project=(x,y,z)=>[80+.87*x-.43*y,69+.26*x+.61*y-z];
 function face(vertices,color){
   return '<polygon points="'+vertices.map(v=>project(...v).join(',')).join(' ')+'" fill="'+color+'"/>';
 }
 function block(x,y,z,w,d,h,top,front,side){
   const a=x+w,b=y+d,c=z+h;
   return face([[x,y,c],[a,y,c],[a,b,c],[x,b,c]],top)
    +face([[a,y,z],[a,b,z],[a,b,c],[a,y,c]],side)
    +face([[x,b,z],[a,b,z],[a,b,c],[x,b,c]],front);
 }
 const flat=(x,y,z,w,d,c)=>block(x,y,z,w,d,0,c,c,c);
 const white=(x,y,z,w,d,h)=>block(x,y,z,w,d,h,'#ffffff','#becde3','#8299c1');
 const base=(x,y,z,content)=>'<g transform="matrix(.87 .26 -.43 .61 '+project(x,y,z).join(' ')+')">'+content+'</g>';
 const shadow='<ellipse cx="80" cy="87" rx="57" ry="17" fill="#26395e" opacity=".13"/>';
 let model='';
 if(id.startsWith('l-')){
   const [w,d,t]={'l-small':[37,23,'ID'],'l-aadhaar':[30,59,'ID'],'l-medium':[46,68,'M'],'l-a4':[60,85,'A4'],'l-legal':[60,99,'Legal'],'l-jumbo':[81,108,'XL']}[id]||[60,85,''];
   model=block(-52,-46,1,104,30,18,'#5bdbc9','#1f6274','#174760')+flat(-40,-39,20,70,13,'#123858')+flat(38,-39,20,7,7,'#dfff82');
   const y= -d*.46;
   model+=block(-w/2-4,y-4,12,w+8,d+8,3,'#9bddf3','#55a8ca','#277c9b')+white(-w/2,y,15,w,d,1);
   model+=base(-w/2,y,16,t==='ID'?group(1,2,w/94,0,card)+(d>40?group(2,25,.28,0,reverse):''):label(w/2,d*.45,t,Math.min(17,w/3))+group(w*.18,d*.56,w/70,0,lines));
   model+=face([[-w/2,y+d*.7,17],[w*.23,y,17],[w*.44,y,17],[-w/2,y+d*.93,17]],'#89dbff55');
 }else if(id.endsWith('-single')&&!id.startsWith('x')){
   model=white(-46,-35,1,92,53,32)+block(-47,-36,21,94,55,10,ink,ink,'#172035')+
     white(-36,-39,33,72,32,3)+flat(-29,-32,36,58,16,ink)+flat(25,0,33,12,9,'#24bfaa')+
     face([[-36,18,5],[36,18,5],[36,18,18],[-36,18,18]],ink)+white(-33,18,7,66,45,2)+base(-28,22,9,group(0,0,.92,0,pic));
 }else{
   // Extrude the illustrated print to make a stack with individually visible edges.
   const depth=id==='x-single'?10:5;
   model=block(-58,-48,0,116,96,depth,'#f9fbff','#b8c8e0','#8295bb');
   for(let k=1;k<depth;k+=2)model+=block(-58,-48,k,116,96,.6,'#fff','#e7eefb','#bac9e1');
   model+=base(-58,-48,depth+1,group(0,0,.73,0,art));
 }
 return `<svg viewBox="0 0 160 122" aria-hidden="true">${rect(0,0,160,122,bg,13)}${shadow}<g transform="translate(9 5) scale(.89)">${model}</g></svg>`;
}
function previewButton(s){
 return '<button class="sample" type="button" data-preview="'+s.id+'" aria-label="Enlarge '+escapeHTML(s.name)+' preview">'+artwork(s.id)+'</button>';
}
