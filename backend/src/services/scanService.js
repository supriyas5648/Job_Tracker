import User from '../models/User.js';
import Application from '../models/Application.js';
import { decrypt } from '../utils/crypto.js';
import { fetchApplicationEmails } from './gmailService.js';
import { isApplicationEmail, parseApplicationEmail } from './parserService.js';
import { logger } from '../utils/logger.js';

/**
 * Scans a single user's Gmail inbox, parses application emails and stores any
 * new ones. Idempotent: re-running is safe because duplicates are rejected by
 * the unique (userId, gmailMessageId) index.
 *
 * @param {import('../models/User.js').default} user  Mongoose user document.
 * @returns {Promise<{scanned:number, created:number, skipped:number}>}
 */
export const scanUserInbox = async (user) => {
  // refreshToken has select:false, so re-fetch it explicitly.
  const fresh = await User.findById(user._id).select('+refreshToken');
  if (!fresh?.refreshToken) {
    throw Object.assign(new Error('Gmail not connected.'), { statusCode: 400 });
  }

  const refreshToken = decrypt(fresh.refreshToken);
  const emails = await fetchApplicationEmails(refreshToken, fresh.lastScanAt);

  let created = 0;
  let skipped = 0;

  for (const email of emails) {
    // Double-check the keyword match (Gmail search is broad).
    if (!isApplicationEmail(email.subject, email.body)) {
      skipped += 1;
      continue;
    }

    const parsed = parseApplicationEmail(email);

    try {
      await Application.create({
        userId: fresh._id,
        gmailMessageId: email.id,
        ...parsed,
      });
      created += 1;
    } catch (err) {
      // 11000 = duplicate key -> already imported. Anything else re-throws.
      if (err.code === 11000) {
        skipped += 1;
      } else {
        logger.error(`Failed to save application for ${fresh.email}:`, err.message);
      }
    }
  }

  fresh.lastScanAt = new Date();
  await fresh.save();

  logger.info(
    `Scan complete for ${fresh.email}: scanned=${emails.length} created=${created} skipped=${skipped}`
  );

  return { scanned: emails.length, created, skipped };
};

/**
 * Scans every connected user. Used by the cron scheduler. Failures for one
 * user never stop the others.
 */
export const scanAllUsers = async () => {
  const users = await User.find({ gmailConnected: true });
  logger.info(`Starting scheduled scan for ${users.length} user(s).`);

  for (const user of users) {
    try {
      await scanUserInbox(user);
    } catch (err) {
      logger.error(`Scan failed for ${user.email}:`, err.message);
    }
  }
};
