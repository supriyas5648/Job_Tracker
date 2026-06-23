import { logger } from '../utils/logger.js';

/** 404 handler for unmatched routes. */
export const notFound = (req, res, next) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
};

/**
 * Central error handler. Express recognises it by its 4-arg signature.
 * Hides stack traces outside development.
 */
export const errorHandler = (err, req, res, next) => {
  const status = err.statusCode || 500;
  logger.error(err.message);

  // Mongo duplicate key (e.g. duplicate gmailMessageId)
  if (err.code === 11000) {
    return res.status(409).json({ message: 'Duplicate resource.' });
  }

  res.status(status).json({
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};
