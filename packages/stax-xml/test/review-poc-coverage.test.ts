import { describe, expect, it } from 'vitest';
import { EventReaderSync, StreamReader, StreamReaderSync, Writer, XmlEventType, type AnyXmlEvent } from '../src/index';
import { x } from '../src/converter/index';

const ch = (...codes: number[]) => String.fromCharCode(...codes);
const enc = new TextEncoder();

function events(xml: string): AnyXmlEvent[] {
  return Array.from(new EventReaderSync(xml)) as AnyXmlEvent[];
}
function texts(xml: string): string {
  return events(xml)
    .filter((event) => event.type === XmlEventType.CHARACTERS)
    .map((event) => (event as { value: string }).value)
    .join('|');
}
async function* chunks(xml: string) {
  yield enc.encode(xml);
}
function sink() {
  return new WritableStream<Uint8Array>({ write() {} });
}

describe('TokenCursor scanning fast paths', () => {
  it('validates predefined entities and character references without decoding errors', () => {
    expect(texts('<r>&quot;&apos;&lt;&gt;&amp;&#65;&#x42;x</r>')).toBe('"' + "'" + '<>&ABx');
    expect(texts('<r>&#x4A;&#x4a;</r>')).toBe('JJ');
    expect(() => events('<r>&#;</r>')).toThrow('Unknown or invalid entity');
    expect(() => events('<r>&#x;</r>')).toThrow('Unknown or invalid entity');
    expect(() => events('<r>&#xZZ;</r>')).toThrow('Unknown or invalid entity');
    expect(() => events('<r>&#1114112;</r>')).toThrow('Unknown or invalid entity');
    expect(() => events('<r>&#0;</r>')).toThrow('Unknown or invalid entity');
    expect(() => events('<r>&quox;</r>')).toThrow('Unknown or invalid entity');
    expect(() => events('<r>&lx;</r>')).toThrow('Unknown or invalid entity');
    expect(() => events('<r>&amx;</r>')).toThrow('Unknown or invalid entity');
    expect(() => events('<r>&longname;</r>')).toThrow('Unknown or invalid entity');
  });

  it('scans long text spans natively with the same validation as the inline loop', () => {
    const long = 'a'.repeat(200);
    expect(texts('<r>' + long + '</r>')).toBe(long);
    expect(texts('<r>' + long + '&amp;' + long + '</r>')).toBe(long + '&' + long);
    expect(texts('<r>' + long + '] ]] x</r>')).toBe(long + '] ]] x');
    const pair = ch(0xd83d, 0xde00);
    expect(texts('<r>' + long + pair + long + '</r>')).toBe(long + pair + long);
    expect(() => events('<r>' + long + ']]>x</r>')).toThrow(']]>');
    expect(() => events('<r>' + long + ch(1) + '</r>')).toThrow('Invalid XML character');
    expect(() => events('<r>' + long + ch(0xd800) + 'x</r>')).toThrow('Invalid XML character');
    expect(() => events('<r>' + long + ch(0xdc00) + '</r>')).toThrow('Invalid XML character');
    expect(() => events('<r>' + long + ch(0xfffe) + '</r>')).toThrow('Invalid XML character');
  });

  it('scans non-ASCII element and attribute names and rejects invalid ones', () => {
    const start = events('<été ñame="1" b' + ch(0xd840, 0xdc00) + '="2"/>').find((event) => event.type === XmlEventType.START_ELEMENT) as {
      name: string;
      attributes: Map<string, { value: string }>;
    };
    expect(start.name).toBe('été');
    expect(start.attributes.get('ñame')!.value).toBe('1');
    expect(() => events('<r a' + ch(0xd7) + '="1"/>')).toThrow('Invalid XML name');
    expect(() => events('<r 1a="1"/>')).toThrow('Invalid XML name');
    expect(() => events('<r' + ch(0xd7) + '/>')).toThrow('Invalid XML name');
    expect(() => events('<1r/>')).toThrow('Invalid XML name');
  });
});

