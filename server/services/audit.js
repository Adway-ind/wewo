import { AuditLog } from '../models/index.js';

export async function audit(user, action, entity, entityId, details, transaction) {
  await AuditLog.create({ actorId: user?.id ?? null, action, entity, entityId: entityId == null ? null : String(entityId), details }, { transaction });
}
