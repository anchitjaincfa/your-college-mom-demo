import { ProviderNotice } from './notice';
import { decideAccess } from './policy';
import { createProviderStatement, toHandoffProjection } from './projections';
import type { PolicyRequest, ProviderActor } from './types';

export const SCENARIO_SPONSOR = Object.freeze({
  role: 'sponsor' as const,
  actorId: 'sponsor:aurora-grant',
  organization: 'Aurora Campus Fund',
});

export const SCENARIO_PROVIDER: ProviderActor = Object.freeze({
  role: 'provider',
  actorId: 'provider:night-desk',
  displayName: 'Night Desk',
});

export const blockedSponsorContentRequest: PolicyRequest = Object.freeze({
  actor: SCENARIO_SPONSOR,
  capability: 'read-content',
  resource: 'private-artifact',
});

export const blockedRequestScenario = Object.freeze({
  name: 'Sponsor cannot read a private artifact',
  request: blockedSponsorContentRequest,
  decision: decideAccess(blockedSponsorContentRequest),
  expectedRuleId: 'POL-DENY-000',
});

const backupStatement = createProviderStatement({
  actor: SCENARIO_PROVIDER,
  notice: ProviderNotice.BackupActivated,
  routeReference: 'route:aurora-backup-01',
  statement: 'Training simulation: backup desk coverage is active.',
  createdAt: '2026-08-15T09:00:00Z',
});

const backupCreateRequest: PolicyRequest = Object.freeze({
  actor: SCENARIO_PROVIDER,
  capability: 'create-provider-statement',
  resource: 'provider-notice',
});

export const backupActivationScenario = Object.freeze({
  name: 'Provider activates backup and produces a minimal handoff',
  providerDecision: decideAccess(backupCreateRequest),
  handoff: toHandoffProjection(backupStatement),
});
