export const REPO_FULL_NAME = "com-junkawasaki/hataori" as const;
export const ONTOLOGY_RID = "ri.ontology.main.ontology.com-junkawasaki-hataori-v1" as const;
export const ONTOLOGY_NAMESPACE = "com.junkawasaki.hataoricasontology" as const;
export const ONTOLOGY_API_NAME = "comJunkawasakiHataori" as const;
export const ONTOLOGY_DISPLAY_NAME = "HATAORI Content-Addressed Function Ontology" as const;
export const ONTOLOGY_SUMMARY = "Ontology for HATAORI's Merkle Lambda Linker system, modeling content-addressed functions, capability grants, and deterministic hash-linked execution artifacts." as const;
export const INTERFACE_API_NAME = "gov.DomainGovernedArtifact" as const;
export const CROSS_ONTOLOGY_MODE = true as const;
export const ONTOLOGY_VERIFICATION_STATE = "hypothesis" as const;
export const CANONICAL_PARENT_OBJECT = "oac.SekaiShushuDomain" as const;
export const CANONICAL_PARENT_INTERFACE = "gov.DomainGovernedArtifact" as const;
export const IMPORTED_ONTOLOGY_REFS = ["west-manifest.governance-core (gov.DomainGovernedArtifact, gov.RepositoryAnchor)","itonami.oac.keisan.shushu (oac.SekaiShushuDomain)"] as const;
export const CROSS_ONTOLOGY_LINKS = [
  {
    "apiName": "hataoriCasOntologyToRepositoryAnchor",
    "fromObject": "HashFunction",
    "targetObject": "gov.RepositoryAnchor",
    "targetOntology": "west-manifest.governance-core",
    "foreignKey": "repositoryAnchorId"
  },
  {
    "apiName": "hataoriCasOntologyToCanonicalParent",
    "fromObject": "HashFunction",
    "targetObject": "oac.SekaiShushuDomain",
    "targetOntology": "itonami.oac.keisan.shushu",
    "foreignKey": "canonicalTargetId"
  }
] as const;
export const MD_DOCS_INDEXED = 3 as const;
export const SDK_PACKAGE_NAME = "@itonami/hataori-cas-ontology-osdk/1" as const;
export const GREEN_CROSS_ADR = "ADR-2608130100" as const;
export const CREDENTIAL_CARDS_ADR = "ADR-0093" as const;
export const RESERVED_YATAVERSE_PORT = 8788 as const;

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

export const GOVERNANCE_STATUSES = ["admitted", "passed", "recorded", "blocked"] as const;
export type GovernanceStatus = (typeof GOVERNANCE_STATUSES)[number];

export const OBJECT_TYPE_PRIMARY_KEYS = {
  "HashFunction": "entityId",
  "CapabilityGrant": "entityId",
  "MerkleLink": "entityId",
  "ProcessNetwork": "entityId",
  "RuntimeExecution": "entityId",
  "CasExport": "entityId"
} as const;
export const ACTION_BINDINGS = {
  "register-content-addressed-function": {
    "objectType": "HashFunction",
    "primaryKey": "entityId"
  },
  "grant-capability-to-function": {
    "objectType": "CapabilityGrant",
    "primaryKey": "entityId"
  },
  "create-merkle-link": {
    "objectType": "MerkleLink",
    "primaryKey": "entityId"
  },
  "execute-function-in-runtime": {
    "objectType": "RuntimeExecution",
    "primaryKey": "entityId"
  },
  "export-cas-snapshot": {
    "objectType": "CasExport",
    "primaryKey": "entityId"
  }
} as const;
export type ActionApiName = keyof typeof ACTION_BINDINGS;
