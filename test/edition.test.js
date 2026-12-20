const {test}=require('node:test');
const assert=require('node:assert/strict');
const {layout,audit,parseSheets,correctedText}=require('../src/edition');
const serialize=rows=>rows.map(row=>row.join(',')).join('\n');
test('known 16-page imposition order',()=>assert.deepEqual(layout(16),[[16,1,2,15],[14,3,4,13],[12,5,6,11],[10,7,8,9]]));
test('sample detects stack reversal and back-face mirror',()=>{
  const r=audit(6,'6,3,5,4\n-,1,-,2');
  assert.equal(r.status,'recoverable');
  assert.deepEqual(r.candidates,[{key:'back-mirror',label:'Swap the two back positions',outerToInner:[2,1]}]);
  assert.equal(correctedText(r),'-,1,2,-\n6,3,4,5\n');
});
test('corrected rows are recognized as pass',()=>assert.equal(audit(6,'-,1,2,-\n6,3,4,5\n').status,'pass'));
test('shared, not per-sheet face correction',()=>{
  const a=audit(8,'8,1,7,2\n6,3,4,5');
  assert.equal(a.status,'unresolved');
  assert.throws(()=>correctedText(a),/No exact/);
});
test('mismatched sheet bundles cannot be repaired just by shifting rows',()=>{
  const a=audit(8,'8,3,2,7\n6,1,4,5');
  assert.deepEqual(a.expectedIndices,[null,null]);
  assert.deepEqual(a.candidates,[]);
});
test('validation rejects wrong line/column count, repeats, invalid numbers and missing pages',()=>{
  for(const [n,s,e] of [[6,'6,3,4,5',/exactly 2 sheet/],[4,'1,2,3',/four/],[4,'1,2,1,4',/repeated/],[4,'1,2,3,0',/invalid page/],[4,'1,2,3,5',/invalid page/],[4,'1,2,3,-',/Missing numbered pages: 4/],[0,'',/whole page count/],[65,'',/whole page count/]])assert.throws(()=>parseSheets(s,n),e);
});
test('independent fold reading oracle verifies every page count',()=>{
  for(let n=1;n<=64;n++){
    const sheets=layout(n);
    const reader=[];
    for(const [,rightFront,leftBack] of sheets)reader.push(rightFront,leftBack);
    for(const [leftFront,,,rightBack] of sheets.slice().reverse())reader.push(rightBack,leftFront);
    assert.deepEqual(reader.filter(x=>x!=='-'),Array.from({length:n},(_,i)=>i+1),String(n));
    assert.equal(reader.length,Math.ceil(n/4)*4);
  }
});
test('all 8 modeled face patterns and 16 possible page counts round-trip after stack reversal',()=>{
  const readOrders=[[0,1,2,3],[0,1,3,2],[1,0,2,3],[1,0,3,2],[2,3,0,1],[2,3,1,0],[3,2,0,1],[3,2,1,0]];
  for(let n=4;n<=64;n+=4)for(const order of readOrders){
    const normal=layout(n);
    const observed=normal.slice().reverse().map(row=>order.map(i=>row[i]));
    const r=audit(n,serialize(observed));
    assert.notEqual(r.status,'unresolved');
    assert.equal(r.candidates.length,1);
    const correction=r.candidates[0];
    assert.deepEqual(correction.outerToInner,normal.map((_,i)=>normal.length-i));
    assert.equal(correctedText(r),serialize(normal)+'\n');
  }
});
