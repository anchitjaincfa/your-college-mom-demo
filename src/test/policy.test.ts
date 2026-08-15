import { describe, expect, it } from 'vitest';
import {
  DEFAULT_DENY_RULE,
  ProviderNotice,
  SEED_PRIVATE_ARTIFACTS,
  SEED_PROVIDER,
  SEED_PROVIDER_STATEMENTS,
  backupActivationScenario,
  blockedRequestScenario,
  createProviderStatement,
  decideAccess,
  seedCanariesAreUnique,
  toAuditProjection,
  toHandoffProjection,
  toSponsorProjection,
} from '../domain';
import type { PolicyRequest, ProviderOnlyStatementInput } from '../domain';

const sponsorActor = Object.freeze({
  role: 'sponsor' as const,
  actorId: 'sponsor:test-fund',
  organization: 'Fictional Campus Fund',
});

const auditorActor = Object.freeze({
  role: 'auditor' as const,
  actorId: 'auditor:test',
  auditOffice: 'Northstar Audit Office',
});

describe('deny-by-default policy matrix', () => {
  it('allows only an explicitly mapped provider request', () => {
    const request: PolicyRequest = {
      actor: SEED_PROVIDER,
      capability: 'read-content',
      resource: 'private-artifact',
    };

    expect(decideAccess(request)).toMatchObject({ allowed: true, ruleId: 'POL-PRV-001' });
  });

  it('blocks a sponsor request for private artifact content with the default rule', () => {
    const decision = decideAccess({
      actor: sponsorActor,
      capability: 'read-content',
      resource: 'private-artifact',
    });

    expect(decision).toEqual({
      allowed: false,
      ruleId: DEFAULT_DENY_RULE.id,
      rationale: DEFAULT_DENY_RULE.rationale,
    });
  });

  it('permits auditors to read an audit record but not private artifacts', () => {
    const auditRequest: PolicyRequest = {
      actor: auditorActor,
      capability: 'read-audit-log',
      resource: 'audit-record',
    };
    const privateArtifactRequest: PolicyRequest = {
      actor: auditorActor,
      capability: 'read-content',
      resource: 'private-artifact',
    };

    expect(decideAccess(auditRequest)).toMatchObject({ allowed: true, ruleId: 'POL-AUD-001' });
    expect(decideAccess(privateArtifactRequest)).toMatchObject({ allowed: false, ruleId: 'POL-DENY-000' });
  });
});

describe('audience projections and canaries', () => {
  it('creates a sponsor report with no content or sensitive-detail fields', () => {
    const sponsor = toSponsorProjection(SEED_PROVIDER_STATEMENTS, '2026-W33');

    expect(Object.keys(sponsor).sort()).toEqual([
      'activeRouteCount',
      'audience',
      'backupActivationCount',
      'noticeCount',
      'operationalStatus',
      'reportId',
      'reportingWindow',
    ]);
    expect(JSON.stringify(sponsor)).not.toContain('content');
    expect(JSON.stringify(sponsor)).not.toContain('sensitiveDetail');
  });

  it('keeps every unique private canary out of sponsor, handoff, and audit projections', () => {
    const sponsor = toSponsorProjection(SEED_PROVIDER_STATEMENTS, '2026-W33');
    const handoff = toHandoffProjection(SEED_PROVIDER_STATEMENTS[1]!);
    const deniedRequest: PolicyRequest = {
      actor: sponsorActor,
      capability: 'read-content',
      resource: 'private-artifact',
    };
    const audit = toAuditProjection(deniedRequest, decideAccess(deniedRequest), '2026-08-15T10:00:00Z');
    const projections = JSON.stringify([sponsor, handoff, audit]);

    expect(seedCanariesAreUnique()).toBe(true);
    for (const artifact of SEED_PRIVATE_ARTIFACTS) {
      expect(projections).not.toContain(artifact.canaryToken);
    }
  });
});

describe('provider-only notices and policy scenarios', () => {
  it('rejects a forged non-provider statement input at runtime', () => {
    const forged = {
      actor: sponsorActor,
      notice: ProviderNotice.RoutineSupport,
      routeReference: 'route:forged',
      statement: 'Training-only statement.',
      createdAt: '2026-08-15T10:05:00Z',
    } as unknown as ProviderOnlyStatementInput;

    expect(() => createProviderStatement(forged)).toThrow('Only a provider actor');
  });

  it('documents the blocked request and the backup activation path', () => {
    expect(blockedRequestScenario.decision).toMatchObject({
      allowed: false,
      ruleId: blockedRequestScenario.expectedRuleId,
    });
    expect(backupActivationScenario.providerDecision).toMatchObject({
      allowed: true,
      ruleId: 'POL-PRV-005',
    });
    expect(backupActivationScenario.handoff.requiredAction).toContain('backup desk workflow');
    expect(JSON.stringify(backupActivationScenario.handoff)).not.toContain('Training simulation');
  });
});
