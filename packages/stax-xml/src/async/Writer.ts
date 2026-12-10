import {
  assertXmlEncodingName,
  type AnyXmlEvent,
  type WriteElementOptions,
} from "@stax-xml/core";
import { WriterCore } from "../WriterCore.js";

/** Options shared by the asynchronous XML writer and its serializer core. */
export interface WriterOptions {
  encoding?: string;
  prettyPrint?: boolean;
  indentString?: string;
  addEntities?: { entity: string; value: string }[];
  autoEncodeEntities?: boolean;
  bufferSize?: number;
  flushThreshold?: number;
  enableAutoFlush?: boolean;
}
/** Text sink for external streaming encoders. */
export interface AsyncTextSink {
  readonly encoding: string;
  /** Write a serialized XML text chunk. */
  write(chunk: string): void | Promise<void>;
  /** Flush buffered text when supported. */
  flush?(): void | Promise<void>;
  /** Close the sink when supported. */
  close?(): void | Promise<void>;
}

/** Asynchronous I/O wrapper for the shared WriterCore serializer. */
export class Writer {
  private writer: WritableStreamDefaultWriter<Uint8Array> | undefined;
  private textSink: AsyncTextSink | undefined;
  private textBuffer = "";
  private readonly encoder = new TextEncoder();
  private buffer: Uint8Array;
  private bufferPosition = 0;
  private pendingText = "";
  private readonly core: WriterCore;
  private readonly bufferSize: number;
  private readonly flushThreshold: number;
  private readonly enableAutoFlush: boolean;

  constructor(
    output: WritableStream<Uint8Array> | AsyncTextSink,
    options: WriterOptions = {},
  ) {
    const textSink = isAsyncTextSink(output) ? output : undefined;
    if (textSink && typeof textSink.write !== "function")
      throw new TypeError("AsyncTextSink.write must be a function.");
    const encoding = textSink
      ? externalEncoding(textSink.encoding, options.encoding)
      : utf8Encoding(options.encoding);
    this.core = new WriterCore({ ...options, encoding }, (chunk) => {
      this.pendingText += chunk;
    });
    this.bufferSize = Math.max(1, options.bufferSize ?? 16 * 1024);
    const threshold = options.flushThreshold ?? 0.8;
    this.flushThreshold = Math.min(
      this.bufferSize,
      Math.max(1, Math.floor(threshold <= 1 ? this.bufferSize * threshold : threshold)),
    );
    this.enableAutoFlush = options.enableAutoFlush ?? true;
    this.buffer = new Uint8Array(this.bufferSize);
    if (textSink) this.textSink = textSink;
    else this.writer = (output as WritableStream<Uint8Array>).getWriter();
  }

  /**
   * Move text produced by a synchronous core call into the output buffer.
   * When it fits below the flush threshold no await is needed, so the common
   * per-call path resolves without an extra async frame.
   */
  private commitPending(): Promise<this> {
    const text = this.pendingText;
    this.pendingText = "";
    if (!text || this.bufferSync(text)) return Promise.resolve(this);
    return this.writeToBuffer(text).then(
      () => this,
      (error: unknown) => {
        this.pendingText = "";
        this.core.fail();
        throw error;
      },
    );
  }
  private bufferSync(text: string): boolean {
    const limit = this.enableAutoFlush ? this.flushThreshold : this.bufferSize;
    if (this.textSink) {
      if (!(this.textBuffer.length + text.length < limit)) return false;
      this.textBuffer += text;
      this.bufferPosition = this.textBuffer.length;
      return true;
    }
    // UTF-8 needs at most 3 bytes per UTF-16 code unit.
    if (!(this.bufferPosition + text.length * 3 < limit)) return false;
    this.bufferPosition += this.encoder.encodeInto(
      text,
      this.buffer.subarray(this.bufferPosition),
    ).written;
    return true;
  }
  /** Write an XML declaration. */
  public writeStartDocument(
    version: "1.0" = "1.0",
    encoding?: string,
    standalone?: boolean,
  ): Promise<this> {
    try {
      this.core.writeStartDocument(version, encoding, standalone);
    } catch (error) {
      this.pendingText = "";
      return Promise.reject(error);
    }
    return this.commitPending();
  }
  /** Open an element. */
  public writeStartElement(
    localName: string,
    options?: WriteElementOptions,
  ): Promise<this> {
    try {
      this.core.writeStartElement(localName, options);
    } catch (error) {
      this.pendingText = "";
      return Promise.reject(error);
    }
    return this.commitPending();
  }
  /** Close the current element. */
  public writeEndElement(): Promise<this> {
    try {
      this.core.writeEndElement();
    } catch (error) {
      this.pendingText = "";
      return Promise.reject(error);
    }
    return this.commitPending();
  }
  /** Write escaped character data. */
  public writeCharacters(text: string): Promise<this> {
    try {
      this.core.writeCharacters(text);
    } catch (error) {
      this.pendingText = "";
      return Promise.reject(error);
    }
    return this.commitPending();
  }
  /** Write a CDATA section. */
  public writeCData(cdata: string): Promise<this> {
    try {
      this.core.writeCData(cdata);
    } catch (error) {
      this.pendingText = "";
      return Promise.reject(error);
    }
    return this.commitPending();
  }
  /** Add an attribute to the open start tag. */
  public writeAttribute(
    localName: string,
    value: string,
    prefix?: string,
  ): Promise<this> {
    try {
      this.core.writeAttribute(localName, value, prefix);
    } catch (error) {
      this.pendingText = "";
      return Promise.reject(error);
    }
    return this.commitPending();
  }
  /** Add a namespace declaration to the open start tag. */
  public writeNamespace(prefix: string, uri: string): Promise<this> {
    try {
      this.core.writeNamespace(prefix, uri);
    } catch (error) {
      this.pendingText = "";
      return Promise.reject(error);
    }
    return this.commitPending();
  }
  /** Write an XML comment. */
  public writeComment(comment: string): Promise<this> {
    try {
      this.core.writeComment(comment);
    } catch (error) {
      this.pendingText = "";
      return Promise.reject(error);
    }
    return this.commitPending();
  }
  /** Write a processing instruction. */
  public writeProcessingInstruction(
    target: string,
    data?: string,
  ): Promise<this> {
    try {
      this.core.writeProcessingInstruction(target, data);
    } catch (error) {
      this.pendingText = "";
      return Promise.reject(error);
    }
    return this.commitPending();
  }
  /** Write a document type declaration. */
  public writeDTD(value: string): Promise<this> {
    try {
      this.core.writeDTD(value);
    } catch (error) {
      this.pendingText = "";
      return Promise.reject(error);
    }
    return this.commitPending();
  }
  /** Write one standard materialized XML event. */
  public writeEvent(event: AnyXmlEvent): Promise<this> {
    try {
      if (event.type === "END_DOCUMENT")
        return this.writeEndDocument().then(() => this);
      this.core.writeEvent(event);
    } catch (error) {
      this.pendingText = "";
      return Promise.reject(error);
    }
    return this.commitPending();
  }
  /** Write trusted XML text without escaping. */
  public writeRaw(xml: string): Promise<this> {
    try {
      this.core.writeRaw(xml);
    } catch (error) {
      this.pendingText = "";
      return Promise.reject(error);
    }
    return this.commitPending();
  }

