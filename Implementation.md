# Dashboard Analytics Implementation

## 1. Overview & Architecture
This implementation adds product catalog trend tracking and visitor traffic analytics to the Singitronic e-commerce application (`Next.js` frontend + `Express` & `Prisma` backend with `MySQL`).

- **Database Layer:** Added `product_trends` and `visitor_logs` tables mapped via Prisma (`ProductTrend` and `VisitorLog` models).
- **Tracking Layer:**
  - `server/middleware/visitorTracker.js` automatically records incoming visitor traffic (`ipAddress`, `userAgent`, `path`, `visitedAt`) while excluding `/dashboard` analytics routes to prevent self-inflation.
  - `server/controllers/products.js` records point-in-time product inventory snapshots (`CREATED`, `UPDATED`, `DELETED`) in `product_trends` whenever products change.
- **Analytics & Bucketing Layer:**
  - `server/utils/dateBuckets.js` computes `startDate` and `endDate` boundaries for `day`, `week` (Monday–Sunday), and `month` intervals.
  - `server/controllers/dashboard.js` and `server/routes/dashboard.js` expose `GET /dashboard/products` and `GET /dashboard/visitors`.

---

## 2. Database Schema Changes
Added to `server/prisma/schema.prisma` and created in `singitronic_nextjs`:

```prisma
model ProductTrend {
  id            Int      @id @default(autoincrement())
  productId     String?
  actionType    String   @default("CREATED")
  totalProducts Int      @default(0)
  recordedAt    DateTime @default(now())

  @@index([recordedAt])
  @@map("product_trends")
}

model VisitorLog {
  id        Int      @id @default(autoincrement())
  ipAddress String
  userAgent String?  @db.Text
  path      String
  visitedAt DateTime @default(now())

  @@index([visitedAt])
  @@map("visitor_logs")
}