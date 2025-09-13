// HATAORI - TypeScript Merkle Lambda Linker SWC Plugin

// SWC Plugin type definition
interface Plugin {
  visitor: any;
}
import { ProcessNetworkExecutor } from './core/ProcessNetwork';
import { SWCPluginConfig, ProcessNetwork, ContentAddressedStore, JsonnetExportOptions } from './types';
import * as dagConfig from '../dag.json';

export interface HataOptions {
  enableCapabilities?: boolean;
  hashAlgorithm?: 'blake3' | 'sha256';
  storeBackend?: 'memory' | 'file' | 'ipfs';
}

const defaultOptions: Required<HataOptions> = {
  enableCapabilities: true,
  hashAlgorithm: 'blake3',
  storeBackend: 'memory',
};

export function hata(options: HataOptions = {}): Plugin {
  const pluginOptions = { ...defaultOptions, ...options };

  return {
    visitor: {
      Program(program: any) {
        // CASはswc_plugin内で各コンパイルセッションごとに動作
        // 各ファイルの処理で独立したCASインスタンスを作成
        const config: SWCPluginConfig = {
          network: dagConfig as ProcessNetwork,
          runtime: {
            capabilities: {},
            cas: null as any, // 各セッションで新規作成
          },
          options: pluginOptions,
        };

        // 各コンパイルセッションでCASを初期化
        initializeRuntimeForSession(config);

        const executor = new ProcessNetworkExecutor(config.network, config);

        try {
          // Execute the process network with optimized parallel execution
          const executionResult = executor.executeOptimized({
            source_input: program,
          });

          // Transform the AST based on linker results
          const transformedProgram = transformWithLinker(program, executionResult, config);

          // Return the transformed program
          return transformedProgram;
        } catch (error) {
          console.error('Process network execution failed:', error);
          return program;
        }
      },

      // Additional visitors for specific transformations
      FunctionDeclaration(func: any) {
        // Handle function declarations
        return func;
      },

      VariableDeclaration(varDecl: any) {
        // Handle variable declarations (for top-level constants)
        return varDecl;
      },

      ExportDeclaration(exportDecl: any) {
        // Handle exports
        return exportDecl;
      },

      ImportDeclaration(importDecl: any) {
        // Handle imports (for dependency analysis)
        return importDecl;
      },
    },
  };
}

/**
 * Transform AST based on linker results
 * This replaces function calls with hash-based references that can be resolved at runtime
 */
export function transformWithLinker(program: any, executionResult: any, config: SWCPluginConfig): any {
  console.log('🔄 Transforming AST with linker results...');

  // Check if we have linker results
  if (!executionResult || !executionResult.linker) {
    console.log('⚠️  No linker results found, returning original program');
    return program;
  }

  const manifest = executionResult.linker;
  console.log(`📋 Linker manifest: ${Object.keys(manifest.exports || {}).length} exports`);

  // Create a mapping of function names to their content addresses
  const functionMap = new Map<string, string>();

  // Add exports to the mapping
  if (manifest.exports) {
    for (const [name, address] of Object.entries(manifest.exports)) {
      functionMap.set(name, address as string);
    }
  }

  // Add dependencies to the mapping (for internal function calls)
  if (manifest.dependencies) {
    for (const [name, address] of Object.entries(manifest.dependencies)) {
      functionMap.set(name, address as string);
    }
  }

  if (functionMap.size === 0) {
    console.log('⚠️  No functions to transform, returning original program');
    return program;
  }

  console.log(`🔧 Transforming ${functionMap.size} function references...`);

  // Transform the AST by replacing function calls
  const transformedProgram = transformFunctionCalls(program, functionMap, config);

  // Debug: Log transformation results
  console.log(`🔍 Transformation result: ${transformedProgram.body?.length || 0} statements`);
  if (transformedProgram.body && transformedProgram.body.length > 0) {
    console.log(`🔍 First statement: ${transformedProgram.body[0].type}`);
  }

  return transformedProgram;
}

/**
 * Transform function calls in AST to use hash-based resolution
 */
