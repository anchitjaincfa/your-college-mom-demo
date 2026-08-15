import { ProviderNotice, isProviderNotice } from './notice';
import type { PolicyDecision } from './policy';
import type { PolicyRequest, ProviderOnlyStatement, ProviderOnlyStatementInput } from './types';

export type SponsorProjection = Readonly<{
  audience: 'sponsor';
  reportId: string;
  reportingWindow: string;
  activeRouteCount: number;
  noticeCount: number;
  backupActivationCount: number;
  operationalStatus: 'steady' | 'backup-active';
}>;

export type HandoffProjection = Readonly<{
  audience: 'handoff';
  handoffId: string;
  routeReference: string;
  notice: ProviderNotice;
  requiredAction: string;
}>;

export type AuditProjection = Readonly<{
  audience: 'audit';
  eventId: string;
  actorRole: PolicyRequest['actor']['role'];
  capability: PolicyRequest['capability'];
  resource: PolicyRequest['resource'];
  allowed: boolean;
  ruleId: string;
  rationale: string;
  loggedAt: string;
}>;

type SponsorForbiddenField = 'content' | 'privateBody' | 'privateStatement' | 'sensitiveDetail' | 'canaryToken';
type AssertNever<T extends never> = T;
/** This becomes a TypeScript error if a forbidden field is added to SponsorProjection. */
export type SponsorProjectionPrivacyContract = AssertNever<Extract<keyof SponsorProjection, SponsorForbiddenField>>;

const PRIVATE_MARKERS = Object.freeze(['CANARY-PRIV-', 'privateBody', 'privateStatement', 'sensitiveDetail']);

function assertProjectionIsSanitized<T>(projection: T): T {
  const serialized = JSON.stringify(projection);
  if (PRIVATE_MARKERS.some((marker) => serialized.includes(marker))) {
    throw new Error('A projection attempted to include private material.');
  }
  return projection;
}

function actionForNotice(notice: ProviderNotice): string {
  switch (notice) {
    case ProviderNotice.RoutineSupport:
      return 'Continue the routine campus support workflow.';
    case ProviderNotice.SupportCheckIn:
      return 'Offer the standard check-in at the next planned contact.';
    case ProviderNotice.BackupActivated:
      return 'Use the backup desk workflow and confirm operational coverage.';
    default:
      throw new Error('Unsupported provider notice.');
  }
}

export function createProviderStatement(input: ProviderOnlyStatementInput): ProviderOnlyStatement {
  if (input.actor.role !== 'provider') {
    throw new Error('Only a provider actor can create a provider-only statement.');
  }
  if (!isProviderNotice(input.notice)) {
    throw new Error('Provider statements require a closed ProviderNotice value.');
  }
  return Object.freeze({
    id: 'statement:' + input.actor.actorId + ':' + input.createdAt,
    createdBy: input.actor,
    notice: input.notice,
    routeReference: input.routeReference,
    statement: input.statement,
    createdAt: input.createdAt,
  });
}

export function toSponsorProjection(statements: readonly ProviderOnlyStatement[], reportingWindow: string): SponsorProjection {
  const activeRouteCount = new Set(statements.map((statement) => statement.routeReference)).size;
  const backupActivationCount = statements.filter((statement) => statement.notice === ProviderNotice.BackupActivated).length;
  return assertProjectionIsSanitized(Object.freeze({
    audience: 'sponsor' as const,
    reportId: 'sponsor-report:' + reportingWindow,
    reportingWindow,
    activeRouteCount,
    noticeCount: statements.length,
    backupActivationCount,
    operationalStatus: backupActivationCount > 0 ? 'backup-active' as const : 'steady' as const,
  }));
}

export function toHandoffProjection(statement: ProviderOnlyStatement): HandoffProjection {
  return assertProjectionIsSanitized(Object.freeze({
    audience: 'handoff' as const,
    handoffId: 'handoff:' + statement.id,
    routeReference: statement.routeReference,
    notice: statement.notice,
    requiredAction: actionForNotice(statement.notice),
  }));
}

export function toAuditProjection(request: PolicyRequest, decision: PolicyDecision, loggedAt: string): AuditProjection {
  return assertProjectionIsSanitized(Object.freeze({
    audience: 'audit' as const,
    eventId: 'audit:' + request.actor.actorId + ':' + loggedAt,
    actorRole: request.actor.role,
    capability: request.capability,
    resource: request.resource,
    allowed: decision.allowed,
    ruleId: decision.ruleId,
    rationale: decision.rationale,
    loggedAt,
  }));
}
