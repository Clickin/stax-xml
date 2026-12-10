
const [distDir, workload, itersArg] = process.argv.slice(2);
const core = await import(distDir + '/index.js');
const conv = await import(distDir + '/converter.js');
const { WriterSync, Writer, StreamReaderSync, StreamReader, EventReaderSync, XmlEventType } = core;
const { x } = conv;
import fs from 'node:fs';
import crypto from 'node:crypto';
let H = null; const U = (s) => { if (H) H.update(String(s)); };
const ASSETS = '/Users/senghyunjo/github/stax-xml/packages/benchmark/assets/';
const mid = fs.readFileSync(ASSETS + 'midsize.xml');
const midStr = mid.toString('utf8');
const books = fs.readFileSync(ASSETS + 'books.xml', 'utf8');
const FR = { documentMode: 'fragment' };

function catalog(n) {
  const w = new WriterSync({});
  w.writeStartDocument(); w.writeStartElement('catalog');
  for (let i = 0; i < n; i++) {
    w.writeStartElement('book', { attributes: { id: 'book-' + i, category: 'reference' } });
    w.writeStartElement('title'); w.writeCharacters('Writer Core Title ' + i); w.writeEndElement();
    w.writeStartElement('author'); w.writeCharacters('Author ' + i); w.writeEndElement();
    w.writeStartElement('summary'); w.writeCharacters('Compact direct writer workload for hot-path benchmarking.'); w.writeEndElement();
    w.writeEndElement();
  }
  w.writeEndElement(); w.writeEndDocument(); const s = w.getXmlString(); U(s); return s.length;
}
function plain(n, ent) {
  const w = new WriterSync({});
  w.writeStartElement('root');
  const t = ent ? 'Tom & Jerry <b> "quoted"' : 'plain text value here';
  for (let i = 0; i < n; i++) { w.writeStartElement('item'); w.writeAttribute('k', t); w.writeCharacters(t); w.writeEndElement(); }
  w.writeEndElement(); w.writeEndDocument(); const s = w.getXmlString(); U(s); return s.length;
}
async function asyncCatalog(n) {
  let bytes = 0;
  const w = new Writer(new WritableStream({ write(c) { bytes += c.length; if (H) H.update(c); } }), { bufferSize: 64 * 1024 });
  await w.writeStartDocument(); await w.writeStartElement('catalog');
  for (let i = 0; i < n; i++) {
    await w.writeStartElement('book', { attributes: { id: 'book-' + i, category: 'reference' } });
    await w.writeStartElement('title'); await w.writeCharacters('Writer Core Title ' + i); await w.writeEndElement();
    await w.writeStartElement('author'); await w.writeCharacters('Author ' + i); await w.writeEndElement();
    await w.writeEndElement();
  }
  await w.writeEndElement(); await w.writeEndDocument(); return bytes;
}
const korean = '가나다라마바사아자차카타파하'.repeat(150000); // ~2.1M chars, 6.3MB utf8
async function asyncKorean(af) {
  let bytes = 0;
  const w = new Writer(new WritableStream({ write(c) { bytes += c.length; if (H) H.update(c); } }), { bufferSize: 16 * 1024, enableAutoFlush: af });
  await w.writeStartElement('r'); await w.writeCharacters(korean); await w.writeEndElement(); await w.writeEndDocument(); return bytes;
}
const person = x.object({ id: x.string().xpath('./@id').writer({ asAttribute: true }), name: x.string().xpath('./name').writer({element:'name'}), age: x.number().xpath('./age').writer({element:'age'}) }).writer({ element: 'person' });
const people = x.object({ items: x.array(person, './person') }).writer({ element: 'people' });
const data = { items: Array.from({ length: 20000 }, (_, i) => ({ id: 'p' + i, name: 'Name ' + i, age: i % 90 })) };
function readStream(buf) {
  const p = new StreamReaderSync(buf, FR); let n = 0;
  while (p.next()) { const t = p.eventType(); if (t === XmlEventType.START_ELEMENT) { n += p.name().length; if (H) U('<' + p.name()); const c = p.attributeCount(); for (let i = 0; i < c; i++) { n += p.attributeName(i).length + (p.attributeValue(i) ?? '').length; if (H) U(p.attributeName(i) + '=' + p.attributeValue(i)); } } else if (t === XmlEventType.CHARACTERS) { n += p.text().length; if (H) U(p.text()); } else if (H && t === XmlEventType.END_ELEMENT) U('>'); }
  return n;
}
function readEvent(s) { let n = 0; for (const e of new EventReaderSync(s, FR)) { if (e.type === 'START_ELEMENT') { n += e.name.length; U('<' + e.name); for (const a of e.attributes?.values() ?? []) { n += a.value.length; U(a.name + '=' + a.value); } } else if (e.type === 'CHARACTERS') { n += e.value.length; U(e.value); } } return n; }
const midSchema = x.array(x.object({ id: x.string().xpath('./@id'), name: x.string().xpath('./name'), age: x.string().xpath('./age') }), '/root/any_name/person');
const bookSchema = x.array(x.object({ id: x.string().xpath('./@id'), title: x.string().xpath('./title'), author: x.string().xpath('./author'), price: x.number().xpath('./price') }), '/catalog/book');
const entDoc = Buffer.from('<r>' + '<t>a &amp; b &lt; c &gt; d &quot;e&quot; &#65;&#x42; text text text</t>'.repeat(100000) + '</r>');
const attrDoc = Buffer.from('<r>' + '<e a1="v1" b2="value2" c3="v3" d4="x &amp; y" e5="vv5" f6="v6"/>'.repeat(150000) + '</r>');
const longDoc = Buffer.from('<r>' + ('<p>' + 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. '.repeat(20) + '</p>').repeat(10000) + '</r>');
async function asyncRead(buf, chunk) {
  const rs = new ReadableStream({ start(c) { for (let o = 0; o < buf.length; o += chunk) c.enqueue(new Uint8Array(buf.buffer, buf.byteOffset + o, Math.min(chunk, buf.length - o))); c.close(); } });
  const p = new StreamReader(rs, FR); let n = 0;
  while (await p.next()) { const t = p.eventType(); if (t === XmlEventType.START_ELEMENT) { n += p.name().length; U('<' + p.name()); const c = p.attributeCount(); for (let i = 0; i < c; i++) { n += (p.attributeValue(i) ?? '').length; U(p.attributeLocalName(i) + '=' + p.attributeValue(i)); } } else if (t === XmlEventType.CHARACTERS) { n += p.text().length; U(p.text()); } }
  return n;
}
const attrSchema = x.array(x.object({ a: x.string().xpath('./@a1'), b: x.string().xpath('./@b2'), c: x.string().xpath('./@c3'), d: x.string().xpath('./@d4') }), '/r/e');
const attrEvents = Array.from(new EventReaderSync(attrDoc.subarray(0, 3 + 60 * 40000).toString() + '</r>', FR));
const W = {
  'r.conv.attr': () => { const r = attrSchema.parseSync(attrDoc, { ...FR, maxEvents: 2e7 }); if (H) U(JSON.stringify(r)); return r.length; },
  'r.conv.events': () => { const r = attrSchema.parseSync(attrEvents, { ...FR, maxEvents: 2e7 }); if (H) U(JSON.stringify(r)); return r.length; },
  'w.catalog': () => catalog(20000),
  'w.plain': () => plain(50000, false),
  'w.entities': () => plain(50000, true),
  'w.async.catalog': () => asyncCatalog(20000),
  'w.async.korean': () => asyncKorean(true),
  'w.async.korean.noflush': () => asyncKorean(false),
  'cw.sync': () => { const s = people.writeSync(data); U(s); return s.length; },
  'cw.async': () => people.write(data).then(s => { U(s); return s.length; }),
  'r.stream.mid': () => readStream(mid),
  'r.event.mid': () => readEvent(midStr),
  'r.stream.entity': () => readStream(entDoc),
  'r.stream.attr': () => readStream(attrDoc),
  'r.stream.long': () => readStream(longDoc),
  'r.conv.mid': () => { const r = midSchema.parseSync(mid, { ...FR, maxEvents: 2e7 }); if (H) U(JSON.stringify(r)); return r.length; },
  'r.conv.small': () => { let n = 0; for (let i = 0; i < 2000; i++) { const r = bookSchema.parseSync(books); n += r.length; if (H && i === 0) U(JSON.stringify(r)); } return n; },
  'r.async.mid': () => asyncRead(mid, 64 * 1024),
};
const fn = W[workload]; if (!fn) throw new Error('unknown ' + workload);
const iters = Number(itersArg || 15);
H = crypto.createHash('sha1'); await fn(); const digest = H.digest('hex').slice(0, 12); H = null;
let check; const times = [];
for (let i = 0; i < iters; i++) { const t0 = performance.now(); check = await fn(); times.push(performance.now() - t0); }
const warm = times.slice(Math.floor(iters / 3)).sort((a, b) => a - b);
console.log(JSON.stringify({ median: warm[Math.floor(warm.length / 2)], min: warm[0], check: digest + ':' + check }));
