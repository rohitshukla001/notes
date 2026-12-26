# API

API (Application Programming Interface) is a way for one software system to communicate with another. It carries requests and replies between two applications.

The API style decides three things. It decides how a request is shaped, how the data is encoded and what the connection looks like.

A reading order:

```
What an API is → REST → gRPC → GraphQL → WebSockets → SOAP
    → Choosing → Caching → Versioning → Circuit breaker
```

<div style="break-inside: avoid">

## 1. What an API is

An **API** is an agreement between two programs about how they talk. It covers the address to send to, the shape of the request, the shape of the reply and what happens when something fails.

For example, a mobile app asks a server for an employee, so both sides must agree on the address and on the fields in the reply.

**Why we need it.** Two programs cannot talk until both know these rules.

</div>

<div style="break-inside: avoid">

The styles in this document are different answers to the same problem, and they differ most in the shape of the conversation.

<figure>
<svg viewBox="0 0 780 190" width="96%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle">
  <defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#2f5d8a"/></marker></defs>
  <g stroke="#c5cad1" stroke-dasharray="4 4"><path d="M45 32V130M205 32V130M295 32V130M455 32V130M545 32V130M705 32V130"/></g>
  <g stroke="#2f5d8a" marker-end="url(#a)"><path d="M45 55H203"/><path d="M205 85H47"/><path d="M295 50H453"/><path d="M455 72H297"/><path d="M455 94H297"/><path d="M455 116H297"/><path d="M545 55H703"/><path d="M705 85H547"/><path d="M545 115H703"/></g>
  <g fill="#2f5d8a"><rect x="10" y="4" width="70" height="28" rx="4"/><rect x="170" y="4" width="70" height="28" rx="4"/><rect x="260" y="4" width="70" height="28" rx="4"/><rect x="420" y="4" width="70" height="28" rx="4"/><rect x="510" y="4" width="70" height="28" rx="4"/><rect x="670" y="4" width="70" height="28" rx="4"/></g>
  <g fill="#ffffff" font-size="14"><text x="45" y="23">Client</text><text x="205" y="23">Server</text><text x="295" y="23">Client</text><text x="455" y="23">Server</text><text x="545" y="23">Client</text><text x="705" y="23">Server</text></g>
  <g fill="#222222" font-size="15" font-weight="bold"><text x="125" y="158">Request and response</text><text x="375" y="158">Server streaming</text><text x="625" y="158">Open in both directions</text></g>
  <g fill="#5b6067" font-size="14"><text x="125" y="178">REST, GraphQL, SOAP</text><text x="375" y="178">gRPC</text><text x="625" y="178">WebSockets</text></g>
</svg>
<figcaption>In the first shape, each request gets one reply. In the third shape the connection stays open, so the server can speak first.</figcaption>
</figure>

</div>

<div style="break-inside: avoid">

## 2. REST

**REST (Representational State Transfer)** is an architectural style for designing APIs that use HTTP (Hypertext Transfer Protocol) to communicate with resources. A resource is a thing that the API manages, such as an employee.

For example, a website, a mobile app and a partner all read employee 1 with the same request.

**Why we need it.** Many different clients have to use the same API, and all of them already understand HTTP.

</div>

<div style="break-inside: avoid">

Every resource has an address. The HTTP method says what to do with it, and the body is usually JSON (JavaScript Object Notation), a text format made of names and values.

| Method | What it does | Safe to repeat |
| --- | --- | --- |
| `GET` | Reads a resource | Yes, and it changes nothing |
| `POST` | Creates a resource | No, it creates another one |
| `PUT` | Replaces a resource | Yes, the result is the same |
| `PATCH` | Changes part of a resource | Usually, depends on the body |
| `DELETE` | Removes a resource | Yes, it stays deleted |

</div>

<div style="break-inside: avoid">

This request reads one employee.

```http
GET /employees/1 HTTP/1.1
Host: api.example.com
Accept: application/json
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "id": 1,
  "name": "Ravi",
  "department": "Engineering",
  "salary": 75000.00
}
```

</div>

<div style="break-inside: avoid">

This request creates an employee, and the reply says where the new one is.

```http
POST /employees HTTP/1.1
Content-Type: application/json

{ "name": "Sara", "department": "Engineering", "salary": 71000.00 }
```

```http
HTTP/1.1 201 Created
Location: /employees/7
```

</div>

<div style="break-inside: avoid">

