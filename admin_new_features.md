## 1. Orders by Wilaya – Geographic Analysis

### What It Is
A visual breakdown of order activity across all 58 Algerian wilayas. The admin sees which regions generate the most orders, the least, and how that evolves over time. The core data source is the `customer_wilaya` column in the `orders` table.

### Why It’s Valuable for Decision‑Making
- **Marketing focus** – If orders are concentrated in a few wilayas (e.g., Algiers, Oran), you can double down on social media targeting or local advertising in those regions. Conversely, under‑served wilayas might present untapped demand.
- **Logistics & delivery planning** – Knowing which wilayas have the highest order volume helps you negotiate better rates with delivery partners or pre‑position stock in certain areas.
- **Seasonal demand shifts** – A sudden spike in a wilaya might indicate a local heatwave (AC parts) or a large maintenance contract. You can proactively stock parts in anticipation.
- **Trust & coverage** – You can publicly display (or just internally monitor) that RYLFroid truly serves all 58 wilayas, reinforcing your “nationwide delivery” promise.

### Key Metrics & Data Points
| Metric | Calculation | Business Insight |
|--------|-------------|------------------|
| **Orders count per wilaya** | `COUNT(*) GROUP BY customer_wilaya` | Popularity by region |
| **Total revenue per wilaya** | `SUM(total) GROUP BY customer_wilaya` | Where the money comes from |
| **Average order value per wilaya** | `AVG(total)` or `SUM(total)/COUNT(*)` | Regional purchasing power / typical order size |
| **Trend over time** | Month‑over‑month comparison for each wilaya | Detect growing or declining regions |


---

## 2. Sales Analytics Dashboard (with Charts)

### What It Is
A comprehensive, interactive dashboard that visualises the overall health and trends of your business.

### Why It’s Valuable for Decision‑Making
- **Performance tracking** – See at a glance whether revenue is growing week over week, or whether a specific month under‑performed.
- **Promotion evaluation** – Did sales increase after a discount or a featured product campaign? 
- **Inventory planning** – Peak sales periods (e.g., before summer for AC parts) become obvious, so you can stock up accordingly.
- **Profitability analysis** – Compare revenue vs. estimated margins 
- **Customer behaviour** – Orders over time tell you about frequency and repeat purchases, which can inform loyalty programs.

### Key Metrics & Visualisations

| Chart / Tile | What It Shows | Data Source |
|--------------|----------------|-------------|
| **Revenue over time** (line/area chart) | Daily/weekly/monthly total revenue | `orders` (status != cancelled), `total` |
| **Orders over time** (bar chart) | Number of orders placed per period | `orders` count |
| **Average Order Value (AOV)** (single metric or trend) | `total revenue / total orders` per period | Computed from above |
| **Top‑selling products** (horizontal bar) | Units sold per product (or revenue per product) | `order_items` joined with `products`, sum of `quantity` |
| **Top‑earning products** (horizontal bar) | Total revenue generated per product | `order_items.quantity * order_items.price` |
| **Revenue by category** (pie or bar) | Share of total revenue by category | Join `order_items` → `products` → `categories` |
| **Sales by brand** (bar) | Similar to above, grouped by `products.brand` | Useful if you stock multiple brands of compressors, etc. |
| **Stock‑out risk** (table) | Products with low stock that are also top sellers | Combine sales data with `products.stock` |
| **New vs. returning customers** | Count of unique users per month (if authenticated) | `orders.user_id` grouped by month |
| **Cancellation rate** | Percentage of orders cancelled out of total placed | `status = 'cancelled'` vs total |





