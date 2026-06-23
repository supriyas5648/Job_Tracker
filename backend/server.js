import 'dotenv/config';
import app from './src/app.js';
import { connectDB } from './src/config/db.js';
import { startScanScheduler } from './src/jobs/scanScheduler.js';
import { logger } from './src/utils/logger.js';

const PORT = process.env.PORT || 5000;

/**
 * Boot sequence: connect to MongoDB, start the daily scan scheduler, then
 * begin listening for HTTP requests.
 */
const start = async () => {
  await connectDB();
  startScanScheduler();

  app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
  });
};

start().catch((err) => {
  logger.error('Fatal startup error:', err.message);
  process.exit(1);
});

// Surface unexpected async failures instead of dying silently.
process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled rejection:', reason);
});
