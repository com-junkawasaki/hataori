import {
  type InterfaceType,
  type ObjectType,
  OntologyEntityTypeEnum,
  defineCreateObjectAction,
  defineLink,
  defineObject,
  importOntologyEntity,
  importSharedPropertyType,
} from "@osdk/maker";

const str = () => ({ type: "string" as const });
const int = () => ({ type: "integer" as const });
const dbl = () => ({ type: "double" as const });
const bool = () => ({ type: "boolean" as const });
const ts = () => ({ type: "timestamp" as const });

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({
    label: value,
    value: { type: "string" as const, string: value },
  })),
});

const reqStr = () => ({ customParameterType: "string" as const, required: true });
const reqInt = () => ({ customParameterType: "integer" as const, required: true });
const reqDbl = () => ({ customParameterType: "double" as const, required: true });
const reqBool = () => ({ customParameterType: "boolean" as const, required: true });
const reqTs = () => ({ customParameterType: "timestamp" as const, required: true });
const reqChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

// Canonical SharedPropertyTypes imported from com-junkawasaki/west-manifest governance-core (zero local duplication)
export const sptValidationDigest = importSharedPropertyType({
  apiName: "validationDigest",
  packageName: "gov",
  typeHint: "string",
});
export const sptExecutionMode = importSharedPropertyType({
  apiName: "executionMode",
  packageName: "gov",
  typeHint: "string",
});
export const sptEgressPermitted = importSharedPropertyType({
  apiName: "egressPermitted",
  packageName: "gov",
  typeHint: "boolean",
});
export const sptGovernanceStatus = importSharedPropertyType({
  apiName: "governanceStatus",
  packageName: "gov",
  typeHint: "string",
});

// Canonical InterfaceType imported from west-manifest.governance-core
export const extDomainGovernedArtifact = {
  __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
  apiName: "gov.DomainGovernedArtifact",
  displayMetadata: {
    displayName: "DomainGovernedArtifact",
    description: "Canonical governed artifact interface imported from west-manifest governance-core.",
  },
  status: { type: "active" as const },
  extendsInterfaces: [],
  links: [],
  propertiesV2: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
  propertiesV3: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
} as const;
importOntologyEntity(extDomainGovernedArtifact as unknown as Parameters<typeof importOntologyEntity>[0]);

// Canonical parent ObjectTypes imported for cross-ontology defineLink
export const extRepositoryAnchor = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "gov.RepositoryAnchor",
  displayName: "Repository Anchor",
  pluralDisplayName: "Repository Anchors",
  primaryKeyPropertyApiName: "repoId",
  titlePropertyApiName: "repoId",
  properties: [
    { apiName: "repoId", type: "string", displayName: "Repository ID" },
    { apiName: "org", type: "string", displayName: "Owned Organization" },
    { apiName: "verificationState", type: "string", displayName: "Verification State" },
  ],
} as const;
importOntologyEntity(extRepositoryAnchor as unknown as Parameters<typeof importOntologyEntity>[0]);

export const extCanonicalParent = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "oac.SekaiShushuDomain",
  displayName: "Sekai Shushu Domain",
  pluralDisplayName: "Sekai Shushu Domains",
  primaryKeyPropertyApiName: "domainId",
  titlePropertyApiName: "domainId",
  properties: [
    { apiName: "domainId", type: "string", displayName: "Canonical Parent ID" },
    { apiName: "canonicalCode", type: "string", displayName: "Canonical Code" },
  ],
} as const;
importOntologyEntity(extCanonicalParent as unknown as Parameters<typeof importOntologyEntity>[0]);

