import { AuditLog } from '../models/AuditLog.js';

const REDACTED_KEYS = new Set(['password', 'passwordHash', 'token', 'refreshToken', 'jwt', 'secret']);

function sanitizeMetadata(meta) {
  if (!meta) return undefined;
  const out = {};
  for (const [k, v] of Object.entries(meta)) {
    out[k] = REDACTED_KEYS.has(k) ? '[REDACTED]' : v;
  }
  return out;
}

export async function recordAudit(input) {
  try {
    await AuditLog.create({
      actorId: input.actorId,
      actorEmail: input.actorEmail ?? 'system',
      actorRole: input.actorRole ?? 'system',
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      summary: input.summary,
      metadata: sanitizeMetadata(input.metadata),
      ipAddress: input.req?.ip ?? 'unknown',
    });
  } catch (err) {
    console.error('[AuditLog] Failed to record audit entry:', err.message);
  }
}
