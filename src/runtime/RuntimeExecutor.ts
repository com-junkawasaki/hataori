// HATAORI - Runtime Executor

import { FunctionDefinition, ContentAddressedStore, RuntimeContext } from '../types';
import { Linker } from '../linking/Linker';
import { CapabilitiesManager, CapabilityValidator } from './CapabilitiesManager';
import { HashUtils } from '../hashing/HashGenerator';

export class RuntimeExecutor {
  private cas: ContentAddressedStore;
  private linker: Linker;
  private capabilitiesManager: CapabilitiesManager;
  private executionCache: Map<string, any> = new Map();

  constructor(context: RuntimeContext) {
    this.cas = context.cas;
    this.linker = new Linker(this.cas);
    this.capabilitiesManager = new CapabilitiesManager();
  }

  /**
   * Execute function by content address (runtime_executor process)
   */
  async execute(address: string, args: any[] = []): Promise<any> {
    // Check cache first
    if (this.executionCache.has(address)) {
      const cachedResult = this.executionCache.get(address);
      if (typeof cachedResult === 'function') {
        return cachedResult(...args);
      }
      return cachedResult;
    }

    // Load function definition
    const func = await this.linker.loadFunction(address);
    if (!func) {
      throw new Error(`Function not found: ${address}`);
    }

    // Validate abilities
    const validation = this.validateFunctionExecution(func);
    if (!validation.valid) {
      throw new Error(`Function execution blocked: ${validation.errors.join(', ')}`);
    }

    // Load dependencies
    const closure = await this.linker.resolveClosure(address);

    // Execute in dependency order
    const results = new Map<string, any>();

    for (const depFunc of closure.reverse()) { // Reverse to execute dependencies first
      const result = await this.executeFunction(depFunc, results);
      results.set(depFunc.name, result);
    }

    // Execute main function
    const mainResult = await this.executeFunction(func, results, args);

    // Cache result if it's a pure function
    if (this.isPureFunction(func)) {
      this.executionCache.set(address, mainResult);
    }

    return mainResult;
  }

  /**
   * Execute function with dependency injection
   */
  private async executeFunction(
    func: FunctionDefinition,
    dependencyResults: Map<string, any>,
    args: any[] = []
  ): Promise<any> {
    // Create capability injection object
    const capabilities = this.capabilitiesManager.createInjectionObject(func.capabilities || []);

    // Create dependency injection object
    const dependencies: Record<string, any> = {};
    for (const dep of func.dependencies) {
      if (dependencyResults.has(dep)) {
        dependencies[dep] = dependencyResults.get(dep);
      }
    }

    // Combine injections
    const injection = {
      ...capabilities,
      ...dependencies,
    };

    // Generate executable code
    const executableCode = this.generateExecutableCode(func, injection);

    // Execute in sandbox
    return this.executeInSandbox(executableCode, args);
  }

  /**
   * Generate executable JavaScript code with injections
   */
  private generateExecutableCode(func: FunctionDefinition, injection: Record<string, any>): string {
    // Convert AST back to code (simplified - in production use proper codegen)
    const funcCode = this.astToCode(func.ast);

    // Wrap with ability injection
    const injectionCode = Object.entries(injection)
      .map(([key, value]) => `const ${key} = ${JSON.stringify(value)};`)
      .join('\n');

    return `
      ${injectionCode}

      // Original function
      ${funcCode}

      // Export the function
      module.exports = ${func.name};
    `;
  }

  /**
   * Convert AST node back to code (simplified implementation)
   */
  private astToCode(ast: any): string {
    // Simplified AST to code conversion
    // In production, use a proper code generator
    if (ast.type === 'FunctionDeclaration') {
      const params = ast.params?.map((p: any) => p.name || p.value).join(', ') || '';
      const body = this.astToCode(ast.body);
      return `function ${ast.identifier?.value || ast.id?.name}(${params}) ${body}`;
    }

    if (ast.type === 'BlockStatement') {
      const statements = ast.stmts?.map((stmt: any) => this.astToCode(stmt)).join('\n') || '';
      return `{ ${statements} }`;
    }

    if (ast.type === 'ReturnStatement') {
      const arg = ast.argument ? this.astToCode(ast.argument) : '';
      return `return ${arg};`;
    }

    if (ast.type === 'CallExpression') {
      const callee = this.astToCode(ast.callee);
      const args = ast.arguments?.map((arg: any) => this.astToCode(arg)).join(', ') || '';
      return `${callee}(${args})`;
    }

    if (ast.type === 'Identifier') {
      return ast.value || ast.name;
    }

    if (ast.type === 'StringLiteral') {
      return `"${ast.value}"`;
    }

    if (ast.type === 'NumericLiteral') {
      return ast.value.toString();
    }

    // Fallback for unknown nodes
    return JSON.stringify(ast);
  }

