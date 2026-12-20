const $=id=>document.getElementById(id);
const form=$('audit-form'), input=$('observed'), count=$('pages'), state=$('result'), message=$('message'), guide=$('guide'), exportBtn=$('export');
let current=null;
const SAMPLE='6, 3, 5, 4\n-, 1, -, 2';
function node(tag,value,cn){
  const el=document.createElement(tag);
  if(value!==undefined)el.textContent=value;
  if(cn)el.className=cn;
  return el;
}
function showError(err){
  state.dataset.state='invalid';
  $('badge').textContent='Input error';
  message.textContent=err.message;
  guide.replaceChildren();$('comparison').replaceChildren();
  exportBtn.disabled=true; current=null;
}
function table(result){
  const el=node('table'), header=node('thead'), head=node('tr');
  ['Sheet row','Front L / R','Back L / R','Belongs at'].forEach(x=>head.append(node('th',x)));
  header.append(head);el.append(header);
  const body=node('tbody');
  function face(values) {
    const td=node('td'), box=node('div',undefined,'faces');
    values.forEach(p=>box.append(node('span',String(p),p==='-'?'blank':'page')));
    td.append(box);return td;
  }
  result.observed.forEach((row,i)=>{
    const tr=node('tr'), th=node('th',String(i+1));
    th.scope='row';tr.append(th,face(row.slice(0,2)),face(row.slice(2)),node('td',result.expectedIndices[i]===null?'Not matched':(result.expectedIndices[i]+1)+' of '+result.expected.length));
    body.append(tr);
  });
  el.append(body);return el;
}
function draw(r){
  current=r;state.dataset.state=r.status; guide.replaceChildren();
  exportBtn.disabled=r.status==='unresolved';
  const text={
    pass:['Pass','The recorded sheet order and both faces match the reference.'],
    recoverable:['Recoverable','The entries match after an exact sheet reorder or face correction.'],
    unresolved:['No exact match','No single face correction and sheet reorder explains these entries. Check mispaired pages or mixed settings.']
  };
  $('badge').textContent=text[r.status][0]; message.textContent=text[r.status][1];
  if(r.status!=='unresolved')r.candidates.forEach(c=>guide.append(node('li',c.label+' · Original rows, outer to inner: '+c.outerToInner.join(' → '))));
  $('comparison').replaceChildren(table(r));
  $('reference').textContent=r.expected.map(a=>a.join(', ')).join('\n');
}
function run(e){
  if(e)e.preventDefault();
  $('reference').textContent='Run a valid check to generate the reference.';
  try{draw(audit(Number(count.value),input.value));}catch(err){showError(err);}
}
function load(){
  count.value='6';input.value=SAMPLE;run();
}
form.addEventListener('submit',run);
[count,input].forEach(el=>el.addEventListener('input',()=>{
  if(!current)return;
  current=null;exportBtn.disabled=true;state.dataset.state='invalid';
  $('badge').textContent='Not checked';message.textContent='Run the check again to see results for your edits.';
  guide.replaceChildren();$('comparison').replaceChildren();$('reference').textContent='';
}));
$('sample').addEventListener('click',load);
exportBtn.addEventListener('click',()=>{
  if(!current||current.status==='unresolved')return;
  const a=node('a');
  a.href=URL.createObjectURL(new Blob([correctedText(current)],{type:'text/plain;charset=utf-8'}));
  a.download='edition-mend-corrected.txt';
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
});
load();
