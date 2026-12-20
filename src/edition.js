function requireCount(n) {
  if (!Number.isInteger(n) || n < 1 || n > 64) throw new Error('Enter a whole page count from 1 to 64.');
}

function layout(n) {
  requireCount(n);
  const padded = Math.ceil(n / 4) * 4;
  const page = p => p <= n ? p : '-';
  return Array.from({length:padded/4}, (_,i) =>
    [padded-2*i, 1+2*i, 2+2*i, padded-1-2*i].map(page));
}

function parseSheets(raw,n) {
  requireCount(n);
  const lines = raw.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if (lines.length !== Math.ceil(n/4)) throw new Error('Enter exactly '+Math.ceil(n/4)+' sheet rows; put four slots on each row.');
  const seen = new Set();
  const observed=lines.map((line,i)=>{
    const cells=line.split(',').map(s=>s.trim());
    if(cells.length!==4) throw new Error('Sheet '+(i+1)+' needs exactly four comma-separated slots.');
    return cells.map(s=>{
      if(s==='-') return s;
      if(!/^[1-9][0-9]*$/.test(s)||Number(s)>n) throw new Error('Sheet '+(i+1)+' has an invalid page: '+(s||'(empty)')+'. Use a number from 1 to '+n+' or -.');
      const p=Number(s);
      if(seen.has(p)) throw new Error('Page '+p+' is repeated. Check the transcription before auditing.');
      seen.add(p);
      return p;
    });
  });
  if(seen.size!==n) throw new Error('Missing numbered pages: '+Array.from({length:n},(_,i)=>i+1).filter(x=>!seen.has(x)).join(', ')+'.');
  return observed;
}

const transforms = [
  {key:'as-entered',label:'No face change',idx:[0,1,2,3]},
  {key:'back-mirror',label:'Swap the two back positions',idx:[0,1,3,2]},
  {key:'front-mirror',label:'Swap the two front positions',idx:[1,0,2,3]},
  {key:'both-mirror',label:'Swap left/right on both faces',idx:[1,0,3,2]},
  {key:'reversed-faces',label:'Exchange front and back faces',idx:[2,3,0,1]},
  {key:'reversed-faces-back-mirror',label:'Exchange faces, then swap the back positions',idx:[2,3,1,0]},
  {key:'reversed-faces-front-mirror',label:'Exchange faces, then swap the front positions',idx:[3,2,0,1]},
  {key:'reversed-faces-both-mirror',label:'Exchange faces, then swap left/right on both faces',idx:[3,2,1,0]}
];
function audit(n,raw) {
  const expected=layout(n);
  const observed=parseSheets(raw,n);
  const contentsKey=a=>a.map(String).sort().join(',');
  const exactKey=a=>a.join(',');
  const bundles=new Map(expected.map((row,i)=>[contentsKey(row),i]));
  const expectedIndices=observed.map(row=>bundles.get(contentsKey(row))??null);
  const candidates=transforms.flatMap(t=>{
    if(expectedIndices.includes(null))return [];
    if(observed.every((row,i)=>exactKey(t.idx.map(j=>row[j]))===exactKey(expected[expectedIndices[i]]))){
      return [{key:t.key,label:t.label,outerToInner:expected.map((_,i)=>expectedIndices.indexOf(i)+1)}];
    }
    return [];
  });
  const identity=candidates.find(x=>x.key==='as-entered'&&x.outerToInner.every((v,i)=>v===i+1));
  return { pageCount:n, observed, expected, expectedIndices, candidates, status:identity?'pass':candidates.length?'recoverable':'unresolved' };
}
function correctedText(result) {
  if(result.status==='unresolved') throw new Error('No exact common correction was found.');
  return result.expected.map(sheet=>sheet.join(',')).join('\n')+'\n';
}
if (typeof module !== 'undefined' && module.exports) module.exports={layout,parseSheets,audit,correctedText};
