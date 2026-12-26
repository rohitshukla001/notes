# Pub/Sub

<div style="break-inside: avoid">

## 1. What is Pub/Sub?

**Pub/Sub (Publish/Subscribe)** is a messaging pattern in which a sender publishes a message to a [topic](#5-topic), and the messaging system delivers it to every [subscriber](#4-subscriber) that registered an interest. A **topic** is a named channel. Google Cloud Pub/Sub is a managed service for this pattern.

For example, an order is placed, and billing, audit and search all need to know, but the order service should not call each one.

**Why we need it.** One event often matters to several services.

</div>

The sender and the receiver never refer to each other. The topic stands between them, and this is the main idea of the pattern.

<figure>
<svg viewBox="0 0 700 190" width="96%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle" font-size="12">
  <defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#5b6067"/></marker></defs>
  <g fill="#5b6067"><text x="55" y="16">Publisher</text><text x="465" y="16">Subscriptions</text><text x="630" y="16">Subscribers</text></g>
  <rect x="5" y="88" width="105" height="36" rx="3" fill="#2f7d4f"/>
  <rect x="190" y="88" width="120" height="36" rx="3" fill="#1e3f5f"/>
  <g fill="#4a7db5"><rect x="405" y="26" width="120" height="34" rx="3"/><rect x="405" y="89" width="120" height="34" rx="3"/><rect x="405" y="152" width="120" height="34" rx="3"/></g>
  <g fill="#2f7d4f"><rect x="575" y="26" width="110" height="34" rx="3"/><rect x="575" y="89" width="110" height="34" rx="3"/><rect x="575" y="152" width="110" height="34" rx="3"/></g>
  <g stroke="#5b6067" fill="none"><path d="M310 106H340V43M340 106V169"/><g marker-end="url(#a)"><path d="M110 106H188"/><path d="M340 43H403"/><path d="M340 106H403"/><path d="M340 169H403"/><path d="M525 43H573"/><path d="M525 106H573"/><path d="M525 169H573"/></g></g>
  <g fill="#ffffff"><text x="57" y="110">order&#8209;service</text><text x="250" y="110">topic: orders</text><text x="465" y="47">billing&#8209;sub</text><text x="465" y="110">audit&#8209;sub</text><text x="465" y="173">search&#8209;sub</text><text x="630" y="47">billing</text><text x="630" y="110">audit</text><text x="630" y="173">search</text></g>
  <g fill="#14181c" font-size="11"><text x="148" y="100">publish</text></g>
</svg>
<figcaption>One published message goes to each subscription. Adding a fourth subscriber changes nothing about the publisher.</figcaption>
</figure>

<div style="break-inside: avoid">

## 2. Why use Pub/Sub?

Pub/Sub puts a store for messages between the service that creates work and the services that do it.

For example, the search service is down for a minute, and its messages wait until it is back.

**Why we need it.** A direct call ties the two services together.

| Problem | What Pub/Sub does |
| --- | --- |
| A slow consumer delays the caller | The publisher returns as soon as the message is stored |
| Adding a consumer means changing the producer | Add a subscription. The producer is untouched |
| A consumer being down loses the work | Messages are kept until they are [acknowledged](#12-acknowledgement-and-the-ack-deadline) |
| A traffic spike is more than a service can handle | The backlog absorbs it and the consumer catches up |
| Services know too much about each other | They share a message format and nothing else |

</div>

A consumer is a service that receives and handles messages. The backlog is the set of messages that are still waiting.

**The cost is that the answer arrives later, or not at all.** A REST (Representational State Transfer) call returns a result, but publishing returns only the fact that the message was accepted. If we need a reply, we need a second mechanism.

<div style="break-inside: avoid">

## 3. Publisher

The **publisher** is the service that sends a message to a topic. It does not know who receives the message, or whether anyone does.

For example, the order service publishes "order placed" and replies to the customer.

**Why we need it.** The publisher reports facts and does not manage consumers.

```java
Publisher publisher = Publisher.newBuilder(
        TopicName.of(projectId, "orders")).build();

PubsubMessage message = PubsubMessage.newBuilder()
        .setData(ByteString.copyFromUtf8(json))
        .putAttributes("eventType", "order.placed")
        .build();

ApiFuture<String> messageId = publisher.publish(message);
```

</div>

The attribute `eventType` is extra information that travels with the message. A future is an object that will hold the result later.

**Publishing is fast because it does not wait for consumers.** The `publish` call returns a future at once. The future completes when Pub/Sub has stored the message, and this says nothing about whether any consumer has processed it.

<div style="break-inside: avoid">

## 4. Subscriber

The **subscriber** is the service that receives messages from a [subscription](#6-subscription) and processes them. A **subscription** is one consumer's stream of messages from a topic.

For example, the billing service reads each order and charges the card.

**Why we need it.** The subscriber does the real work, at its own speed.

```java
MessageReceiver receiver = (message, consumer) -> {
    process(message.getData().toStringUtf8());
    consumer.ack();
};

Subscriber subscriber = Subscriber.newBuilder(
        ProjectSubscriptionName.of(projectId, "billing-sub"), receiver).build();
subscriber.startAsync().awaitRunning();
```

</div>

This example is a pull subscriber, which asks Pub/Sub for messages. With a [push subscription](#9-push-against-pull-subscriptions), Pub/Sub sends each message to the service instead. To acknowledge a message is to tell Pub/Sub that we have handled it.

<div style="break-inside: avoid">

## 5. Topic

A **topic** is the named channel that a publisher sends to. The publisher does not see who is listening.

For example, all services that care about orders attach a subscription to the `orders` topic.

**Why we need it.** The topic is the one name that both sides agree on.

</div>

**A topic with no subscriptions loses messages by default.** Nothing is stored for a consumer that does not exist yet, so we create the subscription before the first message is published. A topic can also be set to retain messages, but this is off by default.

<div style="break-inside: avoid">

## 6. Subscription

A **subscription** is a named stream of messages from one topic to one consuming application.

For example, search is one hour behind, but billing has already handled every message.

**Why we need it.** Each consumer needs its own progress.

Each subscription keeps its own state, so the subscriptions are independent of each other.

| A subscription holds | Which means |
| --- | --- |
| Its own backlog | Messages waiting for this consumer only |
| Its own acknowledgement state | What this consumer has finished |
| Its own configuration | Deadline, retention, filter, [dead-letter topic](#14-what-is-a-dead-letter-topic-and-why-use-it) |

</div>

**The consuming side creates the subscription.** The team that wants the messages creates it on another team's topic. The publisher is not involved and is not informed.

<div style="break-inside: avoid">

## 7. Topic against subscription

A **topic** receives messages, and a **subscription** delivers them.

For example, three billing instances share one subscription, so each order is billed by only one of them.

**Why we need it.** The number of subscriptions decides who gets each message.

| | Topic | Subscription |
| --- | --- | --- |
| Is | Where messages are published | Where messages are delivered from |
| Created by | The producing side | Each consuming side |
| Stores messages | Not by default, it forwards | Yes, until acknowledged |
| Knows about | Nothing downstream | Exactly one topic |
| How many | One per kind of event | One per interested consumer |

</div>

An instance is one running copy of a service. Two rules follow from this table, and they explain every Pub/Sub layout.

**One topic with many subscriptions is fan-out.** Each subscription receives its own copy of every message, with its own backlog and acknowledgements. A consumer that is down or slow does not affect the others.

<div style="break-inside: avoid">

**One subscription with many instances is load sharing.** Each message goes to one instance at a time, so more instances handle more messages without repeating the work.

```text
orders (topic)
 ├── billing-sub ──→ billing,  3 instances     each message handled once
 ├── audit-sub   ──→ audit,    1 instance      each message handled once
 └── search-sub  ──→ search,   2 instances     each message handled once
```

</div>

One publish leads to three deliveries here, not six. The number of instances never multiplies anything. A message is handled more than once only when it is delivered again after a problem.

**A common mistake is to set this up the other way round.** If each billing instance has its own subscription, all three process every message, so every card is charged three times.

<div style="break-inside: avoid">

## 8. Subscription lifecycle

Two settings decide the **subscription lifecycle**, which is how long a subscription and its messages live. Both can delete data when we do not watch them.

For example, a consumer is stopped for ten days with the default settings, and it misses the oldest three days of messages.

**Why we need it.** We must know when messages are lost for good.

| Setting | Controls | Usual default |
| --- | --- | --- |
| Message retention | How long unacknowledged messages are kept | 7 days |
| Subscription expiration | How long an unused subscription survives | 31 days |

</div>

**Message retention limits how long a consumer can be down.** Messages wait until they are acknowledged or until retention ends, and then they are gone. A consumer that was away longer finds a gap, and nothing records what it missed.

**Subscription expiration removes the subscription itself.** A subscription that has no subscriber activity for this period is deleted, together with its backlog. This can happen to a subscription that was created for a service that was never finished.

**We can extend both, but we should not depend on them.** Retention can be raised to 31 days, and expiration can be set to never. However, a backlog that is days old already shows a problem, so the answer to a long outage is to fix the consumer.

**Replay needs one extra setting.** The `seek` operation moves a subscription back to a time, so that we receive messages again. For messages that were already acknowledged, the subscription must retain acknowledged messages, or the topic must retain messages.

<div style="break-inside: avoid">

## 9. Push against pull subscriptions

A subscription delivers messages by **pull** or by **push**. We choose when we create the subscription.

For example, a service that runs all day pulls messages, but a Cloud Run service is started by a push.

**Why we need it.** The choice depends on where our code runs.

| | Pull | Push |
| --- | --- | --- |
| Who starts | The subscriber asks | Pub/Sub sends an HTTP (HyperText Transfer Protocol) request |
| Acknowledgement | An explicit `ack()` call | The HTTP status code |
| Needs | An outbound connection only | A public HTTPS (HyperText Transfer Protocol Secure) endpoint |
| Flow control | The subscriber sets its own limits | Pub/Sub adjusts the rate |
| Throughput | High | Lower |
| Suits | Long-running services | Cloud Run, Cloud Functions, webhooks |

</div>

Flow control means limiting how fast messages arrive. A webhook is an HTTP address that another system calls when something happens.

<div style="break-inside: avoid">

**In a push subscription, the status code is the acknowledgement.** There is no `ack()` call. The codes 102, 200, 201, 202 and 204 mean that the message is done, and any other code means that Pub/Sub sends it again.

```json
{
  "message": {
    "data": "eyJvcmRlcklkIjo0MX0=",
    "messageId": "2070443601311540",
    "attributes": { "eventType": "order.placed" }
  },
  "subscription": "projects/acme/subscriptions/billing-sub"
}
```

</div>

<div style="break-inside: avoid">

```java
@PostMapping("/pubsub/orders")
public ResponseEntity<Void> receive(@RequestBody PushEnvelope envelope) {
    charge(envelope.decodedData());
    return ResponseEntity.ok().build();   // this is the acknowledgement
}
```

</div>

The data in this envelope is base64, which is a way to write bytes as text. People often forget to decode it the first time.

**Push needs an endpoint that Google can reach.** It must be a publicly addressable HTTPS address with a valid certificate. Pull only needs an outbound connection, so it works from a private network too.

**Pull scales better because the subscriber sets the speed.** It asks only for what it can handle. With push, Pub/Sub chooses the rate and slows down when the endpoint returns errors, so we learn about a slow consumer through its failures.

**Push is the right choice for serverless.** Serverless means that the platform starts our code only when there is work. No process is running to keep a connection open, so an HTTP request that also starts the container is what we need.

<div style="break-inside: avoid">

## 10. Message and its attributes

A **message** is the unit of data. It has a payload of bytes, plus attributes, an id and a publish time.

For example, an order message carries the order as JSON (JavaScript Object Notation) and has `eventType` as an attribute.

**Why we need it.** Consumers need the data and also facts about it.

```json
{
  "orderId": 41,
  "customerId": 9012,
  "amount": 250.00
}
```

| Part | Holds |
| --- | --- |
| Data | The payload, as bytes. Usually JSON |
| Attributes | Key-value metadata, such as `eventType` |
| Message id | Assigned by Pub/Sub, unique per message |
| Publish time | When Pub/Sub accepted it |
| Ordering key | Optional. Messages with the same key keep their order |

</div>

**Attributes let a subscription filter.** A consumer that only wants `eventType=order.cancelled` never receives the rest. A filter cannot use the data, and it cannot be changed after the subscription is created.

**We keep messages small.** When the payload would be large, we publish the id and let the consumer fetch the record. A message tells that something happened, and it is not a way to move large data.

<div style="break-inside: avoid">

## 11. Message ordering

**Message ordering** means that messages arrive in the same sequence in which they were published. Pub/Sub does not promise this by default.

For example, "order cancelled" must not be handled before "order placed". However, without ordering, two messages sent a millisecond apart can arrive in either order.

**Why we need it.** Some events make sense only in sequence.

**An ordering key is how we ask for order.** Messages with the same key are delivered in publish order. The Java client library runs our handler for one key one message at a time.

```java
Publisher publisher = Publisher.newBuilder(topicName)
        .setEnableMessageOrdering(true)
        .build();

PubsubMessage message = PubsubMessage.newBuilder()
        .setData(ByteString.copyFromUtf8(json))
        .setOrderingKey("order-41")
        .build();
```

</div>

The subscription must also have ordering turned on, and this cannot be changed after it is created. All messages with one key must be published in the same region. Publishing on one key is limited to 1 MBps (megabyte per second).

| | Without an ordering key | With one |
| --- | --- | --- |
| Delivery order | Any | Publish order, within the key |
| Scope | — | Per key, never global |
| Parallelism | Full | One message at a time per key |
| A failed message | Blocks nothing | Blocks later messages with that key |

**The blocking often surprises people.** If a message for `order-41` fails, every later message for `order-41` waits behind it. When it is delivered again, the later ones are delivered again too, even if we had acknowledged them.

A poison message is a message that fails every time. It stops the stream of its key until it succeeds or is [dead-lettered](#14-what-is-a-dead-letter-topic-and-why-use-it), and order might not be kept in the dead-letter topic.

**We prefer a design that does not need order.** We put a version or a time in the message and ignore anything older than what we have applied. This gives the same result without the cost. Ordering keys are for cases where that is not possible.

<div style="break-inside: avoid">

## 12. Acknowledgement and the ack deadline

An **acknowledgement** tells Pub/Sub that a message was processed and can be dropped. A **negative acknowledgement**, `nack`, says that the processing failed.

For example, a service crashes while it charges a card, and the message is delivered again.

**Why we need it.** Pub/Sub must not forget a message before the work is done.

```java
consumer.ack();    // done, do not send it again
consumer.nack();   // failed, send it again now
```

</div>

A `nack` asks for the message again. With the default retry policy it comes back at once, and with [backoff](#13-retry-and-redelivery) it waits first.

<div style="break-inside: avoid">

**We acknowledge after successful processing and never on receipt.** If we acknowledge when the message arrives, a crash halfway through loses the work, because Pub/Sub already believes that it is finished.

```java
MessageReceiver receiver = (message, consumer) -> {
    try {
        charge(message);        // do the work first
        consumer.ack();         // then say it is done
    } catch (Exception e) {
        consumer.nack();        // ask for it again
    }
};
```

</div>

<div style="break-inside: avoid">

**The acknowledgement deadline is how long Pub/Sub waits.** It starts when the message is delivered. If no acknowledgement arrives in that time, the message is sent again.

| | Typical value |
| --- | --- |
| Default deadline | 10 seconds |
| Maximum | 600 seconds |
| Extended while working | The client library does it automatically |

</div>

The Java client library keeps extending the deadline while our handler runs, for up to 60 minutes by default. So a slow handler does not normally cause redelivery. A process that stops responding does.

<div style="break-inside: avoid">

## 13. Retry and redelivery

**Redelivery** means that Pub/Sub sends a message again. It does this whenever it has not been told that the message is finished.

For example, the card is charged, the network drops the acknowledgement and the message arrives a second time.

**Why we need it.** We must know why the same message can come back.

**Acknowledgement failure means that the work succeeded, but the acknowledgement did not arrive.** The consumer crashed after acting, the network dropped the reply, or the deadline passed just before it was sent.

**Processing failure means that the work did not succeed.** The handler threw an exception, or it called `nack` on purpose.

| Cause | Kind | Was the work done? |
| --- | --- | --- |
| The deadline passed | Either | Possibly |
| `nack` | Processing | No |
| The consumer crashed mid-handler | Processing | Partly |
| The consumer crashed after the work | Acknowledgement | Yes |
| The network dropped the acknowledgement | Acknowledgement | Yes |

</div>

**The consumer cannot tell which of these happened.** A redelivered message looks the same in every case, so the consumer must be [safe to run twice](#17-what-is-idempotency-and-why-do-pub-sub-consumers-need-it).

<div style="break-inside: avoid">

**A retry policy decides how long Pub/Sub waits before it tries again.** The default is to deliver again at once. The other choice is exponential backoff, where the wait grows after each failure.

| Setting | Means | Usual default |
| --- | --- | --- |
| Minimum backoff | The wait before the first retry | 10 seconds |
| Maximum backoff | The largest value that the wait grows to | 600 seconds |

</div>

<div style="break-inside: avoid">

**The wait grows from the minimum toward the maximum.** A simple picture is that it doubles each time.

```text
attempt 1    wait 10s
attempt 2    wait 20s
attempt 3    wait 40s
attempt 4    wait 80s
...          doubling until the maximum, then holding there
```

</div>

These exact steps are only an illustration. The documentation says that more time is added after each failure, up to the maximum, and does not promise doubling.

**Backoff protects the systems that the consumer depends on.** If the database is down and a message is retried at once forever, the database stays busy. A longer wait each time gives it time to recover.

<div style="break-inside: avoid">

## 14. What is a dead-letter topic, and why use it?

A **dead-letter topic** is a separate topic that receives a message after a set number of failed delivery attempts.

For example, an order message has a broken field, so every attempt throws the same error.

**Why we need it.** Some messages can never succeed.

We configure it on the subscription with two values, the topic to send to and the number of attempts to allow. The default is 5 attempts, and we can choose from 5 to 100. Pub/Sub counts them on a best-effort basis, so the number is approximate.

| Why it is used | Detail |
| --- | --- |
| Stops infinite retries | The message leaves the subscription after N attempts |
| Keeps the message | It is moved aside rather than dropped |
| Keeps the rest moving | One bad message stops blocking the ordering key |
| Gives somewhere to alert | A non-empty dead-letter backlog needs a person |

</div>

**Without a dead-letter topic, a bad message keeps coming back.** It is retried until the retention period ends, and then it is lost. During that time it uses a part of the consumer's capacity.

The moved message has attributes that name the subscription that stopped trying and count the attempts, which usually helps us to start the investigation. The Pub/Sub service account also needs permission to publish to the dead-letter topic.

**A dead-letter topic needs its own subscription.** A topic with no subscriptions loses messages by default. The common mistake is to configure the dead-letter topic, feel safe and throw away every failed message without knowing it.

**We alert on its backlog and not on its rate.** Retrying could not fix any message that arrives there, so a useful alert fires when the count is above zero.

<div style="break-inside: avoid">

## 15. Concurrency and parallel message processing

**Concurrency** means that a subscriber handles many messages at the same time and not one after another. There are two independent ways to get it.

For example, eight threads in each of ten instances process eighty messages at once.

**Why we need it.** One thread may be too slow for the traffic.

| Way | Adds parallelism by |
| --- | --- |
| More instances | Running more copies of the service on one subscription |
| More threads per instance | Running the handler on many threads inside one process |

</div>

<div style="break-inside: avoid">

```java
Subscriber subscriber = Subscriber.newBuilder(subscription, receiver)
        .setParallelPullCount(2)
        .setExecutorProvider(InstantiatingExecutorProvider.newBuilder()
                .setExecutorThreadCount(8)
                .build())
        .setFlowControlSettings(FlowControlSettings.newBuilder()
                .setMaxOutstandingElementCount(1_000L)
                .build())
        .build();
```

| Setting | Controls |
| --- | --- |
| Executor thread count | How many messages one instance handles at once |
| Max outstanding elements | How many delivered but unacknowledged messages it holds |
| Max outstanding bytes | The same limit, measured in memory |
| Parallel pull count | How many streaming connections it opens |

</div>

**The handler runs on many threads, so it must be thread-safe.** Thread-safe code works correctly when several threads run it together. Data that is shared and changed in a receiver is a bug that appears only under load.

**Flow control stops a backlog from filling the memory.** The Java client by default holds up to 1,000 messages or 100 MB. With large messages or slow work this can still be too much, so we set our own limits. Otherwise the process can be killed.

**Concurrency multiplies the load on other systems.** Eighty handlers can mean eighty database connections at once, and the connection pool is usually much smaller. So the database often fails before the consumer does.

**A busy consumer can create a loop of more work.** When all threads are busy, messages wait, their deadlines can pass and they are delivered again. We prevent this with flow control limits that are below what the other systems can take.

<div style="break-inside: avoid">

## 16. Message ordering with concurrency

Ordering asks for one message after another, and concurrency asks for many at once. Pub/Sub joins the two by working one key at a time.

For example, with one key per order, thousands of orders are processed in parallel.

**Why we need it.** The key decides how fast we can go.

| Situation | What happens |
| --- | --- |
| No ordering key | Full parallelism, any order |
| One key, many messages | Serial. One at a time, in publish order |
| Many keys | Parallel across keys, serial within each |
| More threads than keys | The extra threads sit idle |

</div>

<div style="break-inside: avoid">

**The number of different keys limits parallelism, not the thread count.** So the ordering key is a choice about speed as much as about correct results.

```text
key = orderId        thousands of keys    near-full parallelism
key = customerId     hundreds of keys     good, if per-customer order is enough
key = region         five keys            five messages at a time, whatever the
                                          thread count
key = a constant     one key              fully serial. The system is now
                                          single-threaded
```

</div>

**We choose the smallest group that is still correct.** If events for one order must be applied in order, the key is the order id. A wider key makes work serial when it never needed to be.

**A failing message blocks only its own key.** With one key per order, a poison message stops one order while all other orders continue. With a wide key such as the region, one bad message stops a whole region.

<div style="break-inside: avoid">

## 17. What is idempotency, and why do Pub/Sub consumers need it?

An **idempotent** operation produces the same result whether it runs once or many times.

For example, the acknowledgement is lost, the message comes back and the card must not be charged again.

**Why we need it.** Pub/Sub delivers at least once by default.

```text
charge the card for order 41         not idempotent, twice means charged twice
set order 41's status to CHARGED     idempotent, twice means the same
```

</div>

**A message can arrive twice even when nobody made a mistake.** The work succeeded and the acknowledgement was lost, the deadline passed while the handler was still running, or the consumer crashed after acting. With much traffic, duplicates will happen.

**Exactly-once delivery exists, but it does not remove this need.** It is available for pull subscriptions within one region. A publisher that retries can still create two messages with the same meaning.

<div style="break-inside: avoid">

**An idempotency key is the value that identifies the unit of work.** We recognize a repeat because we have seen that key before.

| Key | Good for |
| --- | --- |
| The Pub/Sub message id | Catching a redelivery of the same message |
| A business key, such as the order id | Also catching the same event published twice |

</div>

The business key is the stronger choice. A publisher that retries produces two messages with different ids and the same meaning, and only a business key finds this.

<div style="break-inside: avoid">

```java
@Transactional
public void handle(OrderPlaced event) {
    if (processed.existsById(event.orderId())) {
        return;
    }
    charges.save(new Charge(event.orderId(), event.amount()));
    processed.save(new ProcessedOrder(event.orderId()));
}
```

</div>

**The check and the work must be in one transaction.** A transaction is a group of database changes that all happen or none happen. If they are written separately, a crash between them leaves the work done and the key missing.

**A unique constraint is stronger than a check.** The database then rejects the second insert. This closes the gap where two instances check at the same moment and both find nothing, which the code with read and then write still has.

<div style="break-inside: avoid">

## 18. Pub/Sub vs REST API

A **REST API (Application Programming Interface)** is a direct call over HTTP, where the caller waits for the answer. The two do not compete, and most systems use both.

For example, we read a customer with a REST call, but we publish "order placed" to Pub/Sub.

**Why we need it.** We must choose for each interaction.

| | REST API | Pub/Sub |
| --- | --- | --- |
| Caller waits | Yes, for the response | No. There is no response |
| Knows the receiver | Yes, by address | No |
| Receivers per call | One | Every subscription |
| If the receiver is down | The call fails | The message waits |
| Adding a receiver | Change the caller | Add a subscription |

</div>

**We use REST when we need the answer to continue.** Reading a customer, checking a balance or validating a request are examples.

**We use Pub/Sub when the work can happen afterwards.** An order was placed, and billing, audit and search all need to know. None of them changes the reply that the customer is waiting for.

<div style="break-inside: avoid">

## 19. Synchronous vs asynchronous communication

In **synchronous communication** the caller waits for the response. In **asynchronous communication** it sends a message and continues.

For example, a chain of five services that are each up 99.9% of the time is up only 99.5% of the time.

**Why we need it.** Waiting ties services to each other.

| | Synchronous | Asynchronous |
| --- | --- | --- |
| The caller | Waits for the response | Continues immediately |
| Failure appears | At once, to the caller | Later, to the consumer |
| Availability | The caller is down if the callee is | Independent |
| Latency | The sum of every call in the chain | The first step only |
| Debugging | A stack trace | Correlating across services |

</div>

Availability is the share of time in which a system works. Latency is the time that a request takes. A stack trace is the list of method calls that led to an error.

**Synchronous calls join the availability of services.** All of them must be up at the same moment. When we make one step asynchronous, it no longer counts in that calculation.

**The cost is that data is not consistent at once.** After the order is published, the order exists for a short time before the search index knows about it. The product must accept this delay, and not only the design.

<div style="break-inside: avoid">

## 20. Point-to-point vs publish-subscribe

In **point-to-point messaging** each message is handled by one consumer. In **publish-subscribe** every subscriber gets it.

For example, image resizing is shared between workers, but a placed order is announced to all services.

**Why we need it.** We must know whether we are sharing work or announcing an event.

| | Point-to-point | Publish-subscribe |
| --- | --- | --- |
| Also called | A queue | A topic |
| Each message goes to | Exactly one consumer | Every subscriber |
| Purpose | Sharing out work | Announcing that something happened |
| Adding a consumer | The work is split further | The message is delivered again |
| Example | Resize these images | An order was placed |

</div>

**Pub/Sub does both, and the subscription decides which one.** Many instances on one subscription is point-to-point, because they share the messages. Many subscriptions on one topic is publish-subscribe, because each gets a copy.

<div style="break-inside: avoid">

## The pieces together

| Piece | What it is |
| --- | --- |
| Topic | Where messages are published |
| Subscription | A stream of copies, one per interested consumer |
| Publisher | Sends, and does not know who receives |
| Subscriber | Receives from a subscription and processes |
| Message | Payload, attributes, id and timestamp |
| Acknowledgement | Proof it was handled, or it comes back |
| At least once | Why consumers must be idempotent |
| Ack deadline | How long before it comes back |
| Ordering key | How order is asked for, and what it costs |
| Backoff | Why a failing consumer does not overload its database |
| Push or pull | Who starts the delivery, and what acknowledges it |
| Flow control | Why a backlog does not become an out-of-memory error |
| Retention | How long a consumer may be down |
| Idempotency key | How a repeat is recognized |
| Dead-letter topic | Where a message that always fails ends up |

</div>

For example, an order is placed. The order service writes it to its database, publishes one message to the `orders` topic and replies to the customer. Three subscriptions each get a copy, so billing charges the card, audit records the event and search updates its index.

The search service is being deployed again, so its messages wait in the backlog until it returns. Billing receives one message twice because an acknowledgement was lost, and it charges once because it records message ids. A fourth consumer later needs only a new subscription.

**The subscription, and not the subscriber, is the unit of delivery.** Most Pub/Sub questions are really questions about how many subscriptions there are. For practice, we create one topic with two subscriptions, publish a message and pull from both.
