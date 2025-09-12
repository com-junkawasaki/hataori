# HATAORI - TypeScript Merkle Lambda Linker SWC Plugin

[![npm version](https://badge.fury.io/js/hata.svg)](https://badge.fury.io/js/hata)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

HATAORI は、[Unison](https://www.unison-lang.org/) のような**内容アドレス化**された関数管理システムを TypeScript/JavaScript 環境で実現する SWC プラグインです。

## 特徴

- 🚀 **内容アドレス化**: 関数をハッシュIDで管理（Unison 的アプローチ）
- 🛡️ **能力ベース副作用制御**: Abilities による純粋関数型プログラミング
- 🔗 **メルクルリンク**: 依存関係込みの確定的ハッシュ生成
- ⚡ **SWC 統合**: 高速な TypeScript トランスフォーメーション
- 🌐 **分散実行**: ハッシュベースの関数配送と実行

## インストール

```bash
npm install hata
```

## 基本的な使い方

### 1. SWC 設定

`.swcrc`:

```json
{
  "jsc": {
    "experimental": {
      "plugins": [
        ["hata", {
          "enableAbilities": true,
          "hashAlgorithm": "blake3",
          "storeBackend": "memory"
        }]
      ]
    }
  }
}
```

### 2. コード例

```typescript
// 純粋関数 - 自動的に内容アドレス化される
export const add = (a: number, b: number): number => a + b;

// 能力を使用した関数
type Abilities = { clock: { now(): number } };

export const getTimestamp = (A: Abilities) => () =>
  A.clock.now();
```

### 3. 実行

```typescript
import { RuntimeExecutor } from 'hata';

// ハッシュアドレスから関数を実行
const executor = new RuntimeExecutor(context);
const result = await executor.execute('u#abc123...', [1, 2]);
```

## アーキテクチャ

HATAORI は以下のプロセスネットワークで構成されています：

```
Source Code → AST Parse → Function Extract → Normalize → Dependency Analysis
    ↓              ↓            ↓            ↓            ↓
   Hash Gen → CAS Store → Name Resolve → Linker → Runtime Execute
```

### Content Addressed Store (CAS)

CAS は **SWC プラグイン内で動作する** ハッシュベースのストレージシステムです：

- **セッション単位**: 各コンパイルセッションで独立したCASインスタンスを作成
- **メモリ内**: デフォルトでメモリ内ストレージ（コンパイル完了時に破棄）
- **永続化オプション**: ファイル/IPFSベースの永続ストレージも利用可能
- **関数管理**: ハッシュによる関数定義の保存・取得・依存関係解決

```typescript
// CASの動作イメージ（プラグイン内）
const cas = new MemoryCAS(); // 各ファイルコンパイルで新規作成

// 関数をハッシュで保存
await cas.store(functionHash, functionDefinition);

// 依存関係から関数を取得
const dependency = await cas.retrieve(dependencyHash);
```

### CASの動作フロー

SWCプラグイン内でのCAS動作：

```typescript
// 1. 各ファイルコンパイルで新規CAS作成
Program(program) {
  const cas = new MemoryCAS(); // セッション単位

  // 2. 関数を処理しながらCASに保存
  const functions = extractFunctions(program);
  for (const func of functions) {
    const hash = generateHash(func);
    await cas.store(hash, func); // ハッシュで保存
  }

  // 3. 依存関係解決時にCASから取得
  const dependencies = await resolveDependencies(func.dependencies, cas);

  // 4. コンパイル完了時にCAS破棄（メモリ内）
}
```

### プロセスノード

- **source_parser**: SWC で TypeScript を AST にパース
- **function_extractor**: トップレベル関数/定数を抽出
- **ast_normalizer**: AST を正規化（コメント・空白除去）
- **dependency_analyzer**: 関数間の依存関係を分析
- **hash_generator**: メルクルハッシュを生成
- **cas_store**: **CASに保存**（プラグイン内動作）
- **name_resolver**: 名前からハッシュへの解決
- **linker**: マニフェスト生成とリンク
- **ability_checker**: 副作用制御の検証
- **runtime_executor**: 関数実行ランタイム

## 能力 (Abilities) システム

HATAORI は副作用を明示的な「能力」として制御します：

```typescript
// 定義済み能力
interface Clock { now(): number; sleep(ms: number): Promise<void> }
interface Random { generate(): number; seed(s: number): void }
interface Http { get(url: string): Promise<string> }
interface Console { log(...args: any[]): void }

// 使用例
export const logTime = (A: { clock: Clock; console: Console }) => () => {
  const time = A.clock.now();
  A.console.log(`Current time: ${time}`);
};
```

## CASのSWCプラグイン内動作

### コンパイルセッション単位のCAS

CASは **SWCプラグインの実行環境内で動作** し、各コンパイルセッションで独立したストレージを提供します：

```typescript
// .swcrc
{
  "jsc": {
    "experimental": {
      "plugins": [
        ["hata", {
          "storeBackend": "memory"  // 各ファイルで新規CAS作成
        }]
      ]
    }
  }
}

// 各.tsファイルコンパイル時に：
// 1. 新しいCASインスタンス作成
// 2. ファイル内の関数をCASに保存
// 3. 依存関係をCASから解決
// 4. コンパイル完了時にCAS破棄
```

### 複数ファイル間でのCAS共有

永続化オプションを使用すると、コンパイルセッション間でCASを共有できます：

```typescript
const plugin = hata({
  storeBackend: 'file'  // または 'ipfs'
});

// この場合、複数の.tsファイル間でCASが共有され、
// 関数定義の再利用と依存関係解決が可能
```

## 開発体験

### リネームの安全性

```typescript
// 元の関数
export const oldName = (x: number) => x * 2;

// リネーム後もハッシュは変わらず、参照は自動解決
export const newName = (x: number) => x * 2;
```

### テストの決定性

```typescript
// モック能力でのテスト
const testExecutor = executor.createTestContext();
const result = await testExecutor.execute(address, args);
```

## API リファレンス

### メイン関数

```typescript
import { hata } from 'hata';

// SWC プラグインとして使用
const plugin = hata({
  enableAbilities: true,
  hashAlgorithm: 'blake3',
  storeBackend: 'memory'  // 'memory' | 'file' | 'ipfs'
});

// CASバックエンドオプション:
// - 'memory': コンパイルセッション内の一時ストレージ（デフォルト）
// - 'file': ファイルシステムベースの永続ストレージ
// - 'ipfs': 分散型ストレージ（IPFS）
```

### CAS Jsonnetエクスポート

CASの内容をプログラム可能なJsonnet形式でエクスポートできます：

```typescript
// CASの内容をJsonnetとして出力
const jsonnetOutput = await cas.exportToJsonnet({
  includeMetadata: true,
  includeComments: true,
  compactAST: true,
  version: '1.0.0',
});

// Jsonnetファイルとして保存
fs.writeFileSync('cas-export.jsonnet', jsonnetOutput);
```

#### Jsonnetユーティリティ関数

生成されたJsonnetファイルには以下のユーティリティ関数が含まれます：

```jsonnet
// 関数名で検索
local cas = import "cas-export.jsonnet";
local addFunc = cas.getFunctionByName("add");

// 全関数名を取得
local allNames = cas.getAllFunctionNames();  // ["add", "multiply", ...]

// エクスポート関数のみ取得
local exports = cas.getExportedFunctions();

// 依存関係グラフを取得
local deps = cas.getDependencyGraph();  // { "add": [], "compute": ["add", "multiply"] }
```

#### エクスポートオプション

```typescript
await cas.exportToJsonnet({
  includeMetadata: true,     // バージョン、タイムスタンプを含む
  includeComments: true,     // コメントを含める
  compactAST: true,          // ASTを簡略化（サイズ削減）
  version: '1.0.0',          // バージョン情報
  filterFunctions: (func) => func.isExported  // 特定の関数のみ
});
```

#### 使用例

```bash
# CASの内容をJsonnetとしてエクスポート
npm run generate-examples

# 生成されたJsonnetファイルを操作
jsonnet -e 'local cas = import "examples/cas-compact-export.jsonnet"; cas.getFunctionByName("add")'

# 依存関係グラフを表示
jsonnet -e 'local cas = import "examples/cas-compact-export.jsonnet"; cas.getDependencyGraph()'
```

### ランタイム実行

```typescript
import { RuntimeExecutor } from 'hata';

const executor = new RuntimeExecutor(context);

// 関数実行
const result = await executor.execute('u#hash...', args);

// テストコンテキスト作成
const testExecutor = executor.createTestContext();
```

## ロードマップ

- [x] コアアーキテクチャとプロセスネットワーク
- [x] SWC プラグイン実装
- [x] AST 処理と関数抽出
- [x] メルクルハッシュ生成
- [x] リンキングとマニフェスト
- [x] Abilities システム
- [x] ランタイム実行エンジン
- [ ] IPFS バックエンド統合
- [ ] VS Code 拡張機能
- [ ] 分散実行ランタイム
- [ ] パフォーマンス最適化

## 貢献

1. Fork してください
2. Feature branch を作成 (`git checkout -b feature/AmazingFeature`)
3. 変更をコミット (`git commit -m 'Add some AmazingFeature'`)
4. Push (`git push origin feature/AmazingFeature`)
5. Pull Request を作成

## ライセンス

MIT License - 詳細は [LICENSE](LICENSE) を参照してください。

## 関連プロジェクト

- [Unison Language](https://github.com/unisonweb/unison) - インスピレーション元
- [SWC](https://github.com/swc-project/swc) - トランスフォーメーションフレームワーク
- [IPLD](https://github.com/ipld/ipld) - 分散データ構造

---

## CASの設計原則

### SWCプラグイン内動作の重要性

CASは **コンパイル時処理の一部として機能** し、以下の特徴を持ちます：

1. **セッション分離**: 各コンパイルセッションで独立したCASインスタンス
2. **メモリ効率**: デフォルトでメモリ内動作（コンパイル完了時に自動破棄）
3. **拡張性**: ファイル/IPFSベースの永続ストレージオプション
4. **関数中心**: ハッシュベースの関数管理と依存関係解決

```typescript
// CASのライフサイクル
Program(program) {
  // 1. プラグイン実行開始時にCAS作成
  const cas = new CAS();

  // 2. コンパイル処理中にCAS使用
  processFunctions(program, cas);

  // 3. プラグイン実行終了時にCAS破棄
  // (メモリ内なら自動破棄、永続化なら保存)
}
```

**HATAORI** - 関数をハッシュで、純粋さを能力で、分散をネットワークで。
