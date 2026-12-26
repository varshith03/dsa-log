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

## Results

_Not run yet._

| | Actual time | Rows read | Plan |
|---|---|---|---|
| No index | | | |
| Composite index | | | |

### Plan without the index

```
```

### Plan with the index

```
```
