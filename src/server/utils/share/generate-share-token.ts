import { randomBytes } from "crypto";

/** 128 random bits: unguessable, and short enough to text. */
export const generateShareToken = () => randomBytes(16).toString("base64url");

export const isShareToken = (value: string) =>
  /^[A-Za-z0-9_-]{22}$/.test(value);
