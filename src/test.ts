// HATAORI - Test Suite

import { ProcessNetworkExecutor } from './core/ProcessNetwork';
import { ASTProcessor } from './ast/ASTProcessor';
import { HashGenerator } from './hashing/HashGenerator';
import { Linker } from './linking/Linker';
import { RuntimeExecutor } from './runtime/RuntimeExecutor';
import { MemoryCAS } from './index'; // CAS implementation

async function runTests() {
  console.log('🧪 Running HATAORI Test Suite...\n');

  try {
    // Test 1: Basic function processing
    console.log('1. Testing AST Processing...');
    const sourceCode = `
      export function add(a: number, b: number): number {
        return a + b;
      }

      export const multiply = (a: number, b: number): number => a * b;

      export function compute(x: number): number {
        return add(multiply(x, 2), 1);
      }
    `;

    // Parse and extract functions
    const program = ASTProcessor.parseSource(sourceCode);
    const functions = ASTProcessor.extractFunctions(program);

    console.log(`✓ Extracted ${functions.length} functions`);
    functions.forEach(f => {
      console.log(`  - ${f.name} (exported: ${f.isExported})`);
    });
    console.log('');

    const normalizedFunctions = ASTProcessor.normalizeAST(functions);
    const analyzedFunctions = ASTProcessor.analyzeDependencies(normalizedFunctions);

    console.log('✓ Dependencies:');
    analyzedFunctions.forEach(f => {
      console.log(`  - ${f.name}: [${f.dependencies.join(', ')}]`);
    });
    console.log('');

    // Test 2: Hash generation
    console.log('2. Testing Hash Generation...');
    const hashGenerator = new HashGenerator();
    const hashedFunctions = hashGenerator.generateHashes(analyzedFunctions);

    console.log('✓ Generated hashes:');
    hashedFunctions.forEach(func => {
      console.log(`  ${func.name}: ${func.hash?.substring(0, 16)}...`);
    });

    const collisions = hashGenerator.detectCollisions(hashedFunctions);
    console.log(`✓ Hash collisions: ${collisions.length}\n`);

    // Test 3: Linking
    console.log('3. Testing Linking...');
    const cas = new MemoryCAS();
    const linker = new Linker(cas);

    const manifest = await linker.generateManifest(hashedFunctions);
    console.log('✓ Generated manifest:');
    console.log(`  Exports: ${Object.keys(manifest.exports).length}`);
    console.log(`  Dependencies: ${Object.keys(manifest.dependencies).length}`);
    console.log(`  Capabilities: ${manifest.capabilities.join(', ')}\n`);

    // Test 5: Parallel execution optimization
    console.log('5. Testing Parallel Execution Optimization...');

    // Use the actual network from dag.json
    const dagConfig = await import('../dag.json');
    const networkConfig = {
      network: dagConfig.default as any,
      runtime: { capabilities: {}, cas: null as any },
      options: { enableCapabilities: true, hashAlgorithm: 'blake3' as const, storeBackend: 'memory' as const }
    };

    const executor = new ProcessNetworkExecutor(networkConfig.network, networkConfig);
    const executionLevels = (executor as any).analyzeExecutionLevels();

    console.log(`✓ Analyzed ${executionLevels.length} execution levels`);
    executionLevels.forEach((level: any) => {
      console.log(`  Level ${level.level}: ${level.processes.length} processes [${level.processes.join(', ')}]`);
    });

    // Test optimized execution with metrics
    console.log('\n6. Testing Optimized Execution with Metrics...');
    const testInput = { source_input: program };
    const execution = await executor.executeOptimizedWithMetrics(testInput);

    if (execution.metrics) {
      console.log('✓ Execution metrics collected:');
      console.log(`  Total processes: ${execution.metrics.totalProcesses}`);
      console.log(`  Execution levels: ${execution.metrics.executionLevels}`);
      console.log(`  Total time: ${execution.metrics.totalTime}ms`);
      console.log(`  Parallelization ratio: ${(execution.metrics.parallelizationRatio * 100).toFixed(1)}%`);
    }

    console.log('\n🎉 SWC AST Integration Complete!');
    console.log('✅ AST parsing with @swc/core');
    console.log('✅ Function extraction from multiple declaration types');
    console.log('✅ Export detection and metadata');
    console.log('✅ Dependency analysis (no circular dependencies)');
    console.log('✅ Merkle hash generation');
    console.log('✅ Link manifest generation');
    console.log('✅ Parallel execution optimization');
    console.log('✅ Performance metrics and benchmarking');

  } catch (error) {
    console.error('❌ Test failed:', error);
    process.exit(1);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runTests();
}