function transformFunctionCalls(program: any, functionMap: Map<string, string>, config: SWCPluginConfig): any {
  // Deep clone the program to avoid mutating the original
  const transformed = JSON.parse(JSON.stringify(program));

  // Walk through the AST and replace function calls
  walkAST(transformed, (node: any) => {
    if (node.type === 'CallExpression' && node.callee) {
      // Check if this is a direct function call to a mapped function
      if (node.callee.type === 'Identifier') {
        const functionName = node.callee.value;
        const contentAddress = functionMap.get(functionName);

        if (contentAddress) {
          console.log(`🔄 Transforming call to ${functionName} -> ${contentAddress}`);

          // Replace the function call with a runtime resolution call
          // Original: funcName(arg1, arg2)
          // Transformed: HATAORI.resolve('u#hash...')(arg1, arg2)
          node.callee = {
            type: 'CallExpression',
            callee: {
              type: 'MemberExpression',
              object: { type: 'Identifier', value: 'HATAORI' },
              property: { type: 'Identifier', value: 'resolve' }
            },
            arguments: [{
              type: 'StringLiteral',
              value: contentAddress
            }]
          };
        }
      }
      // TODO: Handle member expression calls like obj.method()
      // TODO: Handle indirect calls through variables
    }
  });

  // Add HATAORI runtime import if we made transformations
  if (hasTransformations(transformed, program)) {
    addRuntimeImport(transformed);
  }

  return transformed;
}

/**
 * Walk through AST and apply visitor function
 */
function walkAST(node: any, visitor: (node: any) => void): void {
  if (!node || typeof node !== 'object') return;

  visitor(node);

  // Recursively walk all properties
  if (Array.isArray(node)) {
    node.forEach(item => walkAST(item, visitor));
  } else {
    for (const key in node) {
      if (node.hasOwnProperty(key) && node[key]) {
        walkAST(node[key], visitor);
      }
    }
  }
}

/**
 * Check if any transformations were made by comparing ASTs
 */
function hasTransformations(transformed: any, original: any): boolean {
  // Simple check: look for HATAORI.resolve calls in transformed AST
  let hasHataoriCalls = false;

  walkAST(transformed, (node) => {
    if (node.type === 'CallExpression' &&
        node.callee?.type === 'MemberExpression' &&
        node.callee.object?.type === 'Identifier' &&
        node.callee.object.value === 'HATAORI' &&
        node.callee.property?.type === 'Identifier' &&
        node.callee.property.value === 'resolve') {
      hasHataoriCalls = true;
    }
  });

  return hasHataoriCalls;
}

/**
 * Add HATAORI runtime import to the program
 */
function addRuntimeImport(program: any): void {
  // Create import declaration for HATAORI runtime
  const importDecl = {
    type: 'ImportDeclaration',
    specifiers: [{
      type: 'ImportDefaultSpecifier',
      local: { type: 'Identifier', value: 'HATAORI' }
    }],
    source: {
      type: 'StringLiteral',
      value: 'hataori-runtime'  // This would be the runtime package
    }
  };

  // Add to the beginning of the program body
  if (program.body && Array.isArray(program.body)) {
    program.body.unshift(importDecl);
  }

  console.log('📦 Added HATAORI runtime import');
}

function initializeRuntimeForSession(config: SWCPluginConfig): void {
  // CASはswc_plugin内で各コンパイルセッションごとに新規作成
  // Initialize Content Addressed Store based on backend option
  switch (config.options.storeBackend) {
    case 'memory':
      // メモリ内CAS: コンパイルセッション内で一時的に使用
      config.runtime.cas = new MemoryCAS();
      break;
    case 'file':
      // ファイルベースCAS: 永続化が必要な場合
      config.runtime.cas = new FileCAS();
      break;
    case 'ipfs':
      // IPFSベースCAS: 分散ストレージ
      config.runtime.cas = new IPFSCAS();
      break;
  }

  // Initialize built-in capabilities for this session
  if (config.options.enableCapabilities) {
    config.runtime.capabilities = {
      clock: {
        name: 'clock',
        interface: {
          now: () => Date.now(),
        },
      },
      random: {
        name: 'random',
        interface: {
          generate: () => Math.random(),
        },
      },
      console: {
        name: 'console',
        interface: {
          log: (...args: any[]) => console.log(...args),
        },
      },
    };
  }
}

