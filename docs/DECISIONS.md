# Decision log

## 2026-10-25: Focus on historical operational investigation

DispatchLens answers which recurring delivery issues warrant investigation. Live tracking and prediction are excluded because the source is historical and the portfolio goal is demonstrable analyst work.

## 2026-10-25: SQL-first analysis and a static interface

Python prepares the data, SQLite runs inspectable queries, and a static interface presents generated results. This keeps the analytical logic reviewable and avoids a separate API without a business need. Data export size and redistribution permission must be checked before deployment.

## 2026-10-25: Order grain and limited attribution

Delivery timestamps are order-level. Aggregate items before joining them to order facts. Restrict seller comparisons to single-seller orders, display exclusions, and describe duration differences as evidence for investigation rather than proof of fault.

## 2026-10-25: Private source repository

The user requested a private GitHub repository named DispatchLens with ongoing updates. Push verified milestones and keep documentation aligned with actual implementation. Publishing source or changing repository visibility requires explicit user instruction.
