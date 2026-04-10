# StockBench

Self-hosted inventory management for makers, small manufacturers, and assembly shops. Track component parts, packing supplies, and finished goods. Define Bills of Materials, record sales manually, and let the app calculate days-of-stock from real consumption.

No subscriptions. No external API integrations. Your data stays on your machine.

## Why StockBench

Most free inventory tools track *products only*. If you assemble products from components, you need something that understands the relationship between parts and finished goods. StockBench fills the gap between simple stock spreadsheets and heavyweight ERP systems like Odoo.

It's built for the small Etsy/Shopify/Amazon seller who:

- Buys components in bulk and assembles finished products
- Wants to know "how many days until I run out of X" based on actual sales
- Sells across multiple channels but doesn't want to wire up APIs
- Wants to self-host on a Mac mini, Raspberry Pi, or any server with Docker

## Features

- **Components, Supplies, and Finished Goods** — three separate tabs for parts that go into products, packing materials (tape, bubble wrap, glue), and the products themselves
- **Bills of Materials (BOM)** — define which parts go into each product and how many
- **Manual sales entry** — record sales from Shopify, Amazon, or any other source. Stock auto-deducts.
- **Days of stock** — calculated from each part's consumption rate over the last 30 days, based on real fulfilled orders × BOM quantities
- **Builds** — execute a build with a pre-flight stock check; deducts components and adds to finished goods in a single transaction
- **Low stock alerts** — dashboard surfaces critical parts (less than 14 days of stock)
- **Mobile-first UI** — usable on iPhone in PWA mode (Add to Home Screen). Touch-friendly inputs and buttons.
- **Delete-safe** — deleting a product preserves its sales history; deleting a part removes it from any BOMs cleanly

## Quick Start

You'll need [Docker](https://docs.docker.com/get-docker/) and Docker Compose installed.

```bash
git clone https://github.com/<your-username>/stockbench.git
cd stockbench
docker compose up -d --build
```

Then open **http://localhost:3004** in your browser.

That's it. The database is created automatically on first start. No seed data — you build your own catalog from scratch.

## Mobile / PWA

On iPhone or Android, open the app in your browser, tap **Share → Add to Home Screen**. It installs like a native app with a bottom navigation bar and full-screen mode.

## Configuration

`.env` controls the backend. Defaults work for most setups.

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3005` | Backend API port (inside the container) |
| `NODE_ENV` | `production` | Set to `development` to disable optimizations |
| `DB_PATH` | `/app/data/stockbench.db` | SQLite file location inside the container |

To change the **host** ports (the URLs you visit), edit [docker-compose.yml](docker-compose.yml):

```yaml
backend:
  ports:
    - "3005:3005"   # left = host port
frontend:
  ports:
    - "3004:3004"   # left = host port
```

## Architecture

| Service | Container Port | Stack |
|---|---|---|
| Backend | 3005 | Node.js · Express · better-sqlite3 |
| Frontend | 3004 | React · Vite · Tailwind CSS · nginx |

- **Database:** SQLite, persisted in a Docker named volume (`stockbench-db-data`). Survives container rebuilds.
- **No authentication:** designed for single-user, local-network use. Don't expose it to the public internet without putting it behind a reverse proxy with auth.

## Updating

```bash
git pull
docker compose down
docker compose up -d --build
```

Schema migrations run automatically on backend startup. Your data is preserved across updates.

## Reset to Empty

```bash
docker compose down -v   # -v deletes the named volume
docker compose up -d --build
```

⚠️ This wipes everything.

## Backup

Your data lives in the `stockbench-db-data` named volume. To copy it out:

```bash
docker run --rm -v stockbench-db-data:/data -v $(pwd):/backup alpine \
  tar czf /backup/stockbench-backup.tar.gz -C /data .
```

To restore:

```bash
docker run --rm -v stockbench-db-data:/data -v $(pwd):/backup alpine \
  tar xzf /backup/stockbench-backup.tar.gz -C /data
```

## Tech Stack

**Backend**
- Node.js + Express
- better-sqlite3 (synchronous SQLite, fast for single-user workloads)

**Frontend**
- React 18 + React Router
- Vite + Tailwind CSS
- Served by nginx in production

**Why SQLite?** Single-file database, zero config, fast enough for small businesses, trivial to back up.

## Roadmap Ideas

- [ ] Barcode scanning (camera-based) for stock adjustments
- [ ] CSV import/export for parts and BOMs
- [ ] Multi-user support with simple auth
- [ ] Cost-of-goods tracking on completed builds
- [ ] Supplier management

Pull requests welcome.

## License

[MIT](LICENSE) — free to use, modify, and distribute.