  /** Finish the XML document and close the output. */
  public async writeEndDocument(): Promise<void> {
    if (this.core.closed || this.core.failed) return;
    try {
      this.core.writeEndDocument();
    } catch (error) {
      this.pendingText = "";
      throw error;
    }
    await this.commitPending();
    await this.flushBuffer();
    try {
      if (this.textSink) {
        await this.textSink.flush?.();
        await this.textSink.close?.();
      } else await this.writer!.close();
    } catch (error) {
      this.core.fail();
      throw error;
    }
  }
  /** Close the writer and its output. */
  public async close(): Promise<void> {
    await this.writeEndDocument();
  }
  /** Flush buffered output. */
  public async flush(): Promise<void> {
    if (this.core.failed || this.core.closed)
      throw new Error("Cannot flush: Writer is closed or in error state");
    await this.flushBuffer();
    try {
      await this.textSink?.flush?.();
    } catch (error) {
      this.core.fail();
      throw error;
    }
  }

  private async writeToBuffer(text: string): Promise<void> {
    if (this.textSink) {
      // bufferSync already took every chunk that stays below the limit.
      this.textBuffer += text;
      this.bufferPosition = this.textBuffer.length;
      await this.flushBuffer();
      return;
    }
    let offset = 0;
    while (offset < text.length) {
      if (this.bufferPosition >= this.bufferSize) await this.flushBuffer();
      const source = offset ? text.slice(offset) : text;
      const { read, written } = this.encoder.encodeInto(
        source,
        this.buffer.subarray(this.bufferPosition),
      );
      if (!written) {
        await this.flushBuffer();
        const codePoint = String.fromCodePoint(source.codePointAt(0)!);
        await this.writeBytes(this.encoder.encode(codePoint));
        offset += codePoint.length;
        continue;
      }
      this.bufferPosition += written;
      offset += read;
      if (this.enableAutoFlush && this.bufferPosition >= this.flushThreshold)
        await this.flushBuffer();
    }
  }
  private async flushBuffer(): Promise<void> {
    if (!this.bufferPosition) return;
    if (this.textSink) {
      const chunk = this.textBuffer;
      this.textBuffer = "";
      this.bufferPosition = 0;
      await this.writeText(chunk);
      return;
    }
    const chunk = this.buffer.subarray(0, this.bufferPosition);
    this.buffer = new Uint8Array(this.bufferSize);
    this.bufferPosition = 0;
    await this.writeBytes(chunk);
  }
  private async writeBytes(chunk: Uint8Array): Promise<void> {
    try {
      await this.writer!.write(chunk);
    } catch (error) {
      this.core.fail();
      throw error;
    }
  }
  private async writeText(chunk: string): Promise<void> {
    try {
      await this.textSink!.write(chunk);
    } catch (error) {
      this.core.fail();
      throw error;
    }
  }
}
function isAsyncTextSink(
  output: WritableStream<Uint8Array> | AsyncTextSink,
): output is AsyncTextSink {
  return typeof (output as WritableStream<Uint8Array>).getWriter !== "function";
}
function utf8Encoding(value = "utf-8"): "UTF-8" {
  if (value.toLowerCase() !== "utf-8")
    throw new Error(`Writer only supports UTF-8 output, received: ${value}`);
  return "UTF-8";
}
function externalEncoding(
  sinkEncoding: string,
  optionEncoding?: string,
): string {
  assertXmlEncodingName(sinkEncoding);
  const target =
    sinkEncoding.toLowerCase() === "utf-8" ? "UTF-8" : sinkEncoding;
  if (
    optionEncoding !== undefined &&
    optionEncoding.toLowerCase() !== target.toLowerCase()
  )
    throw new Error(
      `Writer encoding '${optionEncoding}' does not match output encoding '${target}'.`,
    );
  return target;
}
