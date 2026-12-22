import { Connection, FlatmateRequest, Listing, User } from '../models/index.js';
import { ROLES } from '../modules/auth/auth.constants.js';
import { computeCompatibility } from '../services/compatibility.service.js';
import { AppError } from '../utils/AppError.js';
import { formatConnectionParticipant } from '../utils/privacy.js';
import { buildPaginationMeta } from '../utils/queryHelpers.js';

const CONTACT_SELECT = 'name email phone verifiedBadge avatarUrl occupation city gender bio lifestyle';

function formatTargetSummary(targetType, targetDoc) {
  if (!targetDoc) return null;
  if (targetType === 'LISTING') {
    return {
      id: String(targetDoc._id),
      targetType: 'LISTING',
      title: targetDoc.title,
      area: targetDoc.address?.area || '',
      city: targetDoc.address?.city || '',
      propertyType: targetDoc.propertyType,
      ownerType: targetDoc.ownerType,
      monthlyRent: targetDoc.pricing?.monthlyRent ?? null,
      totalEstimatedMonthly: targetDoc.pricing?.totalEstimatedMonthly ?? null,
      status: targetDoc.status,
    };
  }

  return {
    id: String(targetDoc._id),
    targetType: 'FLATMATE_REQUEST',
    title: targetDoc.title,
    city: targetDoc.city || '',
    targetAreas: targetDoc.targetAreas || [],
    budget: targetDoc.budget ?? null,
    moveInDate: targetDoc.moveInDate ?? null,
    status: targetDoc.status,
  };
}

function serializeConnection(conn) {
  const revealContact = conn.status === 'ACCEPTED';
  return {
    id: String(conn._id),
    targetType: conn.targetType,
    targetId: String(conn.targetId?._id ?? conn.targetId),
    target:
      conn.targetId && typeof conn.targetId === 'object' && conn.targetId.title
        ? formatTargetSummary(conn.targetType, conn.targetId)
        : null,
    message: conn.message,
    status: conn.status,
    compatibilityScore: conn.compatibilityScore,
    compatibilityBreakdown: conn.compatibilityBreakdown,
    respondedAt: conn.respondedAt,
    adminReply: conn.adminReply || '',
    adminRepliedAt: conn.adminRepliedAt || null,
    createdAt: conn.createdAt,
    updatedAt: conn.updatedAt,
    contactUnlocked: revealContact,
    requester: formatConnectionParticipant(conn.requester, revealContact),
    recipient: formatConnectionParticipant(conn.recipient, revealContact),
  };
}

async function resolveTarget(targetType, targetId) {
  if (targetType === 'LISTING') {
    const listing = await Listing.findById(targetId);
    if (!listing || listing.status !== 'ACTIVE') {
      throw new AppError('Active listing not found', 404, 'LISTING_NOT_FOUND');
    }
    return { doc: listing, recipientId: listing.owner, targetLifestyle: listing.lifestyle };
  }

  const requestDoc = await FlatmateRequest.findById(targetId);
  if (!requestDoc || requestDoc.status !== 'ACTIVE') {
    throw new AppError('Active flatmate request not found', 404, 'REQUEST_NOT_FOUND');
  }
  return { doc: requestDoc, recipientId: requestDoc.user, targetLifestyle: requestDoc.lifestyle };
}

async function populateConnection(query) {
  return query
    .populate('requester', CONTACT_SELECT)
    .populate('recipient', CONTACT_SELECT)
    .populate('targetId');
}

