// Run with Node 22+. Exercises the website scripts against a small mock DOM.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const nodes={};
function element(){return {value:'1',dataset:{},classList:{toggle(){},add(){},remove(){}},textContent:'',parentElement:{dataset:{}},children:[],append(x){this.children.push(x)},setAttribute(){},removeAttribute(){},addEventListener(n,f){this[n]=f},closest(){return element()},querySelector(){return element()},querySelectorAll(){return []},close(){},showModal(){}}}
const ctx=vm.createContext({window:{matchMedia:()=>({matches:true,addEventListener(){}})},document:{getElementById:k=>nodes[k]??=element(),querySelector:()=>element(),querySelectorAll:()=>[],createElement:element,documentElement:element(),body:element(),addEventListener(){}},Option:function(){},setTimeout(){},clearTimeout(){},crypto,console});
const run=code=>vm.runInContext(code,ctx);
for(const f of ['prices','billing','illustrations','estimate','app','tools'])run(fs.readFileSync(f+'.js','utf8'));
function typeQty(line,value,root='catalog'){
 nodes[root].input({target:{dataset:{qty:line},value:String(value),matches:()=>true}});
}
run('addService("x-single"); addService("x-single",true)');
typeQty(1,2);assert.equal(nodes.total.textContent,"₹8");
typeQty(2,1000,'cart');assert.equal(nodes.total.textContent,"₹2,005");
typeQty(1,3);assert.equal(nodes['dock-total'].textContent,"₹2,006");
run('addService("bw-single")');typeQty(3,999999);
assert.equal(run('state.cart[2].qty'),999999);
typeQty(3,100);run('state.discount=10;renderTotals()');
assert.equal(nodes.total.textContent,"₹2,496");
typeQty(3,0);assert.equal(run('state.cart[2].qty'),100);
assert(run('controls(services.get("x-single"))').includes('inputmode="numeric"'));
run('compare()');assert.equal(nodes.formats.innerHTML.match(/data-format=/g).length,6);
assert.equal(run('new Set([...services.keys()].map(artwork)).size'),20);
if(process.argv[2]){
 fs.writeFileSync(process.argv[2]+'/example.pdf',run('estimatePDF(state.cart,services,state.discount,config.shop)'));
 fs.writeFileSync(process.argv[2]+'/long.pdf',run('estimatePDF(Array.from({length:1000},(_,i)=>({service:"x-single",qty:2,doc:i+1})),services,20,config.shop)'));
}
console.log("Mixed bill, quantities, 20 distinct drawings, 6 sizes, discounts passed.");
