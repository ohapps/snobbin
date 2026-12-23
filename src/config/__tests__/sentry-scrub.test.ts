import { describe, expect, it } from "vitest";
import { scrubEvent, scrubShareLinks } from "../sentry-scrub";

const token = "AbCdEfGhIjKlMnOpQrSt_-";

describe("sentry scrubbing", () => {
  it("removes tokens from plain and encoded links", () => {
    expect(scrubShareLinks(`https://x.com/p/${token}?page=2`)).toBe(
      "https://x.com/p/[token]?page=2",
    );
    expect(scrubShareLinks(`?u=%2Fp%2F${token}`)).toBe("?u=%2Fp%2F[token]");
  });

  it("leaves other addresses alone", () => {
    const url = "/groups/0e1d12ab-fe2f-42a6-98f4-e21bf1c2b856";
    expect(scrubShareLinks(url)).toBe(url);
  });

  it("reaches nested values and survives circular references", () => {
    const event: Record<string, unknown> = {
      request: { url: `/p/${token}`, headers: { Referer: `/p/${token}` } },
      spans: [{ description: `GET /p/${token}`, data: { n: 1 } }],
    };
    event.self = event;
    scrubEvent(event);
    delete event.self;
    expect(event).toEqual({
      request: { url: "/p/[token]", headers: { Referer: "/p/[token]" } },
      spans: [{ description: "GET /p/[token]", data: { n: 1 } }],
    });
  });
});
