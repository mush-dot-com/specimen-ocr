# specimen-ocr

[日本語](README.ja.md)

Compare OCR readings of one field by source.

## Install and use

```sh
npm install https://github.com/mush-dot-com/specimen-ocr/archive/refs/tags/v0.1.0.tar.gz
```

```js
import { compareReadings } from 'specimen-ocr';
console.log(compareReadings([{source:'A',text:'VII'},{source:'B',text:'VII'}]));
```

Supply independent source IDs. Disagreement requires review even with a majority. No OCR model is included.

[TypeScript](index.d.ts) · [ESM](examples/basic.mjs)

## Development

Run from the repository root with Node.js. No build or external dependencies required.

```sh
npm test
node examples/basic.mjs
```

[MIT](LICENSE)
