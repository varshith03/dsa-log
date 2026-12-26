# mysql-index: table scan vs composite index

A `bookings` table with 200,000 rows, shaped like `plb_bookings`. The booking-status query (`sql/02-query.sql`) is run with `EXPLAIN ANALYZE` before and after adding an index on `(customer_id, family_member_id, created_at)`.

## Run

```bash
./run.sh
```

This starts MySQL 8.4 in Docker (port 3307), rebuilds the table, runs both plans and saves the output to `results.txt`. It is safe to run again.

To poke at it by hand:

```bash
docker compose exec -e MYSQL_PWD=root mysql mysql -uroot lab
```

Stop and delete the database:

```bash
docker compose down -v
```

## Code

The query (`sql/02-query.sql`):

```sql
EXPLAIN ANALYZE
SELECT tracking_id, status, created_at
FROM bookings
WHERE customer_id = 42
  AND family_member_id = 1
ORDER BY created_at DESC
LIMIT 10;
```

The index (`sql/03-add-index.sql`):

```sql
CREATE INDEX idx_bookings_customer_member_created
  ON bookings (customer_id, family_member_id, created_at);
```

`CREATE INDEX` builds a sorted tree whose top page holds signposts, so MySQL jumps straight to the leaf page for `(42, 1)`, reads the 10 newest entries and fetches those rows from the table by their `id`.

## Definitions

- **Optimizer:** the part of the MySQL server that compares the possible plans for a query and picks the one with the lowest cost.
- **Cost:** the optimizer's estimate of the work a plan needs, based mainly on pages to read and rows to check. It is a score for comparing plans, not milliseconds, and is worked out before the query runs.

## Results

| | Actual time | Rows read | Plan |
|---|---|---|---|
| No index | 25.9 ms | 200,000 | table scan, filter, sort |
| Composite index | 0.0251 ms | 10 | index lookup, read in reverse |

About 1,000x faster. Without the index MySQL reads every row, keeps the 12 that match and sorts them. With it, the matching rows are already in `created_at` order, so it reads 10 from the newest end and stops: no filter step and no sort.

Times are `EXPLAIN ANALYZE` actual time on a warm buffer pool, one local run each.

### Plan without the index

```
-> Limit: 10 row(s)  (cost=20112 rows=10) (actual time=25.9..25.9 rows=10 loops=1)
    -> Sort: bookings.created_at DESC, limit input to 10 row(s) per chunk  (cost=20112 rows=198961) (actual time=25.9..25.9 rows=10 loops=1)
        -> Filter: ((bookings.family_member_id = 1) and (bookings.customer_id = 42))  (cost=20112 rows=198961) (actual time=6.36..25.9 rows=12 loops=1)
            -> Table scan on bookings  (cost=20112 rows=198961) (actual time=0.0407..20 rows=200000 loops=1)
```

### Plan with the index

```
-> Limit: 10 row(s)  (cost=4.2 rows=10) (actual time=0.0235..0.0251 rows=10 loops=1)
    -> Index lookup on bookings using idx_bookings_customer_member_created (customer_id=42, family_member_id=1) (reverse)  (cost=4.2 rows=12) (actual time=0.0232..0.0244 rows=10 loops=1)
```

### Full run log

Output of `./run.sh`:

```
== seed ==
Table	Op	Msg_type	Msg_text
lab.bookings	analyze	status	OK
total_rows	customers
200000	5000

== BEFORE: no index ==
-> Limit: 10 row(s)  (cost=20112 rows=10) (actual time=25.9..25.9 rows=10 loops=1)
    -> Sort: bookings.created_at DESC, limit input to 10 row(s) per chunk  (cost=20112 rows=198961) (actual time=25.9..25.9 rows=10 loops=1)
        -> Filter: ((bookings.family_member_id = 1) and (bookings.customer_id = 42))  (cost=20112 rows=198961) (actual time=6.36..25.9 rows=12 loops=1)
            -> Table scan on bookings  (cost=20112 rows=198961) (actual time=0.0407..20 rows=200000 loops=1)


== adding composite index ==
Table	Op	Msg_type	Msg_text
lab.bookings	analyze	status	OK

== AFTER: (customer_id, family_member_id, created_at) ==
-> Limit: 10 row(s)  (cost=4.2 rows=10) (actual time=0.0235..0.0251 rows=10 loops=1)
    -> Index lookup on bookings using idx_bookings_customer_member_created (customer_id=42, family_member_id=1) (reverse)  (cost=4.2 rows=12) (actual time=0.0232..0.0244 rows=10 loops=1)
```
