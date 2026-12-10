import { env } from '../config/env.js';

/**
 * Pluggable email dispatch service.
 * In test/dev without SMTP configured, captures outbound messages in an
 * inspectable outbox (never exposed in HTTP responses).
 */
const devOutbox = [];

export const setCustomMailSender = (fn) => {
  customSender = fn;
};

let customSender = null;

export const sendEmail = async ({ to, subject, text }) => {
  const message = {
    from: env.smtp.from,
    to,
    subject,
    text,
    sentAt: new Date().toISOString(),
  };

  if (customSender) {
    return customSender(message);
  }

  devOutbox.push(message);
  if (devOutbox.length > 50) {
    devOutbox.shift();
  }

  if (!env.isTest && !env.isProduction) {
    console.info(`[mail] Queued email to ${to} (${subject})`);
  }

  return { accepted: [to] };
};

export const getTestMailOutbox = () => devOutbox;
export const clearTestMailOutbox = () => {
  devOutbox.length = 0;
};
