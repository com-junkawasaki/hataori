{
  // Function definitions
  functions: {
    "61889e2340c8e7e6559a986eff3a5c5e": {
      name: "add",
      hash: "61889e2340c8e7e6559a986eff3a5c5e",
      dependencies: [],
      isExported: true,
      ast: "compact",
    },
    "5004368e52c829cc97a8c3c581043b9d": {
      name: "multiply",
      hash: "5004368e52c829cc97a8c3c581043b9d",
      dependencies: [],
      isExported: true,
      ast: "compact",
    },
    "80bce8b7ccf7f5592fc2e2e2a7ea7d48": {
      name: "compute",
      hash: "80bce8b7ccf7f5592fc2e2e2a7ea7d48",
      dependencies: ["add","multiply"],
      isExported: true,
      ast: "compact",
    },
    "b1f3a45c813a214303fc5c326c8b2444": {
      name: "fibonacci",
      hash: "b1f3a45c813a214303fc5c326c8b2444",
      dependencies: ["add"],
      isExported: true,
      ast: "compact",
    },
    "836011e2bd470c8701a0755afd93bd35": {
      name: "helper",
      hash: "836011e2bd470c8701a0755afd93bd35",
      dependencies: [],
      isExported: false,
      ast: "compact",
    }
  },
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
