/**
 * Public group links work for anyone who has them, so they must not end up in
 * Sentry, which records page addresses.
 */
const SHARE_PATH = /(\/|%2F)p(\/|%2F)[A-Za-z0-9_-]{22}(?![A-Za-z0-9_-])/gi;

export const scrubShareLinks = (text: string) =>
  text.replace(SHARE_PATH, "$1p$2[token]");

/** Replaces share links in every string inside an event or span, in place. */
export const scrubEvent = <T>(event: T): T => {
  const seen = new WeakSet<object>();

  const visit = (value: unknown): unknown => {
    if (typeof value === "string") return scrubShareLinks(value);
    if (value === null || typeof value !== "object" || seen.has(value)) {
      return value;
    }
    seen.add(value);
    const container = value as Record<string, unknown>;
    Object.keys(container).forEach((key) => {
      // Sentry's own live objects; never sent.
      if (key === "sdkProcessingMetadata") return;
      const before = container[key];
      const after = visit(before);
      if (after !== before) container[key] = after;
    });
    return value;
  };

  return visit(event) as T;
};

/** Spread into every `Sentry.init`. */
export const scrubOptions = {
  beforeSend: scrubEvent,
  beforeSendTransaction: scrubEvent,
  beforeSendSpan: scrubEvent,
};