describe('reader attribute accessors', () => {
  it('StreamReaderSync returns direct attribute parts and undefined out of range', () => {
    const reader = new StreamReaderSync('<r xmlns:p="urn:p" p:a="1" b="2"/>');
    while (reader.next() && reader.eventType() !== XmlEventType.START_ELEMENT);
    expect(reader.attributeName(1)).toBe('p:a');
    expect(reader.attributePrefix(1)).toBe('p');
    expect(reader.attributePrefix(2)).toBe('');
    expect(reader.attributeNamespaceURI(1)).toBe('urn:p');
    const textReader = new StreamReaderSync('<r>hi</r>');
    while (textReader.next() && textReader.eventType() !== XmlEventType.CHARACTERS);
    expect(textReader.text()).toBe('hi');
    expect(textReader.text()).toBe('hi');
    for (const index of [-1, 3]) {
      expect(reader.attributeName(index)).toBeUndefined();
      expect(reader.attributePrefix(index)).toBeUndefined();
      expect(reader.attributeNamespaceURI(index)).toBeUndefined();
    }
  });

  it('async StreamReader exposes the same direct accessors', async () => {
    const reader = new StreamReader(chunks('<r xmlns:p="urn:p" p:a="1" b="x &amp; y"/>'));
    while ((await reader.next()) !== XmlEventType.START_ELEMENT);
    expect(reader.attributeName(1)).toBe('p:a');
    expect(reader.attributeLocalName(1)).toBe('a');
    expect(reader.attributePrefix(1)).toBe('p');
    expect(reader.attributeNamespaceURI(1)).toBe('urn:p');
    expect(reader.attributeValue(2)).toBe('x & y');
    expect(reader.attributeValue('b')).toBe('x & y');
    expect(reader.attributeValue('urn:p', 'a')).toBe('1');
    await reader.close();
  });
});

describe('converter attribute lookup', () => {
  it('caches lookups for elements with more than eight attributes', () => {
    const attrs = Array.from({ length: 10 }, (_, i) => 'a' + i + '="v' + i + '"').join(' ');
    const schema = x.array(
      x.object({ first: x.string().xpath('./@a0'), last: x.string().xpath('./@a9'), mid: x.string().xpath('./@a5') }),
      '/r/e',
    );
    expect(schema.parseSync('<r><e ' + attrs + '/></r>')).toEqual([{ first: 'v0', last: 'v9', mid: 'v5' }]);
  });

  it('does not resolve Object.prototype members as attributes for event input', () => {
    const schema = x.array(x.object({ t: x.string().xpath('./@toString') }), '/r/e');
    expect(schema.parseSync(events('<r><e a="1"/></r>'))).toEqual([{ t: '' }]);
  });
});

describe('async writer error paths stay rejections', () => {
  it('rejects for invalid attribute, namespace, PI, DTD, raw and end-document calls', async () => {
    const writer = new Writer(sink());
    await expect(writer.writeAttribute('a', 'b')).rejects.toThrow();
    await expect(writer.writeNamespace('p', 'urn:p')).rejects.toThrow();
    await writer.writeStartElement('r');
    await expect(writer.writeProcessingInstruction('xml')).rejects.toThrow();
    await expect(writer.writeDTD('DOCTYPE r')).rejects.toThrow();
    const ended = new Writer(sink());
    await ended.writeStartElement('r');
    await ended.writeEndDocument();
    await expect(ended.writeRaw('<x/>')).rejects.toThrow();
    const pending = new Writer(sink());
    await pending.writeEvent({ type: XmlEventType.START_ELEMENT, name: 'r', localName: 'r', prefix: '', namespaceURI: '', selfClosing: false } as never);
    await expect(pending.writeEndDocument()).rejects.toThrow('before all event elements were closed');
  });

  it('flushes a text sink once buffered text reaches the threshold', async () => {
    const out: string[] = [];
    const writer = new Writer({ encoding: 'UTF-8', write: (chunk: string) => { out.push(chunk); } }, { bufferSize: 8 });
    await writer.writeStartElement('r');
    await writer.writeCharacters('0123456789');
    await writer.writeEndDocument();
    expect(out.join('')).toBe('<r>0123456789</r>');
    expect(out.length).toBeGreaterThan(1);
  });
});

describe('writer name and character validation', () => {
  it('checks colons after non-ASCII name characters and accepts private-use characters', async () => {
    const writer = new Writer(sink());
    await expect(writer.writeStartElement('é:a')).rejects.toThrow('Invalid XML');
    await writer.writeStartElement('r');
    await writer.writeCharacters(ch(0xe000) + ch(0xff66));
    await writer.writeEndDocument();
  });
});
