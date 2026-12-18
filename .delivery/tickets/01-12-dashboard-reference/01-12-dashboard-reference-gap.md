# Gap dashboard: spec vs design vs service

CMS Dashboard (`/`). This project has built what the **Built** column describes; please answer the **Confirm** column (the option in **bold** is our recommendation).

Sources compared (versions saved while working on the ticket, 2026-12-18):

- Spec 01-12: Dashboard theo archetype, issue sha b6931a2
- Design: `DESIGN.md` d285e12 (Dashboard archetype), approved prototype A
- Service: be-demo `openapi-v0.14.1`

| Gap | Spec | Design | Service | Built | Confirm |
| --- | --- | --- | --- | --- | --- |
| **G1. "Needs action" queue counts**<br>decision needed · Backend | "Hàng đợi Cần xử lý" (AC02); "Cần backend endpoint hàng đợi, hoặc tạm đếm từ list API" | 4 tiles: label, count, link to a filtered list | Only `GET /admin/products?status=` (`meta.total`). No admin order or inventory list | Counts from list endpoints with page size 1: orders `status=PLACED`, `status=PACKING`, inventory `status=low-stock`, products `status=DRAFT` (spec Q1) | Will Backend offer one queue endpoint?<br>a) **`GET /admin/dashboard/queue` returning `{ key, count }[]` filtered by permission**<br>b) keep counting from list endpoints<br>Answer: |
| **G2. Revenue KPI, 7-day series and deltas**<br>decision needed · Backend | KPI hero + chart (AC03); secondary KPI delta as badge (AC04) | Revenue 7 days, bar per day, deltas in % | No report endpoint | Calls `GET /dashboard/revenue` `{ value, delta? }`, `/dashboard/revenue-chart` `{ points }`, `/dashboard/orders`, `/dashboard/customers`; hidden behind a pending permission | Which report endpoints and period?<br>a) **`GET /admin/reports/summary?period=7d` with value + delta per KPI and daily revenue points**<br>b) separate endpoints per KPI<br>Answer: |
| **G3. Recent orders and low-stock lists**<br>source update · Backend | Recent orders + low stock (AC05) | Recent orders table (number, customer, status, total); low-stock list, 0 shows "Out" | No admin order list; inventory only per variant | Uses the pending `GET /orders?pageSize=5&sort=-createdAt` (newest first; `sort` still to be confirmed) and `GET /inventory?status=low-stock\|out-of-stock` the orders and inventory screens already call | Please confirm the admin list endpoints keep `status` filters and `meta.total`.<br>a) **yes, same shape as the CMS pending calls**<br>b) different shape (please attach)<br>Answer: |

## Answers (<where>, <yyyy-mm-dd>)

| Gap | Answer | Status |
| --- | --- | --- |
