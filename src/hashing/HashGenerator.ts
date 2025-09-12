// HATAORI - Hash Generation Module

import { createHash } from 'crypto';
import { FunctionDefinition } from '../types';

export class HashGenerator {
  private algorithm: 'blake3' | 'sha256';

  constructor(algorithm: 'blake3' | 'sha256' = 'blake3') {
    this.algorithm = algorithm;
  }

  /**
   * Generate Merkle hash for functions with dependencies (hash_generator process)
   */
  generateHashes(functions: FunctionDefinition[]): FunctionDefinition[] {
    const hashMap = new Map<string, string>();

    // Generate hashes in dependency order (topological sort of dependencies)
    const sortedFunctions = this.topologicalSort(functions);

    for (const func of sortedFunctions) {
      const hash = this.computeFunctionHash(func, hashMap);
      func.hash = hash;
      hashMap.set(func.name, hash);
    }

    return functions;
  }

  private topologicalSort(functions: FunctionDefinition[]): FunctionDefinition[] {
    const functionMap = new Map(functions.map(f => [f.name, f]));
    const visited = new Set<string>();
    const visiting = new Set<string>();
    const result: FunctionDefinition[] = [];

    const visit = (name: string) => {
      if (visited.has(name)) return;
      if (visiting.has(name)) {
        throw new Error(`Circular dependency detected involving ${name}`);
      }

      visiting.add(name);
      const func = functionMap.get(name);
      if (func) {
        for (const dep of func.dependencies) {
          if (functionMap.has(dep)) {
            visit(dep);
          }
        }
      }
      visiting.delete(name);
      visited.add(name);
      if (func) result.push(func);
    };

    for (const func of functions) {
      if (!visited.has(func.name)) {
        visit(func.name);
      }
    }

    return result.reverse(); // Reverse to get dependency order
  }

  private computeFunctionHash(func: FunctionDefinition, hashMap: Map<string, string>): string {
    // Serialize normalized AST
    const astString = JSON.stringify(func.ast);

    // Include dependency hashes
    const depHashes = func.dependencies
      .map(dep => hashMap.get(dep) || '')
      .filter(hash => hash.length > 0)
      .sort(); // Sort for consistent hashing

    // Combine AST with dependency hashes
    const content = astString + '\n' + depHashes.join('\n');

    // Generate hash
    return this.hash(content);
  }

  private hash(content: string): string {
    if (this.algorithm === 'blake3') {
      // Use blake3 if available, fallback to sha256
      try {
        // For now, use crypto.createHash with sha256
        // In production, integrate with blake3 library
        return createHash('sha256').update(content).digest('hex').substring(0, 32);
      } catch {
        return createHash('sha256').update(content).digest('hex').substring(0, 32);
      }
    } else {
      return createHash('sha256').update(content).digest('hex');
    }
  }

  /**
   * Verify hash integrity
   */
  verifyHash(func: FunctionDefinition): boolean {
    if (!func.hash) return false;

    const functionMap = new Map<string, string>();
    const computedHash = this.computeFunctionHash(func, functionMap);

    return computedHash === func.hash;
  }

  /**
   * Generate content hash for arbitrary data
   */
  hashData(data: any): string {
    const content = JSON.stringify(data);
    return this.hash(content);
  }

  /**
   * Check for hash collisions
   */
  detectCollisions(functions: FunctionDefinition[]): string[] {
    const hashMap = new Map<string, string[]>();
    const collisions: string[] = [];

    for (const func of functions) {
      if (!func.hash) continue;

      if (!hashMap.has(func.hash)) {
        hashMap.set(func.hash, []);
      }
      hashMap.get(func.hash)!.push(func.name);
    }

    for (const [hash, names] of hashMap) {
      if (names.length > 1) {
        collisions.push(`Hash collision for ${hash}: ${names.join(', ')}`);
      }
    }

    return collisions;
  }
}

// Utility functions for hash manipulation
export class HashUtils {
  /**
   * Convert hash to URL-safe base64
   */
  static toBase64(hash: string): string {
    return Buffer.from(hash, 'hex').toString('base64url');
  }

  /**
   * Convert from URL-safe base64 to hex
   */
  static fromBase64(base64Hash: string): string {
    return Buffer.from(base64Hash, 'base64url').toString('hex');
  }

  /**
   * Create content address (u# prefix for HATAORI)
   */
  static toContentAddress(hash: string): string {
    return `u#${this.toBase64(hash)}`;
  }

  /**
   * Extract hash from content address
   */
  static fromContentAddress(address: string): string {
    if (!address.startsWith('u#')) {
      throw new Error('Invalid content address format');
    }
    return this.fromBase64(address.substring(2));
  }

  /**
   * Validate content address format
   */
  static isValidContentAddress(address: string): boolean {
    try {
      this.fromContentAddress(address);
      return true;
    } catch {
      return false;
    }
  }
}
