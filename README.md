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

### プロセスノード

- **source_parser**: SWC で TypeScript を AST にパース
- **function_extractor**: トップレベル関数/定数を抽出
- **ast_normalizer**: AST を正規化（コメント・空白除去）
- **dependency_analyzer**: 関数間の依存関係を分析
- **hash_generator**: メルクルハッシュを生成
- **cas_store**: Content Addressed Store に保存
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
  storeBackend: 'memory'
});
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

**HATAORI** - 関数をハッシュで、純粋さを能力で、分散をネットワークで。
