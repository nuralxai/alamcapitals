// Six-digit codes from an authenticator app (RFC 6238: SHA-1, 30 seconds), as Google and Microsoft Authenticator make them. Server only.
import { createHmac, randomBytes } from "node:crypto";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567", SECONDS = 30;

/** A new secret of 160 bits in base32, the form that authenticator apps take. */
export const newSecret = () => Array.from(randomBytes(32), (b) => LETTERS[b & 31]).join("");

function bytes(secret: string) {
  let bits = 0, held = 0;
  const out: number[] = [];
  for (const c of secret) {
    held = (held << 5) | LETTERS.indexOf(c); bits += 5;
    if (bits >= 8) { bits -= 8; out.push(held >> bits); held &= (1 << bits) - 1; }
  }
  return Buffer.from(out);
}
export function codeAt(secret: string, step: number) {
  const count = Buffer.alloc(8);
  count.writeBigUInt64BE(BigInt(step));
  const mac = createHmac("sha1", bytes(secret)).update(count).digest();
  return String((mac.readUInt32BE(mac[19] & 15) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}
/** The time step that a code belongs to, or null. Allows a phone's clock to be 30 seconds off. Steps up to `after` were used before and do not count. */
export function stepOf(secret: string, code: string, after = 0, now = Date.now()) {
  const step = Math.floor(now / 1000 / SECONDS);
  return [step, step - 1, step + 1].find((s) => s > after && codeAt(secret, s) === code) ?? null;
}
/** The address inside the QR code. */
export const otpauth = (issuer: string, user: string, secret: string) =>
  `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(user)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=${SECONDS}`;
