# Dashboard Guide

The MineStaffing dashboard is a web application built with Next.js 16 that gives you a complete overview of your Minecraft server network.

## Pages Overview

### Overview (`/dashboard`)

The main dashboard shows:

- **Server cards** — Online/offline status, TPS, player count for each server
- **Recent alerts** — The latest 5 alerts
- **Staff online** — Who's currently on duty
- **Quick stats** — Total players, active punishments, flag count

### Players (`/dashboard/players`)

Browse all players across all servers:

- **Search** — Filter by username or UUID
- **Status filter** — Online only, offline only, or all
- **Player profile** — Click any player to see their punishment history, chat logs, and session data

#### Player Detail Page

Clicking a player shows their full profile:

- **Username and UUID** — Copy-able values
- **Punishments tab** — All bans, mutes, kicks, warnings — with status (active, expired, revoked)
- **Chat tab** — Recent chat messages with timestamps
- **Sessions tab** — Login/logout history

### Punishments (`/dashboard/punishments`)

Full punishment management interface:

- **Filter by type** — BAN, TEMPBAN, MUTE, TEMPMUTE, KICK, WARNING
- **Filter by status** — Active, expired, revoked, all
- **Issue punishment** — Select player, type, reason, duration
- **Revoke punishment** — Undo an active punishment with a reason
- **Source tracking** — Shows whether the punishment came from the dashboard, LiteBans, or AdvancedBan

### Staff (`/dashboard/staff`)

Staff management and activity monitoring:

- **Staff list** — All staff members with online status
- **Performance score** — Color-coded (green/yellow/red) based on recent activity
- **Duty sessions** — Track when staff start and stop their moderation duty
- **AFK status** — Detects when staff haven't interacted recently

### Chat & Commands (`/dashboard/chat`)

Searchable activity logs:

- **Chat Logs** — Every player message with timestamps, server, and cancellation status
- **Command Logs** — Every command executed (excludes private messages like `/msg`)
- **Search** — Filter by message content or command name

> Cancelled messages appear in red — they were blocked by a chat filter or moderator.

### Health (`/dashboard/health`)

Server performance monitoring with charts:

- **Server selector** — Filter by specific server or view all
- **Time range** — Last 1 hour, 6 hours, or 24 hours
- **TPS chart** — Tick performance over time (green = good, yellow = warning, red = critical)
- **Player count chart** — How many players online over time
- **Memory usage chart** — Server RAM consumption

The data comes from heartbeats sent by the Minecraft plugin every 60 seconds.

### Alerts (`/dashboard/alerts`)

Automatic notifications triggered by events:

- **TPS Drop** — Server TPS fell below 15
- **Server Offline** — Server stopped sending heartbeats
- **Server Online** — Server came back online
- **High Flag Volume** — Unusual anti-cheat activity
- **Custom** — Punishment events, player spikes, etc.

Use **Mark all read** to clear the unread badge.

### Settings

#### Settings → General

- View and edit your organization name and plan
- Current plan limits vs. usage

#### Settings → Team

- View team members and their roles (Admin, Moderator, Viewer)
- Invite new members by email
- Change member roles
- Pending invites with expiration

#### Settings → Servers

- Add and remove Minecraft servers
- View server status (online/offline)
- Create and manage API keys for the Minecraft plugin
- Copy API keys securely (shown only once)

#### Settings → API Keys

- Create named API keys for different servers
- View creation date and last used timestamp
- Revoke keys to immediately block plugin access
- Each server plugin should have its own key for tracking

#### Settings → Plan

- View current plan limits
- Usage bars for servers and other resources
- Feature comparison
- Export all data as JSON

## Multi-Tenant Support

MineStaffing supports managing multiple Minecraft networks from one dashboard:

- Use the **tenant switcher** in the sidebar to move between organizations
- Each tenant has its own servers, players, punishments, and staff
- API keys are scoped to a single tenant
- Data never leaks between tenants

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+K` | Open command palette (if implemented) |
| `/` | Focus search (on players page) |
| `Esc` | Close dialogs/modals |

## Dark Mode

The dashboard automatically follows your system dark/light mode preference. All colors use CSS variables so theming is consistent throughout.

## Data Refresh

Dashboard data refreshes automatically:

- **Overview stats** — Every 30 seconds
- **Player status** — Every 10 seconds
- **Health charts** — On page load + every 60 seconds
- **Chat/Command logs** — On page load + every 5 seconds

For the Minecraft plugin to send live data, ensure heartbeats are running: check `/minetox status` in-game.
