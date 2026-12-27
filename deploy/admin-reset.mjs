// Lets someone back into /admin who lost their phone or password. Run it on the server, as the user that runs the site:
//   node /var/www/alam/current/deploy/admin-reset.mjs phone <user>      the next sign-in sets up a new authenticator app
//   node /var/www/alam/current/deploy/admin-reset.mjs password <user>   prints a new temporary password
// It takes effect at once, without a restart, and ends that person's open sessions.
import { randomBytes, randomInt, scryptSync } from "node:crypto";
import { readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [what, name = ""] = process.argv.slice(2), user = name.toLowerCase();
const path = join(process.env.DATA_DIR || "/var/www/alam/shared/data", "accounts.json");
const all = JSON.parse(readFileSync(path, "utf8"));
if (!["phone", "password"].includes(what) || !Object.hasOwn(all, user)) {
  console.error(`Usage: admin-reset.mjs phone|password <user>\nUsers: ${Object.keys(all).join(", ") || "none"}`);
  process.exit(1);
}
let say = "The authenticator was removed. Sign in with the password to set up a new one.";
if (what === "phone") { delete all[user].totp; delete all[user].recovery; }
else {
  const letters = "23456789abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ", salt = randomBytes(16);
  const password = Array.from({ length: 4 }, () => Array.from({ length: 5 }, () => letters[randomInt(letters.length)]).join("")).join("-");
  all[user].password = `scrypt:${salt.toString("hex")}:${scryptSync(password, salt, 32, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }).toString("hex")}`;
  all[user].temporary = true;
  say = `Temporary password, to be changed at the next sign-in: ${password}`;
}
writeFileSync(`${path}.new`, JSON.stringify(all, null, 1), { mode: 0o600 });
renameSync(`${path}.new`, path);
console.log(say);
