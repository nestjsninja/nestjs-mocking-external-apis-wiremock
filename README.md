# Mocking External APIs in NestJS — Part 2 (WireMock)

[![CI](https://github.com/nestjsninja/nestjs-mocking-external-apis-wiremock/actions/workflows/ci.yml/badge.svg)](https://github.com/nestjsninja/nestjs-mocking-external-apis-wiremock/actions/workflows/ci.yml)

Example project for the blog post **"Mocking External APIs in NestJS (Part 2): Stateful Scenarios and Fault Injection with WireMock"**.

📖 Read the post: https://nestjs-ninja.com/blog/2026-07-15-mocking-external-apis-in-nestjs-with-wiremock/

The **same NestJS backend** as [Part 1 (Mockoon)](https://github.com/nestjsninja/nestjs-mocking-external-apis-mockoon) —
a fictional payment provider (**AcmePay**) behind a requester service — now
running against [WireMock](https://wiremock.org/) in Docker: file-based stubs,
a **stateful** rate-limit scenario, runtime control through the `__admin` API,
and network-level fault injection.

> ⚠️ WireMock runs on the JVM via Docker, so this repo cannot run inside
> StackBlitz/WebContainers — clone it locally.

## Run it

```bash
npm install
npm run mock        # docker compose up wiremock (:3010)
npm run start:dev   # the API (:3000), in another terminal
```

## Scenarios

Driven by the `x-mock-scenario` header (forwarded by the backend as a demo-only
passthrough):

| Header value       | Mock answers with                              | Backend answers with |
| ------------------ | ---------------------------------------------- | -------------------- |
| _(none)_           | happy path (200/201)                           | 200/201              |
| `server-error`     | 500 on `POST /v1/charges`                      | 502                  |
| `forbidden`        | 403 on `POST /v1/charges`                      | 502                  |
| `rate-limit`       | **stateful**: 201 x3, then 429 + `Retry-After` | 201 x3, then 429     |
| `slow`             | 5s delay on `GET /v1/balance`                  | 504 (2s timeout)     |
| `connection-reset` | TCP reset mid-request                          | 504                  |
| `malformed`        | garbage bytes                                  | 504                  |
| `empty`            | connection closed, zero bytes                  | 504                  |

A request to the mock **without** an `Authorization` header gets a 401.

## Try it

```bash
# happy path -> 201
curl -s -w '\n[%{http_code}]\n' -X POST -H 'content-type: application/json' \
  -d '{"amount":4990,"currency":"EUR","customerId":"cus_1"}' \
  http://localhost:3000/payments

# stateful rate limit: 201 201 201 429 429
for i in 1 2 3 4 5; do
  curl -s -o /dev/null -w '%{http_code} ' -X POST \
    -H 'content-type: application/json' -H 'x-mock-scenario: rate-limit' \
    -d '{"amount":100,"currency":"EUR","customerId":"cus_1"}' \
    http://localhost:3000/payments
done; echo

# network faults -> backend 504
curl -s -w '\n[%{http_code}]\n' -X POST -H 'content-type: application/json' \
  -H 'x-mock-scenario: connection-reset' \
  -d '{"amount":100,"currency":"EUR","customerId":"cus_1"}' \
  http://localhost:3000/payments
```

## Driving WireMock at runtime (__admin API)

```bash
# list loaded stubs
curl -s http://localhost:3010/__admin/mappings | head -50

# reset the rate-limit scenario back to the start
curl -s -X POST http://localhost:3010/__admin/scenarios/reset

# jump straight to the Throttled state
curl -s -X PUT http://localhost:3010/__admin/scenarios/rate-limit/state \
  -H 'content-type: application/json' -d '{"state":"Throttled"}'

# inject a temporary 500 for ALL charge creations (no file edits)
curl -s -X POST http://localhost:3010/__admin/mappings \
  -H 'content-type: application/json' \
  -d '{"priority":1,"request":{"method":"POST","urlPath":"/v1/charges"},"response":{"status":500,"jsonBody":{"error":{"type":"api_error","message":"chaos"}}}}'

# restore the file-based stubs
curl -s -X POST http://localhost:3010/__admin/mappings/reset

# use the mock as a spy: what did the backend actually send?
curl -s 'http://localhost:3010/__admin/requests?limit=3'
```

## Tests

```bash
npm test
```

## Part 1

Prefer a Node-native mock with a GUI (and no Docker)? See Part 1 with Mockoon:
[nestjs-mocking-external-apis-mockoon](https://github.com/nestjsninja/nestjs-mocking-external-apis-mockoon).
