/**
 * Closed notice set. A provider statement may only be labeled with one of these
 * operational notices; free-form notice labels are deliberately not accepted.
 */
export enum ProviderNotice {
  RoutineSupport = 'ROUTINE_SUPPORT',
  SupportCheckIn = 'SUPPORT_CHECK_IN',
  BackupActivated = 'BACKUP_ACTIVATED',
}

/** Derived from the enum so adding a notice cannot desynchronize runtime validation. */
export const PROVIDER_NOTICES: readonly ProviderNotice[] = Object.freeze(
  Object.values(ProviderNotice) as ProviderNotice[],
);

export function isProviderNotice(value: unknown): value is ProviderNotice {
  return typeof value === 'string' && PROVIDER_NOTICES.includes(value as ProviderNotice);
}

export function requireProviderNotice(value: unknown): ProviderNotice {
  if (!isProviderNotice(value)) {
    throw new Error('Only a closed ProviderNotice value may label a provider statement.');
  }
  return value;
}