**The status code carries the outcome.** The caller does not have to read the body to know what happened.

| Code | Meaning |
| --- | --- |
| `200 OK` | The request worked |
| `201 Created` | A new resource exists, `Location` says where |
| `204 No Content` | It worked and there is nothing to return |
| `400 Bad Request` | The request is malformed |
| `401 Unauthorized` | We do not know who is asking |
| `403 Forbidden` | We know, and they are not allowed |
| `404 Not Found` | No such resource |
| `409 Conflict` | It clashes with the current state |
| `500 Internal Server Error` | The server failed |

</div>

Malformed means that the server cannot understand the request.

**Idempotency is asked about often.** A request is idempotent when sending it twice leaves the system in the same state as sending it once. `GET`, `PUT` and `DELETE` are idempotent. A second `DELETE` may answer 404, but nothing else changes.

**`POST` is not idempotent.** So a payment that is sent again can charge the customer twice, unless the request carries a key that the server remembers.

```
REST → resources with addresses, HTTP methods as verbs
```

**REST is the usual choice for a public API.** It needs no special client, every language can use HTTP and responses are easy to [cache](#8-caching). To cache a response means to keep a copy of it and use it again.

**The cost is that the server decides the shape of the response.** A client that needs three related things has to make three calls.

<div style="break-inside: avoid">

## 3. gRPC

**gRPC** is a Remote Procedure Call (RPC) framework for calling a method on another service as though it were local.

For example, the order service needs the name of employee 1 from the employee service.

**Why we need it.** Services inside one company call each other very often, so the calls should be small, fast and checked by the compiler.

</div>

<div style="break-inside: avoid">

In place of resources, we call methods. The contract lives in a `.proto` file, and both sides generate code from it. A contract is the written description of what can be called and what comes back.

```protobuf
syntax = "proto3";

service EmployeeService {
    rpc GetEmployee   (GetEmployeeRequest)   returns (Employee);
    rpc ListEmployees (ListEmployeesRequest) returns (stream Employee);
}

message GetEmployeeRequest {
    int32 id = 1;
}

message ListEmployeesRequest {
}

message Employee {
    int32  id         = 1;
    string name       = 2;
    string department = 3;
    double salary     = 4;
}
```

</div>

<div style="break-inside: avoid">

The generated Java client is a normal method call. A stub is the generated object that sends the call, and the channel is its connection to the server.

```java
EmployeeServiceBlockingStub stub = EmployeeServiceGrpc.newBlockingStub(channel);

Employee employee = stub.getEmployee(
        GetEmployeeRequest.newBuilder().setId(1).build());

System.out.println(employee.getName());
```

Output:

```
Ravi
```

</div>

**The numbers after each field are field tags, not values.** The binary format uses the tags to identify the fields. So renaming a field does not break the binary data, but reusing a tag number does.

**A rename still affects the code.** The generated method names change, so code that uses the old name has to be updated.

<div style="break-inside: avoid">

gRPC supports four call shapes. A stream is a series of messages that arrive one after another.

| Shape | Request | Response |
| --- | --- | --- |
| Unary | One | One |
| Server streaming | One | A stream |
| Client streaming | A stream | One |
| Bidirectional | A stream | A stream |

</div>

```
gRPC → methods with a generated contract, binary over HTTP/2
```

**gRPC is fast and the payload is small.** The payload is the data that is sent. The contract is also checked at compile time.

**The costs are about visibility and browsers.** A browser cannot call gRPC directly without a proxy, which is a server in the middle that translates. The binary body also cannot be read in a log without extra tools.

<div style="break-inside: avoid">

## 4. GraphQL

**GraphQL** is a query language and API technology that lets clients request exactly the data they need from a server.

For example, a list screen needs only the name of employee 1 and the name of the department.

**Why we need it.** Different screens need different fields, and a fixed response sends some of them too much and others too little.

</div>

<div style="break-inside: avoid">

There is one endpoint, which means one address for all requests. The server publishes a schema, the list of types and fields. The `!` mark means that the value is never null.

```graphql
type Employee {
    id:         ID!
    name:       String!
    department: Department
    salary:     Float
}

type Department {
    id:   ID!
    name: String!
}

type Query {
    employee(id: ID!): Employee
}
```

</div>

<div style="break-inside: avoid">

The query has the same shape as the answer. This one asks for two fields and one nested field.

```graphql
query {
  employee(id: 1) {
    name
    department {
      name
    }
  }
}
```

```json
{
  "data": {
    "employee": {
      "name": "Ravi",
      "department": { "name": "Engineering" }
    }
  }
}
```

</div>

**Nothing else comes back.** The reply has no `id` and no `salary`, because the query did not ask for them.

**This solves two problems that REST has.** Over-fetching means receiving fields that we do not need. Under-fetching means having to make a second call for related data, which the nested `department` field avoids.

**Errors are harder to see.** Most GraphQL servers answer `200 OK` even when something fails, and put the error inside the body. So the HTTP status code tells us much less.

**Caching and database load are harder too.** Every query can have a different shape, so the same cached reply is rarely useful twice.

**A nested query can cause the N+1 problem.** It can run one database call for the list and then one more for each row. A resolver is the function that loads one field, so the resolvers have to load their rows in batches.

```
GraphQL → one endpoint, the client picks the fields
```

<div style="break-inside: avoid">

## 5. WebSockets

**WebSocket** is a communication protocol that provides a persistent, two-way connection between a client and a server.

For example, a price changes, and the server has to tell every open screen at once.

**Why we need it.** With plain requests, the server can only answer when the client asks. After a WebSocket connection is set up, either side can send a message at any time.

</div>

<div style="break-inside: avoid">

It starts as an ordinary HTTP request that asks to change protocol.

```http
GET /prices HTTP/1.1
Host: api.example.com
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==
Sec-WebSocket-Version: 13
```

The server agrees, and the connection stops being HTTP. The accept value is computed from the client's key.

```http
HTTP/1.1 101 Switching Protocols
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=
```

</div>

<div style="break-inside: avoid">

This handler in Spring receives a text message and replies with `ack`.

```java
@Component
public class PriceHandler extends TextWebSocketHandler {

    @Override
    public void handleTextMessage(WebSocketSession session, TextMessage message)
            throws IOException {
        System.out.println("Received: " + message.getPayload());
        session.sendMessage(new TextMessage("ack"));
    }
}
```

</div>

<div style="break-inside: avoid">

**The handler must also be registered to a path.** Without this class, no message ever reaches it.

```java
@Configuration
@EnableWebSocket
public class WebSocketConfig implements WebSocketConfigurer {

    private final PriceHandler priceHandler;

    public WebSocketConfig(PriceHandler priceHandler) {
        this.priceHandler = priceHandler;
    }

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(priceHandler, "/prices");
    }
}
```

</div>

**WebSockets suit live prices, chat, notifications and collaborative editing.** In all of these, the server has news that the client did not ask for.

**The cost is that the connection is stateful.** One server holds the connection and its session, so a message for that client has to reach that server. After a reconnection the client may reach a different server, which has to rebuild the state.

**Server-Sent Events are simpler when only the server sends.** The data goes in one direction over plain HTTP, and the browser reconnects on its own.

```
WebSockets → one open connection, either side speaks
```

<div style="break-inside: avoid">

## 6. SOAP

**SOAP (Simple Object Access Protocol)** is a messaging protocol that wraps every message in an XML (Extensible Markup Language) envelope. XML is a text format made of tags.

For example, we have to read employee 1 from an older business system, and that system offers only SOAP.

**Why we need to know it.** Many such systems are still in use, so a new service still has to call them.

</div>

<div style="break-inside: avoid">

The contract is a WSDL (Web Services Description Language) file, which is an XML file that describes every operation and type. This is the request.

```xml
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <getEmployee xmlns="http://example.com/employees">
      <id>1</id>
    </getEmployee>
  </soap:Body>
</soap:Envelope>
```

</div>

<div style="break-inside: avoid">

This is the response.

```xml
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <getEmployeeResponse xmlns="http://example.com/employees">
      <employee>
        <id>1</id>
        <name>Ravi</name>
        <department>Engineering</department>
      </employee>
    </getEmployeeResponse>
  </soap:Body>
</soap:Envelope>
```

</div>

**SOAP is older than the other styles and is still used in banking, insurance, telecom and government systems.** A new service would not usually choose it.

**It brings a strict contract and agreed standards.** A machine can read the contract, and the standards cover security, reliable delivery and transactions across services.

**It has real costs.** The envelope is heavy, XML takes longer to parse than JSON and the messages are awkward to write by hand.

```
SOAP → XML envelope, WSDL contract, enterprise standards
```

<div style="break-inside: avoid">

## 7. Choosing between them

**Choosing an API style** means matching the style to the clients and to the kind of conversation we need.

For example, a public API has many unknown clients, so it needs a style that every client can already use.

**Why we need to choose.** Each style is good at one job and weak at another.

| | REST | gRPC | GraphQL | WebSockets | SOAP |
| --- | --- | --- | --- | --- | --- |
| Data format | JSON | Binary | JSON | Any | XML |
| Transport | HTTP | HTTP/2 | HTTP | TCP (Transmission Control Protocol) after upgrade | HTTP |
| Contract | Optional | Required | Required | None | Required |
| Shape | Request, response | Both, with streams | Request, response | Open both ways | Request, response |
| Browser can call it | Yes | Needs a proxy | Yes | Yes | Yes |
| Readable on the wire | Yes | No | Yes | Depends | Yes |
| Caching | Good | Poor | Poor | Not applicable | Poor |

</div>

"Readable on the wire" means that we can read the data as text while it travels.

<div style="break-inside: avoid">

```
Public API, many unknown clients  → REST
Service to service, low latency   → gRPC
Clients needing different fields  → GraphQL
Server sends without being asked  → WebSockets
Enterprise system, strict rules   → SOAP
```

</div>

Latency is the time between sending a request and getting the reply.

<div style="break-inside: avoid">

## 8. Caching

**Caching** stores frequently used data temporarily so it can be retrieved faster.

For example, thousands of users open the same product page, and the database is read once in place of thousands of times.

**Why we need it.** A request that is served from a cache costs almost nothing.

</div>

<div style="break-inside: avoid">

A response can be kept at several points on the way. A CDN (Content Delivery Network) is a set of servers close to the users.

```
Browser → CDN → API gateway → Application → Database
  ↑        ↑         ↑            ↑
  private  shared    shared       in memory
```

</div>

A private cache serves one user, and a shared cache serves many users.

<div style="break-inside: avoid">

**HTTP does most of this for us through headers on the response.** A header is a named line of extra information on a request or a response.

| Header | What it does |
| --- | --- |
| `Cache-Control` | How long the response stays fresh, and who may keep it |
| `ETag` | A version tag for this exact response |
| `If-None-Match` | The client sending back the `ETag` it holds |
| `Last-Modified` | When the resource last changed |
| `Vary` | Which request headers change the response |

</div>

<div style="break-inside: avoid">

The directives inside `Cache-Control` are the separate instructions in that header. A fresh response can be used without asking the server.

| Directive | Meaning |
| --- | --- |
| `max-age=60` | Fresh for sixty seconds |
| `no-cache` | Store it, but check before using it |
| `no-store` | Never store it anywhere |
| `private` | Only the user's browser may keep it |
| `public` | Shared caches may keep it too |
| `s-maxage=300` | A separate age for shared caches |

</div>

<div style="break-inside: avoid">

**An `ETag` turns a repeat request into a cheap one.** The first response carries the tag.

```http
HTTP/1.1 200 OK
Cache-Control: private, max-age=60
ETag: "a1b2c3"

{ "id": 1, "name": "Ravi", "salary": 75000.00 }
```

</div>

<div style="break-inside: avoid">

After sixty seconds the copy is no longer fresh, so the client sends the tag back.

```http
GET /employees/1 HTTP/1.1
If-None-Match: "a1b2c3"
```

```http
HTTP/1.1 304 Not Modified
ETag: "a1b2c3"
```

</div>

**The 304 reply has no body.** The server still checked, but the network carried a few bytes in place of the whole resource.

<div style="break-inside: avoid">

**Inside the application, the cache is usually a library or Redis.** Redis is a fast store that keeps data in memory. In Spring, two annotations do the work, and they only take effect when the application has `@EnableCaching`.

```java
@Cacheable(value = "employees", key = "#id")
public Employee findById(long id) {
    return repository.findById(id).orElseThrow();
}

@CacheEvict(value = "employees", key = "#employee.id")
public void update(Employee employee) {
    repository.save(employee);
}
```

</div>

`@Cacheable` returns the saved result if there is one. `@CacheEvict` removes the saved entry after an update.

<div style="break-inside: avoid">

There are four ways to arrange a cache. A miss means that the data is not in the cache.

| Strategy | How it works |
| --- | --- |
| Cache aside | The app checks the cache, reads the database on a miss, then fills the cache |
| Read through | The cache reads the database itself on a miss |
| Write through | A write goes to the cache and the database together |
| Write behind | A write goes to the cache, and the database is updated later |

</div>

**Cache aside is the common one.** The other three move more of the work into the cache.

**Each of them has a different trade-off.** Write through keeps the cache and the database the same. Write behind makes writes faster, but a write can be lost if the cache fails before the database is updated.

**Invalidation is the hard part.** To invalidate means to remove an entry that is no longer correct. To find out that an entry is wrong, we would have to build the answer again, which is the work that the cache was meant to avoid.

**We cache data that is read far more often than it changes.** We also set the shortest age that the product can accept.

**A read from an old copy returns data that has already changed.** This is acceptable for a product description, but not for a price or a permission.

**A cache stampede happens when a popular entry expires and every waiting request reads the database at once.** We can let one request rebuild the entry while the others wait, or give the entries different expiry times.

```
Cache → trade freshness for speed, on purpose and with a limit
```

<div style="break-inside: avoid">

## 9. API versioning

**API versioning** maintains different versions of an API so that changes do not break existing clients.

For example, we rename `salary` to `compensation`, and an older mobile app that reads `salary` stops showing the value.

**Why we need it.** Once other teams call an API, any change we make can break them.

</div>

<div style="break-inside: avoid">

Not every change breaks a caller.

| Change | Breaking |
| --- | --- |
| Adding an optional field to a response | No |
| Adding a new endpoint | No |
| Adding an optional request parameter | No |
| Removing a field | Yes |
| Renaming a field | Yes |
| Changing a field's type | Yes |
| Making an optional field required | Yes |
| Changing what a value means | Yes, and the worst kind: nothing fails, the answers are just wrong |

</div>

<div style="break-inside: avoid">

There are four places to put the version.

| Where | Example | Trade-off |
| --- | --- | --- |
| URL (Uniform Resource Locator) path | `/v1/employees` | Obvious and easy to route. The most common |
| Query parameter | `/employees?version=1` | Simple, but it mixes with real parameters |
| Custom header | `X-API-Version: 1` | Clean URLs, harder to try by hand |
| `Accept` header | `Accept: application/vnd.example.v1+json` | What HTTP intends, awkward in practice |

</div>

<div style="break-inside: avoid">

A request with the version in the URL path looks like this.

```http
GET /v1/employees/1 HTTP/1.1
```

</div>

**gRPC and GraphQL avoid versions in different ways.** In a `.proto` file each field has a number, so adding a field is safe. We never reuse a number, and we do not change the type of an existing field.

<div style="break-inside: avoid">

**GraphQL usually has no version at all.** New fields are added, and old fields are marked deprecated while both still work. Deprecated means that a field still works but should no longer be used.

```graphql
type Employee {
    name:         String!
    salary:       Float  @deprecated(reason: "Use compensation")
    compensation: Money
}
```

</div>

<div style="break-inside: avoid">

**Removing a version is the step that teams often skip.** We announce it, say when it ends and put the notice in the response, so a caller finds out without reading an email.

```http
HTTP/1.1 200 OK
Deprecation: @1782863999
Sunset: Thu, 31 Dec 2026 23:59:59 GMT
Link: </v2/employees>; rel="successor-version"
```

</div>

`Deprecation` holds the date from which the version is deprecated, written as Unix time, which counts the seconds since 1970. This value is 30 June 2026. `Sunset` is the date when the version stops working, and `Link` points to the new version.

```
Add freely, remove slowly, never change a meaning in place
```

<div style="break-inside: avoid">

## 10. Circuit breaker

A **circuit breaker** stops sending requests to a failing service temporarily to prevent further failures.

For example, the payment service stops responding and every thread in the order service waits for it, so the order service stops answering too.

**Why we need it.** When a service that we depend on becomes slow, our own threads wait for it.

</div>

<div style="break-inside: avoid">

A circuit breaker has three states.

<figure>
<svg viewBox="0 0 780 170" width="92%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle">
  <defs><marker id="b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#2f5d8a"/></marker></defs>
  <g stroke="#2f5d8a" fill="none" marker-end="url(#b)"><path d="M200 50H308"/><path d="M460 50H568"/><path d="M640 68V100H410V70"/><path d="M670 68V136H130V70"/></g>
  <g fill="#2f5d8a"><rect x="60" y="32" width="140" height="36" rx="4"/><rect x="320" y="32" width="140" height="36" rx="4"/><rect x="580" y="32" width="140" height="36" rx="4"/></g>
  <g fill="#ffffff" font-size="15" font-weight="bold"><text x="130" y="55">CLOSED</text><text x="390" y="55">OPEN</text><text x="650" y="55">HALF-OPEN</text></g>
  <g fill="#5b6067" font-size="14"><text x="260" y="22">too many failures</text><text x="520" y="22">after the wait time</text><text x="525" y="94">a trial call fails</text><text x="400" y="156">trial calls succeed</text></g>
</svg>
<figcaption>Open is the useful state. Calls fail at once, so they do not wait for a service that is already struggling.</figcaption>
</figure>

</div>

<div style="break-inside: avoid">

| State | What happens to a call |
| --- | --- |
| Closed | It goes through. Failures are counted |
| Open | It fails immediately. The dependency is not called at all |
| Half-open | A few trial calls are allowed, and they decide the next state |

</div>

<div style="break-inside: avoid">

Resilience4j is a Java library for this. In Spring, one annotation puts a method behind a circuit breaker. A fallback is the method that runs when the call fails.

```java
@CircuitBreaker(name = "paymentService", fallbackMethod = "paymentUnavailable")
public PaymentResult charge(Order order) {
    return paymentClient.charge(order);
}

private PaymentResult paymentUnavailable(Order order, Exception e) {
    return PaymentResult.queued(order.id());
}
```

</div>

**The fallback is what makes the circuit breaker useful.** Failing fast with no answer is still a failure. If we queue the payment and tell the customer that it is pending, the service still works.

**The fallback also runs when the charge may have worked.** A timeout does not tell us that the payment failed. So the queued payment needs an idempotency key, which stops it from being charged a second time.

<div style="break-inside: avoid">

The settings go in the configuration file.

```yaml
resilience4j.circuitbreaker:
  instances:
    paymentService:
      failureRateThreshold: 50
      slidingWindowSize: 20
      waitDurationInOpenState: 30s
      permittedNumberOfCallsInHalfOpenState: 3
```

</div>

With these settings the circuit opens when at least 50 percent of the last 20 calls have failed. It stays open for 30 seconds and then allows 3 trial calls.

<div style="break-inside: avoid">

A circuit breaker is one of a family of patterns, and they are usually used together.

| Pattern | What it does |
| --- | --- |
| Timeout | Gives up on a call after a fixed time |
| Retry | Tries again, waiting longer each time |
| Circuit breaker | Stops calling a dependency that keeps failing |
| Bulkhead | Limits concurrent calls so one dependency cannot take every thread |
| Fallback | Returns a reduced answer instead of an error |
| Rate limiter | Limits how many calls we make or accept |

</div>

**Retry without a circuit breaker makes an overload worse.** Every client that retries a struggling service adds to its load. A good order is a timeout first, then a limited retry, with a circuit breaker above both.

**Resilience4j uses a different order by default.** Its annotations put the retry outside the circuit breaker. The `retryAspectOrder` and `circuitBreakerAspectOrder` properties change this.

```
Circuit breaker → fail fast, recover on purpose, do not spread the outage
```

<div style="break-inside: avoid">

## The pieces together

The style decides how two systems talk, and the other three pieces decide how well the API works under real use.

| Piece | What it answers |
| --- | --- |
| The style | How the two sides talk, and in what shape |
| Caching | Can we skip this work entirely |
| Versioning | Can we change this without breaking a caller |
| Circuit breaker | What do we do when a dependency stops answering |

</div>

For example, in a food delivery application, the mobile app talks to the backend over REST, because it is public and easy to cache. The order service and the payment service use gRPC, because both are ours and the calls are frequent.

The internal dashboard uses GraphQL, because each screen needs a different set of fields. The driver's live location arrives over a WebSocket. The partner bank, which was connected years ago, is reached over SOAP.

The restaurant list is cached at the CDN for a minute, because it is read constantly and changes slowly. The API is on `/v2`, and `/v1` still answers with a `Sunset` header while two partners finish moving.

The call to the payment provider goes through a circuit breaker, so an outage there puts orders in a queue and does not hold every thread in the order service. One system usually uses several of these styles.

As practice, we can take one endpoint that we already call and write down what would change if it used gRPC. We note who generates the client, what the data looks like and what happens when a field is added.
