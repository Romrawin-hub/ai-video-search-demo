import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
const file = name => readFileSync(new URL(name, import.meta.url))
const source = file('studio.js').toString('utf8')
new vm.Script(source)
const start = source.indexOf('const clips=')
const end = source.indexOf('const current=',start)
assert(start >= 0 && end > start)
const {clips, scenarios} = vm.runInNewContext(source.slice(start,end)+';({clips,scenarios:cases()})',{T:(th,en)=>en},{timeout:500})
assert.equal(clips.length,13)
assert.equal(scenarios.length,3)
for (const [index,[title,reference,criteria,city,results]] of scenarios.entries()) {
  assert.equal(results.length,[8,6,6][index])
  assert(reference === 0 || clips[reference])
  assert.equal(new Set(results.map(r=>r[0])).size,results.length)
  for (const [id,status,score] of results) {
    assert(clips[id] && [1,2,3].includes(status) && score>=0 && score<=100)
    const [,features,place] = clips[id]
    if (status===1) {
      assert([...criteria].every(k=>features.includes(k)))
      assert(!city || city===place)
    }
  }
  console.log('PASS',title)
}
for(let i=1;i<clips.length;i++){
  const base='clips/'+String(i).padStart(2,'0')
  assert.equal(file(base+'.jpg').readUInt16BE(0),0xffd8)
  const video=file(base+'.mp4')
  assert.equal(video.toString('ascii',4,8),'ftyp')
  assert(!video.includes(Buffer.from('soun')))
}
console.log('PASS · 12 silent MP4 files and 12 thumbnails')

