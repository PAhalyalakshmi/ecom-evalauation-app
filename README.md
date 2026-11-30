# Singitronic eCommerce — Product & Visitor Analytics Extension

A full-stack e-commerce platform built with **Next.js**, **Node.js (Express)**, **Prisma**, and **MySQL**, extended with real-time visitor traffic logging, product inventory trend tracking, and time-bucketed analytics APIs.

> For full architectural notes, schema definitions, and sample responses, see [`Implementation.md`](./Implementation.md).

---

## Key Features Added

- **Automated Visitor Tracking (`server/middleware/visitorTracker.js`):** Captures incoming visitor IP addresses, user agents, and request paths in MySQL (`visitor_logs`), automatically excluding `/dashboard` routes to prevent self-inflation.
- **Product Inventory Trend Snapshots (`server/controllers/products.js`):** Records point-in-time product catalog counts (`CREATED`, `UPDATED`, `DELETED`) in `product_trends` on every catalog mutation.
- **Time-Bucketed Analytics APIs (`server/controllers/dashboard.js`):**
  - `GET /dashboard/products` — Returns historical product counts and catalog change frequency.
  - `GET /dashboard/visitors` — Returns total traffic and distinct visitor counts.
  - Supports `startDate`, `endDate`, and `bucket` (`day`, `week`, `month`) query parameters with `YYYY-MM-DD` validation.

---

## Tech Stack

- **Frontend:** Next.js, React, Tailwind CSS, NextAuth.js
- **Backend:** Node.js, Express.js
- **Database & ORM:** MySQL, Prisma ORM

---

## API Endpoints

| Endpoint | Method | Query Params | Description |
| :--- | :--- | :--- | :--- |
| `/dashboard/products` | `GET` | `startDate`, `endDate`, `bucket` (`day` \| `week` \| `month`) | Product inventory trends and change counts |
| `/dashboard/visitors` | `GET` | `startDate`, `endDate`, `bucket` (`day` \| `week` \| `month`) | Total and unique visitor counts over time |

### Example Request
```bash
curl "http://localhost:3001/dashboard/visitors?startDate=2026-11-01&endDate=2026-11-30&bucket=day"