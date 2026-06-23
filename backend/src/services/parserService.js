/**
 * Heuristic parser that turns a raw Gmail message into structured application
 * data. This is intentionally rule-based (no LLM) so it runs cheaply inside the
 * daily cron. The logic is exported in small pieces so it is easy to unit test
 * and later swap for an AI-powered extractor.
 */

// Phrases that strongly indicate "we received your application".
export const APPLICATION_KEYWORDS = [
  'application received',
  'thank you for applying',
  'application submitted',
  'we received your application',
  'we have received your application',
  'thanks for applying',
  'your application has been received',
  'application has been submitted',
  'successfully applied',
  'application for the position',
];

// Known platforms keyed by tokens we look for in the sender domain / body.
const PLATFORM_RULES = [
  { platform: 'LinkedIn', tokens: ['linkedin'] },
  { platform: 'Internshala', tokens: ['internshala'] },
  { platform: 'Naukri', tokens: ['naukri'] },
  { platform: 'Indeed', tokens: ['indeed'] },
  { platform: 'Glassdoor', tokens: ['glassdoor'] },
  { platform: 'Wellfound', tokens: ['wellfound', 'angellist'] },
  { platform: 'Unstop', tokens: ['unstop', 'dare2compete'] },
  { platform: 'Monster', tokens: ['monster'] },
  { platform: 'Workday', tokens: ['myworkday', 'workday'] },
  { platform: 'Greenhouse', tokens: ['greenhouse'] },
  { platform: 'Lever', tokens: ['lever.co', 'jobs.lever'] },
];

/** Returns true if the email looks like a job-application confirmation. */
export const isApplicationEmail = (subject = '', body = '') => {
  const haystack = `${subject} ${body}`.toLowerCase();
  return APPLICATION_KEYWORDS.some((kw) => haystack.includes(kw));
};

/**
 * Identifies the platform from the sender address and body.
 * Falls back to "Careers Page" when the mail comes from a company domain,
 * otherwise "Other".
 */
export const detectPlatform = (fromHeader = '', body = '') => {
  const haystack = `${fromHeader} ${body}`.toLowerCase();
  for (const rule of PLATFORM_RULES) {
    if (rule.tokens.some((t) => haystack.includes(t))) return rule.platform;
  }
  // Heuristic: direct company career mailers often use "careers@" / "jobs@".
  if (/careers@|jobs@|recruiting@|talent@|noreply@/.test(haystack)) {
    return 'Careers Page';
  }
  return 'Other';
};

/** Extracts a human display name and email from a raw "From" header. */
const parseFrom = (fromHeader = '') => {
  const match = fromHeader.match(/^\s*"?([^"<]*?)"?\s*<([^>]+)>/);
  if (match) return { name: match[1].trim(), email: match[2].trim() };
  return { name: '', email: fromHeader.trim() };
};

/**
 * Best-effort company name extraction.
 * Strategy (in order): explicit "at <Company>" in subject, sender display
 * name, then the domain of the sender address.
 */
export const detectCompany = (subject = '', fromHeader = '') => {
  // "Software Engineer at Acme Corp"
  const atMatch = subject.match(/\bat\s+([A-Z][A-Za-z0-9&.\- ]{1,40})/);
  if (atMatch) return atMatch[1].trim().replace(/[.,!]$/, '');

  const { name, email } = parseFrom(fromHeader);

  // Ignore generic platform sender names.
  const genericSender =
    /linkedin|indeed|naukri|internshala|no-?reply|notifications?|team|jobs|careers|talent|recruit/i;
  if (name && !genericSender.test(name)) return name;

  // Derive from the domain: jobs@acme.com -> Acme
  const domain = email.split('@')[1] || '';
  const core = domain.split('.')[0];
  if (core && !genericSender.test(core)) {
    return core.charAt(0).toUpperCase() + core.slice(1);
  }
  return 'Unknown';
};

/**
 * Best-effort job role extraction from the subject line. Looks for common
 * patterns like "application for <role>" or "<role> at <company>".
 */
export const detectRole = (subject = '') => {
  const patterns = [
    /application (?:received )?for(?: the)?(?: position of)?\s+(.+?)(?:\s+at\s+|\s*[-–|]|$)/i,
    /applying (?:to|for)\s+(.+?)(?:\s+at\s+|\s*[-–|]|$)/i,
    /^(.+?)\s+at\s+/i,
  ];
  for (const re of patterns) {
    const m = subject.match(re);
    if (m && m[1]) {
      const role = m[1].replace(/[.,!]$/, '').trim();
      if (role.length >= 2 && role.length <= 80) return role;
    }
  }
  return 'Unknown';
};

/**
 * Turns a normalised email object into application fields.
 * @param {{subject:string, from:string, body:string, date:Date}} email
 */
export const parseApplicationEmail = (email) => ({
  company: detectCompany(email.subject, email.from),
  role: detectRole(email.subject),
  platform: detectPlatform(email.from, email.body),
  appliedDate: email.date,
  emailSubject: email.subject,
});
