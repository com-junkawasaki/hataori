// HATAORI - Process Network Execution Engine

import { ProcessNode, DataChannel, ProcessNetwork, SWCPluginConfig } from '../types';

interface ExecutionLevel {
  level: number;
  processes: string[];
  dependencies: Set<string>;
}

interface ProcessPromise {
  processId: string;
  promise: Promise<any>;
  dependencies: string[];
}

interface ExecutionMetrics {
  totalProcesses: number;
  executionLevels: number;
  totalTime: number;
  levelTimes: number[];
  parallelizationRatio: number;
}

export class ProcessNetworkExecutor {
  private network: ProcessNetwork;
  private config: SWCPluginConfig;
  private processInstances: Map<string, any> = new Map();
  private dataChannels: Map<string, any> = new Map();

  constructor(network: ProcessNetwork, config: SWCPluginConfig) {
    this.network = network;
    this.config = config;
    this.initializeProcesses();
  }

  private initializeProcesses(): void {
    // Instantiate process nodes based on topological order
    const { topological_order } = this.network.constraints;

    for (const processId of topological_order) {
      const processConfig = this.network.processes[processId];
      if (!processConfig) continue;

      // Dynamic process instantiation based on type
      const processInstance = this.createProcessInstance(processId, processConfig);
      this.processInstances.set(processId, processInstance);
    }
  }

  private createProcessInstance(processId: string, config: ProcessNode): any {
    // Process factory based on node type
    switch (config.type) {
      case 'input':
        return new InputProcess(processId, config);
      case 'transformer':
        return new TransformerProcess(processId, config);
      case 'analyzer':
        return new AnalyzerProcess(processId, config);
      case 'storage':
        return new StorageProcess(processId, config);
      case 'resolver':
        return new ResolverProcess(processId, config);
      case 'validator':
        return new ValidatorProcess(processId, config);
      case 'executor':
        return new ExecutorProcess(processId, config);
      case 'output':
        return new OutputProcess(processId, config);
      default:
        throw new Error(`Unknown process type: ${config.type}`);
    }
  }

  async execute(input: any): Promise<any> {
    // Execute processes in topological order
    const { topological_order } = this.network.constraints;
    const results = new Map<string, any>();

    // Start with input processes
    for (const processId of topological_order) {
      const process = this.processInstances.get(processId);
      if (!process) continue;

      // Gather inputs from previous processes
      const inputs = this.gatherInputs(processId, results);

      // Execute process
      const output = await process.execute(inputs, this.config);

      // Store result
      results.set(processId, output);

      // Route output to channels
      this.routeOutputs(processId, output);
    }

    // Return final outputs
    return this.collectOutputs(results);
  }

  private gatherInputs(processId: string, results: Map<string, any>): any {
    const process = this.network.processes[processId];
    const inputs: any = {};

    if (process.inputs) {
      for (const inputId of process.inputs) {
        if (results.has(inputId)) {
          inputs[inputId] = results.get(inputId);
        }
      }
    }

    return inputs;
  }

  private routeOutputs(processId: string, output: any): void {
    const process = this.network.processes[processId];

    if (process.outputs) {
      for (const outputId of process.outputs) {
        const channel = this.findChannel(processId, outputId);
        if (channel) {
          this.dataChannels.set(`${processId}_${outputId}`, output);
        }
      }
    }
  }

  private findChannel(from: string, to: string): DataChannel | undefined {
    return Object.values(this.network.channels).find(
      channel => channel.from === from && channel.to.includes(to)
    );
  }

  private collectOutputs(results: Map<string, any>): any {
    const outputs: any = {};

    for (const [processId, result] of results) {
      const process = this.network.processes[processId];
      if (process.type === 'output') {
        outputs[processId] = result;
      }
    }

    return outputs;
  }

  // Parallel execution support
  async executeParallel(): Promise<any> {
    const { parallel_groups } = this.network.constraints;
    const results = new Map<string, any>();

    // Execute parallel groups
    for (const group of parallel_groups) {
      const promises = group.map(processId => {
        const process = this.processInstances.get(processId);
        const inputs = this.gatherInputs(processId, results);
        return process.execute(inputs, this.config);
      });

      const groupResults = await Promise.all(promises);

      // Store results
      group.forEach((processId, index) => {
        results.set(processId, groupResults[index]);
        this.routeOutputs(processId, groupResults[index]);
      });
    }

    return this.collectOutputs(results);
  }

  /**
   * Optimized parallel execution with dynamic scheduling
   */
  async executeOptimized(input: any): Promise<any> {
    return this.executeOptimizedWithMetrics(input, false);
  }

