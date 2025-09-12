// Generate CAS Jsonnet export examples

import { ASTProcessor } from '../src/ast/ASTProcessor';
import { HashGenerator } from '../src/hashing/HashGenerator';
import { Linker } from '../src/linking/Linker';
import { MemoryCAS } from '../src/index';
import * as fs from 'fs';
import * as path from 'path';

async function generateExamples() {
  console.log('🔧 Generating CAS Jsonnet export examples...\n');

  // Sample TypeScript code with functions
  const sourceCode = `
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
  `;

  // Process the code through HATAORI pipeline
  console.log('📝 Processing TypeScript code...');
  const program = ASTProcessor.parseSource(sourceCode);
  const functions = ASTProcessor.extractFunctions(program);
  const normalized = ASTProcessor.normalizeAST(functions);
  const analyzed = ASTProcessor.analyzeDependencies(normalized);

  console.log(`✅ Extracted ${functions.length} functions`);
  functions.forEach(f => console.log(`   - ${f.name} (${f.isExported ? 'exported' : 'internal'})`));

  // Generate hashes
  const hashGen = new HashGenerator();
  const hashed = hashGen.generateHashes(analyzed);
  console.log('✅ Generated hashes');

  // Store in CAS
  const cas = new MemoryCAS();
  for (const func of hashed) {
    if (func.hash) {
      await cas.store(func.hash, func);
    }
  }
  console.log('✅ Stored functions in CAS');

  // Generate different Jsonnet export examples
  const examplesDir = path.join(__dirname);

  // Example 1: Full export with metadata and comments
  console.log('\n📄 Example 1: Full export (metadata + comments)');
  const fullExport = await cas.exportToJsonnet({
    includeMetadata: true,
    includeComments: true,
    compactAST: false,
    version: '1.0.0-example',
  });

  fs.writeFileSync(path.join(examplesDir, 'cas-full-export.jsonnet'), fullExport);
  console.log(`✅ Saved: cas-full-export.jsonnet (${fullExport.length} chars)`);

  // Example 2: Compact export (minimal)
  console.log('\n📄 Example 2: Compact export (minimal)');
  const compactExport = await cas.exportToJsonnet({
    includeMetadata: false,
    includeComments: false,
    compactAST: true,
    version: '1.0.0-compact',
  });

  fs.writeFileSync(path.join(examplesDir, 'cas-compact-export.jsonnet'), compactExport);
  console.log(`✅ Saved: cas-compact-export.jsonnet (${compactExport.length} chars)`);

  // Example 3: Exported functions only
  console.log('\n📄 Example 3: Exported functions only');
  const exportedOnlyExport = await cas.exportToJsonnet({
    includeMetadata: true,
    includeComments: true,
    compactAST: true,
    version: '1.0.0-exported-only',
    filterFunctions: (func) => func.isExported === true,
  });

  fs.writeFileSync(path.join(examplesDir, 'cas-exported-only.jsonnet'), exportedOnlyExport);
  console.log(`✅ Saved: cas-exported-only.jsonnet (${exportedOnlyExport.length} chars)`);

  // Example 4: With full AST data
  console.log('\n📄 Example 4: Full AST data export');
  const fullAstExport = await cas.exportToJsonnet({
    includeMetadata: true,
    includeComments: true,
    compactAST: false,  // Include full AST data
    version: '1.0.0-full-ast',
  });

  fs.writeFileSync(path.join(examplesDir, 'cas-full-ast.jsonnet'), fullAstExport);
  console.log(`✅ Saved: cas-full-ast.jsonnet (${fullAstExport.length} chars)`);

  console.log('\n🎉 All examples generated successfully!');
  console.log('📁 Check the examples directory for generated Jsonnet files');
  console.log('\n💡 You can evaluate these files with:');
  console.log('   jsonnet examples/cas-full-export.jsonnet');
  console.log('   jsonnet examples/cas-compact-export.jsonnet');

  // Show summary
  console.log('\n📊 Summary:');
  const files = [
    'cas-full-export.jsonnet',
    'cas-compact-export.jsonnet',
    'cas-exported-only.jsonnet',
    'cas-full-ast.jsonnet',
  ];

  files.forEach(file => {
    const filePath = path.join(examplesDir, file);
    const stats = fs.statSync(filePath);
    console.log(`   ${file}: ${stats.size} bytes`);
  });
}

// Run the generator
if (require.main === module) {
  generateExamples().catch(console.error);
}
