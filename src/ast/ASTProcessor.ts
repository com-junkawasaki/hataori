// HATAORI - AST Processing Module

import { parseSync, Program, FunctionDeclaration, VariableDeclaration, ExportDeclaration, Expression, Statement, Declaration, ModuleItem } from '@swc/core';
import { FunctionDefinition } from '../types';

export class ASTProcessor {
  /**
   * Parse TypeScript source to AST (source_parser process)
   */
  static parseSource(source: string): Program {
    try {
      const result = parseSync(source, {
        syntax: 'typescript',
        tsx: false,
        decorators: true,
        target: 'es2020',
      });

      return result;
    } catch (error) {
      throw new Error(`Failed to parse TypeScript source: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Extract top-level functions and constants from AST (function_extractor process)
   */
  static extractFunctions(program: Program): FunctionDefinition[] {
    const functions: FunctionDefinition[] = [];

    // Visit all top-level statements in the program
    if (program.body) {
      for (const stmt of program.body) {
        this.extractFromModuleItem(stmt, functions);
      }
    }

    return functions;
  }

  private static extractFromModuleItem(item: ModuleItem, functions: FunctionDefinition[]): void {
    // Handle direct function declarations
    if (item.type === 'FunctionDeclaration') {
      const func = item as FunctionDeclaration;
      if (func.identifier) {
        functions.push({
          id: func.identifier.value,
          name: func.identifier.value,
          ast: func,
          dependencies: this.extractDependencies(func, func.identifier.value),
        });
      }
    }
    // Handle variable declarations (const functions, arrow functions, etc.)
    else if (item.type === 'VariableDeclaration') {
      const varDecl = item as VariableDeclaration;
      for (const decl of varDecl.declarations) {
        this.extractFromVariableDeclarator(decl, functions);
      }
    }
    // Handle export declarations
    else if (item.type === 'ExportDeclaration') {
      const exportDecl = item as ExportDeclaration;
      if (exportDecl.declaration) {
        if (exportDecl.declaration.type === 'FunctionDeclaration') {
          const func = exportDecl.declaration as FunctionDeclaration;
          if (func.identifier) {
        functions.push({
          id: func.identifier.value,
          name: func.identifier.value,
          ast: func,
          dependencies: this.extractDependencies(func, func.identifier.value),
          isExported: true,
        });
          }
        } else if (exportDecl.declaration.type === 'VariableDeclaration') {
          const varDecl = exportDecl.declaration as VariableDeclaration;
          for (const decl of varDecl.declarations) {
            this.extractFromVariableDeclarator(decl, functions, true);
          }
        }
      }
    }
  }

  private static extractFromVariableDeclarator(decl: any, functions: FunctionDefinition[], isExported: boolean = false): void {
    if (!decl.id || !decl.init) return;

    // Extract identifier name
    let name: string | undefined;
    if (decl.id.type === 'Identifier') {
      name = decl.id.value;
    } else if (decl.id.type === 'BindingIdentifier') {
      name = decl.id.value;
    }

    if (!name) return;

    // Check if it's a function expression or arrow function
    const init = decl.init;
    if (this.isFunctionExpression(init) || this.isArrowFunction(init)) {
      functions.push({
        id: name,
        name: name,
        ast: decl,
        dependencies: this.extractDependencies(init, name),
        isExported,
      });
    }
    // Check if it's a constant expression (for pure constants)
    else if (this.isConstantExpression(init)) {
      functions.push({
        id: name,
        name: name,
        ast: decl,
        dependencies: this.extractDependencies(init, name),
        isExported,
      });
    }
  }

  private static isFunctionExpression(node: any): boolean {
    return node.type === 'FunctionExpression' && node.identifier;
  }

  private static isArrowFunction(node: any): boolean {
    return node.type === 'ArrowFunctionExpression';
  }

  /**
   * Normalize AST for consistent hashing (ast_normalizer process)
   */
  static normalizeAST(functions: FunctionDefinition[]): FunctionDefinition[] {
    return functions.map(func => ({
      ...func,
      ast: this.normalizeNode(func.ast),
    }));
  }

  /**
   * Analyze dependencies between functions (dependency_analyzer process)
   */
  static analyzeDependencies(functions: FunctionDefinition[]): FunctionDefinition[] {
    const functionMap = new Map(functions.map(f => [f.name, f]));

    return functions.map(func => ({
      ...func,
      dependencies: this.resolveDependencies(func, functionMap),
    }));
  }

  /**
   * Extract dependencies from AST node
   */
  private static extractDependencies(node: any, functionName?: string): string[] {
    const dependencies: string[] = [];
    const visited = new Set<string>();

    this.traverseAST(node, (child) => {
      // Handle SWC AST identifier nodes
      if (child.type === 'Identifier') {
        const name = child.value;
        if (name && !visited.has(name) && this.isUserDefinedIdentifier(name) && name !== functionName) {
          dependencies.push(name);
          visited.add(name);
        }
      }
      // Handle binding identifiers (in variable declarations, function parameters, etc.)
      else if (child.type === 'BindingIdentifier') {
        const name = child.value;
        if (name && !visited.has(name) && this.isUserDefinedIdentifier(name) && name !== functionName) {
          dependencies.push(name);
          visited.add(name);
        }
      }
      // Handle member expressions (object.property)
      else if (child.type === 'MemberExpression') {
        if (child.object?.type === 'Identifier') {
          const name = child.object.value;
          if (name && !visited.has(name) && this.isUserDefinedIdentifier(name) && name !== functionName) {
            dependencies.push(name);
            visited.add(name);
          }
        }
      }
      // Handle call expressions (function calls)
      else if (child.type === 'CallExpression') {
        if (child.callee?.type === 'Identifier') {
          const name = child.callee.value;
          if (name && !visited.has(name) && this.isUserDefinedIdentifier(name) && name !== functionName) {
            dependencies.push(name);
            visited.add(name);
          }
        }
      }
    });

    return dependencies;
  }

  /**
   * Traverse SWC AST nodes recursively
   */
  private static traverseAST(node: any, visitor: (node: any) => void): void {
    if (!node || typeof node !== 'object') return;

    // Visit current node
    visitor(node);

    // Recursively traverse based on SWC AST structure
    if (Array.isArray(node)) {
      node.forEach(item => this.traverseAST(item, visitor));
    } else {
      // Handle common SWC AST node properties
      const keys = Object.keys(node);
      for (const key of keys) {
        const value = node[key];
        if (value && typeof value === 'object') {
          this.traverseAST(value, visitor);
        }
      }
    }
  }

  /**
   * Check if identifier is user-defined (not a language keyword or built-in)
   */
  private static isUserDefinedIdentifier(name: string): boolean {
    // Skip JavaScript/TypeScript keywords and common built-ins
    const keywords = new Set([
      'console', 'window', 'document', 'global', 'process', 'Buffer',
      'Array', 'Object', 'String', 'Number', 'Boolean', 'Math', 'Date',
      'RegExp', 'Promise', 'Error', 'JSON', 'parseInt', 'parseFloat',
      'setTimeout', 'setInterval', 'clearTimeout', 'clearInterval',
      'undefined', 'null', 'true', 'false', 'this', 'super',
      // TypeScript specific
      'any', 'unknown', 'never', 'void', 'string', 'number', 'boolean',
    ]);

    return !keywords.has(name) && !name.startsWith('_');
  }

  private static isConstantExpression(node: any): boolean {
    // Check if expression is a compile-time constant (SWC AST node types)
    if (!node) return false;

    switch (node.type) {
      case 'StringLiteral':
      case 'NumericLiteral':
      case 'BooleanLiteral':
      case 'NullLiteral':
        return true;

      case 'ArrayExpression':
        return node.elements?.every((elem: any) =>
          !elem || (elem.expression && this.isConstantExpression(elem.expression))
        ) ?? false;

      case 'ObjectExpression':
        return node.properties?.every((prop: any) => {
          if (prop.type === 'KeyValueProperty') {
            return prop.value && this.isConstantExpression(prop.value);
          }
          return false;
        }) ?? false;

      case 'UnaryExpression':
        // Allow simple unary operations on constants
        return node.operator === '-' || node.operator === '+' || node.operator === '!' ||
               (node.argument && this.isConstantExpression(node.argument));

      case 'BinaryExpression':
        // Allow simple binary operations on constants
        return (node.left && this.isConstantExpression(node.left)) &&
               (node.right && this.isConstantExpression(node.right));

      case 'Identifier':
        // Allow references to other constants (will be resolved later)
        return true;

      default:
        return false;
    }
  }

  private static normalizeNode(node: any): any {
    if (!node || typeof node !== 'object') return node;

    // Create a copy without location information and comments
    const normalized: any = {};

    // Define keys to skip for normalization (SWC specific)
    const skipKeys = new Set([
      'span', 'ctxt', // SWC location/context info
      'start', 'end', 'loc', // General location info
      'comments', 'leadingComments', 'trailingComments', // Comments
    ]);

    // Sort keys for consistent ordering
    const keys = Object.keys(node).sort();

    for (const key of keys) {
      if (skipKeys.has(key)) {
        continue;
      }

      const value = node[key];
      if (Array.isArray(value)) {
        normalized[key] = value.map(item => this.normalizeNode(item));
      } else if (value && typeof value === 'object') {
        normalized[key] = this.normalizeNode(value);
      } else {
        normalized[key] = value;
      }
    }

    // Sort specific node types for consistent hashing
    if (normalized.type === 'ObjectExpression' && normalized.properties) {
      normalized.properties = normalized.properties
        .filter((prop: any) => prop.type === 'KeyValueProperty')
        .sort((a: any, b: any) => {
          const aKey = this.getPropertyKey(a);
          const bKey = this.getPropertyKey(b);
          return aKey.localeCompare(bKey);
        });
    }

    // Sort array elements that are object expressions
    if (normalized.type === 'ArrayExpression' && normalized.elements) {
      normalized.elements = normalized.elements.map((elem: any) =>
        elem && elem.expression ? { ...elem, expression: this.normalizeNode(elem.expression) } : elem
      );
    }

    // Normalize function parameters order (if needed)
    if ((normalized.type === 'FunctionDeclaration' || normalized.type === 'FunctionExpression') &&
        normalized.params) {
      // Keep parameter order as-is since changing it would change semantics
    }

    return normalized;
  }

  private static getPropertyKey(prop: any): string {
    if (prop.key?.type === 'Identifier') {
      return prop.key.value;
    }
    if (prop.key?.type === 'StringLiteral') {
      return prop.key.value;
    }
    return String(prop.key || '');
  }

  private static resolveDependencies(
    func: FunctionDefinition,
    functionMap: Map<string, FunctionDefinition>
  ): string[] {
    const resolvedDeps: string[] = [];

    for (const dep of func.dependencies) {
      if (functionMap.has(dep)) {
        resolvedDeps.push(dep);
      }
    }

    return resolvedDeps;
  }
}
