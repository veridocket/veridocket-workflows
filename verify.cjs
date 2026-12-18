const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const server = require('./server.json')
assert.equal(server.remotes[0].url,require('./mcp.json').mcpServers.veridocket.url)
const urls = new URL(server.remotes[0].url).searchParams.get('tools').split(',')
assert.equal(new Set(urls).size,5)
for (const file of ['PitchFrame','Public-records']) {
 const w = JSON.parse(fs.readFileSync('workflows/'+file+'.json','utf8'))
 const n=w.nodes
 const run=(i,rows)=>JSON.parse(JSON.stringify(vm.runInNewContext('(function(){'+n[i].parameters.jsCode+'})()',{$input:{first:()=>rows[0],all:()=>rows}},{timeout:1000})))
 const cfg=JSON.parse(n[1].parameters.jsonOutput)
 assert.equal(cfg.live,false)
 assert.equal(w.active,false)
 assert.equal(n[4].parameters.genericAuthType,'httpHeaderAuth')
 assert.match(n[4].parameters.url,/maxTotalChargeUsd=0\.20/)
 assert.ok(!n[4].credentials)
 for(const [i,targets] of [[0,[1]],[1,[2]],[2,[3]],[3,[4,5]],[4,[6]],[5,[6]]]) {
  assert.deepEqual(w.connections[n[i].name].main.map(edge=>edge[0].node),targets.map(j=>n[j].name))
 }
 const prep=extra=>run(2,[{json:{...cfg,...extra}}])
 if(file==='PitchFrame'){
  const test=prep({})
  assert.equal(test[0].json.live,false)
  assert.deepEqual(run(6,run(5,test)).map(r=>r.json.issueCount),[2,0,null])
  const rows=[1,1,2,3,4].map(i=>({title:'Site '+i, website:'https://example.org/'+i}))
  const out=prep({live:true,businesses:rows})[0].json.payload
  assert.deepEqual(out.businesses.map(b=>b.businessName),['Site 1','Site 2','Site 3'])
  assert.throws(()=>prep({live:true,trade:'unknown'}))
  assert.throws(()=>prep({live:true,businesses:[{title:'Bad',website:'https://u:p'+'@'+'example.org'}]}))
  assert.equal(run(6,[{json:{status:'budget_stopped'}}])[0].json.issueCount,null)
 } else {
  for(const feed of ['ccaa','hse','mergers','eccb']){
   const sample=run(6,run(5,prep({feed})))[0].json
   assert.equal(sample.mode,'DEMO')
   assert.match(sample.reference,/^DEMO-/)
   const row=prep({feed,live:true})[0].json
   assert.ok(urls.includes('veridocket/'+row.slug))
   assert.equal(row.payload.maxItems,3)
  }
  assert.throws(()=>prep({live:true,feed:'unknown'}))
  assert.throws(()=>prep({live:true,maxItems:11}))
  assert.match(run(6,[{json:{headline:'Case',costsAmountGbp:0}}])[0].json.detail,/unreported.*GBP 0/)
 }
 console.log(file+' passed')
}
