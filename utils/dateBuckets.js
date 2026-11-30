function getDateRange(startDate, endDate) {
  const end = endDate ? new Date(`${endDate}T23:59:59.999Z`) : new Date();
  const start = startDate
    ? new Date(`${startDate}T00:00:00.000Z`)
    : new Date(new Date(end).setDate(end.getDate() - 30)); // Default: last 30 days

  return {
    startStr: start.toISOString().split('T')[0],
    endStr: end.toISOString().split('T')[0],
  };
}

function getBucketConfig(bucket = 'day', dateColumn) {
  switch (bucket) {
    case 'week':
      return {
        groupExpr: `YEARWEEK(${dateColumn}, 1)`,
        startExpr: `DATE_FORMAT(DATE_SUB(${dateColumn}, INTERVAL WEEKDAY(${dateColumn}) DAY), '%Y-%m-%d')`,
        endExpr: `DATE_FORMAT(DATE_ADD(DATE_SUB(${dateColumn}, INTERVAL WEEKDAY(${dateColumn}) DAY), INTERVAL 6 DAY), '%Y-%m-%d')`,
      };
    case 'month':
      return {
        groupExpr: `DATE_FORMAT(${dateColumn}, '%Y-%m')`,
        startExpr: `DATE_FORMAT(${dateColumn}, '%Y-%m-01')`,
        endExpr: `DATE_FORMAT(LAST_DAY(${dateColumn}), '%Y-%m-%d')`,
      };
    case 'day':
    default:
      return {
        groupExpr: `DATE(${dateColumn})`,
        startExpr: `DATE_FORMAT(${dateColumn}, '%Y-%m-%d')`,
        endExpr: `DATE_FORMAT(${dateColumn}, '%Y-%m-%d')`,
      };
  }
}

module.exports = { getDateRange, getBucketConfig };