// HATAORI - AST Processing Module

import { Program, FunctionDeclaration, VariableDeclaration, ExportDeclaration } from '@swc/core';
import { FunctionDefinition } from '../types';

export class ASTProcessor {
  /**
   * Parse TypeScript source to AST (source_parser process)
   */
  static parseSource(source: string): Program {
    // SWC AST parsing - simplified for now
    // In real implementation, use @swc/core to parse
    return {} as Program;
  }

  /**
   * Extract top-level functions and constants from AST (function_extractor process)
   */
  static extractFunctions(program: Program): FunctionDefinition[] {
    const functions: FunctionDefinition[] = [];

    // Visit AST nodes to extract functions
    this.visitProgram(program, (node) => {
      if (node.type === 'FunctionDeclaration') {
        const func = node as FunctionDeclaration;
        functions.push({
          id: func.identifier.value,
          name: func.identifier.value,
          ast: func,
          dependencies: this.extractDependencies(func),
        });
      } else if (node.type === 'VariableDeclaration') {
        const varDecl = node as VariableDeclaration;
        // Extract constant expressions
        for (const decl of varDecl.declarations) {
          if (decl.init && this.isConstantExpression(decl.init)) {
            const id = (decl.id as any).value || (decl.id as any).name;
            if (id) {
              functions.push({
                id: id,
                name: id,
                ast: varDecl,
                dependencies: this.extractDependencies(decl.init),
              });
            }
          }
        }
      }
    });

    return functions;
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

  private static visitProgram(program: Program, visitor: (node: any) => void): void {
    // Simplified AST traversal
    // In real implementation, use proper AST visitor pattern
    visitor(program);

    // Visit top-level statements
    if (program.body) {
      program.body.forEach(stmt => visitor(stmt));
    }
  }

  private static extractDependencies(node: any): string[] {
    const dependencies: string[] = [];

    // Simplified dependency extraction
    // Look for identifiers in the AST
    this.traverseAST(node, (child) => {
      if (child.type === 'Identifier' && child.value) {
        // Check if it's a function call or reference to another function
        dependencies.push(child.value);
      }
    });

    return [...new Set(dependencies)]; // Remove duplicates
  }

  private static traverseAST(node: any, visitor: (node: any) => void): void {
    if (!node || typeof node !== 'object') return;

    visitor(node);

    // Recursively traverse object properties
    for (const key in node) {
      if (node.hasOwnProperty(key)) {
        const value = node[key];
        if (Array.isArray(value)) {
          value.forEach(item => this.traverseAST(item, visitor));
        } else {
          this.traverseAST(value, visitor);
        }
      }
    }
  }

  private static isConstantExpression(node: any): boolean {
    // Check if expression is a compile-time constant
    // Simplified implementation
    return node.type === 'StringLiteral' ||
           node.type === 'NumericLiteral' ||
           node.type === 'BooleanLiteral' ||
           (node.type === 'ArrayExpression' && node.elements.every(this.isConstantExpression)) ||
           (node.type === 'ObjectExpression' && node.properties.every((p: any) => this.isConstantExpression(p.value)));
  }

  private static normalizeNode(node: any): any {
    if (!node || typeof node !== 'object') return node;

    // Create a copy without location information and comments
    const normalized: any = {};

    for (const key in node) {
      if (node.hasOwnProperty(key)) {
        // Skip location and comment information
        if (key === 'loc' || key === 'start' || key === 'end' || key === 'comments') {
          continue;
        }

        const value = node[key];
        if (Array.isArray(value)) {
          normalized[key] = value.map(item => this.normalizeNode(item));
        } else if (typeof value === 'object' && value !== null) {
          normalized[key] = this.normalizeNode(value);
        } else {
          normalized[key] = value;
        }
      }
    }

    // Sort object keys for consistent hashing
    if (normalized.type === 'ObjectExpression' && normalized.properties) {
      normalized.properties.sort((a: any, b: any) => {
        const aKey = a.key?.value || a.key?.name || '';
        const bKey = b.key?.value || b.key?.name || '';
        return aKey.localeCompare(bKey);
      });
    }

    return normalized;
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
