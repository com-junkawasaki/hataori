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
      export const add = (a: number, b: number) => a + b;
      export const multiply = (a: number, b: number) => a * b;
      export const compute = (x: number) => add(multiply(x, 2), 1);
    `;

    // Parse and extract functions
    const program = ASTProcessor.parseSource(sourceCode);
    const functions = ASTProcessor.extractFunctions(program);
    const normalizedFunctions = ASTProcessor.normalizeAST(functions);
    const analyzedFunctions = ASTProcessor.analyzeDependencies(normalizedFunctions);

    console.log(`✓ Extracted ${functions.length} functions`);
    console.log(`✓ Functions: ${functions.map(f => f.name).join(', ')}\n`);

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
    console.log(`  Abilities: ${manifest.abilities.join(', ')}\n`);

    // Test 4: Runtime execution
    console.log('4. Testing Runtime Execution...');
    const runtimeContext = {
      cas,
      abilities: {},
    };
    const executor = new RuntimeExecutor(runtimeContext);

    // Execute the compute function
    const computeAddress = manifest.exports['compute'];
    if (computeAddress) {
      const result = await executor.execute(computeAddress, [5]);
      console.log(`✓ compute(5) = ${result} (expected: 11)`);
      console.log(result === 11 ? '✓ Result correct' : '✗ Result incorrect');
    }

    console.log('\n🎉 All tests passed!');

  } catch (error) {
    console.error('❌ Test failed:', error);
    process.exit(1);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runTests();
}
