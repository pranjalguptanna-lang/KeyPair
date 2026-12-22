import {
  AUTO_FLAG_THRESHOLD,
  Connection,
  FlatmateRequest,
  Listing,
  Report,
  User,
} from '../models/index.js';
import { sendConnectionReplyEmail } from '../services/brevo.service.js';
import { AppError } from '../utils/AppError.js';
import { buildPaginationMeta } from '../utils/queryHelpers.js';

const ADMIN_USER_PROJECTION = 'name email verifiedBadge role';
const ADMIN_CONTACT_PROJECTION = 'name email phone verifiedBadge role city occupation';
const ADMIN_LISTING_PROJECTION =
  'title address propertyType ownerType pricing.monthlyRent status reportCount owner createdAt';

export async function createListingReport(req, res) {
  const listingId = req.params.id;
  const reporterId = req.user.id;
  const { reason, details } = req.body;

  const listing = await Listing.findById(listingId);
  if (!listing || listing.status === 'REMOVED') {
    throw new AppError('Listing not found', 404, 'LISTING_NOT_FOUND');
  }

  if (String(listing.owner) === String(reporterId)) {
    throw new AppError('You cannot report your own listing', 400, 'SELF_REPORT_NOT_ALLOWED');
  }

  const existing = await Report.findOne({ listing: listingId, reporter: reporterId });
  if (existing) {
    throw new AppError(
      'You have already reported this listing',
      409,
      'REPORT_ALREADY_EXISTS',
      { reportId: String(existing._id), status: existing.status }
    );
  }

  const report = await Report.create({
    listing: listingId,
    reporter: reporterId,
    reason,
    details,
    status: 'OPEN',
  });

  listing.reportCount = (listing.reportCount || 0) + 1;
  let autoFlagged = false;
  if (listing.status === 'ACTIVE' && listing.reportCount >= AUTO_FLAG_THRESHOLD) {
    listing.status = 'FLAGGED';
    autoFlagged = true;
  }
  await listing.save();

  res.status(201).json({
    success: true,
    data: {
      item: report.toJSON(),
      listingReportCount: listing.reportCount,
      autoFlagged,
    },
  });
}

export async function getAdminStats(_req, res) {
  const [
    totalUsers,
    activeListings,
    flaggedListings,
    activeRequests,
    openReports,
    totalConnections,
  ] = await Promise.all([
    User.countDocuments({ isActive: true }),
    Listing.countDocuments({ status: 'ACTIVE' }),
    Listing.countDocuments({ status: 'FLAGGED' }),
    FlatmateRequest.countDocuments({ status: 'ACTIVE' }),
    Report.countDocuments({ status: 'OPEN' }),
    Connection.countDocuments(),
  ]);

  res.status(200).json({
    success: true,
    data: {
      totalUsers,
      activeListings,
      flaggedListings,
      activeRequests,
      openReports,
      totalConnections,
    },
  });
}

export async function listModerationReports(req, res) {
  const { status, page, limit } = req.query;
  const filter = status ? { status } : {};
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Report.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('listing', ADMIN_LISTING_PROJECTION)
      .populate('reporter', ADMIN_USER_PROJECTION)
      .populate('reviewedBy', 'name email'),
    Report.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      items: items.map((doc) => doc.toJSON()),
      pagination: buildPaginationMeta({ page, limit, total }),
    },
  });
}

export async function listFlaggedListings(_req, res) {
  const items = await Listing.find({
    $or: [{ status: 'FLAGGED' }, { reportCount: { $gt: 0 }, status: { $ne: 'REMOVED' } }],
  })
    .sort({ reportCount: -1, updatedAt: -1 })
    .limit(50)
    .populate('owner', ADMIN_USER_PROJECTION);

  res.status(200).json({
    success: true,
    data: {
      items: items.map((doc) => doc.toJSON()),
    },
  });
}

export async function resolveModerationReport(req, res) {
  const { action, resolutionNote } = req.body;
  const report = await Report.findById(req.params.id);

  if (!report) {
    throw new AppError('Report not found', 404, 'REPORT_NOT_FOUND');
  }

  const listing = await Listing.findById(report.listing);
  if (!listing) {
    throw new AppError('Associated listing not found', 404, 'LISTING_NOT_FOUND');
  }

  if (action === 'DISMISS') {
    report.status = 'DISMISSED';
  } else if (action === 'FLAG_LISTING') {
    listing.status = 'FLAGGED';
    await listing.save();
    report.status = 'ACTION_TAKEN';
  } else if (action === 'REMOVE_LISTING') {
    listing.status = 'REMOVED';
    await listing.save();
    report.status = 'ACTION_TAKEN';
  } else if (action === 'RESTORE_LISTING') {
    listing.status = 'ACTIVE';
    await listing.save();
    report.status = 'REVIEWED';
  }

  report.resolutionNote = resolutionNote || '';
  report.reviewedBy = req.user.id;
  report.reviewedAt = new Date();
  await report.save();

  await report.populate([
    { path: 'listing', select: ADMIN_LISTING_PROJECTION },
    { path: 'reporter', select: ADMIN_USER_PROJECTION },
    { path: 'reviewedBy', select: 'name email' },
  ]);

  res.status(200).json({
    success: true,
    data: {
      item: report.toJSON(),
    },
  });
}

