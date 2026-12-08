# fetch-all

`fetchAll(urls, { limit, retries })` fetches URLs with at most `limit` requests in flight and retries failed requests with exponential backoff (1s, 2s, ...).

## Run

```bash
npm install
npm run server   # flaky server on :4000 (first 2 attempts per id fail)
npm test         # fetches items 1-6 with limit 3, retries 3
```

## Proof

Test client output (`npm test`):

```
Fetching: http://localhost:4000/item/1
Fetching: http://localhost:4000/item/2
Fetching: http://localhost:4000/item/3
Retrying http://localhost:4000/item/1 in 1000ms
Retrying http://localhost:4000/item/2 in 1000ms
Retrying http://localhost:4000/item/3 in 1000ms
Retrying http://localhost:4000/item/1 in 2000ms
Retrying http://localhost:4000/item/2 in 2000ms
Retrying http://localhost:4000/item/3 in 2000ms
Fetching: http://localhost:4000/item/4
Fetching: http://localhost:4000/item/5
Fetching: http://localhost:4000/item/6
Retrying http://localhost:4000/item/5 in 1000ms
Retrying http://localhost:4000/item/4 in 1000ms
Retrying http://localhost:4000/item/6 in 1000ms
Retrying http://localhost:4000/item/5 in 2000ms
Retrying http://localhost:4000/item/4 in 2000ms
Retrying http://localhost:4000/item/6 in 2000ms
Results: [
  { id: '1', message: 'Success' },
  { id: '2', message: 'Success' },
  { id: '3', message: 'Success' },
  { id: '4', message: 'Success' },
  { id: '5', message: 'Success' },
  { id: '6', message: 'Success' }
]
Total time: 12875 ms
```

Server output (`npm run server`):

```
Flaky server running on port 4000
FAIL: 1, attempt 1
FAIL: 2, attempt 1
FAIL: 3, attempt 1
FAIL: 1, attempt 2
FAIL: 2, attempt 2
FAIL: 3, attempt 2
SUCCESS: 1
SUCCESS: 2
SUCCESS: 3
FAIL: 5, attempt 1
FAIL: 4, attempt 1
FAIL: 6, attempt 1
FAIL: 5, attempt 2
FAIL: 4, attempt 2
FAIL: 6, attempt 2
SUCCESS: 5
SUCCESS: 4
SUCCESS: 6
```

Max in flight is 3: each batch of three starts together, and the next request starts only after one of them finishes.