  /**
   * Optimized parallel execution with performance metrics
   */
  async executeOptimizedWithMetrics(input: any, collectMetrics: boolean = true): Promise<{ result: any; metrics?: ExecutionMetrics }> {
    const results = new Map<string, any>();
    const executionLevels = this.analyzeExecutionLevels();
    const metrics: ExecutionMetrics = {
      totalProcesses: Object.keys(this.network.processes).length,
      executionLevels: executionLevels.length,
      totalTime: 0,
      levelTimes: [],
      parallelizationRatio: 0,
    };

    const startTime = collectMetrics ? Date.now() : 0;

    if (collectMetrics) {
      console.log(`🔄 Executing ${metrics.totalProcesses} processes in ${metrics.executionLevels} levels`);
    }

    // Execute level by level
    for (let i = 0; i < executionLevels.length; i++) {
      const level = executionLevels[i];
      const levelStartTime = collectMetrics ? Date.now() : 0;

      if (collectMetrics) {
        console.log(`📊 Level ${level.level}: [${level.processes.join(', ')}] (${level.processes.length} parallel)`);
      }

      // Execute processes in this level in parallel
      const levelPromises = level.processes.map(async (processId) => {
        const process = this.processInstances.get(processId);
        if (!process) return;

        // Wait for all dependencies to complete
        await this.waitForDependencies(processId, results);

        // Gather inputs
        const inputs = this.gatherInputs(processId, results);

        // Execute process
        const output = await process.execute(inputs, this.config);

        // Store result and route outputs
        results.set(processId, output);
        this.routeOutputs(processId, output);

        return output;
      });

      // Wait for all processes in this level to complete
      await Promise.all(levelPromises);

      if (collectMetrics) {
        const levelTime = Date.now() - levelStartTime;
        metrics.levelTimes.push(levelTime);
        console.log(`  ⏱️  Level ${level.level} completed in ${levelTime}ms`);
      }
    }

    if (collectMetrics) {
      metrics.totalTime = Date.now() - startTime;
      metrics.parallelizationRatio = this.calculateParallelizationRatio(metrics);
      console.log(`🏁 Total execution time: ${metrics.totalTime}ms`);
      console.log(`📈 Parallelization ratio: ${(metrics.parallelizationRatio * 100).toFixed(1)}%`);
    }

    const result = this.collectOutputs(results);

    return collectMetrics ? { result, metrics } : { result };
  }

  /**
   * Analyze execution levels based on dynamic dependencies
   */
  private analyzeExecutionLevels(): ExecutionLevel[] {
    const levels: ExecutionLevel[] = [];
    const visited = new Set<string>();
    const processing = new Set<string>();

    const assignLevel = (processId: string, currentLevel: number = 0): number => {
      if (visited.has(processId)) {
        // Find existing level
        for (const level of levels) {
          if (level.processes.includes(processId)) {
            return level.level;
          }
        }
        return 0;
      }

      if (processing.has(processId)) {
        throw new Error(`Circular dependency detected involving ${processId}`);
      }

      processing.add(processId);

      const process = this.network.processes[processId];
      let maxDependencyLevel = -1;

      // Check all dependencies
      if (process.inputs) {
        for (const inputId of process.inputs) {
          if (this.network.processes[inputId]) {
            const depLevel = assignLevel(inputId, currentLevel);
            maxDependencyLevel = Math.max(maxDependencyLevel, depLevel);
          }
        }
      }

      // Check channel dependencies
      for (const [channelId, channel] of Object.entries(this.network.channels)) {
        if (channel.to.includes(processId)) {
          const depLevel = assignLevel(channel.from, currentLevel);
          maxDependencyLevel = Math.max(maxDependencyLevel, depLevel);
        }
      }

      const assignedLevel = maxDependencyLevel + 1;

      // Add to appropriate level
      let level = levels.find(l => l.level === assignedLevel);
      if (!level) {
        level = { level: assignedLevel, processes: [], dependencies: new Set() };
        levels.push(level);
      }
      level.processes.push(processId);

      // Add dependencies for this level
      if (process.inputs) {
        process.inputs.forEach(input => level!.dependencies.add(input));
      }

      visited.add(processId);
      processing.delete(processId);

      return assignedLevel;
    };

    // Assign levels to all processes
    for (const processId of Object.keys(this.network.processes)) {
      if (!visited.has(processId)) {
        assignLevel(processId);
      }
    }

    // Sort levels by level number
    levels.sort((a, b) => a.level - b.level);

    return levels;
  }

  /**
   * Wait for all dependencies of a process to complete
   */
  private async waitForDependencies(processId: string, results: Map<string, any>): Promise<void> {
    const process = this.network.processes[processId];
    const dependencies: string[] = [];

    // Direct input dependencies
    if (process.inputs) {
      dependencies.push(...process.inputs);
    }

    // Channel dependencies
    for (const [channelId, channel] of Object.entries(this.network.channels)) {
      if (channel.to.includes(processId)) {
        dependencies.push(channel.from);
      }
    }

    // Wait for all dependencies to have results
    const waitPromises = dependencies.map(depId => {
      return new Promise<void>((resolve) => {
        const checkDependency = () => {
          if (results.has(depId)) {
            resolve();
          } else {
            // Use setTimeout to avoid blocking
            setTimeout(checkDependency, 1);
          }
        };
        checkDependency();
      });
    });

    await Promise.all(waitPromises);
  }

