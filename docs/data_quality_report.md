# Source quality audit

Generated with `python scripts/build_database.py`. Original files are checksum-verified before ingestion.

## Table coverage

| Table | Rows |
| --- | ---: |
| orders | 99,441 |
| items | 112,650 |
| customers | 99,441 |
| sellers | 3,095 |
| products | 32,951 |
| translations | 71 |
| reviews | 99,224 |

## Join integrity

{"order_customer": 0, "item_order": 0, "item_seller": 0, "item_product": 0, "review_order": 0}

Unique indexes passed for orders, item composite keys, customers, sellers, products and translations. Reviews intentionally allow duplicates. Full column missingness is in audit.json.

## Chronology exceptions

{"approval_before_purchase": 0, "handoff_before_approval": 1359, "delivery_before_handoff": 23, "delivery_before_purchase": 0, "promise_before_purchase": 0}

## Eligibility, reviews and monthly coverage

```json
[
  {
    "eligibility_reason": "Eligible",
    "orders": 96470
  },
  {
    "eligibility_reason": "Missing or invalid outcome date",
    "orders": 8
  },
  {
    "eligibility_reason": "Not delivered status",
    "orders": 2963
  }
]
```

```json
[
  {
    "purchase_month": "2016-09",
    "orders": 4,
    "eligible": 1,
    "late": 1
  },
  {
    "purchase_month": "2016-10",
    "orders": 324,
    "eligible": 265,
    "late": 2
  },
  {
    "purchase_month": "2016-12",
    "orders": 1,
    "eligible": 1,
    "late": 0
  },
  {
    "purchase_month": "2017-01",
    "orders": 800,
    "eligible": 750,
    "late": 22
  },
  {
    "purchase_month": "2017-02",
    "orders": 1780,
    "eligible": 1653,
    "late": 49
  },
  {
    "purchase_month": "2017-03",
    "orders": 2682,
    "eligible": 2546,
    "late": 116
  },
  {
    "purchase_month": "2017-04",
    "orders": 2404,
    "eligible": 2303,
    "late": 151
  },
  {
    "purchase_month": "2017-05",
    "orders": 3700,
    "eligible": 3545,
    "late": 106
  },
  {
    "purchase_month": "2017-06",
    "orders": 3245,
    "eligible": 3135,
    "late": 95
  },
  {
    "purchase_month": "2017-07",
    "orders": 4026,
    "eligible": 3872,
    "late": 108
  },
  {
    "purchase_month": "2017-08",
    "orders": 4331,
    "eligible": 4193,
    "late": 122
  },
  {
    "purchase_month": "2017-09",
    "orders": 4285,
    "eligible": 4150,
    "late": 182
  },
  {
    "purchase_month": "2017-10",
    "orders": 4631,
    "eligible": 4478,
    "late": 187
  },
  {
    "purchase_month": "2017-11",
    "orders": 7544,
    "eligible": 7288,
    "late": 904
  },
  {
    "purchase_month": "2017-12",
    "orders": 5673,
    "eligible": 5513,
    "late": 411
  },
  {
    "purchase_month": "2018-01",
    "orders": 7269,
    "eligible": 7069,
    "late": 403
  },
  {
    "purchase_month": "2018-02",
    "orders": 6728,
    "eligible": 6555,
    "late": 926
  },
  {
    "purchase_month": "2018-03",
    "orders": 7211,
    "eligible": 7003,
    "late": 1328
  },
  {
    "purchase_month": "2018-04",
    "orders": 6939,
    "eligible": 6798,
    "late": 306
  },
  {
    "purchase_month": "2018-05",
    "orders": 6873,
    "eligible": 6749,
    "late": 443
  },
  {
    "purchase_month": "2018-06",
    "orders": 6167,
    "eligible": 6096,
    "late": 71
  },
  {
    "purchase_month": "2018-07",
    "orders": 6292,
    "eligible": 6156,
    "late": 208
  },
  {
    "purchase_month": "2018-08",
    "orders": 6512,
    "eligible": 6351,
    "late": 393
  },
  {
    "purchase_month": "2018-09",
    "orders": 16,
    "eligible": 0,
    "late": null
  },
  {
    "purchase_month": "2018-10",
    "orders": 4,
    "eligible": 0,
    "late": null
  }
]
```

```json
[
  {
    "duplicate_review_ids": 789
  }
]
```

```json
[
  {
    "multi_review_orders": 547
  }
]
```

## Handling rules

Eligibility for delivery comparison, pre-handoff and post-handoff is independent. Unknown dimensions remain visible. Reviews are selected by latest answer, creation and ID; exact ties use score/title/message as deterministic fallback. No comment text is exported.

## Cohort policy

Opening 2016 months are sparse. Use Jan 2017–Jun 2018 for the main analysis. Freeze Jan–Dec 2017 priorities at 1 February 2018; January 2018 is a gap for maturation. Validate February–June 2018. A nominal source observation boundary of 1 September 2018 gives June a 62-day buffer; this is a project policy because snapshot extraction time is undocumented. Compare 30/60/90-day buffers and disclose unresolved orders.
