---
title: Getting Started
description: Learn how to install and set up StAX-XML in your project
head:
  - tag: meta
    attrs:
      property: og:image
      content: https://clickin.github.io/stax-xml/og/guide/getting-started.png
  - tag: meta
    attrs:
      property: og:image:width
      content: "1200"
  - tag: meta
    attrs:
      property: og:image:height
      content: "630"
  - tag: meta
    attrs:
      name: twitter:image
      content: https://clickin.github.io/stax-xml/og/guide/getting-started.png
slug: v1.1.0/guide/getting-started
---

StAX-XML is a high-performance, pull-based XML parser for JavaScript/TypeScript that works across JavaScript runtimes with a pure JavaScript parser core.

## Installation

Install StAX-XML using your preferred package manager:

```bash
# npm
npm install stax-xml

# yarn
yarn add stax-xml

# pnpm
pnpm add stax-xml

# bun
bun add stax-xml
```

**ESM-only package:** StAX-XML is published as ESM-only. Use `import { ... } from 'stax-xml'`; `require('stax-xml')` is not supported.

### Browser CDN

Without a bundler, import the ESM bundle from jsDelivr:

```html
<script type="module">
  import {
    EventReaderSync,
    XmlEventType,
  } from 'https://cdn.jsdelivr.net/npm/stax-xml@latest/dist/index.js';

  for (const event of new EventReaderSync('<root><item>ok</item></root>')) {
    if (event.type === XmlEventType.START_ELEMENT) console.log(event.name);
  }
</script>
```

The converter bundle (`https://cdn.jsdelivr.net/npm/stax-xml@latest/dist/converter.js`) and unpkg mirrors (`https://unpkg.com/stax-xml@latest/dist/index.js`, `https://unpkg.com/stax-xml@latest/dist/converter.js`) are also available. All of them are ESM URLs—not global `<script src>` files—so load them with `type="module"`, and pin an exact version (for example, `stax-xml@<version>`) in production.

## Platform Compatibility

StAX-XML keeps a Web Standard API baseline, making it compatible with:

- **Node.js** (v20.19+)
- **Bun** (any version)
- **Web Browsers** (modern browsers)
- **Edge Runtime** (Vercel, Cloudflare Workers, etc.)

Browser parsing uses the same JavaScript parser path as server runtimes, so deployments do not need binary parser artifacts.

## Core Concepts

StAX-XML provides two main parsing approaches:

### Asynchronous Parsing (EventReader)
For memory-efficient processing of large XML files using streams:

```typescript
import { EventReader } from 'stax-xml';

const reader = new EventReader(readableStream);
for await (const event of reader) {
  // Process XML events
}
```

### Synchronous Parsing (EventReaderSync)
For high-performance parsing of smaller, in-memory XML strings:

```typescript
import { EventReaderSync } from 'stax-xml';

const reader = new EventReaderSync(xmlString);
for (const event of reader) {
  // Process XML events
}
```

For known XML-to-object output, prefer `stax-xml/converter`. For manual
allocation-sensitive traversal, use `StreamReaderSync` for synchronous
string/byte input or `StreamReader` for asynchronous byte input.

## Next Steps

- [Quick Start Guide](/stax-xml/guide/quick-start/) - Jump right in with practical examples
- [Examples](/stax-xml/guide/examples/) - See real-world usage patterns
