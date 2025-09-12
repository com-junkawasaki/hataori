// HATAORI - Abilities Management

import { Ability } from '../types';

export class AbilitiesManager {
  private abilities: Map<string, Ability> = new Map();

  constructor() {
    this.initializeBuiltInAbilities();
  }

  /**
   * Register a new ability
   */
  registerAbility(ability: Ability): void {
    this.abilities.set(ability.name, ability);
  }

  /**
   * Get ability by name
   */
  getAbility(name: string): Ability | undefined {
    return this.abilities.get(name);
  }

  /**
   * Check if ability is available
   */
  hasAbility(name: string): boolean {
    return this.abilities.has(name);
  }

  /**
   * Validate that all required abilities are available
   */
  validateRequirements(requiredAbilities: string[]): { valid: boolean; missing: string[] } {
    const missing: string[] = [];

    for (const ability of requiredAbilities) {
      if (!this.hasAbility(ability)) {
        missing.push(ability);
      }
    }

    return {
      valid: missing.length === 0,
      missing,
    };
  }

  /**
   * Create ability injection object for function execution
   */
  createInjectionObject(requiredAbilities: string[]): Record<string, any> {
    const injection: Record<string, any> = {};

    for (const abilityName of requiredAbilities) {
      const ability = this.getAbility(abilityName);
      if (ability) {
        injection[abilityName] = ability.interface;
      }
    }

    return injection;
  }

  /**
   * Initialize built-in abilities
   */
  private initializeBuiltInAbilities(): void {
    // Clock ability - deterministic time access
    this.registerAbility({
      name: 'clock',
      interface: {
        now: (): number => Date.now(),
        sleep: (ms: number): Promise<void> => new Promise(resolve => setTimeout(resolve, ms)),
      },
    });

    // Random ability - controlled randomness
    this.registerAbility({
      name: 'random',
      interface: {
        generate: (): number => Math.random(),
        seed: (seed: number): void => {
          // Simple seeded random - in production use better PRNG
          Math.random = this.seededRandom(seed);
        },
      },
    });

    // HTTP ability - network access
    this.registerAbility({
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

    // Console ability - logging
    this.registerAbility({
      name: 'console',
      interface: {
        log: (...args: any[]): void => console.log(...args),
        error: (...args: any[]): void => console.error(...args),
        warn: (...args: any[]): void => console.warn(...args),
      },
    });

    // File system ability - file operations
    this.registerAbility({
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
   * Create mock abilities for testing
   */
  createMockAbilities(): AbilitiesManager {
    const mockManager = new AbilitiesManager();

    // Override with mock implementations
    mockManager.registerAbility({
      name: 'clock',
      interface: {
        now: (): number => 1640995200000, // Fixed timestamp for testing
        sleep: async (): Promise<void> => {}, // No-op for testing
      },
    });

    mockManager.registerAbility({
      name: 'random',
      interface: {
        generate: (): number => 0.5, // Fixed random value for testing
        seed: (): void => {}, // No-op
      },
    });

    mockManager.registerAbility({
      name: 'http',
      interface: {
        get: async (): Promise<string> => '{"test": "mock"}',
        post: async (): Promise<string> => '{"result": "mock"}',
      },
    });

    mockManager.registerAbility({
      name: 'console',
      interface: {
        log: (...args: any[]): void => {}, // Silent for testing
        error: (...args: any[]): void => {},
        warn: (...args: any[]): void => {},
      },
    });

    mockManager.registerAbility({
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

// Ability validation utilities
export class AbilityValidator {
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
   * Extract ability requirements from code
   */
  static extractAbilityRequirements(code: string): string[] {
    const abilities: string[] = [];

    // Look for ability injection patterns
    const abilityPatterns = [
      /\bclock\b/g,
      /\brandom\b/g,
      /\bhttp\b/g,
      /\bfs\b/g,
      /\bconsole\b/g,
    ];

    for (const pattern of abilityPatterns) {
      if (pattern.test(code)) {
        const match = code.match(pattern);
        if (match) {
          abilities.push(match[0]);
        }
      }
    }

    return [...new Set(abilities)]; // Remove duplicates
  }
}
