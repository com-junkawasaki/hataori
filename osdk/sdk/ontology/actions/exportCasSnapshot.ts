import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace exportCasSnapshot {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    canonicalTargetId: {
      displayName: 'CanonicalTargetId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    entityId: {
      displayName: 'EntityId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    exportedAt: {
      displayName: 'ExportedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    exportFormat: {
      displayName: 'ExportFormat';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    functionCount: {
      displayName: 'FunctionCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    manifestHash: {
      displayName: 'ManifestHash';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    ontologyVerificationState: {
      displayName: 'OntologyVerificationState';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    repositoryAnchorId: {
      displayName: 'RepositoryAnchorId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Export a snapshot of the content-addressed store for distribution and reproducibility.
   */
  export interface Params {
    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly exportedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly exportFormat: ActionParam.PrimitiveType<'string'>;

    readonly functionCount: ActionParam.PrimitiveType<'integer'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly manifestHash: ActionParam.PrimitiveType<'string'>;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Export a snapshot of the content-addressed store for distribution and reproducibility.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: exportCasSnapshot.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<exportCasSnapshot.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Export a snapshot of the content-addressed store for distribution and reproducibility.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"timestamp">} [exportedAt]
 * @param {ActionParam.PrimitiveType<"string">} exportFormat
 * @param {ActionParam.PrimitiveType<"integer">} functionCount
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} manifestHash
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface exportCasSnapshot extends ActionDefinition<exportCasSnapshot.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'exportCasSnapshot';
    description: 'Export a snapshot of the content-addressed store for distribution and reproducibility.';
    displayName: 'Export CAS Snapshot';
    modifiedEntities: {
      CasExport: {
        created: true;
        modified: false;
      };
    };
    parameters: exportCasSnapshot.ParamsDefinition;
    rid: 'ri.action.export-cas-snapshot';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'export-cas-snapshot';

    signatures: exportCasSnapshot.Signatures;
  };
  apiName: 'exportCasSnapshot';
  type: 'action';
  unsanitizedApiName: 'export-cas-snapshot';
  osdkMetadata: typeof $osdkMetadata;
}

export const exportCasSnapshot: exportCasSnapshot = {
  apiName: 'exportCasSnapshot',
  type: 'action',
  unsanitizedApiName: 'export-cas-snapshot',
  osdkMetadata: $osdkMetadata,
};