const interfaceMapping = [
  {
    implements: extDomainGovernedArtifact as unknown as InterfaceType,
    propertyMapping: [
      { interfaceProperty: "gov.validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "gov.executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "gov.egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "gov.governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

export const objHashFunction = defineObject({
  apiName: "HashFunction",
  displayName: "Content-Addressed Function",
  pluralDisplayName: "Content-Addressed Functions",
  description: "A function identified by its deterministic Merkle hash, representing a content-addressed unit of computation in the HATAORI system.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    contentHash: str(),
    functionName: str(),
    sourceModule: str(),
    isPure: bool(),
    registeredAt: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objCapabilityGrant = defineObject({
  apiName: "CapabilityGrant",
  displayName: "Capability Grant",
  pluralDisplayName: "Capability Grants",
  description: "An explicit grant of a capability (e.g., file I/O, network access) to a function, enforcing capability-based side-effect control.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    capabilityType: str(),
    grantedToHash: str(),
    isRevoked: bool(),
    grantedAt: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objMerkleLink = defineObject({
  apiName: "MerkleLink",
  displayName: "Merkle Link",
  pluralDisplayName: "Merkle Links",
  description: "A deterministic hash link between two functions, forming the dependency graph used for content-addressed resolution.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    sourceHash: str(),
    targetHash: str(),
    linkDepth: int(),
    isDeterministic: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objProcessNetwork = defineObject({
  apiName: "ProcessNetwork",
  displayName: "Process Network",
  pluralDisplayName: "Process Networks",
  description: "A directed network of linked functions representing the full execution graph for a compilation or distribution unit.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    networkName: str(),
    totalFunctions: int(),
    rootHash: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objRuntimeExecution = defineObject({
  apiName: "RuntimeExecution",
  displayName: "Runtime Execution",
  pluralDisplayName: "Runtime Executions",
  description: "A record of a function being executed in a sandboxed runtime with enforced capabilities.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    executedHash: str(),
    status: str(),
    durationMs: dbl(),
    startedAt: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objCasExport = defineObject({
  apiName: "CasExport",
  displayName: "CAS Export",
  pluralDisplayName: "CAS Exports",
  description: "An exported snapshot of a content-addressed store, used for distribution and reproducibility.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    exportFormat: str(),
    functionCount: int(),
    manifestHash: str(),
    exportedAt: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const linkFunctionHasCapability = defineLink({
  apiName: "functionHasCapability",
  one: {
    object: objHashFunction,
    metadata: {
      apiName: "capabilityGrants",
      displayName: "capabilityGrants",
      pluralDisplayName: "capabilityGrants",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objCapabilityGrant,
    metadata: {
      apiName: "function",
      displayName: "function",
      pluralDisplayName: "function",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkFunctionLinksToFunction = defineLink({
  apiName: "functionLinksToFunction",
  one: {
    object: objHashFunction,
    metadata: {
      apiName: "outgoingLinks",
      displayName: "outgoingLinks",
      pluralDisplayName: "outgoingLinks",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objMerkleLink,
    metadata: {
      apiName: "sourceFunction",
      displayName: "sourceFunction",
      pluralDisplayName: "sourceFunction",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkProcessNetworkContainsFunction = defineLink({
  apiName: "processNetworkContainsFunction",
  one: {
    object: objProcessNetwork,
    metadata: {
      apiName: "functions",
      displayName: "functions",
      pluralDisplayName: "functions",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objHashFunction,
    metadata: {
      apiName: "network",
      displayName: "network",
      pluralDisplayName: "network",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkFunctionExecutedIn = defineLink({
  apiName: "functionExecutedIn",
  one: {
    object: objHashFunction,
    metadata: {
      apiName: "executions",
      displayName: "executions",
      pluralDisplayName: "executions",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objRuntimeExecution,
    metadata: {
      apiName: "function",
      displayName: "function",
      pluralDisplayName: "function",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkCasExportIncludesFunction = defineLink({
  apiName: "casExportIncludesFunction",
  one: {
    object: objCasExport,
    metadata: {
      apiName: "includedFunctions",
      displayName: "includedFunctions",
      pluralDisplayName: "includedFunctions",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objHashFunction,
    metadata: {
      apiName: "export",
      displayName: "export",
      pluralDisplayName: "export",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkToRepositoryAnchor = defineLink({
  apiName: "hataoriCasOntologyToRepositoryAnchor",
  one: {
    object: extRepositoryAnchor as unknown as ObjectType,
    metadata: {
      apiName: "hataoriCasOntologyGovernedRecords",
      displayName: "hataoriCasOntologyGovernedRecords",
      pluralDisplayName: "hataoriCasOntologyGovernedRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objHashFunction,
    metadata: {
      apiName: "repositoryAnchor",
      displayName: "repositoryAnchor",
      pluralDisplayName: "repositoryAnchor",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "repositoryAnchorId",
});

export const linkToCanonicalParent = defineLink({
  apiName: "hataoriCasOntologyToCanonicalParent",
  one: {
    object: extCanonicalParent as unknown as ObjectType,
    metadata: {
      apiName: "hataoriCasOntologyDomainItems",
      displayName: "hataoriCasOntologyDomainItems",
      pluralDisplayName: "hataoriCasOntologyDomainItems",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objHashFunction,
    metadata: {
      apiName: "canonicalDomain",
      displayName: "canonicalDomain",
      pluralDisplayName: "canonicalDomain",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "canonicalTargetId",
});

export const actionRegisterContentAddressedFunction = defineCreateObjectAction({
  objectType: objHashFunction,
  apiName: "register-content-addressed-function",
  displayName: "Register Function",
  description: "Register a new content-addressed function by computing its Merkle hash and storing it in the CAS.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    contentHash: reqStr(),
    functionName: reqStr(),
    sourceModule: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionGrantCapabilityToFunction = defineCreateObjectAction({
  objectType: objCapabilityGrant,
  apiName: "grant-capability-to-function",
  displayName: "Grant Capability",
  description: "Grant an explicit capability to a content-addressed function, enabling controlled side effects.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    capabilityType: reqStr(),
    grantedToHash: reqStr(),
    isRevoked: reqBool(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionCreateMerkleLink = defineCreateObjectAction({
  objectType: objMerkleLink,
  apiName: "create-merkle-link",
  displayName: "Create Merkle Link",
  description: "Establish a deterministic Merkle link between two functions for dependency tracking.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    sourceHash: reqStr(),
    targetHash: reqStr(),
    linkDepth: reqInt(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionExecuteFunctionInRuntime = defineCreateObjectAction({
  objectType: objRuntimeExecution,
  apiName: "execute-function-in-runtime",
  displayName: "Execute Function",
  description: "Execute a content-addressed function in the sandboxed runtime with enforced capabilities.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    executedHash: reqStr(),
    status: reqStr(),
    durationMs: reqDbl(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionExportCasSnapshot = defineCreateObjectAction({
  objectType: objCasExport,
  apiName: "export-cas-snapshot",
  displayName: "Export CAS Snapshot",
  description: "Export a snapshot of the content-addressed store for distribution and reproducibility.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    exportFormat: reqStr(),
    functionCount: reqInt(),
    manifestHash: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});
