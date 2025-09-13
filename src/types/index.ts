// HATAORI - TypeScript Merkle Lambda Linker Types

export interface ProcessNode {
  type: 'input' | 'output' | 'transformer' | 'analyzer' | 'storage' | 'resolver' | 'validator' | 'executor';
  description: string;
  inputs?: string[];
  outputs?: string[];
}

export interface DataChannel {
  type: 'data' | 'capability';
  from: string;
  to: string[];
  schema: string;
}

export interface FunctionDefinition {
  id: string;
  name: string;
  ast: any; // SWC AST node
  dependencies: string[];
  hash?: string;
  capabilities?: string[];
  isExported?: boolean;
}

export interface LinkManifest {
  exports: Record<string, string>; // name -> hash
  dependencies: Record<string, string>; // name -> hash
  capabilities: string[];
}

/**
 * Content Addressed Store (CAS) Interface
 *
 * CASはswc_plugin内で動作し、関数をハッシュベースで管理するストレージです。
 * 各コンパイルセッションで独立したインスタンスが作成され、
 * コンパイル完了時に破棄されることが一般的です。
 */
export interface ContentAddressedStore {
  /**
   * ハッシュをキーとしてデータを保存
   * @param hash コンテンツのハッシュ値
   * @param data 保存するデータ（関数定義など）
   */
  store(hash: string, data: any): Promise<void>;

  /**
   * ハッシュからデータを取得
   * @param hash コンテンツのハッシュ値
   * @returns 保存されたデータ
   */
  retrieve(hash: string): Promise<any>;

  /**
   * 指定されたハッシュのデータが存在するか確認
   * @param hash コンテンツのハッシュ値
   * @returns データが存在するかどうか
   */
  has(hash: string): Promise<boolean>;

  /**
   * CASの内容をJsonnet形式でエクスポート
   * @param options エクスポートオプション
   * @returns Jsonnet形式の文字列
   */
  exportToJsonnet(options?: JsonnetExportOptions): Promise<string>;
}

export interface JsonnetExportOptions {
  /**
   * エクスポートに含めるメタデータ
   */
  includeMetadata?: boolean;

  /**
   * ASTデータを簡略化して出力
   */
  compactAST?: boolean;

  /**
   * コメントを含める
   */
  includeComments?: boolean;

  /**
   * エクスポートのバージョン情報
   */
  version?: string;

  /**
   * 特定の関数のみをエクスポート
   */
  filterFunctions?: (func: FunctionDefinition) => boolean;
}

export interface Capability {
  name: string;
  interface: Record<string, Function>;
}

export interface RuntimeContext {
  capabilities: Record<string, Capability>;
  cas: ContentAddressedStore;
}

export interface ProcessNetwork {
  processes: Record<string, ProcessNode>;
  channels: Record<string, DataChannel>;
  constraints: {
    topological_order: string[];
    parallel_groups: string[][];
    critical_path: string[];
  };
}

export interface SWCPluginConfig {
  network: ProcessNetwork;
  runtime: RuntimeContext;
  options: {
    enableCapabilities: boolean;
    hashAlgorithm: 'blake3' | 'sha256';
    storeBackend: 'memory' | 'file' | 'ipfs';
  };
}
