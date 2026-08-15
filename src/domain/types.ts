import type { ProviderNotice } from './notice';

export type ActorRole = 'provider' | 'sponsor' | 'handoff' | 'auditor' | 'system';

export type Capability =
  | 'read-content'
  | 'read-sensitive-detail'
  | 'read-metadata'
  | 'create-provider-statement'
  | 'publish-sponsor-summary'
  | 'create-handoff-brief'
  | 'read-audit-log';

export type ResourceKind =
  | 'private-artifact'
  | 'provider-notice'
  | 'sponsor-report'
  | 'handoff-brief'
  | 'audit-record';

export type FictionalCampus = 'Aurora Technical College' | 'Northstar Learning Commons';
export type CanaryToken = string & { readonly __brand: 'CanaryToken' };

export type ProviderActor = Readonly<{ role: 'provider'; actorId: string; displayName: string }>;
export type SponsorActor = Readonly<{ role: 'sponsor'; actorId: string; organization: string }>;
export type HandoffActor = Readonly<{ role: 'handoff'; actorId: string; serviceDesk: string }>;
export type AuditorActor = Readonly<{ role: 'auditor'; actorId: string; auditOffice: string }>;
export type SystemActor = Readonly<{ role: 'system'; actorId: string; serviceName: string }>;

export type Actor = ProviderActor | SponsorActor | HandoffActor | AuditorActor | SystemActor;

export type PolicyRequest = Readonly<{
  actor: Actor;
  capability: Capability;
  resource: ResourceKind;
}>;

export type PrivateArtifact = Readonly<{
  id: string;
  campus: FictionalCampus;
  routeReference: string;
  createdAt: string;
  privateBody: string;
  canaryToken: CanaryToken;
}>;

/** Input is intentionally provider-shaped: callers cannot construct it with another actor role. */
export type ProviderOnlyStatementInput = Readonly<{
  actor: ProviderActor;
  notice: ProviderNotice;
  routeReference: string;
  statement: string;
  createdAt: string;
}>;

export type ProviderOnlyStatement = Readonly<{
  id: string;
  createdBy: ProviderActor;
  notice: ProviderNotice;
  routeReference: string;
  statement: string;
  createdAt: string;
}>;
