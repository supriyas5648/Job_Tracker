import { google } from 'googleapis';
import { getAuthedClient } from '../config/google.js';

/**
 * Thin wrapper around the Gmail API. Responsible only for fetching and
 * normalising messages — it has no opinion about what counts as a job
 * application (that lives in parserService).
 */

/** Decodes Gmail's URL-safe base64 payload into a UTF-8 string. */
const decodeBase64Url = (data = '') =>
  Buffer.from(data.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString(
    'utf8'
  );

/** Recursively walks the MIME tree and returns the best-effort text body. */
const extractBody = (payload) => {
  if (!payload) return '';

  // Simple single-part message.
  if (payload.body?.data) return decodeBase64Url(payload.body.data);

  if (Array.isArray(payload.parts)) {
    // Prefer text/plain, then text/html, then recurse.
    const plain = payload.parts.find((p) => p.mimeType === 'text/plain');
    if (plain?.body?.data) return decodeBase64Url(plain.body.data);

    const html = payload.parts.find((p) => p.mimeType === 'text/html');
    if (html?.body?.data) {
      // Strip tags so keyword matching works on readable text.
      return decodeBase64Url(html.body.data).replace(/<[^>]+>/g, ' ');
    }

    for (const part of payload.parts) {
      const nested = extractBody(part);
      if (nested) return nested;
    }
  }
  return '';
};

/** Reads a header value (case-insensitive) from a message payload. */
const getHeader = (payload, name) => {
  const header = (payload?.headers || []).find(
    (h) => h.name.toLowerCase() === name.toLowerCase()
  );
  return header?.value || '';
};

/**
 * Builds a Gmail search query that limits results to likely application mail
 * received after `since`. Uses Gmail's own search operators to reduce the
 * number of messages we must fetch in full.
 */
export const buildQuery = (since) => {
  const phrases = [
    '"application received"',
    '"thank you for applying"',
    '"application submitted"',
    '"we received your application"',
    '"thanks for applying"',
  ];
  let query = `{${phrases.join(' ')}} -category:promotions`;
  if (since instanceof Date && !Number.isNaN(since.getTime())) {
    // Gmail's after: operator takes a unix timestamp (seconds).
    query += ` after:${Math.floor(since.getTime() / 1000)}`;
  }
  return query;
};

/**
 * Fetches normalised messages for a user since a given date.
 * @param {string} refreshToken  Decrypted Gmail refresh token.
 * @param {Date|null} since       Only fetch mail after this time.
 * @param {number} maxResults     Safety cap on messages per scan.
 * @returns {Promise<Array<{id,subject,from,body,date}>>}
 */
export const fetchApplicationEmails = async (
  refreshToken,
  since = null,
  maxResults = 100
) => {
  const auth = getAuthedClient(refreshToken);
  const gmail = google.gmail({ version: 'v1', auth });

  const list = await gmail.users.messages.list({
    userId: 'me',
    q: buildQuery(since),
    maxResults,
  });

  const messages = list.data.messages || [];
  const results = [];

  // Fetch each message's full content. Sequential to stay within rate limits;
  // for large inboxes consider batching.
  for (const { id } of messages) {
    const { data } = await gmail.users.messages.get({
      userId: 'me',
      id,
      format: 'full',
    });

    const payload = data.payload;
    results.push({
      id: data.id,
      subject: getHeader(payload, 'Subject'),
      from: getHeader(payload, 'From'),
      body: extractBody(payload),
      // internalDate is ms since epoch as a string.
      date: data.internalDate
        ? new Date(Number(data.internalDate))
        : new Date(),
    });
  }

  return results;
};
