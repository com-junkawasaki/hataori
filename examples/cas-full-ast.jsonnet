// HATAORI CAS Export - Generated at 2025-09-12T08:42:54.203Z
// Version: 1.0.0-full-ast
// Total functions: 5

{
  // Export metadata
  metadata: {
    version: "1.0.0-full-ast",
    timestamp: "2025-09-12T08:42:54.203Z",
    totalFunctions: 5,
    exportedFunctions: 4,
  },

  // Function definitions
  functions: {
    // add - 61889e2340c8e7e6559a986eff3a5c5e
    "61889e2340c8e7e6559a986eff3a5c5e": {
      name: "add",
      hash: "61889e2340c8e7e6559a986eff3a5c5e",
      dependencies: [],
      isExported: true,
      ast:         {
          "async": false,
          "body": {
            "stmts": [
              {
                "argument": {
                  "left": {
                    "optional": false,
                    "type": "Identifier",
                    "value": "a"
                  },
                  "operator": "+",
                  "right": {
                    "optional": false,
                    "type": "Identifier",
                    "value": "b"
                  },
                  "type": "BinaryExpression"
                },
                "type": "ReturnStatement"
              }
            ],
            "type": "BlockStatement"
          },
          "declare": false,
          "decorators": [],
          "generator": false,
          "identifier": {
            "optional": false,
            "type": "Identifier",
            "value": "add"
          },
          "params": [
            {
              "decorators": [],
              "pat": {
                "optional": false,
                "type": "Identifier",
                "typeAnnotation": {
                  "type": "TsTypeAnnotation",
                  "typeAnnotation": {
                    "kind": "number",
                    "type": "TsKeywordType"
                  }
                },
                "value": "a"
              },
              "type": "Parameter"
            },
            {
              "decorators": [],
              "pat": {
                "optional": false,
                "type": "Identifier",
                "typeAnnotation": {
                  "type": "TsTypeAnnotation",
                  "typeAnnotation": {
                    "kind": "number",
                    "type": "TsKeywordType"
                  }
                },
                "value": "b"
              },
              "type": "Parameter"
            }
          ],
          "returnType": {
            "type": "TsTypeAnnotation",
            "typeAnnotation": {
              "kind": "number",
              "type": "TsKeywordType"
            }
          },
          "type": "FunctionDeclaration",
          "typeParameters": null
        },
    },
    // multiply - 5004368e52c829cc97a8c3c581043b9d
    "5004368e52c829cc97a8c3c581043b9d": {
      name: "multiply",
      hash: "5004368e52c829cc97a8c3c581043b9d",
      dependencies: [],
      isExported: true,
      ast:         {
          "async": false,
          "body": {
            "stmts": [
              {
                "argument": {
                  "left": {
                    "optional": false,
                    "type": "Identifier",
                    "value": "a"
                  },
                  "operator": "*",
                  "right": {
                    "optional": false,
                    "type": "Identifier",
                    "value": "b"
                  },
                  "type": "BinaryExpression"
                },
                "type": "ReturnStatement"
              }
            ],
            "type": "BlockStatement"
          },
          "declare": false,
          "decorators": [],
          "generator": false,
          "identifier": {
            "optional": false,
            "type": "Identifier",
            "value": "multiply"
          },
          "params": [
            {
              "decorators": [],
              "pat": {
                "optional": false,
                "type": "Identifier",
                "typeAnnotation": {
                  "type": "TsTypeAnnotation",
                  "typeAnnotation": {
                    "kind": "number",
                    "type": "TsKeywordType"
                  }
                },
                "value": "a"
              },
              "type": "Parameter"
            },
            {
              "decorators": [],
              "pat": {
                "optional": false,
                "type": "Identifier",
                "typeAnnotation": {
                  "type": "TsTypeAnnotation",
                  "typeAnnotation": {
                    "kind": "number",
                    "type": "TsKeywordType"
                  }
                },
                "value": "b"
              },
              "type": "Parameter"
            }
          ],
          "returnType": {
            "type": "TsTypeAnnotation",
            "typeAnnotation": {
              "kind": "number",
              "type": "TsKeywordType"
            }
          },
          "type": "FunctionDeclaration",
          "typeParameters": null
        },
    },
    // compute - 80bce8b7ccf7f5592fc2e2e2a7ea7d48
    "80bce8b7ccf7f5592fc2e2e2a7ea7d48": {
      name: "compute",
      hash: "80bce8b7ccf7f5592fc2e2e2a7ea7d48",
      dependencies: ["add","multiply"],
      isExported: true,
      ast:         {
          "async": false,
          "body": {
            "stmts": [
              {
                "argument": {
                  "arguments": [
                    {
                      "expression": {
                        "arguments": [
                          {
                            "expression": {
                              "optional": false,
                              "type": "Identifier",
                              "value": "x"
                            },
                            "spread": null
                          },
                          {
                            "expression": {
                              "raw": "2",
                              "type": "NumericLiteral",
                              "value": 2
                            },
                            "spread": null
                          }
                        ],
                        "callee": {
                          "optional": false,
                          "type": "Identifier",
                          "value": "multiply"
                        },
                        "type": "CallExpression",
                        "typeArguments": null
                      },
                      "spread": null
                    },
                    {
                      "expression": {
                        "raw": "1",
                        "type": "NumericLiteral",
                        "value": 1
                      },
                      "spread": null
                    }
                  ],
                  "callee": {
                    "optional": false,
                    "type": "Identifier",
                    "value": "add"
                  },
                  "type": "CallExpression",
                  "typeArguments": null
                },
                "type": "ReturnStatement"
              }
            ],
            "type": "BlockStatement"
          },
          "declare": false,
          "decorators": [],
          "generator": false,
          "identifier": {
            "optional": false,
            "type": "Identifier",
            "value": "compute"
          },
          "params": [
            {
              "decorators": [],
              "pat": {
                "optional": false,
                "type": "Identifier",
                "typeAnnotation": {
                  "type": "TsTypeAnnotation",
                  "typeAnnotation": {
                    "kind": "number",
                    "type": "TsKeywordType"
                  }
                },
                "value": "x"
              },
              "type": "Parameter"
            }
          ],
          "returnType": {
            "type": "TsTypeAnnotation",
            "typeAnnotation": {
              "kind": "number",
              "type": "TsKeywordType"
            }
          },
          "type": "FunctionDeclaration",
          "typeParameters": null
        },
    },
    // fibonacci - b1f3a45c813a214303fc5c326c8b2444
    "b1f3a45c813a214303fc5c326c8b2444": {
      name: "fibonacci",
      hash: "b1f3a45c813a214303fc5c326c8b2444",
      dependencies: ["add"],
      isExported: true,
      ast:         {
          "async": false,
          "body": {
            "stmts": [
              {
                "alternate": null,
                "consequent": {
                  "argument": {
                    "optional": false,
                    "type": "Identifier",
                    "value": "n"
                  },
                  "type": "ReturnStatement"
                },
                "test": {
                  "left": {
                    "optional": false,
                    "type": "Identifier",
                    "value": "n"
                  },
                  "operator": "<=",
                  "right": {
                    "raw": "1",
                    "type": "NumericLiteral",
                    "value": 1
                  },
                  "type": "BinaryExpression"
                },
                "type": "IfStatement"
              },
              {
                "argument": {
                  "arguments": [
                    {
                      "expression": {
                        "arguments": [
                          {
                            "expression": {
                              "left": {
                                "optional": false,
                                "type": "Identifier",
                                "value": "n"
                              },
                              "operator": "-",
                              "right": {
                                "raw": "1",
                                "type": "NumericLiteral",
                                "value": 1
                              },
                              "type": "BinaryExpression"
                            },
                            "spread": null
                          }
                        ],
                        "callee": {
                          "optional": false,
                          "type": "Identifier",
                          "value": "fibonacci"
                        },
                        "type": "CallExpression",
                        "typeArguments": null
                      },
                      "spread": null
                    },
                    {
                      "expression": {
                        "arguments": [
                          {
                            "expression": {
                              "left": {
                                "optional": false,
                                "type": "Identifier",
                                "value": "n"
                              },
                              "operator": "-",
                              "right": {
                                "raw": "2",
                                "type": "NumericLiteral",
                                "value": 2
                              },
                              "type": "BinaryExpression"
                            },
                            "spread": null
                          }
                        ],
                        "callee": {
                          "optional": false,
                          "type": "Identifier",
                          "value": "fibonacci"
                        },
                        "type": "CallExpression",
                        "typeArguments": null
                      },
                      "spread": null
                    }
                  ],
                  "callee": {
                    "optional": false,
                    "type": "Identifier",
                    "value": "add"
                  },
                  "type": "CallExpression",
                  "typeArguments": null
                },
                "type": "ReturnStatement"
              }
            ],
            "type": "BlockStatement"
          },
          "declare": false,
          "decorators": [],
          "generator": false,
          "identifier": {
            "optional": false,
            "type": "Identifier",
            "value": "fibonacci"
          },
          "params": [
            {
              "decorators": [],
              "pat": {
                "optional": false,
                "type": "Identifier",
                "typeAnnotation": {
                  "type": "TsTypeAnnotation",
                  "typeAnnotation": {
                    "kind": "number",
                    "type": "TsKeywordType"
                  }
                },
                "value": "n"
              },
              "type": "Parameter"
            }
          ],
          "returnType": {
            "type": "TsTypeAnnotation",
            "typeAnnotation": {
              "kind": "number",
              "type": "TsKeywordType"
            }
          },
          "type": "FunctionDeclaration",
          "typeParameters": null
        },
    },
    // helper - 836011e2bd470c8701a0755afd93bd35
    "836011e2bd470c8701a0755afd93bd35": {
      name: "helper",
      hash: "836011e2bd470c8701a0755afd93bd35",
      dependencies: [],
      isExported: false,
      ast:         {
          "async": false,
          "body": {
            "stmts": [
              {
                "argument": {
                  "arguments": [],
                  "callee": {
                    "object": {
                      "optional": false,
                      "type": "Identifier",
                      "value": "value"
                    },
                    "property": {
                      "type": "Identifier",
                      "value": "toUpperCase"
                    },
                    "type": "MemberExpression"
                  },
                  "type": "CallExpression",
                  "typeArguments": null
                },
                "type": "ReturnStatement"
              }
            ],
            "type": "BlockStatement"
          },
          "declare": false,
          "decorators": [],
          "generator": false,
          "identifier": {
            "optional": false,
            "type": "Identifier",
            "value": "helper"
          },
          "params": [
            {
              "decorators": [],
              "pat": {
                "optional": false,
                "type": "Identifier",
                "typeAnnotation": {
                  "type": "TsTypeAnnotation",
                  "typeAnnotation": {
                    "kind": "string",
                    "type": "TsKeywordType"
                  }
                },
                "value": "value"
              },
              "type": "Parameter"
            }
          ],
          "returnType": {
            "type": "TsTypeAnnotation",
            "typeAnnotation": {
              "kind": "string",
              "type": "TsKeywordType"
            }
          },
          "type": "FunctionDeclaration",
          "typeParameters": null
        },
    }
  },

  // Utility functions
  // Get function by name
  getFunctionByName(name)::
    local allHashes = std.objectFields($.functions);
    local matchingHashes = std.filter(
      function(hash) $.functions[hash].name == name,
      allHashes
    );
    if std.length(matchingHashes) > 0
    then $.functions[matchingHashes[0]]
    else null,

  // Get exported functions
  getExportedFunctions():: {
    [hash]: $.functions[hash]
    for hash in std.objectFields($.functions)
    if $.functions[hash].isExported
  },

  // Get dependency graph
  getDependencyGraph():: {
    [$.functions[hash].name]: $.functions[hash].dependencies
    for hash in std.objectFields($.functions)
  },

  // Get all function names
  getAllFunctionNames():: [
    $.functions[hash].name
    for hash in std.objectFields($.functions)
  ],

  // Get functions with dependencies
  getFunctionsWithDependencies():: {
    [$.functions[hash].name]: $.functions[hash]
    for hash in std.objectFields($.functions)
    if std.length($.functions[hash].dependencies) > 0
  },
}
