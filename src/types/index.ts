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
  abilities?: string[];
  isExported?: boolean;
}

export interface LinkManifest {
  exports: Record<string, string>; // name -> hash
  dependencies: Record<string, string>; // name -> hash
  abilities: string[];
}

export interface ContentAddressedStore {
  store(hash: string, data: any): Promise<void>;
  retrieve(hash: string): Promise<any>;
  has(hash: string): Promise<boolean>;
}

export interface Ability {
  name: string;
  interface: Record<string, Function>;
}

export interface RuntimeContext {
  abilities: Record<string, Ability>;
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
    enableAbilities: boolean;
    hashAlgorithm: 'blake3' | 'sha256';
    storeBackend: 'memory' | 'file' | 'ipfs';
  };
}
