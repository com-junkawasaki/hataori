<!-- Auto-generated from osdk/ontology.mts + osdk/ontology.oac.kotoba. Do not hand-edit. -->
# com-junkawasaki/hataori — Palantir OSDK & Kotoba OaC

- **Ontology RID**: `ri.ontology.main.ontology.com-junkawasaki-hataori-v1`
- **Display Name**: HATAORI Content-Addressed Function Ontology
- **Verification State**: `hypothesis`
- **Canonical Interface**: `gov.DomainGovernedArtifact` (zero local interface duplication)
- **Canonical Parent Target**: `oac.SekaiShushuDomain`
- **Cross-Ontology Links (2)**: `hataoriCasOntologyToRepositoryAnchor` -> `gov.RepositoryAnchor`, `hataoriCasOntologyToCanonicalParent` -> `oac.SekaiShushuDomain`
- **Indexed Markdown Artifacts**: 3 (`osdk/docs-manifest.oac.kotoba`)

## Local ObjectTypes (6)
- `HashFunction` (PK: `entityId`) — A function identified by its deterministic Merkle hash, representing a content-addressed unit of computation in the HATAORI system.
- `CapabilityGrant` (PK: `entityId`) — An explicit grant of a capability (e.g., file I/O, network access) to a function, enforcing capability-based side-effect control.
- `MerkleLink` (PK: `entityId`) — A deterministic hash link between two functions, forming the dependency graph used for content-addressed resolution.
- `ProcessNetwork` (PK: `entityId`) — A directed network of linked functions representing the full execution graph for a compilation or distribution unit.
- `RuntimeExecution` (PK: `entityId`) — A record of a function being executed in a sandboxed runtime with enforced capabilities.
- `CasExport` (PK: `entityId`) — An exported snapshot of a content-addressed store, used for distribution and reproducibility.
