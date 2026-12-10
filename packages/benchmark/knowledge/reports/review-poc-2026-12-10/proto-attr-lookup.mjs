const d = process.argv[2];
const { EventReaderSync } = await import(d + '/index.js');
const { x } = await import(d + '/converter.js');
const s = x.array(x.object({ t: x.string().xpath('./@toString') }), '/r/e');
const ev = Array.from(new EventReaderSync('<r><e a="1"/></r>'));
try { console.log(JSON.stringify(s.parseSync(ev)), typeof s.parseSync(ev)[0].t); } catch (e) { console.log('ERR', e.message); }
console.log(JSON.stringify(s.parseSync('<r><e a="1"/></r>')));