  /**
   * Execute code in a sandboxed environment
   */
  private async executeInSandbox(code: string, args: any[] = []): Promise<any> {
    // Create a sandboxed context
    const sandbox = {
      console,
      setTimeout,
      setInterval,
      clearTimeout,
      clearInterval,
      // Add other safe globals as needed
    };

    try {
      // Use Function constructor for sandboxing (limited safety)
      const func = new Function(...Object.keys(sandbox), `
        ${code}
        return module.exports;
      `)(...Object.values(sandbox));

      // Execute the function
      if (typeof func === 'function') {
        return func(...args);
      } else {
        return func;
      }
    } catch (error) {
      throw new Error(`Execution failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Validate function before execution
   */
  private validateFunctionExecution(func: FunctionDefinition): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Check capability requirements
    if (func.capabilities && func.capabilities.length > 0) {
      const capabilityValidation = this.capabilitiesManager.validateRequirements(func.capabilities);
      if (!capabilityValidation.valid) {
        errors.push(`Missing capabilities: ${capabilityValidation.missing.join(', ')}`);
      }
    }

    // Check code safety
    const code = this.astToCode(func.ast);
    const safetyValidation = CapabilityValidator.validateCodeSafety(code);
    if (!safetyValidation.safe) {
      errors.push(...safetyValidation.violations);
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Check if function is pure (can be cached)
   */
  private isPureFunction(func: FunctionDefinition): boolean {
    // A function is pure if it only depends on its arguments and abilities
    // Simplified check - no side effects in the AST
    const code = this.astToCode(func.ast);
    const hasSideEffects = /\b(console|Date|Math\.random|fetch|require)\b/.test(code);

    return !hasSideEffects && (!func.capabilities || func.capabilities.length === 0);
  }

  /**
   * Clear execution cache
   */
  clearCache(): void {
    this.executionCache.clear();
  }

  /**
   * Get execution statistics
   */
  getStats(): { cacheSize: number; cacheHitRate: number } {
    return {
      cacheSize: this.executionCache.size,
      cacheHitRate: 0, // Would need to track hits/misses for real implementation
    };
  }

  /**
   * Create test execution context with mocks
   */
  createTestContext(): RuntimeExecutor {
    const testContext: RuntimeContext = {
      cas: this.cas,
      capabilities: {},
    };

    const testExecutor = new RuntimeExecutor(testContext);
    // Replace capabilities manager with mocks
    (testExecutor as any).capabilitiesManager = new CapabilitiesManager().createMockCapabilities();

    return testExecutor;
  }
}

// Utility for running functions from manifest
export class FunctionRunner {
  private executor: RuntimeExecutor;

  constructor(executor: RuntimeExecutor) {
    this.executor = executor;
  }

  /**
   * Run function by name from manifest
   */
  async runFromManifest(manifestPath: string, functionName: string, args: any[] = []): Promise<any> {
    // Load manifest
    const fs = require('fs');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

    const address = manifest.exports[functionName];
    if (!address) {
      throw new Error(`Function ${functionName} not found in manifest`);
    }

    return this.executor.execute(address, args);
  }

  /**
   * Run all exported functions from manifest
   */
  async runAllFromManifest(manifestPath: string): Promise<Record<string, any>> {
    const fs = require('fs');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

    const results: Record<string, any> = {};

    for (const [name, address] of Object.entries(manifest.exports)) {
      try {
        results[name] = await this.executor.execute(address as string);
      } catch (error) {
        results[name] = { error: error instanceof Error ? error.message : String(error) };
      }
    }

    return results;
  }
}