// CAS Implementations for SWC Plugin
// CASはswc_plugin内で動作し、各コンパイルセッションで独立したストレージを提供

/**
 * MemoryCAS - swc_plugin内での一時的なメモリ内ストレージ
 * 各コンパイルセッションで新規作成され、セッション終了時に破棄される
 */
export class MemoryCAS implements ContentAddressedStore {
  private storage = new Map<string, any>();

  async store(hash: string, data: any): Promise<void> {
    this.storage.set(hash, data);
  }

  async retrieve(hash: string): Promise<any> {
    return this.storage.get(hash);
  }

  async has(hash: string): Promise<boolean> {
    return this.storage.has(hash);
  }

  async exportToJsonnet(options: JsonnetExportOptions = {}): Promise<string> {
    const {
      includeMetadata = true,
      compactAST = true,
      includeComments = true,
      version = '1.0.0',
      filterFunctions,
    } = options;

    // Jsonnetのヘッダー部分
    let jsonnet = '';

    if (includeComments) {
      jsonnet += `// HATAORI CAS Export - Generated at ${new Date().toISOString()}\n`;
      jsonnet += `// Version: ${version}\n`;
      jsonnet += `// Total functions: ${this.storage.size}\n\n`;
    }

    jsonnet += '{\n';

    // メタデータ
    if (includeMetadata) {
      jsonnet += '  // Export metadata\n';
      jsonnet += `  metadata: {\n`;
      jsonnet += `    version: "${version}",\n`;
      jsonnet += `    timestamp: "${new Date().toISOString()}",\n`;
      jsonnet += `    totalFunctions: ${this.storage.size},\n`;
      jsonnet += `    exportedFunctions: ${Array.from(this.storage.values()).filter((f: any) => f.isExported).length},\n`;
      jsonnet += `  },\n\n`;
    }

    // 関数データ
    jsonnet += '  // Function definitions\n';
    jsonnet += '  functions: {\n';

    const functions = Array.from(this.storage.entries());
    const filteredFunctions = filterFunctions
      ? functions.filter(([hash, func]) => filterFunctions(func))
      : functions;

    filteredFunctions.forEach(([hash, func], index) => {
      const isLast = index === filteredFunctions.length - 1;

      if (includeComments) {
        jsonnet += `    // ${func.name} - ${hash}\n`;
      }

      jsonnet += `    "${hash}": {\n`;
      jsonnet += `      name: "${func.name}",\n`;
      jsonnet += `      hash: "${hash}",\n`;

      // 依存関係
      if (func.dependencies && func.dependencies.length > 0) {
        jsonnet += `      dependencies: ${JSON.stringify(func.dependencies)},\n`;
      } else {
        jsonnet += `      dependencies: [],\n`;
      }

      // エクスポートフラグ
      jsonnet += `      isExported: ${func.isExported || false},\n`;

      // ASTデータ（オプションで簡略化）
      if (compactAST) {
        jsonnet += `      ast: "compact",\n`;  // ASTはサイズが大きいので簡略化
      } else {
        jsonnet += `      ast: ${JSON.stringify(func.ast, null, 2).split('\n').map(line => '        ' + line).join('\n')},\n`;
      }

      jsonnet += `    }${isLast ? '' : ','}\n`;
    });

    jsonnet += '  },\n';

    // ユーティリティ関数
    if (includeComments) {
      jsonnet += '\n  // Utility functions\n';
    }

    jsonnet += '  // Get function by name\n';
    jsonnet += '  getFunctionByName(name)::\n';
    jsonnet += '    local allHashes = std.objectFields($.functions);\n';
    jsonnet += '    local matchingHashes = std.filter(\n';
    jsonnet += '      function(hash) $.functions[hash].name == name,\n';
    jsonnet += '      allHashes\n';
    jsonnet += '    );\n';
    jsonnet += '    if std.length(matchingHashes) > 0\n';
    jsonnet += '    then $.functions[matchingHashes[0]]\n';
    jsonnet += '    else null,\n\n';

    jsonnet += '  // Get exported functions\n';
    jsonnet += '  getExportedFunctions():: {\n';
    jsonnet += '    [hash]: $.functions[hash]\n';
    jsonnet += '    for hash in std.objectFields($.functions)\n';
    jsonnet += '    if $.functions[hash].isExported\n';
    jsonnet += '  },\n\n';

    jsonnet += '  // Get dependency graph\n';
    jsonnet += '  getDependencyGraph():: {\n';
    jsonnet += '    [$.functions[hash].name]: $.functions[hash].dependencies\n';
    jsonnet += '    for hash in std.objectFields($.functions)\n';
    jsonnet += '  },\n\n';

    jsonnet += '  // Get all function names\n';
    jsonnet += '  getAllFunctionNames():: [\n';
    jsonnet += '    $.functions[hash].name\n';
    jsonnet += '    for hash in std.objectFields($.functions)\n';
    jsonnet += '  ],\n\n';

    jsonnet += '  // Get functions with dependencies\n';
    jsonnet += '  getFunctionsWithDependencies():: {\n';
    jsonnet += '    [$.functions[hash].name]: $.functions[hash]\n';
    jsonnet += '    for hash in std.objectFields($.functions)\n';
    jsonnet += '    if std.length($.functions[hash].dependencies) > 0\n';
    jsonnet += '  },\n';

    jsonnet += '}\n';

    return jsonnet;
  }
}

