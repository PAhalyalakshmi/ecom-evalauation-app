const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const trackVisitor = async (req, res, next) => {
  try {
    if (req.path.startsWith('/dashboard')) {
      return next();
    }

    const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
    const userAgent = req.headers['user-agent'] || 'unknown';
    const path = req.originalUrl;

    await prisma.visitorLog.create({
      data: {
        ipAddress,
        userAgent,
        path,
      },
    });
  } catch (err) {
    console.error('Visitor tracking error:', err.message);
  }
  next();
};

module.exports = trackVisitor;