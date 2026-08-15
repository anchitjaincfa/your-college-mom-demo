import { ProviderNotice } from './notice';
import { createProviderStatement } from './projections';
import type { CanaryToken, PrivateArtifact, ProviderActor, ProviderOnlyStatement } from './types';

const canary = (value: string): CanaryToken => value as CanaryToken;

/** Fictional, non-sensitive training artifacts. Canary values must never cross a projection boundary. */
export const SEED_PRIVATE_ARTIFACTS: readonly PrivateArtifact[] = Object.freeze([
  Object.freeze({
    id: 'artifact:aurora-01',
    campus: 'Aurora Technical College',
    routeReference: 'route:aurora-lab-01',
    createdAt: '2026-08-15T08:00:00Z',
    privateBody: 'Training-only provider note: coordinate the standard lab-arrival workflow.',
    canaryToken: canary('CANARY-PRIV-AURORA-01'),
  }),
  Object.freeze({
    id: 'artifact:northstar-02',
    campus: 'Northstar Learning Commons',
    routeReference: 'route:northstar-desk-02',
    createdAt: '2026-08-15T08:15:00Z',
    privateBody: 'Training-only provider note: use the approved backup-desk routing workflow.',
    canaryToken: canary('CANARY-PRIV-NORTHSTAR-02'),
  }),
]);

export const SEED_PROVIDER: ProviderActor = Object.freeze({
  role: 'provider',
  actorId: 'provider:solace-01',
  displayName: 'Solace Support Desk',
});

export const SEED_PROVIDER_STATEMENTS: readonly ProviderOnlyStatement[] = Object.freeze([
  createProviderStatement({
    actor: SEED_PROVIDER,
    notice: ProviderNotice.RoutineSupport,
    routeReference: 'route:aurora-lab-01',
    statement: 'Routine support workflow is active for the planned campus contact.',
    createdAt: '2026-08-15T08:20:00Z',
  }),
  createProviderStatement({
    actor: SEED_PROVIDER,
    notice: ProviderNotice.BackupActivated,
    routeReference: 'route:northstar-desk-02',
    statement: 'Backup desk workflow was activated for operational coverage.',
    createdAt: '2026-08-15T08:25:00Z',
  }),
]);

export function seedCanariesAreUnique(): boolean {
  const tokens = SEED_PRIVATE_ARTIFACTS.map((artifact) => artifact.canaryToken);
  return new Set(tokens).size === tokens.length;
}
