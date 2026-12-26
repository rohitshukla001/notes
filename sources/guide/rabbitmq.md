# RabbitMQ

<div style="break-inside: avoid">

## 1. What is RabbitMQ?

**RabbitMQ** is a **message broker**, which is a server that accepts messages from producers and delivers them to consumers. A [producer](#5-producer) is a program that sends a message, and a [consumer](#6-consumer) is a program that receives it.

For example, the order service sends "order placed" to RabbitMQ and replies to the customer, and the billing service handles the message later.

**Why we need it.** One service often has work for another service but should not wait for it.

</div>

| Property | Detail |
| --- | --- |
| Speaks | AMQP (Advanced Message Queuing Protocol) 0-9-1, and MQTT (Message Queuing Telemetry Transport) and STOMP (Simple Text Oriented Messaging Protocol) through plugins |
| Written in | Erlang, which is why clustering is built in |
| Routing lives | In the broker, not in the consumer |

A protocol is the set of rules that two programs use to talk. AMQP, MQTT and STOMP are messaging protocols, and since RabbitMQ 4.0 the newer AMQP 1.0 is also built in. A plugin is an optional part that we enable. A cluster is several servers that work as one broker.

**RabbitMQ is a smart broker with simple consumers.** Routing means choosing which queue receives a message. The broker does this, from rules that the consuming side declared once. This design choice explains most of how RabbitMQ behaves.

<div style="break-inside: avoid">

## 2. RabbitMQ vs Pub/Sub

**Pub/Sub (Publish/Subscribe)** is the managed messaging service of Google Cloud. Both systems solve the same problem, but they divide the work differently.

For example, our team knows Pub/Sub, so we learn each RabbitMQ word by its Pub/Sub partner.

**Why we need it.** We often have to choose one of them for a new system.

| RabbitMQ | Pub/Sub | Is |
| --- | --- | --- |
| Exchange | Topic | Where a producer publishes |
| Queue | Subscription | Where messages wait for one consumer |
| Binding and routing key | Subscription filter | What decides who receives it |
| Prefetch | Flow control | How much one consumer holds at once |
| Dead-letter exchange | Dead-letter topic | Where a failing message ends up |

</div>

**A RabbitMQ queue and a Pub/Sub subscription are the same idea.** Messages wait in both. If several consumers share one, they compete for the messages. If each consumer has its own, every consumer gets a copy.

<div style="break-inside: avoid">

The two differ in what each one is good at.

| | RabbitMQ | Pub/Sub |
| --- | --- | --- |
| Routing | Four [exchange types](#11-exchange-types) and wildcards | A topic, and an attribute filter |
| Operations | A cluster to run, or pay someone to run | None. It is a service |
| Scale | High, with tuning | Effectively unlimited, untuned |
| Messages wait | Until acknowledged, subject to queue limits | Up to the retention period |
| Ordering | One consumer, or a consistent-hash exchange | Ordering keys |
| Protocol | AMQP, an open standard | Google's API (Application Programming Interface) |

</div>

To acknowledge a message is to tell the broker that we have handled it. The retention period is the time for which Pub/Sub keeps a message. An ordering key is a value that keeps related messages in order. A consistent-hash exchange is a plugin that sends messages with the same key to the same queue.

**Choose RabbitMQ when the routing matters most.** Exchanges and bindings are made for the case where several consumers want different parts of one stream, and rules on the server decide which part.

**Choose Pub/Sub when the volume or the operations matter most.** We do not size a cluster or watch a disk alarm, and we rarely have to plan for an upper limit, although the service does have quotas.

<div style="break-inside: avoid">

## 3. Why use RabbitMQ?

RabbitMQ sits between the program that creates work and the program that does it.

For example, the email service is restarting, so the email job waits in a queue and is sent after the restart.

**Why we need it.** A direct call fails when the receiver is slow or down.

| Problem | What RabbitMQ does |
| --- | --- |
| Work must not delay the request | Queue it and answer the caller |
| A burst arrives faster than it can be handled | The queue absorbs it |
| Work has to survive a consumer restart | Messages wait in a durable queue |
| Several services need the same event | A fanout exchange, one queue each |
| Work must be spread across workers | One queue, many consumers competing |
| Different messages go to different places | A [topic exchange](#11-exchange-types) and routing keys |

</div>

A burst is many messages that arrive in a short time. Durable means that the queue still exists after the broker restarts.

**Routing is the main strength of RabbitMQ.** Other brokers move messages, but this one also decides where they go. The rules are held on the server and not in each consumer.

<div style="break-inside: avoid">

## 4. Message broker

A **message broker** sits between applications. It takes messages from one application and delivers them to others, and neither side knows the other.

For example, we add a search service that needs new orders, and the order service does not change at all.

**Why we need it.** Without a broker, the caller depends on every receiver.

| Without a broker | With one |
| --- | --- |
| The caller must know the receiver's address | It knows an exchange name |
| The receiver must be up | The message waits |
| A burst reaches the receiver directly | The queue absorbs it |
| Adding a receiver changes the caller | Add a queue and a binding |

</div>

**The main thing a broker adds is a place where a message can wait.** The other benefits, including routing, follow from having that place.

<div style="break-inside: avoid">

## 5. Producer

A **producer** publishes a message to an [exchange](#10-exchange). An **exchange** is the part of the broker that receives a message and decides where it goes. A producer never publishes directly to a [queue](#8-queue).

For example, the order service publishes one event, and it does not know that three services read it.

**Why we need it.** The producer should not know who consumes.

```java
rabbitTemplate.convertAndSend("orders", "order.placed", event);
```

</div>

The producer gives only three arguments. They are the exchange name, the routing key and the message. The [routing key](#14-routing-key) is a text label that the exchange uses to choose queues.

**Publishing to a queue is not possible, although it looks possible.** The default exchange has the name `""`. It sends a message to the queue whose name equals the routing key. So `convertAndSend("", "billing.queue", event)` seems to address a queue, but an exchange still does the work.

**A publish succeeds even when nothing receives the message.** By default, a message that matches no binding is discarded without an error. A [binding](#13-binding-and-binding-key) is a rule that connects an exchange to a queue.

**Publisher confirms and the `mandatory` flag solve two different problems.** A publisher confirm tells the producer that the broker accepted the message. The `mandatory` flag makes the broker return a message that no queue can take. A confirm alone does not prove that a queue received it.

<div style="break-inside: avoid">

## 6. Consumer

A **consumer** takes messages from a queue and processes them. A **queue** is a named place where messages wait.

For example, the billing service charges one card for each "order placed" message.

**Why we need it.** The consumer does the real work, at its own speed.

```java
@RabbitListener(queues = "billing.queue")
public void handle(OrderPlaced event) {
    charge(event);
}
```

</div>

The broker pushes messages to the consumer. A consumer can also ask for one message at a time, but this is slow, so we use it only in small scripts.

<div style="break-inside: avoid">

**Prefetch is the main setting to watch.** It limits how many unacknowledged messages one consumer can hold at once. An [unacknowledged](#15-acknowledgement-and-rejection) message is one that the broker has sent but the consumer has not yet confirmed.

```properties
spring.rabbitmq.listener.simple.prefetch=20
```

</div>

**An unlimited prefetch is a common mistake.** The broker can then give the whole queue to the first consumer that connects, so a second consumer has nothing to do. A small number keeps the work spread over the free consumers. Spring uses 250 if we set nothing.

<div style="break-inside: avoid">

## 7. Message and its properties

A **message** is a body of bytes plus properties. The broker and the consumer can read the properties.

For example, a consumer reads `content_type`, sees `application/json` and parses the body as JSON (JavaScript Object Notation).

**Why we need it.** The properties tell how to handle the body.

| Property | Holds |
| --- | --- |
| `content_type` | How to interpret the body, such as `application/json` |
| `delivery_mode` | 1 for transient, 2 for persistent |
| `correlation_id` | Ties a reply to its request |
| `reply_to` | The queue a reply should go to |
| `headers` | Anything else, and what a headers exchange matches on |

</div>

A persistent message is written to disk, and a transient message is not meant to survive a restart. A header is a named value that travels with the message.

**Persistence needs two things, and one alone is not enough.** The queue must be declared durable, so that it survives a restart. The message must also be published with `delivery_mode: 2`, so that it is written to disk. A persistent message in a transient queue is lost with the queue.

Spring's `RabbitTemplate` sends messages as persistent by default. Since RabbitMQ 4.3, a transient queue that is not exclusive to one connection cannot be declared unless we allow it in the configuration.

<div style="break-inside: avoid">

## 8. Queue

A **queue** is a named buffer that holds messages until a consumer takes them. A buffer is a waiting area. The queue is the only part of RabbitMQ that stores messages.

For example, a sale creates a thousand orders in a minute, and billing works through the queue more slowly.

**Why we need it.** Producers and consumers work at different speeds.

| Setting | Does |
| --- | --- |
| `durable` | Survives a broker restart |
| `exclusive` | Belongs to one connection, deleted when it closes |
| `auto-delete` | Deleted when the last consumer disconnects |
| `x-message-ttl` | Messages expire after a TTL (Time To Live) |
| `x-max-length` | The queue drops or dead-letters beyond a number of messages |
| `x-dead-letter-exchange` | Where rejected and expired messages go |

</div>

To dead-letter a message is to send it to a second exchange, called the dead-letter exchange, instead of losing it.

**A queue also has a type.** A classic queue is the usual default and keeps its messages on one server. A quorum queue keeps copies on several servers of the cluster, so it can survive the loss of one server.

**Exchanges hold nothing.** If no queue is bound, a published message has nowhere to wait, so it is discarded. So the queue must exist before the message is published.

<div style="break-inside: avoid">

## 9. Queue lifecycle

A queue is created by **declaring** it, which means asking the broker to create it. Either the producer side or the consumer side can do this.

For example, a temporary reply queue is deleted when its connection closes, together with its messages.

**Why we need it.** We must know when a queue appears and disappears.

| Stage | What happens |
| --- | --- |
| Declared | Created if absent. Doing it again is harmless |
| In use | Holds messages, with consumers attached |
| Deleted | Explicitly, or by `auto-delete`, `exclusive` or `x-expires` |

</div>

The argument `x-expires` deletes a queue that nobody has used for a given time.

**Declaring the same queue with different arguments fails.** The broker rejects a second declare with another TTL or dead-letter exchange with `PRECONDITION_FAILED`, and it closes the channel. A channel is one logical session inside a connection.

**Some settings can change without a new queue.** A policy is a rule on the server that applies settings to queues by name. We can change a TTL, a dead-letter exchange or a length limit with a policy. Settings that were given in the declare itself need the queue to be deleted and created again.

<div style="break-inside: avoid">

Inside the queue, each message moves through its own states.

```text
published → ready → delivered (unacked) → acked, and removed
                                        → nacked, and requeued or dead-lettered
                                        → expired by TTL
```

| State | Means |
| --- | --- |
| Ready | Waiting for a consumer to take it |
| Unacked | Delivered, and not yet acknowledged |
| Total | Ready and unacked together |

</div>

**An unacknowledged message is still in the queue.** It is hidden from other consumers but not removed. So if a consumer dies before it acknowledges, all the messages that it held return to ready. In the management screen, we read these three numbers first.

<div style="break-inside: avoid">

## 10. Exchange

An **exchange** receives messages from producers and decides which queues get them. The type of the exchange decides how.

For example, we add a queue for fraud checks and bind it, and the producer code stays the same.

**Why we need it.** The exchange separates the producer from the queues.

</div>

The exchange is the only thing that a producer names. The consuming side declares which queues exist and which messages each queue wants. The producer never learns any of this.

<figure>
<svg viewBox="0 0 700 190" width="96%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle" font-size="12">
  <defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#5b6067"/></marker></defs>
  <g fill="#5b6067"><text x="55" y="16">Producer</text><text x="465" y="16">Queues</text><text x="630" y="16">Consumers</text></g>
  <rect x="5" y="88" width="105" height="36" rx="3" fill="#2f7d4f"/>
  <rect x="190" y="88" width="120" height="36" rx="3" fill="#1e3f5f"/>
  <g fill="#4a7db5"><rect x="405" y="26" width="120" height="34" rx="3"/><rect x="405" y="89" width="120" height="34" rx="3"/><rect x="405" y="152" width="120" height="34" rx="3"/></g>
  <g fill="#2f7d4f"><rect x="575" y="26" width="110" height="34" rx="3"/><rect x="575" y="89" width="110" height="34" rx="3"/><rect x="575" y="152" width="110" height="34" rx="3"/></g>
  <g stroke="#5b6067" fill="none"><path d="M310 106H340V43M340 106V169"/><g marker-end="url(#a)"><path d="M110 106H188"/><path d="M340 43H403"/><path d="M340 106H403"/><path d="M340 169H403"/><path d="M525 43H573"/><path d="M525 106H573"/><path d="M525 169H573"/></g></g>
  <g fill="#ffffff"><text x="57" y="110">order&#8209;service</text><text x="250" y="110">orders (topic)</text><text x="465" y="47">billing.queue</text><text x="465" y="110">audit.queue</text><text x="465" y="173">search.queue</text><text x="630" y="47">billing</text><text x="630" y="110">audit</text><text x="630" y="173">search</text></g>
  <g fill="#14181c" font-size="11"><text x="148" y="100">order.placed</text><text x="370" y="37">order.placed</text><text x="370" y="100">#</text><text x="370" y="163">order.*</text></g>
</svg>
<figcaption>The routing key is on the message, and the binding keys are on the links. The exchange compares them and copies the message to every queue that matches.</figcaption>
</figure>

**The exchange does not store the message, it copies it.** A message that matches the bindings of three queues becomes three messages, and each one is acknowledged separately. A queue gets only one copy, even when two of its own bindings match.

<div style="break-inside: avoid">

## 11. Exchange types

The **exchange type** is the matching rule. RabbitMQ has four main types, and plugins add more.

For example, an error log goes to one queue, but a new order goes to every interested service.

**Why we need it.** Different problems need different rules.

**Direct: the routing key must equal the binding key.** The binding key is the value that we give when we bind a queue.

```text
logs (direct)
  error.queue  ←  "error"
  info.queue   ←  "info"

routing key "error"  →  error.queue
routing key "warn"   →  discarded, nothing is bound to it
```

</div>

<div style="break-inside: avoid">

**Fanout: the routing key is ignored, and every bound queue gets a copy.**

```text
order-events (fanout)
  billing.queue, audit.queue, search.queue

any routing key  →  all three queues
```

</div>

<div style="break-inside: avoid">

**Topic: the routing key is made of words, and the binding key is a pattern.** Dots separate the words.

```text
orders (topic)
  eu.queue     ←  "order.*.eu"
  audit.queue  ←  "#"

routing key "order.placed.eu"  →  eu.queue and audit.queue
routing key "order.placed.us"  →  audit.queue only
```

</div>

<div style="break-inside: avoid">

**Headers: the match uses message headers, and the routing key is ignored.**

```text
binding arguments:
  x-match: all        every listed header must match; "any" needs only one
  format:  pdf
  type:    report
```

</div>

<div style="break-inside: avoid">

| Type | Use it when |
| --- | --- |
| `direct` | The category is a single fixed value |
| `fanout` | Everyone bound should get everything |
| `topic` | Consumers want different parts of the same stream |
| `headers` | Routing depends on more than one attribute |

</div>

**A topic exchange can do the work of direct and fanout.** A topic binding with no wildcard behaves like direct, and a binding of `#` behaves like fanout. A wildcard is a symbol that stands for words. Direct and fanout exist because they are faster.

<div style="break-inside: avoid">

## 12. Exchange against queue

An **exchange** routes messages, and a **queue** stores them.

For example, the queue is empty, so we check the bindings of the exchange.

**Why we need it.** We must know which part to check when a message is missing.

| | Exchange | Queue |
| --- | --- | --- |
| Stores messages | No | Yes. It is the only thing that does |
| Producers address | Yes, always | Never |
| Consumers read from | No | Yes |
| Has a type | Yes, four of them | No |
| Decides routing | Yes | No |
| Survives a restart | If declared durable | If declared durable |

</div>

**The exchange routes but stores nothing, and the queue stores but does not route.** Most questions about how RabbitMQ behaves become clear when we find which of the two is responsible.

<div style="break-inside: avoid">

## 13. Binding and binding key

A **binding** is the link between an exchange and a queue. It carries a **binding key**.

For example, the billing queue must receive placed orders, so we bind it with the key `order.placed`.

**Why we need it.** Without a binding, the exchange cannot reach the queue.

```java
BindingBuilder.bind(billingQueue)
        .to(ordersExchange)
        .with("order.placed");
```

</div>

**With no binding, the message is discarded.** An exchange with nothing bound to it accepts messages and throws them away. This is the usual reason that a message disappears with no error.

<div style="break-inside: avoid">

**A queue can have several bindings.** If we bind `billing.queue` to both `order.placed` and `order.cancelled`, both kinds of message go into that one queue.

| | Set by | Lives on | Changes |
| --- | --- | --- | --- |
| Routing key | The producer | Each message | Per message |
| Binding key | The consuming side | The binding | Rarely |

</div>

<div style="break-inside: avoid">

**Routing from an exchange to a queue has five steps.** When we name them, we can usually find where a message went.

```text
1  the producer publishes to an exchange, with a routing key
2  the exchange looks at every binding it has
3  the exchange type decides whether each binding key matches
4  every matching queue receives its own copy
5  no match at all: discarded, or returned if published as mandatory
```

</div>

**An exchange can also be bound to another exchange.** The same rules apply. We use this to route a common prefix once and then divide it further.

<div style="break-inside: avoid">

## 14. Routing key

The **routing key** is a text value that the producer attaches to the message. What the exchange does with it depends on the exchange type.

For example, the key `order.placed.eu` says that an order was placed in Europe.

**Why we need it.** It tells a topic exchange what the message is about.

</div>

<div style="break-inside: avoid">

A topic binding can use two wildcards, and they behave differently.

| Wildcard | Matches |
| --- | --- |
| `*` | Exactly one word |
| `#` | Zero or more words |

```text
routing key:  order.placed.eu

order.placed.eu    matches
order.*.eu         matches
order.#            matches
order.*            does not. The key has three words, not two
#                  matches everything
```

</div>

**The routing key belongs to the message, and the binding key belongs to the link.** The exchange compares them, but it never copies one into the other. People often mix up the two.

**We order the words from general to specific.** With `order.placed.eu`, a consumer can bind to `order.#` and get every order event. With `eu.placed.order`, the shared first word is the region and not the subject, so consumers cannot easily ask for all order events of one kind.

<div style="break-inside: avoid">

## 15. Acknowledgement and rejection

An **acknowledgement** tells the broker that a message was handled and can be removed. A **rejection** tells the broker that the handling failed.

For example, billing crashes in the middle of a charge, and the message returns to the queue.

**Why we need it.** The broker must not forget a message before the work is done.

| Call | Means | The message |
| --- | --- | --- |
| `ack` | Handled | Removed |
| `nack` with requeue true | Failed, try again | Back to ready |
| `nack` with requeue false | Failed, do not try again | Dead-lettered, or dropped |

</div>

To requeue a message is to put it back in the queue. The protocol also has `reject`, which is similar to `nack` but handles only one message at a time.

<div style="break-inside: avoid">

**Manual acknowledgement is the only safe mode for important work.**

| | Automatic | Manual |
| --- | --- | --- |
| Acknowledged | The moment it is delivered | When the code says so |
| A crash while processing | The message is lost | It returns to ready |
| Suits | Metrics, and nothing else | Everything else |

```java
@RabbitListener(queues = "billing.queue")
public void handle(OrderPlaced event) {
    charge(event);      // an exception here nacks the message
}
```

</div>

**The `AUTO` mode of Spring is not the automatic acknowledgement of AMQP.** Spring acknowledges after the method returns and sends a `nack` when it throws. The AMQP `autoAck` setting acknowledges on delivery and loses the message on a crash. The names are alike, but the behavior is the opposite.

**By default, Spring puts a failed message back in the queue.** So an exception can send the same message to the method again and again. We can set <code style="white-space: nowrap">spring.rabbitmq.listener.simple.default-requeue-rejected=false</code>, and then the failed message is dead-lettered or dropped.

**Requeueing a message that always fails can create an endless loop.** It is delivered again, fails again and returns again. To avoid this, we use `requeue=false` with a dead-letter exchange, or a [retry policy](#18-retry-mechanism) with a maximum number of attempts.

**Quorum queues have a delivery limit, but it does not cover every case.** Since RabbitMQ 4.0 the default limit is 20, and then the message is dropped or dead-lettered. Since 4.3, a requeue by `nack` does not count towards this limit, although a requeue by `reject` does. A classic queue has no such limit.

**A consumer that never acknowledges stops receiving work without any error.** Unacknowledged messages count against the prefetch limit, so at that limit the broker sends nothing more. The consumer looks connected and idle while the queue grows.

The broker also has a delivery timeout, which is 30 minutes by default. After it, the broker takes the message back and stops that consumer or closes its channel. Since RabbitMQ 4.3, only quorum queues apply this timeout.

<div style="break-inside: avoid">

## 16. Message delivery semantics

**Delivery semantics** describe how many times a message can reach a consumer.

For example, the card is charged, the acknowledgement is lost, and the same message arrives again.

**Why we need it.** Our code must be ready for what the broker really does.

| Guarantee | Means | How it is reached |
| --- | --- | --- |
| At most once | Never duplicated, and can be lost | Automatic acknowledgement |
| At least once | Never lost, and can be duplicated | Manual acknowledgement, durable, persistent |
| Exactly once | Delivered precisely once | The broker does not offer it |

</div>

**RabbitMQ gives at-least-once delivery, and that is what we should say.** An acknowledgement can be lost after the work is done. The broker cannot tell this apart from a consumer that died before the work, so it delivers the message again.

<div style="break-inside: avoid">

Not losing a message and not repeating its effect are two different jobs, on two different sides.

| To not lose it | To not repeat its effect |
| --- | --- |
| A durable queue | An idempotent consumer |
| `delivery_mode: 2` on the message | Recording what has been handled |
| Manual acknowledgement | A unique constraint on the business key |
| Publisher confirms | — |

</div>

Idempotent means that doing the same work twice has the same result as doing it once. A business key is a value that identifies the real thing, such as an order number.

**Publisher confirms protect the step before the queue.** Without them, the broker can restart before it has saved the message. The producer then believes that the message was sent, and nothing on the consumer side can recover it.

**The `redelivered` flag is a hint and not proof.** If it is not set, the message has not been seen by a consumer before. If it is set, a consumer may have seen it, but perhaps the message never reached our code. So the flag must never be our only protection against duplicate work.

<div style="break-inside: avoid">

## 17. Consumer concurrency

**Concurrency** means that a consumer handles several messages at the same time. Two settings work together here, the number of threads and the prefetch.

For example, each charge takes a second, so five threads can handle about five charges in a second.

**Why we need it.** One thread may be too slow for the incoming work.

```properties
spring.rabbitmq.listener.simple.concurrency=5
spring.rabbitmq.listener.simple.max-concurrency=20
spring.rabbitmq.listener.simple.prefetch=10
```

</div>

| Setting | Controls |
| --- | --- |
| `concurrency` | Threads started for this listener |
| `max-concurrency` | The most threads it may grow to under load |
| `prefetch` | Unacknowledged messages held per thread |

**The number of messages in progress is concurrency multiplied by prefetch.** Five threads with a prefetch of ten hold fifty messages in one instance, and ten such instances hold five hundred. This number decides memory use and the load on other systems, but people often do not calculate it.

**Each consumer thread gets its own channel, and channels are not safe to share.** If two threads share one, the protocol data gets mixed, and confusing errors appear much later. Spring handles this for us, but hand-written consumers often do not.

**We cannot have both full concurrency and strict order.** One queue with one consumer processes in order. With more threads, messages finish in any order. Where order matters, we use a single consumer, or a consistent-hash exchange that sends related messages to the same single-threaded queue.

<div style="break-inside: avoid">

## 18. Retry mechanism

A **retry** is another attempt after a failure. There are three ways to retry, and they are not equally good.

For example, the payment service is down for ten seconds, and a later attempt succeeds.

**Why we need it.** Many failures pass after a short time.

**Local retry repeats the method inside the application.** Nothing returns to the broker, so it is fast and simple.

```properties
spring.rabbitmq.listener.simple.retry.enabled=true
spring.rabbitmq.listener.simple.retry.max-attempts=3
spring.rabbitmq.listener.simple.retry.initial-interval=1000
spring.rabbitmq.listener.simple.retry.multiplier=2
```

</div>

The values mean three attempts, a first wait of 1000 milliseconds and a wait that doubles each time. These are the names in Spring Boot 3. Spring Boot 4 has `max-retries` in place of `max-attempts`, and it counts the retries after the first attempt.

**Local retry holds the thread while it waits.** A crash loses the attempt count, but the unacknowledged message returns to the queue. So it suits short failures and not a long outage. When all attempts fail, Spring Boot rejects the message without requeueing it.

**Requeueing sends the message back to the broker with no delay.** RabbitMQ puts it at its old position if possible, so it is often delivered and fails again at once. On its own, this is not a good choice.

<div style="break-inside: avoid">

**A delayed retry queue is the usual pattern.** It is built from a dead-letter exchange and a message TTL, and the two queues point at each other.

```text
work.queue    x-dead-letter-exchange: retry.exchange
retry.queue   x-message-ttl:          30000
              x-dead-letter-exchange: work.exchange
```

</div>

A rejected message is dead-lettered into `retry.queue`. No consumer reads that queue, so the message waits for the TTL and expires. Then it is dead-lettered back to `work.exchange`, which delivers it to the work queue again, thirty seconds later.

| Approach | Delay | Survives a crash | Complexity |
| --- | --- | --- | --- |
| Local retry | In process | No | Low |
| Requeue | None | Yes | Low, and usually wrong |
| TTL and dead-letter | Whatever the TTL is | Yes | Moderate |
| Delayed message plugin | Per message | Yes | Moderate |

**We should not choose the delayed message plugin for new work.** The RabbitMQ team no longer maintains it, and its repository was archived in September 2026. Since RabbitMQ 4.3, quorum queues can delay a returned message by themselves.

**The `x-death` header counts the attempts.** RabbitMQ records each dead-lettering there with a count. The consumer can read it and move a message past some limit to a parking queue, instead of retrying forever. A parking queue is a queue that holds failed messages for a person to check.

**Someone has to look at the parking queue.** A message that failed every attempt needs a person. So an alert when that queue is not empty is a part of the design.

<div style="break-inside: avoid">

## 19. Virtual host

A **virtual host**, or **vhost**, is a separate space for names inside one broker. It has its own exchanges, queues, bindings and permissions.

For example, the test and staging copies of our app both use a queue called `orders`.

**Why we need it.** Several applications or teams can share one broker without name clashes.

```text
/                the default vhost
/staging         its own exchanges and queues, same server
```

</div>

**Names do not clash across vhosts.** Two vhosts can each hold a queue called `orders`, and the two queues are not related. Users are different, because they belong to the whole broker, and we grant each user permissions in each vhost.

**A vhost separates administration and not performance.** All vhosts share the memory, disk and Erlang processes of the broker, so a queue that grows without control in one vhost affects the others. To separate important environments, we use separate brokers.

<div style="break-inside: avoid">

## 20. RabbitMQ vs a REST API

A **REST (Representational State Transfer) API** is a direct call over HTTP (HyperText Transfer Protocol), where the caller waits for the answer.

For example, we check a password with a REST call, but we send the welcome email through RabbitMQ.

**Why we need it.** We must choose between a call and a message.

| | REST API | RabbitMQ |
| --- | --- | --- |
| The caller blocks | Until the response arrives | Only until the broker accepts |
| Knows the receiver | By address | Not at all. It knows an exchange |
| Receivers per call | One | However many queues are bound |
| The receiver is down | An error, immediately | Nothing happens. It stays queued |
| Failure handling | The caller retries | The broker redelivers |

</div>

**REST is right when the next line of code uses the result.** A queue there only adds a new way to wait for something that HTTP already returns.

**RabbitMQ is right when the work can happen after the reply.** Charging a card, writing an audit record and updating a search index are all things that the customer should not wait for.

**A reply through the broker is possible, but it usually shows that we wanted REST.** The `reply_to` and `correlation_id` properties support it. However, it adds a queue, a matching id and a timeout to work that an HTTP call does in one line.

<div style="break-inside: avoid">

## The pieces together

| Piece | What it is |
| --- | --- |
| Producer | Publishes to an exchange, never to a queue |
| Exchange | Decides which queues receive a copy |
| Binding | The link, carrying a binding key |
| Routing key | On the message, compared against binding keys |
| Queue | The only thing that stores messages |
| Consumer | Takes from a queue and acknowledges |
| Prefetch | Why work is shared, or is not |
| Ready and unacked | Where a message is before it is finished |
| `ack` and `nack` | Removed, requeued, or dead-lettered |
| Exchange type | Exact, everything, pattern, or headers |
| At least once | What the broker promises, and what it does not |
| concurrency × prefetch | How many messages one instance really holds |
| TTL and dead-letter | How a delayed retry is built |
| `delivery_mode` and `durable` | Both needed for a message to survive a restart |
| Vhost | Separates names, but not performance |
| Queue count | Which of the two patterns is actually in use |

</div>

For example, an order is placed. The order service publishes once to the `orders` topic exchange with the routing key `order.placed`, and replies to the customer. Three queues are bound with `order.placed`, `#` and `order.*`, so all three get a copy.

The billing, audit and search services each handle their own copy. The search service is restarting for a deployment, so its queue grows for a minute and then empties. Billing runs three instances on one queue with a prefetch of twenty, so they share the work.

A message that keeps failing is dead-lettered after three attempts, and someone gets an alert about the dead-letter queue.

**The producer knows an exchange and nothing else.** The bindings answer every question about who receives what, and the consuming side owns the bindings. For practice, we declare a topic exchange with three queues, publish one message and check the count in each queue.
