import { createOAuthClient } from '../config/google.js';
import { encrypt } from '../utils/crypto.js';
import { scanUserInbox } from '../services/scanService.js';

/**
 * POST /api/gmail/connect  (protected)
 * Body: { code }  -> auth-code from a Gmail-scope consent flow.
 *
 * Use this when a user logs in without granting Gmail access up front and
 * later wants to connect their inbox. Exchanges the code and stores the
 * encrypted refresh token.
 */
export const connectGmail = async (req, res, next) => {
  try {
    const { code } = req.body;
    if (!code) {
      return res.status(400).json({ message: 'Authorization code is required.' });
    }

    const oauth2Client = createOAuthClient();
    const { tokens } = await oauth2Client.getToken(code);

    if (!tokens.refresh_token) {
      return res.status(400).json({
        message:
          'No refresh token returned. Re-consent with offline access (prompt=consent).',
      });
    }

    req.user.refreshToken = encrypt(tokens.refresh_token);
    req.user.gmailConnected = true;
    await req.user.save();

    res.json({ message: 'Gmail connected successfully.', gmailConnected: true });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/gmail/scan  (protected)
 * Triggers an on-demand scan of the authenticated user's inbox.
 */
export const scanGmail = async (req, res, next) => {
  try {
    const result = await scanUserInbox(req.user);
    res.json({ message: 'Scan complete.', ...result });
  } catch (error) {
    next(error);
  }
};
