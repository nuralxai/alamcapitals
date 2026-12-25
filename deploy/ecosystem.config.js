// pm2 process file. Secrets live in /var/www/alam/shared/.env (chmod 600), loaded by run.sh.
module.exports = { apps: [{ name: "alam-website", script: "/var/www/alam/run.sh", interpreter: "bash", instances: 1, exec_mode: "fork", max_memory_restart: "400M", time: true }] };
