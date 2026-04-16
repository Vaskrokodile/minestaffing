# Contributing to MineStaffing

Thank you for your interest in contributing!

## Development Setup

### Prerequisites

- **Node.js** 20+
- **Java** 17+ (for Minecraft plugin)
- **Git**

### Quick Setup

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/minestaffing.git
cd minestaffing

# Set up the dashboard
cd dashboard
cp .env.example .env
# Edit .env and fill in NEXTAUTH_SECRET
npm install
npx prisma db push
npm run seed
npm run dev

# In another terminal, set up the Discord bot
cd ../discord-bot
cp .env.example .env
# Edit .env and fill in your Discord bot token
npm install
npm run dev
```

## Project Structure

This is a **monorepo** with three main components:

| Directory | Description | Language | Framework |
|----------|------------|----------|-----------|
| `dashboard/` | Web dashboard | TypeScript | Next.js 16 |
| `discord-bot/` | Discord bot | TypeScript | Discord.js v14 |
| `minecraft-plugin/` | Server plugin | Java 17 | Paper API |

## Coding Conventions

### TypeScript (Dashboard & Discord Bot)

- Use **TypeScript strict mode**
- Use **named exports** over default exports where possible
- Use **`.js` extensions** in all import paths (required for ESM)
- Run `npm run lint` before committing
- No `any` types without an `eslint-disable-next-line` comment explaining why

### Java (Minecraft Plugin)

- Use **Google Java Style** formatting
- Every class/method should have a Javadoc comment
- Use **dependency injection** (pass plugin instance via constructor)
- No hardcoded strings — use the configuration system

## How to Contribute

### Reporting Bugs

Open a [GitHub Issue](https://github.com/minestaffing/minestaffing/issues) with:
- Clear title describing the issue
- Steps to reproduce
- Expected vs actual behavior
- Your environment (OS, Node.js version, etc.)

### Suggesting Features

Open a [GitHub Discussion](https://github.com/minestaffing/minestaffing/discussions) first to gauge interest before writing code.

### Pull Requests

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/your-feature-name`
3. Make your changes with clear, descriptive commit messages
4. Run linting and type checks: `npm run lint && npm run typecheck`
5. Open a Pull Request with a clear description of the changes
6. Link any related issues

## Areas to Contribute

Looking for something to work on? Check out:

- 🔍 [Good first issues](https://github.com/minestaffing/minestaffing/labels/good%20first%20issue)
- 🐛 [Bug reports needing fixes](https://github.com/minestaffing/minestaffing/issues)
- 💡 [Feature requests](https://github.com/minestaffing/minestaffing/discussions/categories/ideas)

## Code of Conduct

Please be respectful and constructive in all interactions. We follow the [Contributor Covenant](https://www.contributor-covenant.org/).
