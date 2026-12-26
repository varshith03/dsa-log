# signed-identity: the API trusts a signature, not a header

The gateway logs the user in, then signs `userId.timestamp` with HMAC-SHA256. The API accepts `x-legacy-user-id` only when the signature matches and the timestamp is within 60 s.

| Request to the API | Response |
|---|---|
| `x-legacy-user-id` alone | 401 `missing_identity` |
| user id changed after signing, or wrong secret | 401 `bad_signature` |
| validly signed, older than 60 s | 401 `stale_timestamp` |

## Code

```
client --token--> gateway (4000) --user id + time + signature--> API (4001)
```

| File | Important part | Job |
|---|---|---|
| `src/identity.ts` | `signIdentity` | creates the three headers: user id, time, signature |
| `src/identity.ts` | `verifyIdentity` | checks the headers and returns the user or a rejection reason |
| `src/api.ts` | `app.use` | runs that check on every request, replies 401 if it fails |
| `src/gateway.ts` | `/me` | checks the login token, then sends freshly signed headers; nothing from the client is forwarded |
| `src/server.ts` | startup | makes a random secret (unless `IDENTITY_SECRET` is set) and starts both servers |
| `test/identity.test.ts` | 7 tests | 5 attacks on the API, 2 requests through the gateway |

`verifyIdentity` checks in this order: all headers present (`missing_identity`), right format (`malformed_identity`), signature matches (`bad_signature`), time within 60 s (`stale_timestamp`).

## Run

```bash
npm install
```

```bash
npm test
```

To try it with curl, start both servers (gateway on 4000, API on 4001):

```bash
npm run dev
```

```bash
curl -i http://127.0.0.1:4000/me -H 'authorization: Bearer demo-token-alice'
```

```bash
curl -i http://127.0.0.1:4001/me -H 'x-legacy-user-id: 9999'
```

## Limits

- A captured set of headers can be replayed for up to 60 s. Stopping that needs a one-time nonce stored by the API.
- The signature covers the user and time only, not the method, path or body.

## Test output

`npm test`: 7 passed, 0 failed. The line after each test is the real response. The three rejections are the forged user id, the bad signature and the stale timestamp.

```
▶ API rejects
  ✔ a forged x-legacy-user-id with no signature (16.522459ms)
  ℹ 401 {"error":"missing_identity"}
  ✔ a forged x-legacy-user-id swapped into another user's signed headers (2.798709ms)
  ℹ 401 {"error":"bad_signature"}
  ✔ a bad signature (signed with the wrong secret) (1.016875ms)
  ℹ 401 {"error":"bad_signature"}
  ✔ a bad signature (not a SHA-256 hex string) (0.730958ms)
  ℹ 401 {"error":"malformed_identity"}
  ✔ a stale timestamp, even with a valid signature (0.66275ms)
  ℹ 401 {"error":"stale_timestamp"}
✔ API rejects (25.989792ms)
▶ through the gateway
  ✔ accepts a logged-in user (1.447791ms)
  ℹ 200 {"userId":"1001"}
  ✔ ignores a client-supplied x-legacy-user-id (1.344625ms)
  ℹ 200 {"userId":"1001"}
✔ through the gateway (2.890958ms)
ℹ tests 7
ℹ suites 2
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 146.806042
```
