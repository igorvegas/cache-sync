import { SCHEMA_VERSION, comparable, failureStatus, okStatus, sameFailure } from './outages.mjs';

export function decideSuccess(existing, result, now = new Date().toISOString()) {
  const recovered = existing?.lastUpdateStatus?.ok === false;
  const hasMeta = existing?.meta?.schemaVersion === SCHEMA_VERSION;
  const changed = !existing || comparable(existing.outages) !== comparable(result.outages);

  if (!changed && !recovered && hasMeta) {
    return { write: false, changed, recovered };
  }

  return {
    write: true,
    changed,
    recovered,
    state: {
      lastUpdated: changed ? now : existing.lastUpdated,
      outages: changed ? result.outages : existing.outages,
      lastUpdateStatus: okStatus(now),
      meta: { schemaVersion: SCHEMA_VERSION },
    },
  };
}

export function decideFailure(existing, message, now = new Date().toISOString()) {
  if (!existing) return { write: false };
  const status = failureStatus(message, now);
  if (sameFailure(existing.lastUpdateStatus, status)) return { write: false };
  return { write: true, state: { ...existing, lastUpdateStatus: status } };
}