  /**
   * Calculate parallelization ratio based on execution metrics
   */
  private calculateParallelizationRatio(metrics: ExecutionMetrics): number {
    if (metrics.levelTimes.length === 0) return 0;

    // Theoretical sequential time (sum of all level times)
    const sequentialTime = metrics.levelTimes.reduce((sum, time) => sum + time, 0);

    // Actual parallel time (total time)
    const parallelTime = metrics.totalTime;

    // Parallelization ratio = sequential_time / parallel_time
    // Higher ratio means better parallelization
    return sequentialTime / Math.max(parallelTime, 1);
  }

  /**
   * Benchmark different execution strategies
   */
  async benchmarkExecution(input: any, iterations: number = 3): Promise<{
    sequential: { time: number; metrics?: ExecutionMetrics };
    optimized: { time: number; metrics?: ExecutionMetrics };
    improvement: number;
  }> {
    console.log(`\n🏁 Benchmarking execution strategies (${iterations} iterations)...`);

    // Benchmark sequential execution
    console.log('Testing sequential execution...');
    const sequentialTimes: number[] = [];
    let sequentialMetrics: ExecutionMetrics | undefined;

    for (let i = 0; i < iterations; i++) {
      const start = Date.now();
      const result = await this.execute(input);
      const time = Date.now() - start;
      sequentialTimes.push(time);
    }

    const avgSequentialTime = sequentialTimes.reduce((a, b) => a + b, 0) / iterations;

    // Benchmark optimized execution
    console.log('Testing optimized parallel execution...');
    const optimizedTimes: number[] = [];
    let optimizedMetrics: ExecutionMetrics | undefined;

    for (let i = 0; i < iterations; i++) {
      const start = Date.now();
      const execution = await this.executeOptimizedWithMetrics(input, i === 0); // Collect metrics only for first run
      const time = Date.now() - start;
      optimizedTimes.push(time);
      if (i === 0 && execution.metrics) {
        optimizedMetrics = execution.metrics;
      }
    }

    const avgOptimizedTime = optimizedTimes.reduce((a, b) => a + b, 0) / iterations;

    const improvement = ((avgSequentialTime - avgOptimizedTime) / avgSequentialTime) * 100;

    console.log(`\n📊 Benchmark Results:`);
    console.log(`  Sequential: ${avgSequentialTime.toFixed(2)}ms avg`);
    console.log(`  Optimized:  ${avgOptimizedTime.toFixed(2)}ms avg`);
    console.log(`  Improvement: ${improvement.toFixed(1)}%`);

    return {
      sequential: { time: avgSequentialTime, metrics: sequentialMetrics },
      optimized: { time: avgOptimizedTime, metrics: optimizedMetrics },
      improvement,
    };
  }
}

// Base Process Classes
abstract class BaseProcess {
  protected id: string;
  protected config: ProcessNode;

  constructor(id: string, config: ProcessNode) {
    this.id = id;
    this.config = config;
  }

  abstract execute(inputs: any, config: SWCPluginConfig): Promise<any>;
}

class InputProcess extends BaseProcess {
  async execute(inputs: any, config: SWCPluginConfig): Promise<any> {
    // Input processes receive external data
    return inputs;
  }
}

class TransformerProcess extends BaseProcess {
  async execute(inputs: any, config: SWCPluginConfig): Promise<any> {
    // Apply transformation based on process ID
    switch (this.id) {
      case 'source_parser':
        return this.parseSource(inputs);
      case 'function_extractor':
        return this.extractFunctions(inputs);
      case 'ast_normalizer':
        return this.normalizeAST(inputs);
      case 'linker':
        return this.linkFunctions(inputs);
      default:
        return inputs;
    }
  }

  private parseSource(inputs: any): any {
    // SWC AST parsing logic will be implemented
    return inputs;
  }

  private extractFunctions(inputs: any): any {
    // Function extraction logic will be implemented
    return inputs;
  }

  private normalizeAST(inputs: any): any {
    // AST normalization logic will be implemented
    return inputs;
  }

  private linkFunctions(inputs: any): any {
    // Function linking logic will be implemented
    return inputs;
  }
}

class AnalyzerProcess extends BaseProcess {
  async execute(inputs: any, config: SWCPluginConfig): Promise<any> {
    // Dependency analysis logic will be implemented
    return inputs;
  }
}

class StorageProcess extends BaseProcess {
  async execute(inputs: any, config: SWCPluginConfig): Promise<any> {
    // CAS storage logic will be implemented
    return inputs;
  }
}

class ResolverProcess extends BaseProcess {
  async execute(inputs: any, config: SWCPluginConfig): Promise<any> {
    // Name resolution logic will be implemented
    return inputs;
  }
}

class ValidatorProcess extends BaseProcess {
  async execute(inputs: any, config: SWCPluginConfig): Promise<any> {
    // Ability validation logic will be implemented
    return inputs;
  }
}

class ExecutorProcess extends BaseProcess {
  async execute(inputs: any, config: SWCPluginConfig): Promise<any> {
    // Runtime execution logic will be implemented
    return inputs;
  }
}

class OutputProcess extends BaseProcess {
  async execute(inputs: any, config: SWCPluginConfig): Promise<any> {
    // Output collection logic
    return inputs;
  }
}
