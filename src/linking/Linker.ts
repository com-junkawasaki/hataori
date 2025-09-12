// HATAORI - Linking Module

import { FunctionDefinition, LinkManifest, ContentAddressedStore } from '../types';
import { HashUtils } from '../hashing/HashGenerator';

export class Linker {
  private cas: ContentAddressedStore;
  private nameTable: Map<string, string> = new Map(); // name -> hash

  constructor(cas: ContentAddressedStore) {
    this.cas = cas;
  }

  /**
   * Generate link manifest from functions (linker process)
   */
  async generateManifest(functions: FunctionDefinition[]): Promise<LinkManifest> {
    const manifest: LinkManifest = {
      exports: {},
      dependencies: {},
      abilities: [],
    };

    // Process each function
    for (const func of functions) {
      if (!func.hash) {
        throw new Error(`Function ${func.name} has no hash`);
      }

      // Store function in CAS
      await this.cas.store(func.hash, func);

      // Update name table
      this.nameTable.set(func.name, func.hash);

      // Add to exports if it's an export
      if (this.isExport(func)) {
        manifest.exports[func.name] = HashUtils.toContentAddress(func.hash);
      }

      // Add dependencies
      for (const dep of func.dependencies) {
        const depHash = this.nameTable.get(dep);
        if (depHash) {
          manifest.dependencies[dep] = HashUtils.toContentAddress(depHash);
        }
      }

      // Extract abilities
      const funcAbilities = this.extractAbilities(func);
      manifest.abilities.push(...funcAbilities);
    }

    // Remove duplicate abilities
    manifest.abilities = [...new Set(manifest.abilities)];

    return manifest;
  }

  /**
   * Resolve names to content addresses (name_resolver process)
   */
  resolveNames(code: string): string {
    let resolvedCode = code;

    // Replace function calls with hash-based references
    for (const [name, hash] of this.nameTable) {
      const address = HashUtils.toContentAddress(hash);
      // Simple regex replacement - in production, use proper AST transformation
      const nameRegex = new RegExp(`\\b${name}\\b`, 'g');
      resolvedCode = resolvedCode.replace(nameRegex, address);
    }

    return resolvedCode;
  }

  /**
   * Load function from content address
   */
  async loadFunction(address: string): Promise<FunctionDefinition | null> {
    try {
      const hash = HashUtils.fromContentAddress(address);
      const func = await this.cas.retrieve(hash);
      return func as FunctionDefinition;
    } catch {
      return null;
    }
  }

  /**
   * Resolve function closure (all dependencies)
   */
  async resolveClosure(address: string): Promise<FunctionDefinition[]> {
    const closure: FunctionDefinition[] = [];
    const visited = new Set<string>();

    const resolveRecursive = async (addr: string) => {
      if (visited.has(addr)) return;
      visited.add(addr);

      const func = await this.loadFunction(addr);
      if (!func) return;

      closure.push(func);

      // Resolve dependencies
      for (const dep of func.dependencies) {
        const depAddr = this.nameTable.get(dep);
        if (depAddr) {
          const depAddress = HashUtils.toContentAddress(depAddr);
          await resolveRecursive(depAddress);
        }
      }
    };

    await resolveRecursive(address);
    return closure;
  }

  /**
   * Validate link integrity
   */
  async validateLinks(manifest: LinkManifest): Promise<boolean> {
    try {
      // Check that all exports exist in CAS
      for (const [name, address] of Object.entries(manifest.exports)) {
        const func = await this.loadFunction(address);
        if (!func) {
          console.error(`Export ${name} not found in CAS: ${address}`);
          return false;
        }
      }

      // Check that all dependencies exist
      for (const [name, address] of Object.entries(manifest.dependencies)) {
        const func = await this.loadFunction(address);
        if (!func) {
          console.error(`Dependency ${name} not found in CAS: ${address}`);
          return false;
        }
      }

      return true;
    } catch (error) {
      console.error('Link validation failed:', error);
      return false;
    }
  }

  private isExport(func: FunctionDefinition): boolean {
    // Check if function is exported
    // Simplified check - in real implementation, check AST for export declarations
    return func.name.startsWith('export_') || func.ast.type === 'ExportDeclaration';
  }

  private extractAbilities(func: FunctionDefinition): string[] {
    const abilities: string[] = [];

    // Scan function AST for ability usage patterns
    // Simplified implementation - look for specific patterns
    const code = JSON.stringify(func.ast);

    const abilityPatterns = [
      /Clock|clock/g,
      /Random|random/g,
      /Http|http/g,
      /Fs|fs/g,
      /Console|console/g,
    ];

    for (const pattern of abilityPatterns) {
      if (pattern.test(code)) {
        const match = pattern.exec(code);
        if (match) {
          abilities.push(match[0].toLowerCase());
        }
      }
    }

    return [...new Set(abilities)]; // Remove duplicates
  }

  /**
   * Update name table (for renames without changing hashes)
   */
  updateName(oldName: string, newName: string): void {
    const hash = this.nameTable.get(oldName);
    if (hash) {
      this.nameTable.delete(oldName);
      this.nameTable.set(newName, hash);
    }
  }

  /**
   * Get name table snapshot
   */
  getNameTable(): Record<string, string> {
    const table: Record<string, string> = {};
    for (const [name, hash] of this.nameTable) {
      table[name] = HashUtils.toContentAddress(hash);
    }
    return table;
  }
}

// Manifest utilities
export class ManifestUtils {
  /**
   * Serialize manifest to JSON
   */
  static serialize(manifest: LinkManifest): string {
    return JSON.stringify(manifest, null, 2);
  }

  /**
   * Deserialize manifest from JSON
   */
  static deserialize(json: string): LinkManifest {
    return JSON.parse(json);
  }

  /**
   * Merge multiple manifests
   */
  static merge(...manifests: LinkManifest[]): LinkManifest {
    const merged: LinkManifest = {
      exports: {},
      dependencies: {},
      abilities: [],
    };

    for (const manifest of manifests) {
      Object.assign(merged.exports, manifest.exports);
      Object.assign(merged.dependencies, manifest.dependencies);
      merged.abilities.push(...manifest.abilities);
    }

    merged.abilities = [...new Set(merged.abilities)];
    return merged;
  }

  /**
   * Validate manifest structure
   */
  static validate(manifest: LinkManifest): boolean {
    try {
      // Check required fields
      if (!manifest.exports || typeof manifest.exports !== 'object') return false;
      if (!manifest.dependencies || typeof manifest.dependencies !== 'object') return false;
      if (!Array.isArray(manifest.abilities)) return false;

      // Validate content addresses
      for (const address of Object.values(manifest.exports)) {
        if (!HashUtils.isValidContentAddress(address)) return false;
      }

      for (const address of Object.values(manifest.dependencies)) {
        if (!HashUtils.isValidContentAddress(address)) return false;
      }

      return true;
    } catch {
      return false;
    }
  }
}
