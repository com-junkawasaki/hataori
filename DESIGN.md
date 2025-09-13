# HATAORI - Typescript Merkle Lambda Linker (+runtime)
# swc_plugin

可能です。**「Unison 的」= 内容アドレス化（関数をハッシュIDで管理）＋ 副作用を能力(capability)で制御 ＋ 分散実行を前提**という要件を、JS/TS/Deno 圏で再現するアーキテクチャをまとめます。

# ざっくり結論

* **実現可**：TypeScript をベースに、AST 正規化→関数単位の内容ハッシュ→コードベースDB→名前解決を「名前→ハッシュ」へ置換する**リンカ**＋**ランタイム**を作ればよい。
* **制約付きサブセット**（グローバル可変や `eval` 禁止、時刻/乱数は能力経由）を採用し、**能力(capabilities)** を「ケイパビリティ・オブジェクト + パーミッション」でモデル化すれば、Unison の純度に近づける。
* **配布・実行**は Deno/Node/Workers で「ハッシュ閉包」を動的取得して実行できる。

---

# 最小設計（MVP）

## 1) 内容アドレス化コードベース

* **関数抽出**：TS AST でトップレベル関数/定数式を抽出し、**正規化 AST**（空白・識別子名・コメント非依存）を作成。
* **ハッシュ**：`hash = blake3(normalizedAST + 子依存のハッシュ列)` のように**依存込みのメルクル化**。
* **ストア**：`LevelDB/SQLite` か `IPFS/IPLD` に `{hash: {ast, bytecode?, meta}}` を格納。
* **名前表**：`names -> hash` の薄いマップ。リネームは名前表だけ更新でOK（本体は不変）。

## 2) リンカ（名前→ハッシュ解決）

* TypeScript ソース内の参照を解決して**マニフェスト**を生成：

  ```json
  {
    "exports": { "main": "u#3f..ab" },
    "deps": ["u#12..cd", "u#98..ef", ...]
  }
  ```
* 実行時は「エクスポートのハッシュ」を入口に**閉包**をたぐり、未取得のハッシュはCASからフェッチ。

## 3)  capabilities（副作用の制御）

* Unison の `Ability` 相当を **ケイパビリティ・オブジェクト**で表現（Deno 権限モデルに親和的）。
* 例：`Clock`, `Random`, `Http`, `Fs` などを**明示注入**し、純粋コードからは直接触れない。

```ts
// Capability 定義
export interface Clock { now(): Promise<number> }
export interface Http  { get(u: string): Promise<string> }

// Capability を要求する関数（純粋核は引数だけを見る）
export const main /* u#?? */ = (A: { clock: Clock, http: Http }) =>
  A.http.get("https://example.com").then(_ => A.clock.now());
```

* **テスト**では偽実装を注入でき、決定性が上がる。

## 4) 実行ランタイム

* Deno/Node/Workers で動く小さな VM：

  * `run(hash, capabilities)` → 必要な依存のハッシュを CAS から取り寄せ、関数を評価。
  * ワーカー間やリモートに**ハッシュで関数を送達**可能（依存はハッシュで再取得）。

---

# JS/TS に合わせた現実的なガード

* **禁止/制限**：`eval`, `new Function`, グローバル汚染、プロトタイプ書換え、非決定 API（`Date.now`, `Math.random`）直呼び。
* **代替**：上記は**capability 経由**に置換。ESLint ルール＋TS トランスフォーマで強制。
* **決定性**：浮動小数や並行性は注意（同一 Node/deno でも違い得る）。必要なら bigint/decimal、順序制御を導入。

---

# 分散・デプロイ像

* **Deno 互換**：Deno の権限・URLローダーを活かし、`deno run u#...` で CAS からロード。
* **Workers/Edge**：Cloudflare Workers 等は**モジュールバンドル**が基本なので、ビルド時に「ハッシュ閉包」をパック、あるいはランタイムで `fetch(hash)`。
* **P2P/CAS**：IPFS/IPLD を使えば、**関数グラフ全体がメルクルDAG**になり、配布が容易。

---

# 開発体験（DX）

* **REPL**：`> expr` 行を含む “scratch.ts” を監視し、保存時に評価（Unison の watch 式相当）。
* **リネーム**：名前表のみ更新で**参照はハッシュ**なので壊れない。
* **リファクタ**：関数の中身が変わればハッシュが変わる → 依存が自動で再解決。

---

# サンプルの雰囲気

```ts
// @pure: ランタイムが検証（禁止APIがないか）
export const add /* u#e1.. */ = (a: number, b: number) => a + b;

// 明示的に capability を要求
type Capabilities = { clock: Clock, http: Http };

export const program /* u#7b.. */ = (A: Capabilities) => async () => {
  const t = await A.clock.now();
  const txt = await A.http.get("https://example.com");
  return { t, len: txt.length };
};

// 実行例
await run("u#7b..", { clock: sysClock(), http: denoHttp() });
```

---

# 移植の難所と回避策

* **動的特性**（プロトタイプ改変、`with`、`delete` 等）：**禁止**または**サンドボックスで隔離**。
* **ツリーシェイク**とハッシュ整合：**関数粒度**でメルクル化することで解決（バンドラ任せにしない）。
* **型安全**：TS を前提にし、capabilities は**明示型**。可能なら **型レベルで副作用種別**をエンコード（簡易 effect typing）。

---

# ロードマップ

1. **MVP**：TS→AST 正規化→ハッシュ化→CAS（ローカル）→リンカ→REPL/watch。
2. **Capabilities 層**：Deno 権限モデル連携、モック容易化、ESLint/TS 変換で違反検知。
3. **分散**：IPFS/IPLD バックエンド、Workers 実行、ハッシュ閉包のストリーミング。
4. **本格 DX**：VS Code 拡張（シンボル→ハッシュ解決、ジャンプ、リネーム安全化）、テストスナップショット by ハッシュ。

---

# 代替・近縁技術のヒント

* 内容アドレス化：Bazel/Nix の**メルクル化**思想は流用可。
* ケイパビリティ：Deno の Permissions、Agoric/SES の**capability security**は設計の参考。
* エフェクト：TS 界隈の effect ライブラリ（algebraic effects 風）を**capabilities の表現**に使える。

---

**結論**：TS/Deno 圏で「Unison 的 JavaScript」は十分に設計・試作可能です。
もしよければ、\*\*超小型の PoC 設計図（フォルダ構成＋ビルドスクリプト）\*\*をそのまま動く形で用意します。
