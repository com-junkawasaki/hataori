// HATAORI - Capabilities Management

import { Capability } from '../types';

export class CapabilitiesManager {
  private capabilities: Map<string, Capability> = new Map();

  constructor() {
    this.initializeBuiltInCapabilities();
  }

  /**
   * Register a new capability
   */
  registerCapability(capability: Capability): void {
    this.capabilities.set(capability.name, capability);
  }

  /**
   * Get capability by name
   */
  getCapability(name: string): Capability | undefined {
    return this.capabilities.get(name);
  }

  /**
   * Check if capability is available
   */
  hasCapability(name: string): boolean {
    return this.capabilities.has(name);
  }

  /**
   * Validate that all required capabilities are available
   */
  validateRequirements(requiredCapabilities: string[]): { valid: boolean; missing: string[] } {
    const missing: string[] = [];

    for (const capability of requiredCapabilities) {
      if (!this.hasCapability(capability)) {
        missing.push(capability);
      }
    }

    return {
      valid: missing.length === 0,
      missing,
    };
  }

  /**
   * Create capability injection object for function execution
   */
  createInjectionObject(requiredCapabilities: string[]): Record<string, any> {
    const injection: Record<string, any> = {};

    for (const capabilityName of requiredCapabilities) {
      const capability = this.getCapability(capabilityName);
      if (capability) {
        injection[capabilityName] = capability.interface;
      }
    }

    return injection;
  }

  /**
   * Initialize built-in capabilities
   */
  private initializeBuiltInCapabilities(): void {
    // Clock capability - deterministic time access
    this.registerCapability({
      name: 'clock',
      interface: {
        now: (): number => Date.now(),
        sleep: (ms: number): Promise<void> => new Promise(resolve => setTimeout(resolve, ms)),
      },
    });

    // Random capability - controlled randomness
    this.registerCapability({
      name: 'random',
      interface: {
        generate: (): number => Math.random(),
        seed: (seed: number): void => {
          // Simple seeded random - in production use better PRNG
          Math.random = this.seededRandom(seed);
        },
      },
    });

    // HTTP capability - network access
    this.registerCapability({
      name: 'http',
      interface: {
        get: async (url: string): Promise<string> => {
          const response = await fetch(url);
          return response.text();
        },
        post: async (url: string, data: any): Promise<string> => {
          const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
          });
          return response.text();
        },
      },
    });

    // Console capability - logging
    this.registerCapability({
      name: 'console',
      interface: {
        log: (...args: any[]): void => console.log(...args),
        error: (...args: any[]): void => console.error(...args),
        warn: (...args: any[]): void => console.warn(...args),
      },
    });

    // File system capability - file operations
    this.registerCapability({
      name: 'fs',
      interface: {
        readFile: async (path: string): Promise<string> => {
          const fs = require('fs').promises;
          return fs.readFile(path, 'utf8');
        },
        writeFile: async (path: string, content: string): Promise<void> => {
          const fs = require('fs').promises;
          return fs.writeFile(path, content, 'utf8');
        },
        exists: async (path: string): Promise<boolean> => {
          const fs = require('fs').promises;
          try {
            await fs.access(path);
            return true;
          } catch {
            return false;
          }
        },
      },
    });
  }

  /**
   * Simple seeded random number generator
   */
  private seededRandom(seed: number): () => number {
    let x = Math.sin(seed) * 10000;
    return () => {
      x = Math.sin(x) * 10000;
      return x - Math.floor(x);
    };
  }

  /**
   * Create mock capabilities for testing
   */
  createMockCapabilities(): CapabilitiesManager {
    const mockManager = new CapabilitiesManager();

    // Override with mock implementations
    mockManager.registerCapability({
      name: 'clock',
      interface: {
        now: (): number => 1640995200000, // Fixed timestamp for testing
        sleep: async (): Promise<void> => {}, // No-op for testing
      },
    });

    mockManager.registerCapability({
      name: 'random',
      interface: {
        generate: (): number => 0.5, // Fixed random value for testing
        seed: (): void => {}, // No-op
      },
    });

    mockManager.registerCapability({
      name: 'http',
      interface: {
        get: async (): Promise<string> => '{"test": "mock"}',
        post: async (): Promise<string> => '{"result": "mock"}',
      },
    });

    mockManager.registerCapability({
      name: 'console',
      interface: {
        log: (...args: any[]): void => {}, // Silent for testing
        error: (...args: any[]): void => {},
        warn: (...args: any[]): void => {},
      },
    });

    mockManager.registerCapability({
      name: 'fs',
      interface: {
        readFile: async (): Promise<string> => 'mock content',
        writeFile: async (): Promise<void> => {},
        exists: async (): Promise<boolean> => true,
      },
    });

    return mockManager;
  }
}

// Capability validation utilities
export class CapabilityValidator {
  /**
   * Scan code for forbidden operations (eval, global access, etc.)
   */
  static validateCodeSafety(code: string): { safe: boolean; violations: string[] } {
    const violations: string[] = [];

    // Forbidden patterns
    const forbiddenPatterns = [
      { pattern: /eval\s*\(/g, message: 'Use of eval() is forbidden' },
      { pattern: /new\s+Function\s*\(/g, message: 'Use of new Function() is forbidden' },
      { pattern: /global\./g, message: 'Direct global access is forbidden' },
      { pattern: /window\./g, message: 'Direct window access is forbidden' },
      { pattern: /process\.env/g, message: 'Direct environment access is forbidden' },
      { pattern: /Date\.now\s*\(\)/g, message: 'Direct Date.now() is forbidden, use Clock ability' },
      { pattern: /Math\.random\s*\(\)/g, message: 'Direct Math.random() is forbidden, use Random ability' },
      { pattern: /setTimeout|setInterval/g, message: 'Direct timer functions are forbidden' },
      { pattern: /fetch\s*\(/g, message: 'Direct fetch() is forbidden, use Http ability' },
      { pattern: /require\s*\(/g, message: 'Direct require() is forbidden in abilities context' },
    ];

    for (const { pattern, message } of forbiddenPatterns) {
      if (pattern.test(code)) {
        violations.push(message);
      }
    }

    return {
      safe: violations.length === 0,
      violations,
    };
  }

  /**
   * Extract capability requirements from code
   */
  static extractCapabilityRequirements(code: string): string[] {
    const capabilities: string[] = [];

    // Look for capability injection patterns
    const capabilityPatterns = [
      /\bclock\b/g,
      /\brandom\b/g,
      /\bhttp\b/g,
      /\bfs\b/g,
      /\bconsole\b/g,
    ];

    for (const pattern of capabilityPatterns) {
      if (pattern.test(code)) {
        const match = code.match(pattern);
        if (match) {
          capabilities.push(match[0]);
        }
      }
    }

    return [...new Set(capabilities)]; // Remove duplicates
  }
}
