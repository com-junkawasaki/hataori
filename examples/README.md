# HATAORI CAS Jsonnet Export Examples

このディレクトリには、CAS (Content Addressed Store) の内容をJsonnet形式でエクスポートした例ファイルが含まれています。

## 生成ファイル

### `cas-full-export.jsonnet`
- **完全エクスポート**: メタデータ、コメント、完全なASTデータを含む
- **サイズ**: ~16KB
- **用途**: デバッグ、完全な情報が必要な場合

### `cas-compact-export.jsonnet`
- **コンパクトエクスポート**: メタデータなし、ASTを簡略化
- **サイズ**: ~2KB
- **用途**: 本番環境、サイズが重要な場合

### `cas-exported-only.jsonnet`
- **エクスポート関数のみ**: エクスポートされた関数のみを含む
- **サイズ**: ~2.3KB
- **用途**: パブリックAPIの分析、公開関数のみが必要な場合

### `cas-full-ast.jsonnet`
- **完全ASTエクスポート**: 完全なASTデータを含む
- **サイズ**: ~16KB
- **用途**: AST解析、詳細なコード分析

## 使用方法

### 基本的なJsonnet評価

```bash
# JSONとして評価
jsonnet examples/cas-compact-export.jsonnet

# YAMLとして出力
jsonnet -y examples/cas-compact-export.jsonnet
```

### ユーティリティ関数の使用

```bash
# 関数名で検索
jsonnet -e 'local cas = import "examples/cas-compact-export.jsonnet"; cas.getFunctionByName("add")'

# 全関数名を取得
jsonnet -e 'local cas = import "examples/cas-compact-export.jsonnet"; cas.getAllFunctionNames()'

# エクスポート関数のみ取得
jsonnet -e 'local cas = import "examples/cas-compact-export.jsonnet"; cas.getExportedFunctions()'

# 依存関係グラフを取得
jsonnet -e 'local cas = import "examples/cas-compact-export.jsonnet"; cas.getDependencyGraph()'

# 依存関係のある関数を取得
jsonnet -e 'local cas = import "examples/cas-compact-export.jsonnet"; cas.getFunctionsWithDependencies()'
```

### プログラム的な使用

```jsonnet
// 依存関係グラフを表示するJsonnetプログラム
local cas = import "examples/cas-compact-export.jsonnet";

{
  summary: {
    totalFunctions: std.length(std.objectFields(cas.functions)),
    exportedFunctions: std.length(std.objectFields(cas.getExportedFunctions())),
    functionsWithDeps: std.length(std.objectFields(cas.getFunctionsWithDependencies())),
  },
  dependencyGraph: cas.getDependencyGraph(),
  allNames: cas.getAllFunctionNames(),
}
```

## サンプル関数

生成された例では以下のTypeScript関数が処理されています：

```typescript
export function add(a: number, b: number): number {
  return a + b;
}

export function multiply(a: number, b: number): number {
  return a * b;
}

export function compute(x: number): number {
  return add(multiply(x, 2), 1);
}

export function fibonacci(n: number): number {
  if (n <= 1) return n;
  return add(fibonacci(n - 1), fibonacci(n - 2));
}

function helper(value: string): string {
  return value.toUpperCase();
}
```

## Jsonnetユーティリティ関数

各エクスポートファイルには以下の関数が含まれます：

- `getFunctionByName(name)`: 関数名で関数情報を検索
- `getExportedFunctions()`: エクスポートされた関数のみを取得
- `getDependencyGraph()`: 関数間の依存関係グラフを生成
- `getAllFunctionNames()`: 全ての関数名をリストアップ
- `getFunctionsWithDependencies()`: 依存関係のある関数を取得

## 再生成

例ファイルを再生成するには：

```bash
npm run generate-examples
```

これにより、最新のHATAORI実装で新しい例ファイルが生成されます。
