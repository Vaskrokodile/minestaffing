# Deployment

This guide covers deploying MineStaffing to production.

## Architecture Overview

MineStaffing consists of three components:

```
[Players] → [Minecraft Plugin] → [Dashboard API] ← [Discord Bot]
                                          ↑
                                     [Browser]
```

All three components can run on the same server or be distributed.

## Recommended Server Specs

| Component | Minimum | Recommended |
|----------|---------|-------------|
| Dashboard | 1 CPU, 1GB RAM | 2 CPU, 2GB RAM |
| Discord Bot | 0.5 CPU, 256MB RAM | 1 CPU, 512MB RAM |
| Minecraft Server | — | — |

**Total for all components:** ~4GB RAM, 2+ CPU cores

## Deploying the Dashboard

### Option 1 — Docker

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate
RUN npx prisma db push
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### Option 2 — VPS (Ubuntu/Debian)

```bash
# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install Nginx
sudo apt-get install -y nginx

# Clone and build
cd /opt
git clone https://github.com/minestaffing/minestaffing.git
cd minestaffing/dashboard
cp .env.example .env
# Edit .env with your production values
npm install
npx prisma db push
npm run build

# Setup PM2
sudo npm install -g pm2
pm2 start npm --name "minetox" -- start
pm2 save
pm2 startup
```

### Option 3 — Vercel (Dashboard Only)

The dashboard can be deployed to Vercel for free:

```bash
cd dashboard
npm i -g vercel
vercel
```

> Note: The plugin API (`/api/plugin`) requires a Node.js server — Vercel's serverless functions have timeout limits that make them unsuitable for the Minecraft plugin heartbeat. Use a VPS for the full experience.

## Nginx Configuration

```nginx
server {
    listen 80;
    server_name minetox.example.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name minetox.example.com;

    ssl_certificate /etc/letsencrypt/live/minetox.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/minetox.example.com/privkey.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Environment Variables for Production

```env
# .env for production
NODE_ENV=production
NEXTAUTH_URL=https://minetox.example.com
NEXTAUTH_SECRET=<generate with: openssl rand -base64 32>

# Use PostgreSQL for production
DATABASE_URL="postgresql://user:password@localhost:5432/minetox"

# Optional: Supabase
NEXT_PUBLIC_SUPABASE_URL="https://xxx.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="..."
```

## Deploying the Discord Bot

### VPS (Recommended)

```bash
cd discord-bot
npm install --production
cp .env.example .env
# Edit .env with production values
npm run register  # Register commands once

# Use PM2 to keep it running
pm2 start npm --name "minetox-bot" -- start
pm2 save
```

### Docker

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
CMD ["npm", "start"]
```

## Deploying the Minecraft Plugin

No special deployment needed — just install the plugin JAR on your Minecraft server as described in [docs/minecraft-plugin.md](minecraft-plugin.md).

### Production Configuration

```yaml
# plugins/MineTox/config.yml
api-url: 'https://minetox.example.com'
api-key: 'mtx_PRODUCTION_KEY_HERE'
heartbeat-interval-seconds: 60
batch-size: 50
debug: false
```

## Security Checklist

Before going live:

- [ ] Change the default admin password (`admin@example.com` / `changeme`)
- [ ] Generate a new `NEXTAUTH_SECRET` (`openssl rand -base64 32`)
- [ ] Use HTTPS (Let's Encrypt is free)
- [ ] Restrict API key access — only give plugin keys to your Minecraft servers
- [ ] Set up a firewall — only allow ports 22, 80, 443
- [ ] Enable `debug: false` in the Minecraft plugin config
- [ ] Use a reverse proxy with rate limiting
- [ ] Consider using a database like PostgreSQL instead of SQLite for multiple concurrent users

## Updating

### Dashboard
```bash
cd dashboard
git pull
npm install
npm run build
pm2 restart minetox
```

### Discord Bot
```bash
cd discord-bot
git pull
npm install
pm2 restart minetox-bot
```

### Minecraft Plugin
Download the new JAR, replace the old one in `plugins/`, restart the server.
