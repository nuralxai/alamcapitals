// Switches on the email alerts for new registrations. Run it on the server, as the user that runs the site:
//   node /var/www/alam/current/deploy/alert-setup.mjs
// It asks for the SMTP password (or API key), sends a test email to ALERT_TO, and only if that works saves the password in
// shared/.env and restarts the site. The other mail settings come from the release's .env; shared/.env overrides them.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";
import { createTransport } from "nodemailer";

const own = process.env.SHARED_ENV || "/var/www/alam/shared/.env", packed = join(dirname(fileURLToPath(import.meta.url)), "../.env");
const text = (path) => (existsSync(path) ? readFileSync(path, "utf8") : "");
const stop = (why) => { console.error(why); process.exit(1); };
const env = { ...parseEnv(text(packed)), ...parseEnv(text(own)) };
const { SMTP_HOST: host, SMTP_USER: user, MAIL_FROM: from, ALERT_TO: to } = env, port = Number(env.SMTP_PORT || 587);
if (!host || !user || !from || !to) stop("SMTP_HOST, SMTP_USER, MAIL_FROM and ALERT_TO must be set first.");

console.log(`Alerts go from ${from} to ${to}, through ${host}.`);
const pass = await new Promise((done) => {
  const ask = createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
  ask.question("Paste the password or API key (it stays hidden), then press Enter: ", (a) => { ask.close(); console.log(); done(a.trim()); });
  ask._writeToOutput = () => {}; // hides what is typed
});
// A single quote would end the quoted value in shared/.env, which run.sh reads as a shell script.
if (!pass || /['\\\s]/.test(pass)) stop("That is empty, or has a space, quote or backslash in it. Nothing was changed.");

const secure = port === 465 || port === 2465;
try {
  await createTransport({ host, port, secure, requireTLS: !secure, auth: { user, pass }, connectionTimeout: 20_000, greetingTimeout: 20_000, socketTimeout: 30_000 })
    .sendMail({ from, to, subject: "Test: registration alerts from the ALAM website", text: "This is a test. From now on, each new angel investor registration sends an email like this one." });
} catch (e) { stop(`The test email was not sent, so nothing was changed.\n${e.message}`); }

const kept = text(own).split("\n").filter((l) => !/^\s*(export\s+)?SMTP_PASSWORD=/.test(l)).join("\n").trimEnd();
writeFileSync(`${own}.new`, `${kept}\nSMTP_PASSWORD='${pass}'\n`, { mode: 0o600 });
renameSync(`${own}.new`, own);
console.log(`Test email accepted for ${to}. The password is saved.`);
const pm2 = spawnSync("pm2", ["reload", "alam-website", "--update-env"], { stdio: "inherit" });
console.log(pm2.status === 0 ? "The site was restarted. Alerts are on." : "Now restart the site: pm2 reload alam-website");
