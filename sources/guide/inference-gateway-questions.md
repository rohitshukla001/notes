<style>
body{font-size:11.25pt}
h1{font-size:20pt;border-bottom:none}
h2{font-size:14.5pt;margin-top:14pt}
p.q{font-weight:600;margin:11pt 0 6pt 0;break-after:avoid}
p.q .n{color:#666}
p.q code{font-weight:600}
.b{font-size:9.2pt;padding:1pt 6pt;border-radius:8pt;white-space:nowrap;margin-left:4pt}
.b.must{color:#9b1c1c;background:#fde8e8}
.b.good{color:#1e4e8c;background:#e8f0fb}
div.a{margin-left:14pt}
div.a p{margin-bottom:8pt}
</style>

# Inference Gateway: interview questions

## 1. Overview and architecture

<p class="q"><span class="n">1.</span> Walk me through what happens when a client sends one sync request, from the HTTP (HyperText Transfer Protocol) call to the response. <span class="b must">Must-Know, 95%</span></p>

<div class="a">

**Answer:** The request reaches the gateway first. It hashes the API (Application Programming Interface) key and resolves the tenant, checks the tenant's rate limit in Redis, caps the body at 1 MiB, and claims the idempotency key if the client sent one. Then it calls the orchestrator over gRPC, passing the tenant ID and an internal token in metadata. The orchestrator loads the tenant's policy, picks a model, and checks the response cache. On a hit it returns immediately at zero cost. On a miss it reserves the projected cost against the monthly budget in one Postgres statement, calls the provider with retries, and falls back to local Ollama if that fails. After the call it settles the reservation to the real cost, caches the response, and writes a usage row. The client gets back the output, the model, token counts and the cost.

</div>

<p class="q"><span class="n">2.</span> Why did you split the gateway and the orchestrator into separate services? What would break if they were one binary? <span class="b must">Must-Know, 80%</span></p>

<div class="a">

**Answer:** The gateway handles the work at the edge of the system: API keys, rate limits, idempotency, HTTP. The orchestrator owns the expensive part: routing, cache, budget and provider calls. The main reason for the split is the async worker. It needs the same inference logic, but it doesn't need auth or rate limits, so both callers use one orchestrator RPC (Remote Procedure Call). In one binary the worker would either embed all the routing and budget code or call back through the public HTTP API. The cost is one extra network hop. At light load the gateway and orchestrator together add about 7 ms on top of the provider call.

</div>

<p class="q"><span class="n">3.</span> Why gRPC between the gateway and the orchestrator, and plain REST (Representational State Transfer) at the edge? <span class="b must">Must-Know, 75%</span></p>

<div class="a">

**Answer:** Internally I wanted a typed contract. One proto file generates the client for both the gateway and the worker, so a field change breaks the build instead of failing at runtime. gRPC also already includes deadlines, metadata for the tenant ID and token, and OpenTelemetry interceptors, with no extra code. At the edge I chose REST and JSON (JavaScript Object Notation) so any client can call it with curl and no generated code.

</div>

<p class="q"><span class="n">4.</span> Why does the async path go through the same orchestrator RPC instead of having the worker call providers directly? <span class="b must">Must-Know, 55%</span></p>

<div class="a">

**Answer:** So that there's one place where routing, cache, budget and usage tracking happen. If the worker called providers directly, async jobs could bypass the budget check, and every billing fix would have to be made in two places. The extra hop doesn't matter for async work. It also keeps errors consistent: a failed job stores the same client-safe message the sync API returns.

</div>

<p class="q"><span class="n">5.</span> Which of the three services holds state, and which can you scale horizontally without changes? <span class="b good">Good to Know, 50%</span></p>

<div class="a">

**Answer:** None of the three holds durable state. That lives in Postgres, Redis and JetStream, so all three scale horizontally. Rate limits and idempotency keys sit in Redis, so they hold across gateway replicas. Workers share one durable consumer, so a new replica just takes a share of the messages, and the sweeper is safe to run on every worker. The one piece of in-memory state is provider health: each orchestrator replica keeps its own view. That's acceptable, because a wrong view only costs a few retries before fallback. The real scaling limit is the per-tenant spend row in Postgres, not the services.

</div>

<p class="q"><span class="n">6.</span> If you had to add a real OpenAI provider tomorrow, which files change? <span class="b good">Good to Know, 40%</span></p>

<div class="a">

**Answer:** I'd add an `openai` package that implements the `Provider` interface: `Name`, `Execute`, `HealthCheck` and `Pricing`. Inside it I'd mark 4xx errors other than 429 as non-retryable, the way the Ollama adapter does. Then I'd register it in the orchestrator's `main.go`, and point the `gpt-4o` and `gpt-4o-mini` catalog entries at it instead of the mock. There's already a test that fails if catalog pricing drifts from the provider's pricing. The gateway, worker and proto don't change. That's why the provider interface exists.

</div>

## 2. Budget and concurrency

<p class="q"><span class="n">1.</span> Your resume says parallel requests can't overspend a tenant's limit. How exactly do you guarantee that? <span class="b must">Must-Know, 90%</span></p>

<div class="a">

**Answer:** The check and the increment are one SQL (Structured Query Language) statement. Before a paid call, the orchestrator runs an upsert on the tenant's row for the current month. It adds the projected cost only if the new total stays within the limit. If the condition fails, no row comes back, and the client gets a 402. I have an integration test for it: 40 concurrent callers at $1 each against a $5 cap, and exactly 5 get through.

</div>

<p class="q"><span class="n">2.</span> Why not just read the month-to-date spend, compare it, and then call the provider? <span class="b must">Must-Know, 70%</span></p>

<div class="a">

**Answer:** That's a check-then-act race. Ten parallel requests all read the same spend, all see spend under the limit, and all go through, so the tenant ends up far above the limit. The read and the write have to be one atomic step, or the check means nothing under concurrency.

</div>

<p class="q"><span class="n">3.</span> Why reserve a projected cost first and settle later, instead of charging the real cost after the call? <span class="b must">Must-Know, 65%</span></p>

<div class="a">

**Answer:** Because the real cost isn't known until the provider answers. If I only charged afterwards, every request that is still running would pass the check against the old total, which is the same race again. Reserving the worst case before the call makes the check correct. Settling replaces it with the real cost afterwards. The trade-off is that a tenant near its limit can be refused while reservations are held, even if the real costs would have fit.

</div>

<p class="q"><span class="n">4.</span> Show me the SQL. What does Postgres actually lock when forty requests hit that statement at once? <span class="b must">Must-Know, 60%</span></p>

<div class="a">

**Answer:** It's one upsert. `$2` is the projected cost and `$3` is the tenant's monthly limit:

```sql
INSERT INTO tenant_monthly_spend AS s (tenant_id, month, spent_usd)
VALUES ($1, date_trunc('month', NOW())::date, $2)
ON CONFLICT (tenant_id, month) DO UPDATE
SET spent_usd = s.spent_usd + EXCLUDED.spent_usd
WHERE s.spent_usd + EXCLUDED.spent_usd <= $3
RETURNING month, spent_usd;
```

It locks one row: that tenant's row for that month. The first request takes the row lock, and the other 39 wait on it. Under Read Committed, each waiting request re-checks the `WHERE` against the latest committed value once it gets the lock. That re-check is why request number six sees $5 spent and fails. Each statement runs in its own short transaction, so the lock is held only for that one statement.

</div>

<p class="q"><span class="n">5.</span> Your load test tops out near 1,400 paid calls per second for one tenant. Why there, and how would you raise it? <span class="b must">Must-Know, 60%</span></p>

<div class="a">

**Answer:** Every paid call locks that tenant's spend row twice, once to reserve and once to settle, so all paid calls for one tenant wait for that same row. I confirmed it by sampling `pg_stat_activity` at 400 virtual users. Most sessions were waiting on `Lock:transactionid` for that row, and throughput dropped to about 1,235 req/s. It's a per-tenant limit, not a gateway limit, because each tenant has its own row. To raise it, I see two options. I could split a tenant's spend across several rows and pick one per call. Or I could move the counter into Redis with an atomic Lua script and save it to Postgres in the background.

</div>

<p class="q"><span class="n">6.</span> How do you project cost before you know the output length? What happens when your estimate is wrong? <span class="b must">Must-Know, 55%</span></p>

<div class="a">

**Answer:** For input I estimate tokens as characters divided by four. For output I assume the maximum of 512 tokens, and I send that same 512 cap to the provider, so output can never cost more than the projection. Most estimates are higher than the real cost, and settle returns the difference. The one inaccurate part is the input estimate. If the real tokenizer counts more tokens than characters divided by four, the settled spend can go slightly above the limit. That error is small, but a real tokenizer would fix it.

</div>

<p class="q"><span class="n">7.</span> Why Postgres for this and not a Redis Lua script? <span class="b must">Must-Know, 55%</span></p>

<div class="a">

**Answer:** Budgets are money, so I wanted the counter durable and in the same store as the budgets and usage records. A Redis counter can lose recent writes on a failover or restart, and then a tenant's spend resets with no error. The Postgres version is one statement and easy to reason about. Redis would be faster, and it's the next step if one tenant needs more than about 1,400 paid calls per second. I'd only do it with a way to rebuild the counter from Postgres.

</div>

<p class="q"><span class="n">8.</span> What happens to the reservation if the orchestrator crashes after reserving but before settling? <span class="b must">Must-Know, 50%</span></p>

<div class="a">

**Answer:** The projected amount stays on the tenant's spend, so the tenant is charged the worst case for that call instead of the real cost. That's the safe direction: the tenant may be blocked a little early, but it can't overspend. Settle runs on a context that ignores client cancellation, so a client disconnect doesn't cause this; only a process crash does. Today there's no reconciliation job. The fix would be a periodic job that rebuilds month-to-date spend from `usage_records`.

</div>

<p class="q"><span class="n">9.</span> If the budget store is down you return 503 for paid calls. Why fail closed here when the rate limiter fails open? <span class="b must">Must-Know, 50%</span></p>

<div class="a">

**Answer:** The two failures have different costs. If the budget check fails open, tenants can spend without limit on paid models, and that's real money. If the rate limiter fails open, a tenant briefly goes over its request rate, which means extra load, not lost money. So I fail closed only where an outage costs money. Free calls to local Ollama still work while the budget store is down, because a zero projected cost skips the check.

</div>

<p class="q"><span class="n">10.</span> Settle failures are only logged. Which direction does the spend drift, and is that safe? <span class="b good">Good to Know, 25%</span></p>

<div class="a">

**Answer:** It becomes too high, because the projection stays in place, and the projection is almost always more than the real cost. So the tenant is over-counted, never under-counted, and that's the safe side for a budget. The cost is a tenant that gets refused a little before its real limit.

</div>

<p class="q"><span class="n">11.</span> You store money as <code>DOUBLE PRECISION</code>. Would you ship that to production? <span class="b good">Good to Know, 25%</span></p>

<div class="a">

**Answer:** No. Floating point drifts over many small additions, and per-call costs here are fractions of a cent. For production I'd store integer micro-dollars in a `BIGINT`, or use `NUMERIC`. At this scale the error is tiny, but billing should be exact.

</div>

<p class="q"><span class="n">12.</span> Cache hits skip the budget check entirely. Is that correct? <span class="b good">Good to Know, 20%</span></p>

<div class="a">

**Answer:** Yes. A cache hit never reaches a provider, so it costs nothing, and the budget exists to limit money spent. The hit still goes through auth and rate limiting, and it's recorded in usage at zero cost. A tenant that has used up its budget can still get cached answers, and I accept that.

</div>

<p class="q"><span class="n">13.</span> What happens to a reservation made at 23:59 on the last day of the month that settles after midnight? <span class="b good">Good to Know, 15%</span></p>

<div class="a">

**Answer:** The reserve statement returns the month it charged, and settle updates that same month's row. So the adjustment lands in the month where the money was reserved, not the new one. The new month starts from a new row at zero.

</div>

## 3. Idempotency

<p class="q"><span class="n">1.</span> How does your idempotency key work, step by step? <span class="b must">Must-Know, 85%</span></p>

<div class="a">

**Answer:** The client sends an `Idempotency-Key` header. The gateway hashes the request body. Then it tries to claim a Redis key built from the tenant ID and the client's key, using `SET NX`. The value is an "in progress" marker plus the body hash, with a 5-minute TTL (Time To Live). If the claim wins, the request runs. On a 2xx I overwrite the key with the status and body for 24 hours; on anything else I delete it. If the claim loses, I read the entry and act on it:

- **Different body hash:** 422.
- **Still in progress:** 409 with `Retry-After`.
- **Finished:** I replay the stored response with an `Idempotent-Replay: true` header.

</div>

<p class="q"><span class="n">2.</span> Why <code>SET NX</code> and not a check followed by a set? <span class="b must">Must-Know, 60%</span></p>

<div class="a">

**Answer:** A check followed by a set has the same race as the budget check. Two retries arrive together, both see no key, and both call the provider. `SET NX` makes the claim atomic, so exactly one request wins, and the others see the claim.

</div>

<p class="q"><span class="n">3.</span> Redis goes down. Do you still guarantee a retry never bills twice? <span class="b must">Must-Know, 50%</span></p>

<div class="a">

**Answer:** No. If the `SET NX` call returns an error, the middleware runs the request without deduplication, so during a Redis outage a retry can be billed twice. I chose availability over strict deduplication. For a stricter guarantee I'd fail closed with a 503 when a request carries a key and Redis is unreachable.

</div>

<p class="q"><span class="n">4.</span> Why 409 for an in-flight duplicate and 422 for a different body? Why not return the same code? <span class="b must">Must-Know, 45%</span></p>

<div class="a">

**Answer:** They ask the client to do different things. A 409 means "your request is still running, try again shortly", so it's retryable, and I send `Retry-After: 1`. A 422 means the client reused a key for a different request. That's a client bug, and retrying will never fix it.

</div>

<p class="q"><span class="n">5.</span> What happens if the gateway dies after claiming a key but before storing the response? <span class="b must">Must-Know, 45%</span></p>

<div class="a">

**Answer:** The key stays marked in progress until its 5-minute TTL runs out, so retries get 409 during that time. After that the key expires, and the next retry runs as a new request. There's a short period of risk here: if the orchestrator had already finished the call before the gateway died, that retry is billed a second time. Five minutes is set to outlast the 2-minute request timeout, so a slow but healthy request never loses its claim.

</div>

<p class="q"><span class="n">6.</span> Is <code>execute_async</code> covered by idempotency? What happens when a client retries a submit after a timeout? <span class="b must">Must-Know, 40%</span></p>

<div class="a">

**Answer:** No, today the middleware is only on the sync route. If a client retries an async submit, it creates a second job, both jobs run, and both are billed. The quick fix is to add the same middleware to that route, so a retry replays the original 202 with the same job ID. The stronger fix is a unique constraint on tenant and idempotency key in the `jobs` table, because Postgres is durable and Redis isn't.

</div>

<p class="q"><span class="n">7.</span> Why do you fingerprint the request body? <span class="b good">Good to Know, 35%</span></p>

<div class="a">

**Answer:** Without it, a client that reuses a key by mistake would get the stored answer, without any warning, to a different prompt. The SHA-256 (Secure Hash Algorithm) of the body lets me detect that case and reject it with a 422 instead of returning wrong data.

</div>

<p class="q"><span class="n">8.</span> Why is the TTL 24 hours? What happens to a retry on hour 25? <span class="b good">Good to Know, 30%</span></p>

<div class="a">

**Answer:** Clients normally retry within seconds or minutes, and 24 hours is a common window for payment APIs. It's configurable through `IDEMPOTENCY_TTL`. On hour 25 the key is gone, so the request runs again as a new call and is billed again. That's the rule: a retry is safe within those 24 hours.

</div>

<p class="q"><span class="n">9.</span> Why release the key on a non-2xx response instead of storing the error? <span class="b good">Good to Know, 25%</span></p>

<div class="a">

**Answer:** Most failures here are temporary: a 503 while the budget store is down, or a 502 when every provider failed. If I stored those, the client would get the same failure replayed for 24 hours, even after the system recovered. A failed call isn't billed, so letting the client retry with the same key is safe.

</div>

<p class="q"><span class="n">10.</span> Why is the key scoped per tenant? <span class="b good">Good to Know, 25%</span></p>

<div class="a">

**Answer:** Clients choose the key string, so two tenants can easily pick the same one, like `order-1`. Without the tenant in the Redis key, one tenant could receive another tenant's stored response.

</div>

## 4. Async jobs and JetStream

<p class="q"><span class="n">1.</span> Why JetStream instead of a plain NATS queue subscription, Kafka, or Pub/Sub? <span class="b must">Must-Know, 75%</span></p>

<div class="a">

**Answer:** I started with a plain NATS queue subscription and then stopped using it, because core NATS drops a message if no worker is listening at that moment. I needed messages to persist, with a per-message acknowledgement and redelivery, and JetStream gives that with work-queue retention on the same NATS server. Kafka is built around partitions and offsets. That's more than a job queue needs, and acknowledging single messages out of order is awkward. Pub/Sub would also work, and I use it at work, but I wanted the whole stack to run locally in Docker Compose.

</div>

<p class="q"><span class="n">2.</span> Why do you send the acknowledgement only after writing the result? What does that cost you? <span class="b must">Must-Know, 60%</span></p>

<div class="a">

**Answer:** If I acknowledged on receipt and the worker crashed, the message would be gone and the job would stay in `pending` forever. With acknowledgement after write, if a worker crashes before it claims the job, the message goes to another worker. If it crashes after the claim, the sweeper closes the job. The cost is at-least-once delivery, so every step has to be safe to repeat. That's why the claim is a conditional update. It also means a long `AckWait`, so a crashed worker's message takes a few minutes to come back.

</div>

<p class="q"><span class="n">3.</span> A message is delivered twice. Walk me through what each worker does. <span class="b must">Must-Know, 55%</span></p>

<div class="a">

**Answer:** Both workers try to claim the job with this update:

```sql
UPDATE jobs
SET status = 'running', started_at = NOW()
WHERE job_id = $1 AND status = 'pending'
RETURNING tenant_id, request_payload;
```

One wins, runs the job, writes the result and sends the acknowledgement. The other gets no row back, logs it as a redelivery, and sends the acknowledgement without doing anything. If a worker crashes after it claims a job, the redelivered message also fails the claim, because the row is already `running`. That job isn't retried. The sweeper marks it failed, and the client sees a clear end state.

</div>

<p class="q"><span class="n">4.</span> How does the claim step stop two workers from running the same job? <span class="b must">Must-Know, 50%</span></p>

<div class="a">

**Answer:** The claim is one conditional update:

```sql
UPDATE jobs
SET status = 'running', started_at = NOW()
WHERE job_id = $1 AND status = 'pending'
RETURNING tenant_id, request_payload;
```

Postgres locks the row, so only one update can move it from `pending` to `running`. The second update then sees the row isn't pending anymore and matches nothing.

</div>

<p class="q"><span class="n">5.</span> What does the sweeper do, and why is a five-minute threshold the right number? <span class="b must">Must-Know, 50%</span></p>

<div class="a">

**Answer:** Every 30 seconds it fails two kinds of stuck jobs:

- **Running for more than 5 minutes:** the worker died mid-job.
- **Pending for more than 5 minutes:** the job was never picked up, for example because it ran out of deliveries.

Five minutes is well above the 2-minute job timeout, so a healthy job is never swept. It's still short enough that a client polling the job reaches a final state in reasonable time. The update is set-based, so it's safe for every worker to run it.

</div>

<p class="q"><span class="n">6.</span> The database insert succeeds but the publish fails. What does the client see, and what state is the row in? <span class="b must">Must-Know, 45%</span></p>

<div class="a">

**Answer:** The gateway marks the row `failed` with "enqueue failed" and returns a 500, so the client never gets a job ID that no worker will see. If even that write fails, the row stays `pending`, and the sweeper fails it after 5 minutes. Either way, the job ends in a final state.

</div>

<p class="q"><span class="n">7.</span> How does a worker shut down without losing in-flight jobs? <span class="b good">Good to Know, 30%</span></p>

<div class="a">

**Answer:** On SIGTERM the worker stops pulling new messages, then waits for the jobs it has already started. Those jobs run on their own timeout-bounded contexts, not the shutdown context, so shutdown doesn't abort them. Messages that were buffered but not started are never acknowledged, so JetStream redelivers them to another worker after `AckWait`.

</div>

<p class="q"><span class="n">8.</span> Can the sweeper mark a job failed while a slow worker is still running it? What happens then? <span class="b good">Good to Know, 25%</span></p>

<div class="a">

**Answer:** Not with the default settings, because the job context times out at 2 minutes, well under the 5-minute threshold. If someone set the job timeout above the threshold, it could happen. Then the worker's final write does nothing, because it only updates rows that are still `running`. The client sees `failed`, even though the provider call may have finished and been billed. That's why the threshold has to stay above the job timeout.

</div>

<p class="q"><span class="n">9.</span> Why does the queue message carry only the job ID and tenant ID, not the prompt? <span class="b good">Good to Know, 25%</span></p>

<div class="a">

**Answer:** Postgres is the source of truth. The worker reads the current row on every delivery, so a job that was already swept or completed is never re-run from an old copy. It also keeps prompts, which can be large or sensitive, out of the broker.

</div>

<p class="q"><span class="n">10.</span> The publish succeeds but the gateway crashes before replying 202. What happens? <span class="b good">Good to Know, 25%</span></p>

<div class="a">

**Answer:** The job is stored and queued, so a worker runs it and it's billed, but the client never got the job ID. If the client retries, it creates a second job, because the async route has no idempotency today. Adding an idempotency key to that route is the fix. The retry would then get the original job ID back.

</div>

<p class="q"><span class="n">11.</span> How did you choose <code>AckWait</code> and <code>MaxDeliver</code>? <span class="b good">Good to Know, 20%</span></p>

<div class="a">

**Answer:** `AckWait` is twice the job timeout plus 30 seconds. A message can wait in the client buffer for up to one job's time before a slot frees up. Then it needs one more job's time to run. So a healthy job is never redelivered by mistake. `MaxDeliver` is 5, so a message that keeps failing to claim, for example during a database outage, doesn't loop forever. When a message has no deliveries left, its row stays `pending`, and the sweeper fails it.

</div>

<p class="q"><span class="n">12.</span> Why does trace context not cross the JetStream hop, and how would you fix it? <span class="b good">Good to Know, 15%</span></p>

<div class="a">

**Answer:** The gateway publishes a plain message with no trace headers, so the worker starts a new trace, and one async job shows up as two separate traces. The fix is to inject the W3C (World Wide Web Consortium) `traceparent` into the NATS message headers with the OpenTelemetry propagator when publishing, and extract it in the worker. Then the worker's spans join the gateway's trace.

</div>

## 5. Routing, retries, and fallback

<p class="q"><span class="n">1.</span> How does the router pick a model when the client sends no hints? <span class="b must">Must-Know, 60%</span></p>

<div class="a">

**Answer:** It filters the catalog down to the models the tenant's policy allows, then takes the cheapest one, by input price, in the tenant's preferred tier. If nothing in that tier is allowed, it takes the cheapest allowed model overall, and ties go to catalog order. For the default tier that's `gpt-4o-mini`, with local Ollama added as the fallback. The selection is deterministic, so I can always explain why a request went where it did.

</div>

<p class="q"><span class="n">2.</span> Which errors do you retry and which do you not? Why don't you retry timeouts? <span class="b must">Must-Know, 60%</span></p>

<div class="a">

**Answer:** I retry errors that might be temporary: connection failures, 5xx responses and 429. I don't retry errors marked non-retryable, like a 4xx for an unknown model, or cancelled requests. I also don't retry timeouts, because an attempt that used its whole time budget would most likely use it again. That would just multiply the latency, so a timeout goes straight to the fallback.

</div>

<p class="q"><span class="n">3.</span> Why only one level of fallback, and why always to local Ollama? <span class="b must">Must-Know, 55%</span></p>

<div class="a">

**Answer:** Each level already gets up to three retry attempts, so chaining fallbacks multiplies latency and load at exactly the moment providers are failing. One level covers the common case of one provider being down. I chose Ollama because it's local and free, so the fallback never costs the tenant money and doesn't depend on another outside provider. The trade-off is answer quality: a fallback answer comes from a smaller model, which is why I don't cache it.

</div>

<p class="q"><span class="n">4.</span> Why full jitter instead of plain exponential backoff? <span class="b must">Must-Know, 50%</span></p>

<div class="a">

**Answer:** With plain exponential backoff, every request that failed at the same moment retries at the same moment, so a recovering provider gets all those retries at once. Full jitter picks a random delay between zero and the current cap, which spreads those retries out. In my setup the cap starts at 100 ms, doubles per attempt, and maxes out at 2 seconds.

</div>

<p class="q"><span class="n">5.</span> A provider is down. How fast do you stop sending traffic to it? <span class="b good">Good to Know, 35%</span></p>

<div class="a">

**Answer:** A background checker pings every provider every 15 seconds, with a 3-second timeout. Once a provider is marked unhealthy, the orchestrator skips it and goes straight to the fallback. Until the next ping finds the problem, calls still try the primary, retry, then fall back, so there can be up to about 15 seconds of slower failures. A circuit breaker based on real call errors would react faster, and that's what I'd add next.

</div>

<p class="q"><span class="n">6.</span> How do <code>max_cost</code> and <code>latency_sla_ms</code> filter candidates? Where do the p95 numbers come from? <span class="b good">Good to Know, 30%</span></p>

<div class="a">

**Answer:** `latency_sla_ms` drops any model whose p95 is above the SLA (Service Level Agreement). `max_cost` drops any model whose worst-case cost for this prompt is above the limit. That's the same estimate the budget uses: characters divided by four for input, plus 512 output tokens. The p95 values are set by hand in the catalog, not measured live. For production, I'd feed them from the latency histogram I already record.

</div>

<p class="q"><span class="n">7.</span> Why is the catalog static? How would you make it dynamic? <span class="b good">Good to Know, 25%</span></p>

<div class="a">

**Answer:** With three models, a static list keeps routing simple and easy to test, and a test catches pricing drift between the catalog and the providers. To make it dynamic, I'd move the catalog into a Postgres table and cache it in Redis, the way I already cache policies and budgets. Then I'd refresh the p95 values from real latency metrics.

</div>

<p class="q"><span class="n">8.</span> Health state is in memory per orchestrator replica. What problems does that cause with five replicas? <span class="b good">Good to Know, 25%</span></p>

<div class="a">

**Answer:** Each replica pings the providers on its own schedule, so for up to one interval the replicas can disagree. Some still send traffic to a provider that's down while others have already skipped it. The cost is only some extra retries before fallback, so I accepted it. If it mattered, I'd add a per-replica circuit breaker driven by real errors rather than share health state through Redis.

</div>

<p class="q"><span class="n">9.</span> How does the cost on a fallback response get calculated? <span class="b good">Good to Know, 20%</span></p>

<div class="a">

**Answer:** The cost always uses the pricing of the model that actually served the request, times the token counts the provider reports. Ollama is priced at zero, so a fallback response costs nothing, and the reservation made for the primary settles to zero. The response also shows the fallback's model and provider, so the client knows what answered.

</div>

<p class="q"><span class="n">10.</span> Providers start as healthy before the first check. Why? <span class="b good">Good to Know, 15%</span></p>

<div class="a">

**Answer:** If they started unhealthy, a new orchestrator would report `NOT_SERVING` and skip every primary until its first ping, and the gateway's health endpoint would return 503 for the new instance. The first check runs as soon as the checker starts, so this period is very short. In the worst case, a few calls fail over to Ollama.

</div>

## 6. Caching

<p class="q"><span class="n">1.</span> What is your cache key, and why does it include the model? <span class="b must">Must-Know, 55%</span></p>

<div class="a">

**Answer:** It's the tenant ID plus a SHA-256 of the model and the prompt, with a one-hour TTL by default. The model is the one the router picked. The same prompt gives different answers on different models, so if a tenant's policy changes and routing moves to another model, they should never get the old model's cached output.

</div>

<p class="q"><span class="n">2.</span> How do you stop one tenant from reading another tenant's cached answer? <span class="b must">Must-Know, 45%</span></p>

<div class="a">

**Answer:** The tenant ID is part of the key, and it comes from the authenticated request, not from the client body. The orchestrator only trusts the tenant ID from callers that hold the internal token. So the same prompt from two tenants maps to two different keys.

</div>

<p class="q"><span class="n">3.</span> An exact-match cache on prompts. What hit rate would you expect in production? <span class="b good">Good to Know, 40%</span></p>

<div class="a">

**Answer:** For free-form chat, low, because two users rarely send the exact same prompt. It helps with repeated, templated prompts: retries, batch jobs, evaluation runs, or fixed prompts inside a product. The load test hits 100% only because it repeats one prompt on purpose. I record hits and misses per tenant and model, so I'd measure it before deciding whether a semantic cache is worth the risk of returning the wrong answer.

</div>

<p class="q"><span class="n">4.</span> Why don't you cache fallback responses? <span class="b must">Must-Know, 35%</span></p>

<div class="a">

**Answer:** The cache key names the primary model. If I stored Ollama's fallback answer under that key, later callers would get Ollama's answer while asking for `gpt-4o-mini`, even after `gpt-4o-mini` recovered. So I only cache a response when the primary actually served it.

</div>

<p class="q"><span class="n">5.</span> Redis is slow, not down. What happens to request latency? <span class="b good">Good to Know, 30%</span></p>

<div class="a">

**Answer:** Every request gets slower, because one request makes several Redis calls: auth, rate limit, idempotency, policy, budget limits and the cache. Errors are treated as a miss or let through, but slowness isn't an error until the client's default timeout, which is a few seconds. That's a real weakness. I'd put a short timeout on each Redis call, around tens of milliseconds, so a slow Redis turns into cache misses instead of slow requests.

</div>

<p class="q"><span class="n">6.</span> You cache API keys for one minute. What does that mean for a revoked key? <span class="b good">Good to Know, 20%</span></p>

<div class="a">

**Answer:** A revoked key, or a deactivated tenant, keeps working for up to one minute. I accepted that so auth skips a Postgres query on most requests, and only successful lookups are cached. If instant revocation mattered, I'd delete the cached entry as part of the revoke step instead of waiting for the TTL.

</div>

## 7. Rate limiting

<p class="q"><span class="n">1.</span> Why a fixed one-second window and not a sliding window or token bucket? <span class="b must">Must-Know, 60%</span></p>

<div class="a">

**Answer:** It's the simplest method that works as an approximate limit. Each request does one atomic Redis transaction: an `INCR` on a key for the tenant and the current second, plus an `EXPIRE`, and over the limit returns a 429 with `Retry-After`. A sliding window log stores every request, so memory grows with traffic. A token bucket needs a Lua script to refill atomically. The trade-off is bursts at the window boundary, which I accepted. If tenants needed smooth limits, I'd move to a token bucket in Lua.

</div>

<p class="q"><span class="n">2.</span> Why fail open when Redis is unreachable? <span class="b must">Must-Know, 45%</span></p>

<div class="a">

**Answer:** The rate limiter protects capacity, not money. If it failed closed, a short Redis outage would block every tenant, and a cache problem would become a full outage. Money stays protected because the budget check still fails closed for paid calls, so the worst case during a Redis outage is extra load, not extra spend.

</div>

<p class="q"><span class="n">3.</span> Rate limit is per gateway or global? How does it behave with three gateway replicas? <span class="b good">Good to Know, 40%</span></p>

<div class="a">

**Answer:** It's global. The counter lives in Redis, so all three replicas count against the same limit, and the cost is one Redis round trip per request. Two caveats:

- **Limit changes:** the limit itself is cached for 5 minutes, so a change takes up to 5 minutes to apply.
- **Clock skew:** each replica builds the bucket key from its own clock, so skew between replicas can split one second's count across two buckets.

</div>

<p class="q"><span class="n">4.</span> What burst can a tenant actually get through at a window boundary? <span class="b good">Good to Know, 35%</span></p>

<div class="a">

**Answer:** Up to twice the limit. A tenant can send its full limit at the end of one second and its full limit again at the start of the next. The dev tenant has 60 requests per second, so it could get about 120 requests through in a few milliseconds.

</div>

## 8. Testing and performance

<p class="q"><span class="n">1.</span> How do you prove the budget guarantee actually holds? Show me the test. <span class="b must">Must-Know, 70%</span></p>

<div class="a">

**Answer:** There's an integration test against real Postgres. It creates a fresh tenant and starts 40 goroutines, each reserving $1 against a $5 limit, and it asserts that exactly 5 succeed and 35 are refused. Then it settles each of the 5 at 50 cents, which leaves $2.50 spent. It checks that 2 more reservations fit, and that the third is refused with the right month-to-date amount. It runs in CI (Continuous Integration) with the race detector on.

</div>

<p class="q"><span class="n">2.</span> Why run integration tests against real Postgres, Redis, and NATS instead of mocks? <span class="b must">Must-Know, 55%</span></p>

<div class="a">

**Answer:** The guarantees depend on how the stores behave: Postgres row locks for the budget, and JetStream redelivery and acknowledgements for the jobs. A mock would only repeat my own assumptions back to me. So CI runs real Postgres and real NATS with JetStream, and the budget and worker tests run against them. The Redis-side tests, like idempotency and the rate limiter, use miniredis, an in-process Redis. The pure logic, like the router, retries and middleware, is unit-tested with fakes.

</div>

<p class="q"><span class="n">3.</span> Your full-path number uses an 80 ms mocked provider. What does that number really tell me? <span class="b must">Must-Know, 55%</span></p>

<div class="a">

**Answer:** It shows what the gateway itself costs and where its limit is, not what a real provider can handle. At light load the full path's p50 is about 87 ms against an 80 ms mock, so the gateway, orchestrator and database add about 7 ms. At high load it shows the per-tenant limit of about 1,400 paid calls per second from the spend-row lock. With a real provider, the provider's latency and rate limits would be reached long before either of those.

</div>

<p class="q"><span class="n">4.</span> How did you confirm the bottleneck was the spend-row lock and not something else? <span class="b must">Must-Know, 45%</span></p>

<div class="a">

**Answer:** Two signals. Going from 200 to 400 virtual users, throughput dropped from about 1,440 to 1,235 req/s while p99 more than doubled to 580 ms, and that pattern points to contention, not a lack of resources. Then I sampled `pg_stat_activity` during that run. Most active sessions were waiting on `Lock:transactionid` for the same `tenant_monthly_spend` row, from the reserve and settle statements. The next check I'd run is the same load spread across many tenants. If the row is the limit, total throughput should go up.

</div>

<p class="q"><span class="n">5.</span> Which part of the system has the weakest test coverage? <span class="b good">Good to Know, 35%</span></p>

<div class="a">

**Answer:** Three gaps:

- **End-to-end tests:** the tests in `test/` need a running stack, so CI doesn't run them, and nothing in CI exercises a request through all three services.
- **Crash windows:** a gateway dying mid-idempotency, or the orchestrator crashing between reserve and settle, are reasoned about but not tested.
- **Redis tests:** they run on miniredis, not a real Redis.

The load test is also manual, not part of CI.

</div>

<p class="q"><span class="n">6.</span> What did the race detector catch while you built this, if anything? <span class="b good">Good to Know, 30%</span></p>

<div class="a">

**Answer:** Nothing important. I run it to catch races in the concurrent parts. Those are the worker's slot pool, the health checker's shared state map, and the concurrency tests that collect results from 40 goroutines. Running every test with `-race` in CI means a data race in those parts fails the build instead of appearing as a rare bug later.

</div>

<p class="q"><span class="n">7.</span> k6 ran on the same machine as the services. How much do you trust these numbers? <span class="b good">Good to Know, 30%</span></p>

<div class="a">

**Answer:** As relative numbers, yes. As capacity numbers, no. k6 and all three services shared one laptop's CPU (Central Processing Unit), and the cache-hit path stopped scaling above 50 users for exactly that reason. Each result is the median of three 30‑second runs with zero failed requests, and tracing was off. The numbers show where time goes and where the limit is, not what production can carry.

</div>

## 9. Security

<p class="q"><span class="n">1.</span> The orchestrator trusts <code>x-tenant-id</code> from metadata. What stops anyone from calling it with a fake tenant? <span class="b must">Must-Know, 50%</span></p>

<div class="a">

**Answer:** Every call to the orchestrator has to carry a shared internal token, and an interceptor checks it with a constant-time compare before anything else runs. The tenant interceptor runs after that check, so `x-tenant-id` is only trusted from callers that passed it. Only the gateway and the worker hold the token, and every service refuses to start without one. The limit is that anyone who gets the token can act as any tenant. Also, gRPC runs without TLS (Transport Layer Security) today, so the token is visible on the network. In a real deployment I'd add mTLS (mutual TLS) and a network policy so only those two services can reach the orchestrator.

</div>

<p class="q"><span class="n">2.</span> Why a shared token instead of mTLS? <span class="b good">Good to Know, 30%</span></p>

<div class="a">

**Answer:** The token stops a caller from faking a tenant, without the work of running a certificate authority and rotating certificates. For a project that runs locally, that was the right choice. mTLS is the next step for a real deployment. It encrypts the traffic and gives each service its own identity, so a leaked token alone wouldn't be enough.

</div>

<p class="q"><span class="n">3.</span> How are API keys stored? Why SHA-256 and not bcrypt? <span class="b good">Good to Know, 30%</span></p>

<div class="a">

**Answer:** Only the SHA-256 hash is stored, and the Redis auth cache is keyed by the hash too, never the raw key. bcrypt is built for passwords, which are low-entropy, so it's slow and salted on purpose. API keys should be long random strings, so brute-forcing a SHA-256 hash isn't practical. A fast, unsalted hash also lets me find the key with one indexed lookup on every request. With bcrypt, I'd need a key ID prefix plus a slow compare on each call. The one caveat is that the seeded dev key is not random, so it's for local use only.

</div>

<p class="q"><span class="n">4.</span> What do clients see when a provider returns an internal error? <span class="b good">Good to Know, 25%</span></p>

<div class="a">

**Answer:** A generic message. The gateway maps gRPC errors to HTTP. Only my own messages pass through: bad input, a model that isn't allowed, and budget exceeded. Everything else becomes a 502 "inference execution failed" or a 503 "service temporarily unavailable". The full provider error stays in the logs. Failed async jobs store the same safe message, so a provider's error text never reaches the client.

</div>

## 10. Observability and operations

<p class="q"><span class="n">1.</span> Which three metrics would you alert on first? <span class="b must">Must-Know, 50%</span></p>

<div class="a">

**Answer:** Error rate, p99 latency, and provider failures.

- **Gateway 5xx rate:** these are the failures users see.
- **Gateway p99 latency:** slow requests show up here before they change the average.
- **Provider failure rate:** fallback hides a provider outage from users. Without this alert, a primary could be down for hours while everyone gets Ollama answers and nobody notices.

The repo ships a Grafana dashboard and Prometheus scraping, not alert rules. The worker also doesn't expose metrics yet, so for the async path I'd add a metric for job age or queue depth.

</div>

<p class="q"><span class="n">2.</span> How do you trace one slow request across the gateway and the orchestrator? <span class="b good">Good to Know, 35%</span></p>

<div class="a">

**Answer:** The gateway's HTTP handler is wrapped with OpenTelemetry, and the gRPC client and server pass the W3C trace context between services. Inside the orchestrator there are spans for the cache lookup and the provider call. In Jaeger I filter by duration and see the whole request as one trace: gateway, orchestrator, cache, provider. One gap is that the logs don't carry the trace ID yet, so I can't jump from a log line straight to its trace.

</div>

<p class="q"><span class="n">3.</span> <code>tenant</code> is a label on latency and cache metrics. What happens with ten thousand tenants? <span class="b good">Good to Know, 25%</span></p>

<div class="a">

**Answer:** The number of series grows with every tenant, multiplied by model, provider, status, and every histogram bucket. Prometheus memory grows with every series until it slows down or runs out of memory. With that many tenants, I'd drop the tenant label from the latency and cache metrics and read per-tenant cost from the `usage_records` table, which already has it per call.

</div>

<p class="q"><span class="n">4.</span> The gateway runs migrations on startup. What happens when three gateway replicas start at the same time? <span class="b good">Good to Know, 20%</span></p>

<div class="a">

**Answer:** The migration library takes a Postgres advisory lock, so one replica applies the migrations while the others wait, then find nothing left to do. It's safe, but not how I'd run production. Startup blocks on a long migration, and the gateway needs schema-change rights it otherwise doesn't need. I'd move migrations into a separate Kubernetes job that runs before the rollout.

</div>

## 11. Challenge and reflection

<p class="q"><span class="n">1.</span> What is the biggest weakness in this design today? <span class="b must">Must-Know, 80%</span></p>

<div class="a">

**Answer:** The limits of the idempotency guarantee. It only covers the sync endpoint, so a retried async submit creates a second job and bills twice. It also lives in Redis and runs without deduplication when Redis is down. The budget side is reliable, but the no-double-billing guarantee only fully holds on the sync path while Redis is up. I'd fix it by moving the idempotency record into Postgres with a unique key, so it's durable and covers both paths.

</div>

<p class="q"><span class="n">2.</span> Which part of this project did you find hardest, and why? <span class="b must">Must-Know, 75%</span></p>

<div class="a">

**Answer:** Getting the budget right under concurrency. My first version summed the month's cost from `usage_records`, compared it to the limit, then called the provider. That's a check-then-act race, and it also got slower as usage grew. Moving to reserve-then-settle in one atomic statement fixed the race. The harder part was settling correctly in every case:

- **Provider failure:** settle to zero.
- **Fallback answer:** settle at the fallback's price.
- **Client disconnect mid-call:** settle anyway.
- **Month boundary:** settle against the month of the reservation.

The concurrency test with 40 callers is what gave me confidence in the end.

</div>

<p class="q"><span class="n">3.</span> If this had to handle 50,000 requests per second across many tenants, what would you change first? <span class="b must">Must-Know, 70%</span></p>

<div class="a">

**Answer:** First, I'd stop using Postgres on every request. Every paid call does three writes today: reserve, settle and a usage row. At 50,000 req/s that's around 150,000 writes per second. I'd move the spend counter into Redis with an atomic Lua script and sync it to Postgres in the background. Usage records would go through a queue and be written in batches. The services are stateless, so I can simply run more replicas of them. After that, Redis becomes the next bottleneck, at six or more calls per request. So I'd cache policies and keys in memory for a few seconds and run a Redis cluster.

</div>

<p class="q"><span class="n">4.</span> Which design decision would you make differently if you started over? <span class="b must">Must-Know, 60%</span></p>

<div class="a">

**Answer:** Two things. I'd build idempotency at the data layer in the first version, with a unique key in Postgres, instead of only in Redis middleware on one route. And I'd store money as integer micro-dollars instead of floats. Both are easy to do at the start and hard to change once there's real data.

</div>

<p class="q"><span class="n">5.</span> How much of this code did you write yourself, and how did you use AI (Artificial Intelligence) tools? <span class="b must">Must-Know, 55%</span></p>

<div class="a">

**Answer:** I designed the system and made the decisions: the service split, reserve-then-settle, idempotency in front of the provider, and acknowledgement after write for jobs. I used AI tools the way I'd use a fast pair programmer, for boilerplate, first drafts of tests, and reviewing my code for edge cases. Every guarantee is backed by a test I can walk through, and I can explain any line in the repo.

</div>

<p class="q"><span class="n">6.</span> What would you remove if you had to cut the code in half? <span class="b good">Good to Know, 20%</span></p>

<div class="a">

**Answer:** I'd keep the core path, gateway to orchestrator to budget to provider, plus idempotency, because those carry the guarantees. I'd drop the background health checker, since retries plus fallback already handle a down provider, just more slowly. I'd also drop the four Redis read-through caches for keys, policies, budgets and rate limits, because Postgres handles that load at this scale. The response cache would go next. It helps cost, but nothing depends on it for correctness.

</div>

