// Makes the ADMIN_PASSWORD_HASH line for .env. Usage: npm run password (it asks for the password, so that it stays out of the shell history).
import { randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline/promises";

const io = createInterface({ input: process.stdin, output: process.stderr });
const password = (await io.question("Password, at least 12 characters: ")).normalize("NFKC");
io.close();
if (password.length < 12) { console.error("Too short."); process.exit(1); }
const salt = randomBytes(16);
console.log(`ADMIN_PASSWORD_HASH=scrypt:${salt.toString("hex")}:${scryptSync(password, salt, 32, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }).toString("hex")}`);
