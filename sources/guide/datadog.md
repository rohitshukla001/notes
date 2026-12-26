# Datadog

<div style="break-inside: avoid">

## 1. What is Datadog?

**Datadog** is a hosted platform for monitoring and observability. Hosted means that the company Datadog runs it on its own servers. It collects [metrics](#4-metrics), [logs](#5-logs) and [traces](#6-traces) from an application and from the machines that run it, and shows them in one place.

For example, the payroll service runs on five servers, and we see the errors of all five on one screen.

**Why we need it.** We want to know how our application behaves without building our own monitoring system.

</div>

**Datadog is a service, and we do not operate it.** A small program called an [agent](#11-what-is-the-datadog-agent-and-why-is-it-required) runs on our side and sends data to Datadog. Datadog then stores the data, draws graphs of it and sends alerts about it.

<div style="break-inside: avoid">

## 2. What problem does Datadog solve?

**Datadog** removes most of the manual work during an incident, which is an unplanned problem in production. Without it, we often have to connect information from separate tools by hand.

For example, a graph shows many errors at 10:31, and from that point we open the failing requests.

**Why we need it.** Time spent matching one tool with another is time in which users still see errors.

| Without one platform | With one platform |
| --- | --- |
| Metrics in one tool, logs in another, traces in a third | One place, with one set of tags |
| Matching timestamps by hand across browser tabs | Click a sudden rise in a graph and see the traces behind it |
| Each tool has its own way to search | One place to search, with shared tags |

</div>

**The main value is the connection between the data.** Other tools can store each kind of data at a low cost. The hard part is to go from a graph to the exact requests behind it, and then to their logs, without leaving the page. This is the main thing that Datadog offers.

<div style="break-inside: avoid">

## 3. Observability vs monitoring

**Monitoring** tells us that something is wrong. **Observability** helps us to understand why it is wrong.

For example, a monitor says that checkout is slow, and the collected data shows that it is slow for only one customer.

**Why we need it.** We cannot predict every failure, so we need data that can answer new questions.

| Monitoring | Observability |
| --- | --- |
| Watches for failures that we predicted | Answers questions that we did not predict |
| "Is CPU (Central Processing Unit) above 90 percent?" | "Why is checkout slow for one customer?" |
| Set up in advance | Explored after the problem happens |
| Dashboards and alerts | Dashboards, alerts, and the raw data behind them |

</div>

**Monitoring is a part of observability, and not its opposite.** A system is observable when the data that we already collect can answer a question that nobody asked before. This matters most when a new kind of failure happens.

<div style="break-inside: avoid">

## 4. Metrics

**Metrics** are numbers that show the performance and health of a system, measured again and again over time.

For example, the queue of waiting payments is normally 10, and the graph shows that it has grown to 5,000.

**Why we need it.** A number over time shows a change quickly.

| Type | Measures | Example |
| --- | --- | --- |
| Count | How many in an interval | Charges created |
| Gauge | A value at one moment | Queue depth, heap used |
| Rate | Count divided by time | Requests per second |
| Distribution | The spread of values, for percentiles | Request latency at p99 |

</div>

Latency is the time that a request takes. The p99 latency is the time within which 99 of every 100 requests finish. The heap is the memory where Java keeps objects, and queue depth is the number of items that are waiting.

<div style="break-inside: avoid">

This Java code sends two metrics. It uses a StatsD client, which is a library that sends metrics to the agent. Because of the prefix, the first metric is named `payroll.charges.created`.

```java
StatsDClient statsd = new NonBlockingStatsDClientBuilder()
        .prefix("payroll")
        .hostname("localhost")
        .port(8125)
        .build();

statsd.incrementCounter("charges.created");
statsd.gauge("queue.depth", queue.size());
```

</div>

Our client does not send a rate directly. We send a count, and Datadog can show it as a rate. There are other types too, such as histogram and set. Port `8125` on `localhost` works when the agent runs on the same machine. In a container, we use the address of the agent.

**Metrics are aggregated, so they are cheap but they lose detail.** To aggregate means to combine many values into one. Metrics answer how many and how fast. They cannot tell us what happened to one particular request.

<div style="break-inside: avoid">

## 5. Logs

**Logs** are records of events and activities that an application or a system writes, one line or one object at a time.

For example, a customer says that order 41 was charged with an error, and the log for `order_id` 41 says `charge failed`.

**Why we need it.** We need the details of one failure.

```json
{"timestamp":"2026-09-16T10:31:02Z","level":"ERROR","service":"payroll",
 "env":"production","message":"charge failed","order_id":41,
 "dd.trace_id":"7c9e2a1f5b3d"}
```

</div>

**Write logs as JSON (JavaScript Object Notation), and not as sentences.** JSON is a text format made of names and values, so this is called a structured log. We can filter it by `order_id` or group it by `level`. In a sentence, we can only search for words.

**The `dd.trace_id` field connects a log to its trace.** The Datadog tracer can add this field to our logs for us. With it, one click moves between the timing of a request and its log lines. The id in the example is shortened.

Logs answer what happened to one request. There are usually very many of them, so they are often the most expensive data to store.

<div style="break-inside: avoid">

## 6. Traces

A **trace** shows the complete journey of one request as it moves through the services of an application. Each step in that journey is a **span**, which has a start time and a duration.

For example, a charge request takes 412 ms, and its trace shows where that time is spent.

**Why we need it.** One request can pass through several services, and we must find the slow one.

```text
payroll  POST /api/v1/charges                    412 ms
  └── postgres  SELECT employees                  18 ms
  └── payment-service  POST /charges             380 ms
        └── postgres  INSERT charges              22 ms
```

</div>

**Traces answer where the time went.** In this example, 380 of the 412 milliseconds are spent in one call to the payment service, and only 22 of them are its database insert. Metrics and logs would not show this so directly.

<div style="break-inside: avoid">

We can trace a Java service without changing its code. A [tracer](#17-datadog-java-agent) is a library that records spans, and we attach it to the JVM (Java Virtual Machine), which is the program that runs Java.

```bash
java -javaagent:dd-java-agent.jar -jar payroll.jar
```

</div>

<div style="break-inside: avoid">

## 7. Events

**Datadog Events** are records of important changes or activities in our infrastructure and applications, such as a deploy, a configuration change or a [monitor](#9-monitors) that fires.

For example, errors rise at 10:31, and an event shows that version 1.4.2 was released at that time.

**Why we need it.** Many problems start right after a change, so we want to see the changes next to the graphs.

</div>

**An event marks a moment, but it does not measure anything.** Its value comes from showing it on top of a graph, so that we see a change in a metric next to the deploy that caused it.

**A CI/CD pipeline can send this event.** CI/CD (Continuous Integration and Continuous Delivery) is the automated process that builds and releases our code. An event at the end of each deploy changes "errors rose at 10:31" into "errors rose when we released 1.4.2".

<div style="break-inside: avoid">

## 8. Dashboards

A **dashboard** is a saved set of graphs that are shown together.

For example, one payroll dashboard shows the error rate, the latency and the number of requests side by side.

**Why we need it.** We want to judge the health of a service in a few seconds.

| Kind | For |
| --- | --- |
| Timeboard | Investigation. Every graph shares one time range and one cursor |
| Screenboard | Status screens. Free layout, with different time ranges |

</div>

Datadog also has a third choice, a grid layout, which is simply called a dashboard.

**A dashboard should answer one question.** A service dashboard with error rate, latency, throughput and saturation is useful. Throughput is the number of requests in a period of time, and saturation is how full a resource is. A dashboard with forty graphs makes it hard to find anything.

<div style="break-inside: avoid">

## 9. Monitors

**Monitors** are rules in Datadog that check our data again and again, and that trigger an alert when a defined condition is met.

For example, a monitor on the payroll service fires when the average of its error metric over the last 5 minutes is above 25.

**Why we need it.** Nobody can watch graphs all day.

```text
avg(last_5m):avg:payroll.request.errors{env:production} > 25
```

</div>

<div style="break-inside: avoid">

| State | Means |
| --- | --- |
| OK | The condition is not met |
| Warn | Past the warning threshold, but not past the alert threshold |
| Alert | Past the alert threshold |
| No Data | Nothing was reported in the time window |

</div>

**The `No Data` state is important.** A service that stopped sending metrics can look healthy to a threshold check. A threshold is the limit value of a rule. So we set the "On missing data" option to notify us, or the monitor can stay green during a full outage.

<div style="break-inside: avoid">

The type of a monitor depends on what it watches.

| Monitor | Watches | Use it for |
| --- | --- | --- |
| Metric | A metric query | Error counts, queue depth, CPU. The most common type |
| [APM](#16-application-performance-monitoring-apm) (Application Performance Monitoring) | Trace data for a service or endpoint | Latency at p99, error rate on one endpoint |
| Log | How many logs match a query | A sudden rise in `level:ERROR`, or a specific message |
| Event | Events that match a query | A deploy, or a server being shut down |
| Composite | Other monitors, combined | Fewer false alarms |

</div>

A query is a question written in a form that the tool understands. An endpoint is one address of an API (Application Programming Interface).

<div style="break-inside: avoid">

**A composite monitor turns two weak signals into one useful alert.** Each signal alone gives many false alarms, but together they have a clear meaning. Here `&&` means that both must be true.

```text
a && b
  a = error rate above 5%
  b = traffic above 100 requests per minute
```

</div>

Without `b`, three failures out of six requests at four in the morning would wake somebody. With `b`, the alert fires only when there is enough traffic for the error rate to be meaningful. The letters `a` and `b` are labels on the screen, and the API uses monitor ids in their place.

**For latency, an APM monitor is usually better than a metric monitor.** APM already separates latency by endpoint, so the alert tells us which route is slow, and not only that the service is slow.

<div style="break-inside: avoid">

## 10. Alerts

**Alerts** are notifications that are sent when a defined condition or threshold is met.

For example, a message goes to the Slack channel and the PagerDuty service of the payroll team, and it names a runbook, which is a written guide for fixing the problem.

**Why we need it.** The right person must learn about a problem quickly.

```text
@slack-payroll-oncall @pagerduty-payroll
Error rate is {{value}} over the last 5 minutes.
Runbook: https://wiki.company.com/payroll/errors
```

</div>

**A monitor and an alert are not the same thing.** The monitor is the rule, and the alert is the message that the rule produces. People often use one word for the other. PagerDuty is a tool that calls or messages the person on duty, and `{{value}}` is replaced by the measured number.

**Alert on symptoms, and not on causes.** We alert when users get errors, and not when CPU is high. High CPU that no user notices is not an incident, but errors with normal CPU are still an incident.

**Every alert needs an action.** If our only response is to look at it and close it, it belongs on a dashboard and should not wake anybody. When people get many alerts that need no action, they start to ignore the important ones too.

<div style="break-inside: avoid">

## 11. What is the Datadog Agent, and why is it required?

The **Datadog Agent** is a small program that runs on our machine or server. It collects metrics, logs and other monitoring data and sends them to Datadog.

For example, we install one Agent on a payroll server, and the CPU and memory graphs of that server appear in Datadog.

**Why we need it.** Something on our side must gather the data and send it.

</div>

**We do not install Datadog itself on our servers.** We install only the Datadog Agent, which collects the data and sends it to the hosted platform.

<div style="break-inside: avoid">

| It collects | From |
| --- | --- |
| System metrics | The host machine: CPU, memory, disk, network |
| [Integration](#14-datadog-integrations) metrics | Other software on the host, such as Postgres |
| Logs | Log files, or the output of a container |
| Traces | The tracer library inside the application |

</div>

<div style="break-inside: avoid">

Each application could send its data to Datadog on its own, but that would create four problems. An API key is a secret value that lets a program send data to our Datadog account.

| Without an Agent | With the Agent |
| --- | --- |
| Every service needs an API key | The Agent holds the key |
| Every service opens its own connection | Data is sent in compressed batches |
| A network failure loses data | The Agent keeps the data for a time and tries again |
| Nothing reports host CPU or disk | The Agent sees the whole machine |

</div>

**The Agent collects, and the tracer instruments.** To instrument code means to add measurement to it. Host metrics and log files are collected without any change to the application. Traces and custom metrics need a library or client inside the application.

<div style="break-inside: avoid">

| Where it runs | How |
| --- | --- |
| A virtual machine | Installed as a service of the operating system |
| Kubernetes | A DaemonSet, so there is one Agent on each node |
| A container host | In its own container |

</div>

<div style="break-inside: avoid">

## 12. Agent architecture

The **Agent architecture** has one main process and a few separate processes, such as the APM Agent for traces. A process is a running program. Each part inside the Agent handles one kind of data.

For example, custom metrics arrive but traces do not, so we check the Trace Agent and its port.

**Why we need it.** When some data is missing, we must know which part to check.

</div>

<figure>
<svg viewBox="0 0 700 240" width="94%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle" font-size="12">
  <defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#5b6067"/></marker></defs>
  <rect x="168" y="18" width="322" height="214" rx="4" fill="#f4f5f6" stroke="#8a9097" stroke-dasharray="5 4"/>
  <g fill="#6b7280"><rect x="6" y="34" width="112" height="34" rx="3"/><rect x="6" y="84" width="112" height="34" rx="3"/><rect x="6" y="134" width="112" height="34" rx="3"/><rect x="6" y="184" width="112" height="34" rx="3"/></g>
  <g fill="#2f7d4f"><rect x="180" y="34" width="130" height="34" rx="3"/><rect x="180" y="84" width="130" height="34" rx="3"/><rect x="180" y="134" width="130" height="34" rx="3"/><rect x="180" y="184" width="130" height="34" rx="3"/></g>
  <rect x="368" y="46" width="104" height="60" rx="3" fill="#4a7db5"/>
  <rect x="580" y="100" width="114" height="48" rx="3" fill="#1f3f5f"/>
  <g fill="#ffffff"><text x="62" y="55">Host, integrations</text><text x="62" y="105">Our application</text><text x="62" y="155">Tracer library</text><text x="62" y="205">Log files</text><text x="245" y="55">Collector</text><text x="245" y="105">DogStatsD</text><text x="245" y="155">Trace Agent</text><text x="245" y="205">Logs Agent</text><text x="420" y="80">Forwarder</text><text x="637" y="128">Datadog</text></g>
  <g stroke="#5b6067" fill="none" marker-end="url(#a)"><path d="M118 51H178"/><path d="M118 101H178"/><path d="M118 151H178"/><path d="M118 201H178"/><path d="M310 51H366"/><path d="M310 101H338V88H366"/><path d="M472 76H520V112H578"/><path d="M310 151H540V128H578"/><path d="M310 201H560V140H578"/></g>
  <g fill="#14181c" font-size="10"><text x="142" y="96">8125/UDP</text><text x="142" y="146">8126/TCP</text><text x="325" y="12" font-size="12" font-weight="bold">Datadog Agent</text></g>
</svg>
<figcaption>Metrics leave through the Forwarder. The Trace Agent and the Logs Agent send their data to Datadog themselves.</figcaption>
</figure>

<div style="break-inside: avoid">

| Part | Does |
| --- | --- |
| Collector | Runs system and integration checks on a schedule |
| Forwarder | Sends metrics to Datadog and tries again after a failure |
| [DogStatsD](#13-what-is-dogstatsd) | Listens for custom metrics from our applications |
| Trace Agent | Receives spans from tracer libraries |
| Logs Agent | Reads log files, or the output of a container |

</div>

<div style="break-inside: avoid">

Two of these parts listen on network ports, and both numbers are worth remembering. A port is a numbered entry point on a machine.

```text
8125/UDP   DogStatsD, for custom metrics
8126/TCP   Trace Agent, for spans
```

</div>

**A short network problem does not lose metrics.** The checks keep running, and the Forwarder keeps unsent metrics in memory and tries again. When that space is full, data is dropped. Storage on disk is possible, but we have to turn it on.

<div style="break-inside: avoid">

## 13. What is DogStatsD?

**DogStatsD** is the part of the Agent that receives custom metrics from our applications. A custom metric is a number that we define ourselves. DogStatsD passes the metrics to the Forwarder, which sends them to Datadog.

For example, we count each charge that is created, with [tags](#15-tags) for the environment and the type of customer.

**Why we need it.** The host metrics do not know anything about our business.

```java
statsd.incrementCounter("charges.created", "env:production", "tier:premium");
```

</div>

**DogStatsD is the Datadog version of StatsD.** StatsD is an older and widely used way to send metrics. Datadog added tags and percentile distributions to it.

**It normally uses UDP (User Datagram Protocol), on purpose.** UDP is a network protocol that sends a message without waiting for a reply. So our code does not wait for the Agent, and metric collection does not slow down or block a request. A Unix socket, which is a local file-like channel, can also be used.

**The cost of this choice is that delivery is not guaranteed.** A lost network packet is a lost data point. This is acceptable for a counter that is updated thousands of times. We should not use DogStatsD for any value that must be exact.

<div style="break-inside: avoid">

## 14. Datadog integrations

**Datadog integrations** are ready-made connections that let Datadog collect and monitor data from external services, applications and infrastructure.

For example, we give the Agent the address of our Postgres database, and database graphs appear.

**Why we need it.** Common software already has common metrics, so we should not write that code ourselves.

```yaml
init_config:
instances:
  - host: db.internal
    port: 5432
    username: datadog
```

</div>

The database password is also needed, but it is left out of this example. Each integration is a prepared configuration for one technology. Many are turned on in the Agent, but the integrations for cloud providers are mostly set up on the Datadog website.

**One integration often brings three things.** We get the metrics of that technology, a dashboard that is already built for them, and suggested monitors.

**We look for an integration before we write a custom metric.** Datadog has more than 1,000 of them, including Postgres, Kafka, Redis, the JVM, Kubernetes and the cloud providers. A custom metric that repeats one of these is unnecessary work.

<div style="break-inside: avoid">

## 15. Tags

**Tags** are labels that we add to data so that we can identify, group and filter it. A tag is written as a key and a value, such as `env:production` or `service:payroll`.

For example, the search `service:payroll env:production` selects the metrics, the logs and the traces of the live payroll service, so we investigate them together.

**Why we need it.** Tags let one search cover all kinds of data.

</div>

<div style="break-inside: avoid">

Three tags are reserved for a special use, and they matter more than the others.

| Tag | Means |
| --- | --- |
| `env` | Which environment: `production`, `staging` |
| `service` | Which service produced this data |
| `version` | Which release produced this data |

```bash
java -javaagent:dd-java-agent.jar \
  -Ddd.env=production -Ddd.service=payroll -Ddd.version=1.4.2 \
  -jar payroll.jar
```

</div>

A staging environment is a copy of production that is used for testing. Setting all three tags is called unified service tagging. It lets Datadog compare one release with the release before it.

**Tags that do not match are a very common mistake.** If a service is tagged `payroll` in one place and `payroll-service` in another, we get two sets of data that no search joins. Fixing it costs more with every dashboard and monitor that uses the wrong name.

<div style="break-inside: avoid">

## 16. Application Performance Monitoring (APM)

**APM** is a way to monitor the performance of an application and to find problems such as slow requests, errors and failures. In Datadog, APM is built from traces.

For example, the payroll service is slow, and APM shows that only the charge endpoint is slow.

**Why we need it.** We must know which part of the application is slow or failing.

</div>

<div style="break-inside: avoid">

| It gives | Which answers |
| --- | --- |
| Service map | Which service calls which |
| Latency per endpoint | Which endpoint is slow, and not just which service |
| Error rate per endpoint | Where the failures are |
| Slowest traces | A real example that we can open |
| Database queries | Which SQL (Structured Query Language) ran, with the values hidden, and how long it took |

</div>

<div style="break-inside: avoid">

These four words appear on many APM screens, and mixing them up makes the screens hard to read.

| Term | Means |
| --- | --- |
| Service | One application, such as `payroll` |
| Resource | One endpoint or query, such as `POST /api/v1/charges` |
| Trace | The whole journey of one request |
| Span | One step inside a trace |

</div>

**Metrics say that a service is slow, and APM says which endpoint and which call.** This difference is why we need both, and it is worth saying in an interview.

<div style="break-inside: avoid">

## 17. Datadog Java Agent

The **Java Agent** is a jar file that we attach to the JVM. It instruments the application while the classes are loaded. It is not the Datadog Agent, which is a separate program on the server.

For example, we add one flag to the start command of the payroll service, and its requests appear as traces.

**Why we need it.** We want traces from an existing service without editing it.

```bash
java -javaagent:dd-java-agent.jar \
  -Ddd.env=production -Ddd.service=payroll -Ddd.version=1.4.2 \
  -jar payroll.jar
```

</div>

<div style="break-inside: avoid">

It recognizes common libraries without any help and creates spans for them.

| Instrumented automatically | Produces |
| --- | --- |
| Servlets, Spring MVC (Model View Controller) | A span for each incoming request |
| JDBC (Java Database Connectivity) | A span for each database query, with the SQL |
| HTTP (Hypertext Transfer Protocol) clients | A span for each outgoing call |
| Kafka, JMS (Java Message Service) | Spans that connect the sender of a message to the receiver |

</div>

Those spans go to the Trace Agent on port 8126, so the application must be able to reach the Agent over the network.

**No code change is needed.** We set everything with JVM flags or environment variables, which are named settings that a program reads at start.

<div style="break-inside: avoid">

**For an important method, one annotation adds a span.** An annotation is a marker that starts with `@`. This one needs the `dd-trace-api` library in our project.

```java
@Trace(operationName = "payroll.calculate")
public BigDecimal calculate(Employee employee) { ... }
```

</div>

<div style="break-inside: avoid">

## 18. What is profiling?

**Profiling** measures what the code itself is doing while it runs: which methods use the CPU, which methods allocate memory, and where threads are waiting. A thread is one path of work inside a program.

For example, the charge endpoint is slow, and the profile shows that one method spends most of the time reading a large file.

**Why we need it.** APM says which endpoint is slow, and profiling says which method is slow.

```bash
java -javaagent:dd-java-agent.jar \
  -Ddd.profiling.enabled=true \
  -jar payroll.jar
```

</div>

<div style="break-inside: avoid">

| Kind | Measures | Finds |
| --- | --- | --- |
| CPU | Time that methods spend on a processor | A loop that does too much work, or slow parsing |
| Wall-clock | All time that passes, including waiting | A slow query, a lock, an idle thread |
| Allocation | Which code creates objects, even short-lived ones | Too much work for the garbage collector |
| Memory (heap) | What is still holding memory | A memory leak |
| Thread and lock | Where threads wait for each other | Lock contention |

</div>

A garbage collector is the part of Java that frees unused objects. A memory leak is memory that is kept although it is no longer needed. Lock contention means that several threads wait for the same lock.

**CPU time and wall-clock time are often confused.** A thread that waits one second for a database uses almost no CPU, but the user still waits that second. A CPU profile does not show it, but a wall-clock profile does. Most services spend much time waiting, so wall-clock is often more useful.

**Allocation and heap are also often confused.** Allocation profiling finds code that creates many short-lived objects, which costs garbage collection time but leaks nothing. Heap profiling finds objects that are still referenced although they should not be.

**Continuous profiling runs in production all the time.** Older profilers were attached during an investigation, often after the interesting moment had passed. A continuous profiler has a low enough cost to stay on, so the data for a slow period last week is already there.

**We read a profile as a flame graph.** Each box is a method, and its width shows how much of the measured amount belongs to it, including the methods that it calls. So we look for a wide box that has no wide box below it, because that method does the work itself.

<div style="break-inside: avoid">

## 19. SLIs and SLOs and SLA

**SLI (Service Level Indicator)**, **SLO (Service Level Objective)** and **SLA (Service Level Agreement)** are three different things, and each one builds on the one before it.

For example, we measure successful requests, we aim for 99.9%, and we promise customers 99.5%.

**Why we need it.** We need to agree on how reliable a service must be.

```text
SLI   what we measure
SLO   the target we set for it
SLA   the promise we make to a customer about it
```

</div>

<div style="break-inside: avoid">

We work through this for one endpoint of the payroll API. The SLI must be something that a user would notice, so it is the share of requests that were both successful and quick. A 5xx response is an HTTP status from 500 to 599, which means that the server failed.

```text
         requests that returned a non-5xx response in under 300 ms
SLI  =   --------------------------------------------------------
                          all valid requests
```

</div>

<div style="break-inside: avoid">

The SLO is a target for that number over a period of time, and the SLA is the version that is written into a contract.

|  | For the payroll API |
| --- | --- |
| SLI | Share of requests under 300 ms with a non-5xx response |
| SLO | 99.9% over 30 days, internal |
| SLA | 99.5% over 30 days, or the customer gets a 10% credit |

</div>

<div style="break-inside: avoid">

These are example numbers for one period of 30 days.

| Measure | Value |
| --- | --- |
| Valid requests | 12,000,000 |
| Failed or slower than 300 ms | 9,600 |
| SLI achieved | 99.92% |
| SLO target | 99.9%, so it was met |
| Error budget for the period | 12,000 requests |
| Budget used | 9,600, which is 80% |
| Budget remaining | 2,400, which is 20% |

</div>

**The error budget is the number of failures that the SLO still allows.** At 99.9% of 12,000,000 requests, 12,000 requests may fail. If we had used 9,600 of them with ten days still left, there would be very little room for a risky release.

<div style="break-inside: avoid">

An availability SLI measures the time in which the service works. For it, the same calculation gives an amount of time in place of a number of requests.

| SLO | Budget per 30 days |
| --- | --- |
| 99% | About 7 hours |
| 99.9% | About 43 minutes |
| 99.95% | About 22 minutes |
| 99.99% | About 4 minutes |

</div>

**A good SLI measures something that the user feels.** Request success and latency are good choices. CPU is not, because a busy machine that answers every request correctly is not an incident.

In Datadog, an SLO can be based on a ratio of two metric queries, on monitors, or on time slices, which are short periods that are each counted as good or bad. Datadog then tracks the error budget and how fast we are using it.

<div style="break-inside: avoid">

## 20. Why do we need SLIs, SLOs and an SLA?

**SLIs, SLOs and an SLA** each answer a different question: what we measure, what we aim for, and what we promise.

For example, the error budget is spent, so the team fixes reliability before it adds the next feature.

**Why we need them.** Without a number, people only argue about whether the service is reliable enough.

|  | Set by | Audience | Result of missing it |
| --- | --- | --- | --- |
| SLI | Us | Internal | None. It is a measurement |
| SLO | Us | Internal | We decide to stop and fix |
| SLA | A contract | The customer | Money, usually a credit |

</div>

**The SLO is set stricter than the SLA.** So when we miss our internal target, we get a warning before we have to pay the customer.

**The error budget turns reliability into a decision.** If budget remains, we can keep releasing features. If the budget is spent, our next work is reliability. This replaces the argument about whether a new problem is serious enough to act on.

**We do not set an SLO of 100 percent.** It leaves no error budget, so no release would ever be acceptable. A target that cannot be met is soon ignored, so it no longer guides anyone.

<div style="break-inside: avoid">

## The pieces together

| Piece | Answers |
| --- | --- |
| Metric | How many, and how fast |
| Log | What happened to this one request |
| Trace | Where the time went |
| Event | What changed, and when |
| Dashboard | What is the state of this service |
| Monitor | The rule that decides that something is wrong |
| Alert | The message that the rule sends |
| Agent | What collects and sends the data |
| DogStatsD | How our own metrics reach the Agent |
| Integration | Ready-made collection for a known technology |
| Tag | What connects all of the data |
| APM | Which endpoint is slow, and which call inside it |
| Java Agent | How a Java service is traced without a code change |
| Profiling | Which method inside the slow endpoint |
| SLI and SLO | Whether the service is reliable enough, as a number |
| Error budget | Whether the next work is a feature or a fix |

</div>

For example, during a release, a deploy event appears on the dashboard. Ten minutes later, the error metric crosses the threshold of a monitor, and an alert reaches the on-call channel. The dashboard shows that the rise starts at the deploy marker.

We filter the traces by `service:payroll version:1.4.2` and see that the time goes to one call to another service. The logs for those traces contain the error. We roll back, which means that we return to the version before `1.4.2`, and the error rate goes back to normal.

**Practice:** set up the tags first. Everything above works only when `env`, `service` and `version` mean the same thing in metrics, logs and traces.