function serializeAdminConnection(conn) {
  const target = conn.targetId;
  const targetSummary =
    target && typeof target === 'object' && target.title
      ? conn.targetType === 'LISTING'
        ? {
            id: String(target._id),
            targetType: 'LISTING',
            title: target.title,
            area: target.address?.area || '',
            city: target.address?.city || '',
            propertyType: target.propertyType,
            ownerType: target.ownerType,
            monthlyRent: target.pricing?.monthlyRent ?? null,
            status: target.status,
          }
        : {
            id: String(target._id),
            targetType: 'FLATMATE_REQUEST',
            title: target.title,
            city: target.city || '',
            targetAreas: target.targetAreas || [],
            budget: target.budget ?? null,
            status: target.status,
          }
      : null;

  return {
    id: String(conn._id),
    targetType: conn.targetType,
    targetId: String(target?._id ?? conn.targetId),
    target: targetSummary,
    message: conn.message || '',
    status: conn.status,
    compatibilityScore: conn.compatibilityScore,
    respondedAt: conn.respondedAt,
    adminReply: conn.adminReply || '',
    adminRepliedAt: conn.adminRepliedAt || null,
    adminRepliedBy: conn.adminRepliedBy
      ? {
          id: String(conn.adminRepliedBy._id ?? conn.adminRepliedBy.id),
          name: conn.adminRepliedBy.name,
          email: conn.adminRepliedBy.email,
        }
      : null,
    requester: conn.requester
      ? {
          id: String(conn.requester._id),
          name: conn.requester.name,
          email: conn.requester.email,
          phone: conn.requester.phone || null,
          verifiedBadge: Boolean(conn.requester.verifiedBadge),
          city: conn.requester.city || '',
          occupation: conn.requester.occupation || '',
        }
      : null,
    recipient: conn.recipient
      ? {
          id: String(conn.recipient._id),
          name: conn.recipient.name,
          email: conn.recipient.email,
          phone: conn.recipient.phone || null,
          verifiedBadge: Boolean(conn.recipient.verifiedBadge),
          city: conn.recipient.city || '',
          occupation: conn.recipient.occupation || '',
        }
      : null,
    createdAt: conn.createdAt,
    updatedAt: conn.updatedAt,
  };
}

export async function listAllAdminConnections(req, res) {
  const { status, targetType, page, limit } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (targetType) filter.targetType = targetType;

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Connection.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('requester', ADMIN_CONTACT_PROJECTION)
      .populate('recipient', ADMIN_CONTACT_PROJECTION)
      .populate('adminRepliedBy', 'name email')
      .populate('targetId'),
    Connection.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      items: items.map(serializeAdminConnection),
      pagination: buildPaginationMeta({ page, limit, total }),
    },
  });
}

export async function replyToAdminConnection(req, res) {
  const { reply, status: nextStatus, sendEmail } = req.body;
  const conn = await Connection.findById(req.params.id);

  if (!conn) {
    throw new AppError('Connection request not found', 404, 'CONNECTION_NOT_FOUND');
  }

  if (reply !== undefined && reply.trim()) {
    conn.adminReply = reply.trim();
    conn.adminRepliedAt = new Date();
    conn.adminRepliedBy = req.user.id;
  }

  if (nextStatus) {
    conn.status = nextStatus;
    conn.respondedAt = new Date();
  }

  await conn.save();

  await conn.populate([
    { path: 'requester', select: ADMIN_CONTACT_PROJECTION },
    { path: 'recipient', select: ADMIN_CONTACT_PROJECTION },
    { path: 'adminRepliedBy', select: 'name email' },
    { path: 'targetId' },
  ]);

  let emailResult = null;
  if (sendEmail && conn.requester?.email) {
    emailResult = await sendConnectionReplyEmail({
      toEmail: conn.requester.email,
      toName: conn.requester.name,
      targetTitle: conn.targetId?.title,
      replyMessage: conn.adminReply,
      status: nextStatus || null,
    });
  }

  res.status(200).json({
    success: true,
    data: {
      item: serializeAdminConnection(conn),
      ...(emailResult ? { emailResult } : {}),
    },
  });
}
