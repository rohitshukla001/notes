# Spring Boot 4

This document explains what changes when we have several services instead of one, and what those changes cost.

## Contents

1. [Monolith or microservices](#1-monolith-or-microservices)
2. [The shape of the system](#2-the-shape-of-the-system)
3. [Service discovery](#3-service-discovery)
4. [The API gateway](#4-the-api-gateway)
5. [Calling another service](#5-calling-another-service)
6. [Events instead of calls](#6-events-instead-of-calls)
7. [One database per service](#7-one-database-per-service)
8. [Observability across services](#8-observability-across-services)
9. [Testing](#9-testing)

## 1. Monolith or microservices

A **monolith** is one application that we build and deploy as a single unit. A **microservice** is a service that can be deployed on its own. To deploy means to put a new version on the servers.

For example, in a shop only the payment part has a lot of traffic. With a monolith we run more copies of the whole shop, but with microservices we run more copies of the payment service only.

**Why we need to know the difference.** The choice changes how we release, scale and debug the whole system.

<div style="break-inside: avoid">

| | Monolith | Microservices |
| --- | --- | --- |
| Deployment | One unit | One per service |
| Database | Shared | One per service |
| Scaling | The whole application | The service that needs it |
| A failure | Stops the whole application | Stops one service |
| Debugging | A stack trace | A [distributed trace](#8-observability-across-services) |
| Consistency | One database transaction | A [saga](#7-one-database-per-service) with compensation |
| Team size | Works to a point | Needs a team per service |

</div>

**A stack trace only covers one process.** It is the list of method calls that led to an error. A distributed trace follows one request through all the services. A saga is a chain of small transactions, and compensation is an action that reverses the effect of an earlier step.

**Independent deployment is the property that matters.** A service that cannot be deployed on its own is not a microservice, even if it is very small.

**Split by business capability, not by layer.** A business capability is one thing the business does, so order, payment and inventory are services. A "controller service" that calls a "database service" is only one application with a network in the middle.

**The costs are real, and we pay them before we see any benefit.** Each service needs its own build pipeline, database, dashboard and on-call rotation, which is the schedule of who answers alerts. Every call between services also goes over the network.

**A modular monolith is a good starting point for most teams.** It is one deployment with clear boundaries between its modules. In a small system, microservices cost more than the benefit they bring.

**A distributed monolith is the failure that we must avoid.** It is a set of services that have to be released together, because they share a database or call each other in a chain. It has the costs of both designs and the benefits of neither.

<div style="break-inside: avoid">

## 2. The shape of the system

A **microservice system** has a [gateway](#4-the-api-gateway) in front, several services behind it and a [message broker](#6-events-instead-of-calls) between them. A message broker is a server that receives messages from one service and delivers them to others.

For example, in a system with order, payment and inventory services, the client calls only the gateway. The services send messages to each other through the broker, and each service has its own database.

**Why we need this shape.** Clients need one address, and services need a way to work together without reading each other's data.

<figure>
<svg viewBox="0 0 800 300" width="88%" font-family="Calibri, Carlito, Arial, sans-serif" font-size="15" text-anchor="middle">
  <defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8a9099"/></marker></defs>
  <g stroke="#8a9099" fill="none">
    <path d="M400 38V56" marker-end="url(#a)"/><path d="M400 94V130" marker-end="url(#a)"/>
    <path d="M400 112H180V130" marker-end="url(#a)"/><path d="M400 112H620V130" marker-end="url(#a)"/>
    <path d="M180 166V190" marker-end="url(#a)"/><path d="M400 166V190" marker-end="url(#a)"/><path d="M620 166V190" marker-end="url(#a)"/>
    <g stroke-dasharray="4 4"><path d="M120 166V250" marker-end="url(#a)"/><path d="M340 166V250" marker-end="url(#a)"/><path d="M560 166V250" marker-end="url(#a)"/></g>
  </g>
  <g fill="#2f5d8a"><rect x="340" y="2" width="120" height="36" rx="4"/><rect x="300" y="58" width="200" height="36" rx="4"/><rect x="100" y="132" width="160" height="34" rx="4"/><rect x="320" y="132" width="160" height="34" rx="4"/><rect x="540" y="132" width="160" height="34" rx="4"/><rect x="100" y="252" width="600" height="34" rx="4"/></g>
  <g fill="#eef1f5" stroke="#2f5d8a"><rect x="135" y="192" width="90" height="30" rx="4"/><rect x="355" y="192" width="90" height="30" rx="4"/><rect x="575" y="192" width="90" height="30" rx="4"/></g>
  <g fill="#ffffff"><text x="400" y="25">Client</text><text x="400" y="81">API gateway</text><text x="180" y="154">Order</text><text x="400" y="154">Payment</text><text x="620" y="154">Inventory</text><text x="400" y="274">Message broker</text></g>
  <g fill="#333333" font-size="13"><text x="180" y="212">its own DB</text><text x="400" y="212">its own DB</text><text x="620" y="212">its own DB</text></g>
</svg>
<figcaption>Solid lines are calls and dashed lines are events. No service reaches another service's database.</figcaption>
</figure>

</div>

**The picture shows two rules, and both matter more than the choice of framework.** Nothing outside the system calls a service directly, and no service reads or writes another service's database.

<div style="break-inside: avoid">

## 3. Service discovery

**Service discovery** is how one service finds the current address of another service.

For example, the payment service restarts on another machine and gets a new address, but the order service still has to reach it.

**Why we need it.** Service instances move, restart and change their address, so no caller can keep a fixed host and port. An instance is one running copy of a service.

| Approach | How it works |
| --- | --- |
| A registry, such as Eureka | Each service registers, and callers ask the registry for an address |
| The platform, such as Kubernetes | A service name resolves through DNS (Domain Name System), and the platform balances the load |

</div>

DNS is the system that turns a name into an address. To balance the load means to spread the requests over several instances.

<div style="break-inside: avoid">

With Eureka, a service registers itself by name when it has the Eureka client starter and these properties.

```properties
spring.application.name=order-service
eureka.client.service-url.defaultZone=http://discovery:8761/eureka
```

</div>

<div style="break-inside: avoid">

The caller can then use that name in place of an address. A call ends with a method that reads the response, such as `body`.

```java
restClient.get()
        .uri("http://payment-service/api/v1/payments/{id}", id)
        .retrieve()
        .body(Payment.class);
```

</div>

<div style="break-inside: avoid">

**A service name only works with a load-balanced client.** Java cannot resolve `payment-service` from Eureka on its own, so we mark the client builder with `@LoadBalanced`. It needs the Spring Cloud LoadBalancer starter.

```java
@Bean
@LoadBalanced
@Scope("prototype")
RestClient.Builder restClientBuilder(RestClientBuilderConfigurer configurer) {
    return configurer.configure(RestClient.builder());
}
```

</div>

`@Scope("prototype")` gives each class that asks for a builder its own copy. The configurer applies the usual Spring Boot settings to it.

**Kubernetes usually makes a registry unnecessary.** A Kubernetes Service object already gives a stable DNS name and spreads requests over the healthy pods, so a plain client works. A pod is one running copy of the application. Running Eureka as well means operating a second copy of something the platform already does.

<div style="break-inside: avoid">

## 4. The API gateway

An **API (Application Programming Interface) gateway** is one address for everything outside the system. It routes each request to the right service behind it.

For example, a gateway sends order requests to the order service and payment requests to the payment service.

**Why we need it.** Without it, every client would have to know the address of every service. The configuration below sets up these two routes.

```yaml
spring:
  cloud:
    gateway:
      server:
        webflux:
          routes:
            - id: orders
              uri: lb://order-service
              predicates:
                - Path=/api/v1/orders/**
            - id: payments
              uri: lb://payment-service
              predicates:
                - Path=/api/v1/payments/**
```

</div>

**A route has an id, a target and a condition.** The `uri` is the target, and a predicate is the condition that a request has to match. `lb://` means that the address is found through service discovery, so we do not write it out.

**`lb://` needs a discovery client.** On Kubernetes without one, the route uses the Service name, such as `uri: http://order-service`. Older releases of Spring Cloud Gateway use the shorter prefix `spring.cloud.gateway.routes`, so we check the version in the project.

<div style="break-inside: avoid">

| Concern | Belongs in the gateway |
| --- | --- |
| Routing by path | Yes |
| TLS (Transport Layer Security) termination | Yes |
| Token validation | Usually, with services checking it again |
| Rate limiting | Yes |
| Request logging and trace start | Yes |
| Business rules | No |

</div>

TLS termination means that the gateway decrypts the HTTPS (Hypertext Transfer Protocol Secure) traffic. Rate limiting means allowing each client only a certain number of requests in a period of time.

**Business logic does not belong in the gateway.** If we put it there, every team has to change the same component and coordinate every release with it, which produces a distributed monolith.

<div style="break-inside: avoid">

## 5. Calling another service

A **synchronous call** is a request where the caller waits for the answer.

For example, the order service has to know whether the payment was accepted, so it calls the payment service and waits for the answer.

**Why we need it.** One service often needs an answer from another before it can continue. Spring has several HTTP (Hypertext Transfer Protocol) clients for this.

| Client | Use it |
| --- | --- |
| `RestTemplate` | Existing code only. It is in maintenance |
| `RestClient` | The default for a blocking call, since Spring 6.1 |
| `WebClient` | When the call must not block a thread |
| HTTP interface | A declarative interface over `RestClient` or `WebClient` |

</div>

In maintenance means that it gets fixes but no new features. A blocking call keeps its thread waiting until the answer arrives.

<div style="break-inside: avoid">

This class sends a charge request to the payment service with `RestClient`.

```java
@Service
public class PaymentGateway {

    private final RestClient restClient;

    public PaymentGateway(RestClient.Builder builder) {
        this.restClient = builder.baseUrl("http://payment-service").build();
    }

    public PaymentResult charge(ChargeRequest request) {
        return restClient.post()
                .uri("/api/v1/charges")
                .body(request)
                .retrieve()
                .body(PaymentResult.class);
    }
}
```

</div>

<div style="break-inside: avoid">

The declarative form, the HTTP interface, only describes the call. Declarative means that we say what we want, and Spring writes the code that does it.

```java
public interface PaymentClient {

    @PostExchange("/api/v1/charges")
    PaymentResult charge(@RequestBody ChargeRequest request);
}
```

</div>

<div style="break-inside: avoid">

**The interface needs one bean that creates it.** Spring Boot 3 does not create it for us, so we build a proxy from a `RestClient`. A proxy is an object that Spring generates to stand in for the interface.

```java
@Bean
PaymentClient paymentClient(RestClient.Builder builder) {
    RestClient restClient = builder.baseUrl("http://payment-service").build();
    return HttpServiceProxyFactory
            .builderFor(RestClientAdapter.create(restClient))
            .build()
            .createClient(PaymentClient.class);
}
```

</div>

**Every remote call needs a timeout, and the default is often no timeout.** A service that stops answering then holds the calling thread for a very long time. Soon no free threads are left, so one slow service can stop three services.

<div style="break-inside: avoid">

The connect timeout limits the time to open the connection, and the read timeout limits the wait for data. The class names are from Spring Boot 3.4, and they differ in other versions.

```java
ClientHttpRequestFactorySettings settings = ClientHttpRequestFactorySettings
        .defaults()
        .withConnectTimeout(Duration.ofSeconds(2))
        .withReadTimeout(Duration.ofSeconds(5));

RestClient restClient = builder      // the injected RestClient.Builder
        .requestFactory(ClientHttpRequestFactoryBuilder.detect().build(settings))
        .build();
```

</div>

**A timeout, a limited retry and a circuit breaker belong together on every remote call.** A retry sends the request again. A circuit breaker stops the calls for a while when most of them fail, so the failing service gets time to recover. Resilience4j is a common library for retries and circuit breakers.

**A retry is only safe when repeating the call does no harm.** If the first charge succeeded but the answer was lost, a retry can charge the card twice. So the request carries an idempotency key, and the payment service uses it to process the charge only once.

<div style="break-inside: avoid">

## 6. Events instead of calls

An **event** is a message which says that something has happened. The sender does not wait for any answer.

For example, the order service saves an order and announces it as an event, and the inventory service reserves the stock when it receives that event.

**Why we need it.** A synchronous call only works if the other service is running at that moment, but an event does not have that limit.

</div>

<div style="break-inside: avoid">

The order service below saves the order and sends the event.

```java
@Service
public class OrderService {

    @Transactional
    public void place(Order order) {
        repository.save(order);
        events.send("orders", new OrderPlaced(order.getId(), order.getTotal()));
    }
}
```

</div>

<div style="break-inside: avoid">

```java
@Component
public class OrderPlacedListener {

    @KafkaListener(topics = "orders", groupId = "inventory")
    public void on(OrderPlaced event) {
        inventoryService.reserve(event.orderId());
    }
}
```

</div>

Kafka is a message broker, and a topic is a named stream of messages in it. The service that reads them is the consumer, and `groupId` names the group of instances that share the work. The event is an object, so the producer needs a JSON (JavaScript Object Notation) serializer and the consumer needs a JSON deserializer.

<div style="break-inside: avoid">

| Synchronous call | Event |
| --- | --- |
| The caller waits for an answer | The caller continues |
| Both sides must be running | Only the sender must be running |
| A failure travels back at once | The consumer retries later |
| One trace, easy to follow | Needs a correlation id to follow |

</div>

The message broker must also be running. A correlation id is one value that every service writes to its logs for the same request.

**The `place` method has a bug, and it is important to know it.** It writes to the database and sends to the broker, and nothing makes these two steps atomic. Atomic means that both happen or neither happens.

**`send` does not wait for the broker.** So it can fail after the database has committed, and then the order exists but no other service hears about it. If the commit fails after the send, the event describes an order that does not exist.

**The fix is the outbox pattern.** We write the event into an outbox table in the same transaction as the order. A separate process reads that table and publishes the events. The order and the event are saved together, and the publisher can try again safely.

**A consumer must handle the same event twice.** The publisher may send an event again when it is not sure that the first send worked. So the consumer records which events it has processed. A consumer like this is called idempotent.

<div style="break-inside: avoid">

## 7. One database per service

**One database per service** means that each service owns its data, and no other service reads its tables.

For example, suppose the payment service reads a column in the order table. We rename that column, and the payment service stops working.

**Why we need it.** With a shared database, every schema change has to be agreed with each team that reads the tables, and released together with them. A schema is the structure of the tables.

</div>

**This rule is what makes independent deployment possible.** Without it, the services have to be released together, so they are not really microservices.

**Two limits follow from this rule, and both are uncomfortable at first.**

**There are no joins across services.** A screen that shows an order with the customer name calls two services and combines the results in the caller. The other choice is to keep a copy of the field in the order service.

<div style="break-inside: avoid">

**There are no transactions across services either.** A business operation that spans three services becomes a saga. A saga is a sequence of local transactions, and each one has a compensating action. A local transaction changes only one service's database.

```
place order  →  charge payment  →  reserve stock  →  confirm order
                                        ↓ fails
                  refund payment  ←  cancel order
```

</div>

In this flow, reserving the stock fails, so the order is canceled and the payment is refunded.

<div style="break-inside: avoid">

| Style | How the steps are driven |
| --- | --- |
| Choreography | Each service listens for an event and reacts. No coordinator |
| Orchestration | One service holds the sequence and calls each step |

</div>

**Choreography suits a saga with three or four steps.** With more steps, nobody can tell what the sequence is without reading every service, and an orchestrator is clearer.

**Compensation is not a rollback.** A rollback erases changes that were never committed. A refund is a new transaction that the customer can see on a statement, and the original charge stays there. The business has to accept that these middle states exist.

<div style="break-inside: avoid">

## 8. Observability across services

**Observability** means that we can understand what the system is doing from the data it produces.

For example, an order is slow, and we have to find out which service caused the delay.

**Why we need it.** One user action now passes through four services, so a stack trace from one of them explains very little.

</div>

<div style="break-inside: avoid">

We add two dependencies, the actuator starter and the tracing bridge.

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-actuator</artifactId>
</dependency>
<dependency>
    <groupId>io.micrometer</groupId>
    <artifactId>micrometer-tracing-bridge-otel</artifactId>
</dependency>
```

</div>

<div style="break-inside: avoid">

With these, the log lines written for a request carry a trace id and a span id. The line below also shows the application name, and its ids are shortened.

```
2026-09-15T10:22:31.442Z  INFO [order-service,5f3a9c2b1d4e,8e7f2a1c]
    c.e.order.OrderService : placing order 41
```

</div>

**A trace id stands for the whole request, and a span id stands for one step of it.** The first service that sees the request creates the trace id. It then travels to the other services in the `traceparent` header.

**The layout of the line can differ.** By default Spring Boot prints the ids as `[traceId-spanId]`, and the `logging.pattern.correlation` property changes the layout.

**Spring Boot passes the trace id on for us only with its own builders.** A `RestClient` or `WebClient` built from the injected builder sends it without extra code, but `RestClient.builder()` called by us does not. Kafka needs the two properties below before it passes the trace id on.

```properties
spring.kafka.template.observation-enabled=true
spring.kafka.listener.observation-enabled=true
```

<div style="break-inside: avoid">

| Signal | Answers |
| --- | --- |
| Logs | What happened in one service |
| Metrics | How often, and how slow, across all of them |
| Traces | Where this one request spent its time |

</div>

Metrics are numbers that are counted over time, such as requests per second.

**One habit helps a lot, which is to put the trace id in the response.** A support report then arrives with the id already attached, so one search finds the request and we do not have to guess from timestamps.

<div style="break-inside: avoid">

## 9. Testing

**Testing several services** needs one more level of test, which checks that two services still agree.

For example, the payment service renames a field in its response, and the order service that reads this field stops working.

**Why we need it.** Each service can pass its own tests and still fail when the services are used together.

| Level | What it proves | Cost |
| --- | --- | --- |
| Unit test | One class behaves | Milliseconds |
| `@SpringBootTest` with Testcontainers | One service works against its real database | Seconds |
| Contract test | Two services still agree on the interface | Seconds |
| End to end | The whole system works | Minutes, and it fails for unrelated reasons |

</div>

Testcontainers is a library that starts a real database in a Docker container for the test.

<div style="break-inside: avoid">

**Contract testing is the level that only matters when we have several services.** The provider writes down what it promises to return. The consumer is the service that calls it. This example uses the format of Spring Cloud Contract, a library for such tests.

```yaml
request:
  method: POST
  url: /api/v1/charges
  body:
    orderId: 41
    amount: 250.00
response:
  status: 200
  body:
    status: CHARGED
```

</div>

**The same file is used by both sides.** The consumer tests against a stub, which is a fake server that answers as the file says. The provider's build runs a test made from the file, so the build fails if the provider stops keeping the promise.

**Contract tests replace most end to end tests.** They run in the provider's pipeline, so they do not depend on a shared environment that is often broken.

<div style="break-inside: avoid">

## The pieces together

| Piece | What it answers |
| --- | --- |
| Service boundary | What can be deployed on its own |
| API gateway | One address for everything outside |
| Service discovery | Where is the other service right now |
| `RestClient` with timeouts | How this service calls that one |
| Events and the outbox | How a fact reaches other services reliably |
| One database per service | Why the teams can release separately |
| Saga and compensation | What replaces a transaction across services |
| Trace id | How one request is followed through four services |
| Contract tests | Whether two services still agree |

</div>

For example, a food delivery system has three services, which are order, payment and delivery. Each service has its own database and pipeline. The mobile app calls one gateway, which validates the token and routes the request by its path.

Placing an order writes the order and an outbox row in one transaction, and a publisher turns that row into an `OrderPlaced` event. The payment and delivery services both consume it.

A failed charge sends a `PaymentFailed` event, and the order service compensates by canceling the order. Nothing is rolled back. Every log line from all three services carries the same trace id.

As practice, we can take one synchronous call between two services and write down what happens to the caller when the other service takes thirty seconds to answer.
