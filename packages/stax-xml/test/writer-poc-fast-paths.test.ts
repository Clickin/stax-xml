import { describe, expect, it } from 'vitest';
import { Writer, WriterSync, WriterSyncSink } from '../src/index';

const ch = (...codes: number[]) => String.fromCharCode(...codes);

function collect() {
  const chunks: Uint8Array[] = [];
  const stream = new WritableStream<Uint8Array>({ write(chunk) { chunks.push(chunk); } });
  return { stream, text: () => new TextDecoder().decode(Buffer.concat(chunks)) };
}

describe('writer fast paths', () => {
  it('async writer reports validation errors as rejected promises, not sync throws', async () => {
    const { stream } = collect();
    const writer = new Writer(stream);
    let promise: Promise<unknown> | undefined;
    expect(() => { promise = writer.writeStartElement('1bad'); }).not.toThrow();
    await expect(promise).rejects.toThrow('Invalid XML element name');
    expect(() => { promise = writer.writeCharacters(ch(1)); }).not.toThrow();
    await expect(promise).rejects.toThrow('Invalid XML character');
    expect(() => { promise = writer.writeEvent(undefined as never); }).not.toThrow();
    await expect(promise).rejects.toThrow();
  });

  it('async writer encodes multibyte text across buffer boundaries without auto flush', async () => {
    const { stream, text } = collect();
    const writer = new Writer(stream, { bufferSize: 16, enableAutoFlush: false });
    const value = ('가나다' + ch(0xd83d, 0xde00) + '라마').repeat(50);
    await writer.writeStartElement('r');
    await writer.writeCharacters(value);
    await writer.writeEndElement();
    await writer.writeEndDocument();
    expect(text()).toBe('<r>' + value + '</r>');
  });

  it('sync writer: simple and self-closing start elements, lazy attribute sets, fused escaping', () => {
    const writer = new WriterSync();
    writer.writeStartElement('root');
    writer.writeStartElement('empty', { selfClosing: true });
    writer.writeStartElement('a');
    writer.writeAttribute('x', 'Tom & "J" <' + "'" + '>');
    expect(() => writer.writeAttribute('x', 'dup')).toThrow('Duplicate attribute');
    writer.writeCharacters('a<b>&c ' + ch(0xd83d, 0xde00));
    writer.writeEndElement();
    writer.writeEndElement();
    writer.writeEndDocument();
    expect(writer.getXmlString()).toBe('<root><empty/><a x="Tom &amp; &quot;J&quot; &lt;&apos;&gt;">a&lt;b&gt;&amp;c ' + ch(0xd83d, 0xde00) + '</a></root>');
  });

  it('fused escaping rejects invalid characters and lone surrogates', () => {
    for (const bad of [ch(0), ch(0xd800), ch(0xdc00) + 'x', ch(0xd800) + 'x', ch(0xfffe), ch(0xffff)]) {
      const writer = new WriterSync();
      writer.writeStartElement('r');
      expect(() => writer.writeCharacters(bad)).toThrow('Invalid XML character');
    }
  });

  it('ASCII NCName fast path still rejects invalid names', () => {
    for (const bad of ['', '1a', '-a', 'a:b', 'a b', '.x']) {
      expect(() => new WriterSync().writeStartElement(bad)).toThrow('Invalid XML');
    }
    const writer = new WriterSync();
    writer.writeStartElement('_a-1.b');
    writer.writeStartElement('été', { selfClosing: true });
    writer.writeEndDocument();
    expect(writer.getXmlString()).toBe('<_a-1.b><été/></_a-1.b>');
  });

  it('WriterSyncSink buffers small chunks and flushes at the threshold', () => {
    const out: string[] = [];
    const writer = new WriterSyncSink({ write: (chunk: string) => { out.push(chunk); } }, { bufferSize: 8, flushThreshold: 4 });
    writer.writeStartElement('ab');
    writer.writeCharacters('xy');
    writer.writeEndElement();
    writer.writeEndDocument();
    expect(out.join('')).toBe('<ab>xy</ab>');
    expect(out.length).toBeGreaterThan(1);
  });

  describe.each([true, false])('flushThreshold larger than bufferSize (enableAutoFlush: %s)', (enableAutoFlush) => {
    it.each([
      ['ASCII', 'abcdefghij'.repeat(40)],
      ['multibyte UTF-8', ('가나다' + ch(0xd83d, 0xde00) + 'é').repeat(40)],
    ])('does not truncate %s text', async (_name, value) => {
      const { stream, text } = collect();
      const writer = new Writer(stream, { bufferSize: 16, flushThreshold: 100, enableAutoFlush });
      await writer.writeStartElement('r');
      await writer.writeCharacters(value);
      await writer.writeEndElement();
      await writer.writeEndDocument();
      await writer.close();
      expect(text()).toBe('<r>' + value + '</r>');
    });

    it.each([
      ['ASCII', 'abcdefghijklmnopqrstuvwxyz'],
      ['multibyte UTF-8', '가나다라마바사아자차'],
    ])('does not truncate medium %s chunks that exceed the buffer but not the threshold', async (_name, chunk) => {
      const { stream, text } = collect();
      const writer = new Writer(stream, { bufferSize: 16, flushThreshold: 100, enableAutoFlush });
      await writer.writeStartElement('r');
      for (let i = 0; i < 5; i++) await writer.writeCharacters(chunk);
      await writer.writeEndElement();
      await writer.writeEndDocument();
      expect(text()).toBe('<r>' + chunk.repeat(5) + '</r>');
    });
  });
});
