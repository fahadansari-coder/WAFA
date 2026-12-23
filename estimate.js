// Single-page vector receipt. PDF 1.6 UserUnit supports extra-long estimates.
function reference(){
 const rand=new Uint32Array(1);crypto.getRandomValues(rand);
 return 'WF-'+Date.now().toString(36).toUpperCase()+'-'+rand[0].toString(36).toUpperCase().padStart(7,'0');
}
function estimatePDF(cart,services,discount,shop,number=reference()){
 const stamp=new Date().toLocaleString('en-GB',{timeZone:"Asia/Kolkata",hour12:false})+' IST';
 const rows=[];let subtotal=0;
 for(const l of cart){
   const s=services.get(l.service),sum=priceFor(s,l.qty);
   subtotal+=sum;
   const name=s.category+' / '+s.name+(s.tiers?' / Doc. '+l.doc:'');
   const parts=name.match(/.{1,40}(?:\s|$)|.{1,40}/g);
   parts.forEach((part,i)=>rows.push([part,i?'':String(l.qty),i?'':String(sum)]));
 }
 const height=Math.max(520,346+rows.length*25),u=Math.ceil(height/14000);
 const clean=t=>String(t).replace(/[^ -~]/g,' ').replace(/[()\\]/g,'\\$&');
 let stream='q '+(1/u).toFixed(10)+' 0 0 '+(1/u).toFixed(10)+' 0 0 cm\n';
 function write(x,y,t,size=13,bold=false,color='.07 .13 .23'){
   stream+=color+' rg BT /'+(bold?'B':'A')+' '+size+' Tf '+x+' '+(height-y)+' Td ('+clean(t)+') Tj ET\n';
 }
 function bar(y,h,color){stream+=color+' rg 0 '+(height-y-h)+' 610 '+h+' re f\n'}
 const blue='.11 .27 .76',navy='.045 .095 .22',white='1 1 1';
 bar(0,102,navy);
 for(const [x,c] of [[28,'0 .8 .96'],[41,'1 .29 .54'],[54,'1 .8 .23']]){
   stream+=c+' rg '+x+' '+(height-56)+' 9 27 re f\n';
 }
 write(78,55,shop,30,true,white);
 write(28,82,'PRINT & DOCUMENT SERVICES',10,true,'.69 .8 1');
 write(350,33,'ESTIMATE   /   '+number,11,true,white);
 write(350,56,stamp,12,false,white);
 write(350,80,'Currency   INR',11,false,'.69 .8 1');
 bar(102,4,blue);bar(106,42,'.92 .95 1');
 write(28,133,'SERVICE',11,true,blue);write(380,133,'QTY',11,true,blue);write(478,133,'AMOUNT (INR)',11,true,blue);
 let y=171;
 rows.forEach(([name,qty,sum],i)=>{
   if(i%2===0)bar(y-17,24,'.94 .96 1');
   write(28,y,name);write(380,y,qty);write(478,y,sum,13,true);y+=25;
 });
 y+=18;
 for(const [title,value] of [['Subtotal',subtotal],['Discount',discount?'-'+discount:'0']]){
   write(28,y,title,15);write(478,y,value,15,true);y+=26;
 }
 bar(y-17,43,blue);write(28,y+10,'Estimated total (INR)',17,true,'1 1 1');write(425,y+10,subtotal-discount,17,true,'1 1 1');
 write(28,y+56,'Estimate only. Discounts and final prices require shop approval.',12);
 write(28,y+77,'Thank you for choosing '+shop+'.',12,true,blue);
 stream+='Q\n';
 const objs=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
 '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+610/u+' '+height/u+'] /UserUnit '+u+' /Resources << /Font << /A 4 0 R /B 5 0 R >> >> /Contents 6 0 R >>',
 '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>','<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream'];
 let pdf='%PDF-1.6\n',xref='xref\n0 7\n0000000000 65535 f \n';
 objs.forEach((o,i)=>{xref+=String(pdf.length).padStart(10,'0')+' 00000 n \n';pdf+=(i+1)+' 0 obj\n'+o+'\nendobj\n'});
 return pdf+xref+'trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n'+pdf.length+'\n%%EOF';
}
function saveBill(){
 if(!state.cart.length)return;
 const number=reference();
 const url=URL.createObjectURL(new Blob([estimatePDF(state.cart,services,state.discount,config.shop,number)],{type:'application/pdf'}));
 const a=document.createElement('a');a.href=url;a.download='WAFA-'+number+'.pdf';
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
