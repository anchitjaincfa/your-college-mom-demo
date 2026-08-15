import type { ActorRole, Capability, PolicyRequest, ResourceKind } from './types';

export type PolicyRule = Readonly<{ id: string; rationale: string }>;
export type PolicyDecision = Readonly<{ allowed: boolean; ruleId: string; rationale: string }>;

type ResourceRules = Readonly<Partial<Record<ResourceKind, PolicyRule>>>;
type CapabilityRules = Readonly<Partial<Record<Capability, ResourceRules>>>;
export type PolicyMatrix = Readonly<Record<ActorRole, CapabilityRules>>;

const rule = (id: string, rationale: string): PolicyRule => Object.freeze({ id, rationale });

/** Every omitted matrix cell is denied by DEFAULT_DENY_RULE. */
export const DEFAULT_DENY_RULE = rule(
  'POL-DENY-000',
  'Access is denied unless an explicit least-privilege rule grants this actor, capability, and resource combination.',
);

export const POLICY_MATRIX = Object.freeze({
  provider: Object.freeze({
    'read-content': Object.freeze({
      'private-artifact': rule('POL-PRV-001', 'Providers may read private artifacts required for their assigned support workflow.'),
    }),
    'read-sensitive-detail': Object.freeze({
      'private-artifact': rule('POL-PRV-002', 'Providers may access restricted operational detail only inside the provider workflow.'),
    }),
    'read-metadata': Object.freeze({
      'private-artifact': rule('POL-PRV-003', 'Providers may inspect private-artifact routing metadata.'),
      'provider-notice': rule('POL-PRV-004', 'Providers may inspect the closed operational notice set.'),
    }),
    'create-provider-statement': Object.freeze({
      'provider-notice': rule('POL-PRV-005', 'Only providers may create a provider-only statement with an approved notice.'),
    }),
    'create-handoff-brief': Object.freeze({
      'handoff-brief': rule('POL-PRV-006', 'Providers may prepare a minimal handoff brief without exposing private statement text.'),
    }),
  }),
  sponsor: Object.freeze({
    'read-metadata': Object.freeze({
      'sponsor-report': rule('POL-SPN-001', 'Sponsors receive aggregate operational reporting only.'),
    }),
  }),
  handoff: Object.freeze({
    'read-metadata': Object.freeze({
      'handoff-brief': rule('POL-HND-001', 'Handoff staff receive only the minimal routing action needed to continue support.'),
    }),
  }),
  auditor: Object.freeze({
    'read-audit-log': Object.freeze({
      'audit-record': rule('POL-AUD-001', 'Auditors may review policy decisions and rule identifiers without underlying content.'),
    }),
  }),
  system: Object.freeze({
    'publish-sponsor-summary': Object.freeze({
      'sponsor-report': rule('POL-SYS-001', 'The system may publish a pre-sanitized aggregate sponsor projection.'),
    }),
    'create-handoff-brief': Object.freeze({
      'handoff-brief': rule('POL-SYS-002', 'The system may render a pre-sanitized handoff projection from a provider statement.'),
    }),
  }),
} satisfies PolicyMatrix);

export function decideAccess(request: PolicyRequest): PolicyDecision {
  const ruleForRequest = POLICY_MATRIX[request.actor.role][request.capability]?.[request.resource];
  if (!ruleForRequest) {
    return Object.freeze({ allowed: false, ruleId: DEFAULT_DENY_RULE.id, rationale: DEFAULT_DENY_RULE.rationale });
  }
  return Object.freeze({ allowed: true, ruleId: ruleForRequest.id, rationale: ruleForRequest.rationale });
}

export function isAllowed(request: PolicyRequest): boolean {
  return decideAccess(request).allowed;
}
