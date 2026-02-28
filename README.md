# Noname → cURL Builder

A lightweight internal tool for **Akamai / Noname API Security** specialists.
Paste the raw request JSON from the Noname UI and instantly get a runnable `curl` command — with full support for editing cookies, tampering with JWTs, and masking sensitive headers.

## Features

- **One-click parse** — drop in the Noname request JSON and every field is auto-populated
- **Editable request** — tweak method, URL, query params, and headers before generating
- **Cookie editor** — the `Cookie` header is split into individual name/value pairs you can modify
- **JWT editor** — JWTs are decoded inline (header + payload JSON); edits are re-encoded on generation (with a clearly-labelled tampered signature)
- **Sensitive header masking** — `Authorization`, `x-api-key`, and similar headers are redacted in the curl output with one checkbox
- **Copy to clipboard** — one-click copy of the generated command
- **Usage counter** — a tiny easter egg in the top-right corner tracks how many curls have been generated

---

## Local development

```bash
npm install
npm run dev        # uses node --watch (Node 18+)
# Open http://localhost:3000
```

---

## Deploy on Linode Nanode (Ubuntu 24.04)

### 1 — Provision the Nanode

Create a **Nanode 1 GB** instance in the Linode Cloud Manager (or Akamai Cloud Console).
Choose **Ubuntu 24.04 LTS**, add your SSH key, and note the public IP.

### 2 — SSH in and install Node.js

```bash
ssh root@<YOUR_LINODE_IP>

curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt-get install -y nodejs git

node -v   # should print v20.x
```

### 3 — Clone the repo and install dependencies

```bash
git clone https://github.com/<YOUR_GITHUB_USERNAME>/noname-curl-builder.git
cd noname-curl-builder
npm install
```

### 4 — Run with PM2 (keeps the app alive after logout)

```bash
npm install -g pm2

pm2 start server.js --name noname-curl
pm2 save
pm2 startup        # follow the printed command to enable auto-start on reboot
```

The app is now running on port **3000**.

### 5 — Open the firewall

```bash
ufw allow 22
ufw allow 3000
ufw enable
```

Access the tool at `http://<YOUR_LINODE_IP>:3000`.

### 6 — (Optional) Run on port 80 via Nginx reverse proxy

```bash
apt-get install -y nginx

cat > /etc/nginx/sites-available/noname-curl << 'EOF'
server {
    listen 80;
    server_name _;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF

ln -s /etc/nginx/sites-available/noname-curl /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx
ufw allow 80
```

Now accessible on the standard HTTP port: `http://<YOUR_LINODE_IP>`.

---

## Re-deploy after changes

```bash
cd noname-curl-builder
git pull
pm2 restart noname-curl
```

---

## Project structure

```
noname-curl-builder/
├── server.js          # Express server — static files + counter API
├── package.json
├── public/
│   └── index.html     # Full UI (single file, no build step)
├── data/              # Created at runtime — gitignored
│   └── counter.json   # Persistent usage counter
└── .gitignore
```

---

## JWT note

Noname pre-decodes JWT tokens in the request JSON.
When you edit the payload and generate curl, the tool re-encodes the header and payload as standard base64url, but appends `TAMPERED_SIG` as the signature — making it obvious the token has been modified.
This is intentional: use it to test how your API handles tampered or expired tokens.
