#!/usr/bin/env bash
# Starts MySQL, seeds the table, then runs the query before and after the index.
# Everything it prints is also saved to results.txt.
set -euo pipefail
cd "$(dirname "$0")"

sql() {
  docker compose exec -T -e MYSQL_PWD=root mysql mysql -uroot --raw "$@" lab
}

# Run the query once to warm the buffer pool, then print the plan of a second run.
explain() {
  sql < sql/02-query.sql > /dev/null
  sql --skip-column-names < sql/02-query.sql
}

docker compose up -d --wait

{
  echo "== seed =="
  sql < sql/01-seed.sql

  echo
  echo "== BEFORE: no index =="
  explain

  echo
  echo "== adding composite index =="
  sql < sql/03-add-index.sql

  echo
  echo "== AFTER: (customer_id, family_member_id, created_at) =="
  explain
} | tee results.txt
