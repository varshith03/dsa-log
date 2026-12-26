# signed-identity: the API trusts a signature, not a header

The gateway logs the user in, then signs `userId.timestamp` with HMAC-SHA256. The API accepts `x-legacy-user-id` only when the signature matches and the timestamp is within 60 s.

| Request to the API | Response |
|---|---|
| `x-legacy-user-id` alone | 401 `missing_identity` |
| user id changed after signing, or wrong secret | 401 `bad_signature` |
| validly signed, older than 60 s | 401 `stale_timestamp` |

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

_Not run yet._

```
```
