import {
  AUTO_FLAG_THRESHOLD,
  Connection,
  FlatmateRequest,
  Listing,
  Report,
  User,
} from '../models/index.js';
import { AppError } from '../utils/AppError.js';
import { buildPaginationMeta } from '../utils/queryHelpers.js';

const ADMIN_USER_PROJECTION = 'name email verifiedBadge role';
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
