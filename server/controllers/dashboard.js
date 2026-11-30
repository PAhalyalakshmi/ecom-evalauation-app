const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { getDateRange, getBucketConfig } = require('../utils/dateBuckets');

const VALID_BUCKETS = ['day', 'week', 'month'];
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function validateParams(startDate, endDate, bucket) {
  if (startDate && !DATE_REGEX.test(startDate)) {
    return 'Invalid startDate format. Use YYYY-MM-DD.';
  }
  if (endDate && !DATE_REGEX.test(endDate)) {
    return 'Invalid endDate format. Use YYYY-MM-DD.';
  }
  if (bucket && !VALID_BUCKETS.includes(bucket)) {
    return 'Invalid bucket. Allowed values: day, week, month.';
  }
  return null;
}

exports.getProductTrends = async (req, res) => {
  try {
    const { startDate, endDate, bucket = 'day' } = req.query;
    const error = validateParams(startDate, endDate, bucket);
    if (error) {
      return res.status(400).json({ success: false, message: error });
    }

    const { startStr, endStr } = getDateRange(startDate, endDate);
    const { startExpr, endExpr } = getBucketConfig(bucket, 'recordedAt');

    const rows = await prisma.$queryRawUnsafe(
      `SELECT 
         ${startExpr} AS startDate,
         ${endExpr} AS endDate,
         CAST(MAX(totalProducts) AS UNSIGNED) AS totalProducts,
         CAST(COUNT(*) AS UNSIGNED) AS changesCount
       FROM product_trends
       WHERE DATE(recordedAt) BETWEEN ? AND ?
       GROUP BY ${startExpr}, ${endExpr}
       ORDER BY startDate ASC`,
      startStr,
      endStr
    );

    const formatted = rows.map((row) => ({
      startDate: row.startDate,
      endDate: row.endDate,
      totalProducts: Number(row.totalProducts),
      changesCount: Number(row.changesCount),
    }));

    return res.status(200).json({
      success: true,
      bucket,
      filters: { startDate: startStr, endDate: endStr },
      data: formatted,
    });
  } catch (err) {
    console.error('Error fetching product trends:', err);
    return res.status(500).json({ success: false, message: err.message || 'Internal server error' });
  }
};

exports.getVisitorStats = async (req, res) => {
  try {
    const { startDate, endDate, bucket = 'day' } = req.query;
    const error = validateParams(startDate, endDate, bucket);
    if (error) {
      return res.status(400).json({ success: false, message: error });
    }

    const { startStr, endStr } = getDateRange(startDate, endDate);
    const { startExpr, endExpr } = getBucketConfig(bucket, 'visitedAt');

    const rows = await prisma.$queryRawUnsafe(
      `SELECT 
         ${startExpr} AS startDate,
         ${endExpr} AS endDate,
         CAST(COUNT(*) AS UNSIGNED) AS totalVisitors,
         CAST(COUNT(DISTINCT ipAddress) AS UNSIGNED) AS uniqueVisitors
       FROM visitor_logs
       WHERE DATE(visitedAt) BETWEEN ? AND ?
       GROUP BY ${startExpr}, ${endExpr}
       ORDER BY startDate ASC`,
      startStr,
      endStr
    );

    const formatted = rows.map((row) => ({
      startDate: row.startDate,
      endDate: row.endDate,
      totalVisitors: Number(row.totalVisitors),
      uniqueVisitors: Number(row.uniqueVisitors),
    }));

    return res.status(200).json({
      success: true,
      bucket,
      filters: { startDate: startStr, endDate: endStr },
      data: formatted,
    });
  } catch (err) {
    console.error('Error fetching visitor stats:', err);
    return res.status(500).json({ success: false, message: err.message || 'Internal server error' });
  }
};