export async function createConnection(req, res) {
  const { targetType, targetId, message } = req.body;
  const requesterId = req.user.id;

  const { recipientId, targetLifestyle } = await resolveTarget(targetType, targetId);

  if (String(recipientId) === String(requesterId)) {
    throw new AppError(
      'You cannot send a connection request to your own post',
      400,
      'SELF_CONNECTION_NOT_ALLOWED'
    );
  }

  const existing = await Connection.findOne({
    requester: requesterId,
    targetType,
    targetId,
  });

  if (existing) {
    throw new AppError(
      'You have already sent a connection request for this post',
      409,
      'CONNECTION_ALREADY_EXISTS',
      { connectionId: String(existing._id), status: existing.status }
    );
  }

  const [requesterUser, recipientUser] = await Promise.all([
    User.findById(requesterId).select('lifestyle'),
    User.findById(recipientId).select('lifestyle'),
  ]);

  if (!recipientUser) {
    throw new AppError('Recipient user not found', 404, 'USER_NOT_FOUND');
  }

  const compatibility = computeCompatibility(
    requesterUser?.lifestyle,
    targetLifestyle ?? recipientUser.lifestyle
  );

  const created = await Connection.create({
    requester: requesterId,
    recipient: recipientId,
    targetType,
    targetId,
    message,
    status: 'PENDING',
    compatibilityScore: compatibility.score,
    compatibilityBreakdown: compatibility,
  });

  const populated = await populateConnection(Connection.findById(created._id));

  res.status(201).json({
    success: true,
    data: {
      item: serializeConnection(populated),
    },
  });
}

export async function listConnections(req, res) {
  const { box, status, page, limit } = req.query;
  const userId = req.user.id;

  const filter = {};
  if (box === 'inbox') {
    filter.recipient = userId;
  } else if (box === 'sent') {
    filter.requester = userId;
  } else {
    filter.$or = [{ requester: userId }, { recipient: userId }];
  }

  if (status) {
    filter.status = status;
  }

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    populateConnection(Connection.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit)),
    Connection.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      items: items.map(serializeConnection),
      pagination: buildPaginationMeta({ page, limit, total }),
    },
  });
}

export async function getConnectionById(req, res) {
  const conn = await populateConnection(Connection.findById(req.params.id));

  if (!conn) {
    throw new AppError('Connection request not found', 404, 'CONNECTION_NOT_FOUND');
  }

  const isParticipant =
    String(conn.requester?._id) === String(req.user.id) ||
    String(conn.recipient?._id) === String(req.user.id);

  if (!isParticipant && req.user.role !== ROLES.ADMIN) {
    throw new AppError('You do not have permission to view this connection', 403, 'FORBIDDEN');
  }

  res.status(200).json({
    success: true,
    data: {
      item: serializeConnection(conn),
    },
  });
}

export async function respondToConnection(req, res) {
  const { status: nextStatus } = req.body;
  const conn = await Connection.findById(req.params.id);

  if (!conn) {
    throw new AppError('Connection request not found', 404, 'CONNECTION_NOT_FOUND');
  }

  // Only the recipient may accept or reject an incoming request.
  if (String(conn.recipient) !== String(req.user.id)) {
    throw new AppError(
      'Only the recipient can accept or reject this connection request',
      403,
      'FORBIDDEN'
    );
  }

  if (conn.status !== 'PENDING') {
    throw new AppError(
      `Cannot transition connection from ${conn.status} to ${nextStatus}`,
      409,
      'INVALID_STATE_TRANSITION',
      { currentStatus: conn.status, requestedStatus: nextStatus }
    );
  }

  conn.status = nextStatus;
  conn.respondedAt = new Date();
  await conn.save();

  const populated = await populateConnection(Connection.findById(conn._id));

  res.status(200).json({
    success: true,
    data: {
      item: serializeConnection(populated),
    },
  });
}

export async function getCompatibilityBreakdown(req, res) {
  const { targetType, targetId } = req.params;
  const normalizedType = String(targetType).toUpperCase();

  if (!['LISTING', 'FLATMATE_REQUEST'].includes(normalizedType)) {
    throw new AppError(
      'targetType must be LISTING or FLATMATE_REQUEST',
      400,
      'INVALID_TARGET_TYPE'
    );
  }

  const { targetLifestyle, recipientId } = await resolveTarget(normalizedType, targetId);
  const [viewer, targetOwner] = await Promise.all([
    User.findById(req.user.id).select('lifestyle'),
    User.findById(recipientId).select('lifestyle'),
  ]);

  const compatibility = computeCompatibility(
    viewer?.lifestyle,
    targetLifestyle ?? targetOwner?.lifestyle
  );

  res.status(200).json({
    success: true,
    data: {
      targetType: normalizedType,
      targetId,
      compatibility,
    },
  });
}
