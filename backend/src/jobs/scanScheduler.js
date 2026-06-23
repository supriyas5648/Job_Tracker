import cron from 'node-cron';
import User from '../models/User.js';
import { scanUserInbox } from '../services/scanService.js';
import { logger } from '../utils/logger.js';

/**
 * Per-user daily scan scheduler.
 *
 * Rather than registering one cron job per user (which would need re-wiring
 * whenever a user changes their time), we run a single lightweight job every
 * minute. Each tick it finds connected users whose chosen `scanTime` matches
 * the current "HH:mm" and who have not already been scanned today, then scans
 * them. This keeps user-configurable times simple and survives restarts.
 */

/** Returns current local time as "HH:mm". */
const currentHHmm = () => {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
};

/** True if the date is on the same calendar day as now (server local time). */
const isSameDay = (date) => {
  if (!date) return false;
  const a = new Date(date);
  const b = new Date();
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
};

const runDueScans = async () => {
  const hhmm = currentHHmm();
  try {
    const users = await User.find({
      gmailConnected: true,
      scanTime: hhmm,
    });

    for (const user of users) {
      // Skip if already scanned today (guards against double runs / restarts).
      if (isSameDay(user.lastScanAt)) continue;
      try {
        await scanUserInbox(user);
      } catch (err) {
        logger.error(`Scheduled scan failed for ${user.email}:`, err.message);
      }
    }
  } catch (err) {
    logger.error('Scheduler tick failed:', err.message);
  }
};

/**
 * Starts the scheduler. Call once after the DB connection is ready.
 */
export const startScanScheduler = () => {
  // Runs at the top of every minute.
  cron.schedule('* * * * *', runDueScans);
  logger.info('Daily scan scheduler started (per-user scanTime, 1-min tick).');
};

export default startScanScheduler;
