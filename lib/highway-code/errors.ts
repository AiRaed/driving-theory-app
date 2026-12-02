export class HighwayCodeNotMigratedError extends Error {
  readonly code = 'HIGHWAY_CODE_NOT_MIGRATED';
  constructor(message = 'Highway Code tables are not migrated yet (0014 unapplied).') {
    super(message);
    this.name = 'HighwayCodeNotMigratedError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export function isHighwayCodeNotMigratedError(error: unknown): error is HighwayCodeNotMigratedError {
  return (
    error instanceof HighwayCodeNotMigratedError ||
    (typeof error === 'object' &&
      error !== null &&
      ((error as { name?: string }).name === 'HighwayCodeNotMigratedError' ||
        (error as { code?: string }).code === 'HIGHWAY_CODE_NOT_MIGRATED'))
  );
}

export function isMissingHighwayCodeTable(
  error: { message?: string; code?: string; details?: string } | null | undefined
): boolean {
  if (!error) return false;
  const code = String(error.code || '');
  if (code === 'PGRST205' || code === '42P01' || code === 'PGRST204') return true;
  const msg = `${error.message || ''} ${error.details || ''}`.toLowerCase();
  return (
    msg.includes('schema cache') ||
    msg.includes('does not exist') ||
    msg.includes('could not find the table')
  );
}
