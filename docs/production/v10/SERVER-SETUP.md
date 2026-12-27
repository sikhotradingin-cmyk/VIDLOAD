# VIDLOAD.IN Server Setup & Hardening Guide (Ubuntu 24.04 LTS)

Target host: Hetzner Cloud `CAX11` (ARM64) or `CX23` (x86_64), Ubuntu 24.04 LTS, deployed with `deploy/all-in-one/`.

## 1. Initial OS Update & Non-Root Admin User
```bash
apt update && apt upgrade -y
apt install -y ca-certificates curl gnupg ufw fail2ban unattended-upgrades jq

adduser deploy
usermod -aG sudo deploy
mkdir -p /home/deploy/.ssh
cp /root/.ssh/authorized_keys /home/deploy/.ssh/authorized_keys
chown -R deploy:deploy /home/deploy/.ssh
chmod 700 /home/deploy/.ssh && chmod 600 /home/deploy/.ssh/authorized_keys
```

## 2. SSH Hardening
Create `/etc/ssh/sshd_config.d/99-vidload-hardening.conf`:
```text
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
PubkeyAuthentication yes
MaxAuthTries 3
X11Forwarding no
AllowUsers deploy
```
Validate and reload (keep your existing SSH session open until you verify a second login as `deploy`!):
```bash
sshd -t && systemctl reload ssh
```

Enable automatic security patches:
```bash
dpkg-reconfigure -plow unattended-upgrades
systemctl enable --now fail2ban
```

## 3. UFW Firewall (Only Ports 22, 80, 443)
Never expose `3000` (Next.js), `4000` (Fastify API), or `9000` (Cobalt) publicly.
```bash
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp comment 'SSH'
ufw allow 80/tcp comment 'HTTP (Caddy ACME + redirect)'
ufw allow 443/tcp comment 'HTTPS (Caddy)'
ufw allow 443/udp comment 'HTTP/3 QUIC (Caddy)'
ufw enable
ufw status verbose
```
> **Docker & UFW note:** Docker bypasses UFW for ports published via `ports:` in Compose. Because `deploy/all-in-one/docker-compose.yml` publishes **only** `80` and `443` on `caddy` and binds zero host ports on `web`, `api`, and `cobalt`, internal services stay unreachable from the internet.

## 4. Install Docker Engine + Compose v2 Plugin
Follow Docker's official Ubuntu apt repository:
```bash
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
chmod a+r /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] \
  https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" \
  > /etc/apt/sources.list.d/docker.list
apt update && apt install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
usermod -aG docker deploy
```

Configure global Docker daemon log rotation in `/etc/docker/daemon.json`:
```json
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  },
  "live-restore": true
}
```
Restart Docker: `systemctl restart docker`.

## 5. Install Node 24 LTS (Host Build Step)
If building `apps/web` on the VPS instead of pulling pre-built registry images:
```bash
curl -fsSL https://deb.nodesource.com/setup_24.x | bash -
apt install -y nodejs
node -v   # confirm v24.x
```

## 6. Deploy `deploy/all-in-one/` & Caddy Auto-TLS
```bash
sudo mkdir -p /opt/vidload && sudo chown deploy:deploy /opt/vidload
git clone <your-private-repo-url> /opt/vidload
cd /opt/vidload
npm ci
npm run build --workspace @vidload/web

cd deploy/all-in-one
cp .env.all-in-one.example .env.all-in-one && chmod 600 .env.all-in-one
cp Caddyfile.example Caddyfile
# Populate keys.json, COBALT_API_KEY, and VIDLOAD_DELIVERY_SECRET per README.md
docker compose config --quiet
docker compose up -d
```
Caddy automatically provisions and renews Let's Encrypt TLS certificates for `vidload.in` and `www.vidload.in`, storing them in the `caddy_data` Docker volume.

> **Important API connectivity note:** Before setting `COBALT_ENABLED=true`, verify whether your active `apps/api` build accepts Docker service hostname `http://cobalt:9000` (if `apps/api` enforces strict loopback `127.0.0.1` validation on `COBALT_URL`, either allow `http://cobalt:9000` explicitly for the private Docker network or run `cobalt` and `api` sharing loopback). Keep `COBALT_ENABLED=false` until authorized live test verification passes.

## 7. Log Rotation & Temp File Cleanup
- **Container logs:** Capped at `10m × 3` files per container (~120 MB max total across 4 services).
- **Systemd journal:** Add `/etc/systemd/journald.conf.d/size.conf` with `SystemMaxUse=250M` and run `systemctl restart systemd-journald`.
- **Temp storage:** `cobalt`, `api`, and `web` mount `tmpfs` (`noexec,nosuid`) sized `256m` / `128m` / `128m`, so stale temp files clear automatically on container restart and never fill the NVMe disk.
- **Weekly Docker prune timer:** Add `/etc/cron.weekly/vidload-docker-prune` (`chmod 755`):
  ```bash
  #!/usr/bin/env bash
  set -euo pipefail
  docker image prune -af --filter "until=168h"
  docker builder prune -af --filter "until=168h"
  ```

## 8. Backups (Config & Certs Only — No User Media Stored)
VIDLOAD does not store user media files permanently. Back up only configuration and TLS state:
- `/opt/vidload/deploy/all-in-one/.env.all-in-one` (encrypted off-host via `age` or `gpg` — **never** push to Git)
- `/opt/vidload/deploy/all-in-one/keys.json` (encrypted off-host)
- `/opt/vidload/deploy/all-in-one/Caddyfile`
- Optional: Hetzner automated server snapshots (~20% of monthly plan cost)

Example encrypted backup command (run manually or via cron to off-host storage):
```bash
tar -czf - -C /opt/vidload/deploy/all-in-one .env.all-in-one keys.json Caddyfile \
  | openssl enc -aes-256-cbc -pbkdf2 -salt -out /var/backups/vidload-config-$(date +%F).tar.gz.enc
chmod 600 /var/backups/vidload-config-*.tar.gz.enc
```
Keep only the latest 14 daily archives and verify decryption quarterly.