/**
 * FileCAS - swc_plugin内での永続的なファイルベースストレージ
 * コンパイル結果のキャッシュや共有に使用可能
 */
class FileCAS implements ContentAddressedStore {
  private storage = new Map<string, any>();

  // File system based CAS implementation for SWC plugin
  // Can persist across compilation sessions if needed
  async store(hash: string, data: any): Promise<void> {
    // For now, use memory storage - TODO: Implement file persistence
    this.storage.set(hash, data);
  }

  async retrieve(hash: string): Promise<any> {
    // For now, use memory storage - TODO: Implement file retrieval
    return this.storage.get(hash) || null;
  }

  async has(hash: string): Promise<boolean> {
    // For now, use memory storage - TODO: Implement file existence check
    return this.storage.has(hash);
  }

  async exportToJsonnet(options?: JsonnetExportOptions): Promise<string> {
    // FileCAS also supports Jsonnet export (same as MemoryCAS for now)
    const memoryCas = new MemoryCAS();
    // Copy data to memory CAS for export
    for (const [hash, data] of this.storage) {
      await memoryCas.store(hash, data);
    }
    return memoryCas.exportToJsonnet(options);
  }
}

/**
 * IPFSCAS - swc_plugin内での分散型ストレージ
 * 分散環境での関数共有と配布に使用
 */
class IPFSCAS implements ContentAddressedStore {
  private storage = new Map<string, any>();

  // IPFS based CAS implementation for SWC plugin
  // Enables distributed function sharing across compilation environments
  async store(hash: string, data: any): Promise<void> {
    // For now, use memory storage - TODO: Implement IPFS storage
    this.storage.set(hash, data);
  }

  async retrieve(hash: string): Promise<any> {
    // For now, use memory storage - TODO: Implement IPFS retrieval
    return this.storage.get(hash) || null;
  }

  async has(hash: string): Promise<boolean> {
    // For now, use memory storage - TODO: Implement IPFS existence check
    return this.storage.has(hash);
  }

  async exportToJsonnet(options?: JsonnetExportOptions): Promise<string> {
    // IPFSCAS also supports Jsonnet export (same as MemoryCAS for now)
    const memoryCas = new MemoryCAS();
    // Copy data to memory CAS for export
    for (const [hash, data] of this.storage) {
      await memoryCas.store(hash, data);
    }
    return memoryCas.exportToJsonnet({
      ...options,
      version: options?.version || '1.0.0-ipfs',
      includeComments: options?.includeComments ?? true,
    });
  }
}

// Export types for consumers
export * from './types';
