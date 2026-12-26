# specimen-ocr

[English](README.md)

同じ欄のOCR結果を出典ごとに照合します。

## 導入と使用例

```sh
npm install https://github.com/mush-dot-com/specimen-ocr/archive/refs/tags/v0.1.0.tar.gz
```

```js
import { compareReadings } from 'specimen-ocr';
console.log(compareReadings([{source:'A',text:'VII'},{source:'B',text:'VII'}]));
```

独立した出典ごとにIDを付けます。多数派があっても不一致は要確認です。画像認識モデルは含みません。

[TypeScript](index.d.ts) · [ESM](examples/basic.mjs)

## 開発

Node.jsでリポジトリのルートから実行できます。外部依存やビルドは不要です。

```sh
npm test
node examples/basic.mjs
```

[MIT](LICENSE)
