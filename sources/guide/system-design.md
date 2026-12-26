# System Design

## 1. Vertical vs. Horizontal Scaling

**Scaling** means making a system able to handle more work. Vertical scaling means making one machine more powerful, and it is also called scaling up. Horizontal scaling means adding more machines and dividing the work between them, and it is also called scaling out.

<div style="break-inside: avoid">

For example, our order service runs on one server that can handle 500 requests a second. On a Friday evening, 1,500 requests arrive every second. So requests wait, pages become slow and some requests time out. With vertical scaling, we use a machine with four times the CPU (Central Processing Unit) and memory. With horizontal scaling, we run three servers, and a load balancer sends each request to one of them. Horizontal scaling means adding servers that do the same job, so moving the database and the APIs (Application Programming Interfaces) to separate servers is not horizontal scaling.

<figure>
<svg viewBox="0 0 700 290" width="640" xmlns="http://www.w3.org/2000/svg" style="font-family: Calibri, Carlito, Arial, sans-serif">
<defs><marker id="vh1" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" fill="#2f5d8a"/></marker></defs>
<text x="165" y="26" text-anchor="middle" font-size="18" font-weight="700" fill="#1a1d21">Vertical: scale up</text>
<rect x="20" y="130" width="90" height="76" rx="6" fill="#2f5d8a"/>
<text x="65" y="158" text-anchor="middle" font-size="16" font-weight="700" fill="#ffffff">Server</text>
<text x="65" y="178" text-anchor="middle" font-size="13" fill="#ffffff">4 cores</text>
<text x="65" y="195" text-anchor="middle" font-size="13" fill="#ffffff">16 GB</text>
<line x1="114" y1="168" x2="152" y2="168" stroke="#2f5d8a" stroke-width="2" marker-end="url(#vh1)"/>
<rect x="156" y="50" width="160" height="200" rx="6" fill="#1e3f5f"/>
<text x="236" y="136" text-anchor="middle" font-size="18" font-weight="700" fill="#ffffff">Same server</text>
<text x="236" y="160" text-anchor="middle" font-size="14" fill="#ffffff">much bigger</text>
<text x="236" y="188" text-anchor="middle" font-size="14" fill="#ffffff">16 cores</text>
<text x="236" y="207" text-anchor="middle" font-size="14" fill="#ffffff">64 GB</text>
<text x="165" y="276" text-anchor="middle" font-size="14" fill="#5b6067">one machine, more power</text>
<line x1="350" y1="20" x2="350" y2="270" stroke="#d8dce1" stroke-width="2"/>
<text x="535" y="26" text-anchor="middle" font-size="18" font-weight="700" fill="#1a1d21">Horizontal: scale out</text>
<rect x="375" y="105" width="105" height="90" rx="6" fill="#1e3f5f"/>
<text x="427" y="145" text-anchor="middle" font-size="16" font-weight="700" fill="#ffffff">Load</text>
<text x="427" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#ffffff">balancer</text>
<line x1="480" y1="140" x2="568" y2="76" stroke="#2f5d8a" stroke-width="2" marker-end="url(#vh1)"/>
<line x1="480" y1="150" x2="568" y2="150" stroke="#2f5d8a" stroke-width="2" marker-end="url(#vh1)"/>
<line x1="480" y1="160" x2="568" y2="224" stroke="#2f5d8a" stroke-width="2" marker-end="url(#vh1)"/>
<rect x="570" y="48" width="120" height="56" rx="6" fill="#2f7d4f"/>
<text x="630" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#ffffff">Server 1</text>
<text x="630" y="91" text-anchor="middle" font-size="13" fill="#ffffff">500 a second</text>
<rect x="570" y="122" width="120" height="56" rx="6" fill="#2f7d4f"/>
<text x="630" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#ffffff">Server 2</text>
<text x="630" y="165" text-anchor="middle" font-size="13" fill="#ffffff">500 a second</text>
<rect x="570" y="196" width="120" height="56" rx="6" fill="#2f7d4f"/>
<text x="630" y="220" text-anchor="middle" font-size="16" font-weight="700" fill="#ffffff">Server 3</text>
<text x="630" y="239" text-anchor="middle" font-size="13" fill="#ffffff">500 a second</text>
<text x="535" y="276" text-anchor="middle" font-size="14" fill="#5b6067">three machines divide 1,500 requests a second</text>
</svg>
<figcaption>Vertical scaling makes one server bigger. Horizontal scaling adds servers and divides the requests between them.</figcaption>
</figure>

</div>

**Scaling vertically is a good first step, but it has limits.** It does not require any code changes or create new problems. So, upgrading to a bigger database machine can often fix the issue within a few hours. However, even the biggest machine has a limit, the cost increases faster than the extra capacity, and if that one machine fails, the entire database goes down.

**The most common way to scale vertically is to change the machine to a bigger size in the cloud.** For example, we move from 4 cores and 16 GB (Gigabytes) to 8 cores and 32 GB. We use this most often for databases, because splitting a database across machines is much harder. We follow these steps:

1. **Find the limit first.** We check whether CPU, memory, disk or network is running out.
2. **Go up one size.** We pick a larger size, or one with more of what is missing, such as memory.
3. **Plan for a restart,** because resizing usually needs one. We do it when traffic is low, or we upgrade a standby server first and switch to it.
4. **Check the results.** We watch the same measurements afterwards, and we go back down if we do not use the extra size.

In Kubernetes, the same idea means giving a pod more CPU and memory by raising its requests and limits.

**Horizontal scaling requires servers to be stateless.** State means any information a server remembers between two requests, such as a user's login session, a shopping cart, an uploaded file, a request counter or the progress of a long job. A stateless server does not store this information, so any server can handle any request.

For example, a user logs in on server 1, and server 1 stores the login session in its own memory. The next request goes to server 2. Server 2 does not have the session, so the user is logged out. To fix this, we store sessions in a shared place, such as Redis, that every server can read.

**Horizontal scaling also improves availability, but it makes the system more complex.** If we have ten servers and one fails, we lose only ten percent of the capacity. If we have one big server and it fails, the whole service stops. However, the system is now distributed. The servers communicate over a network, and some parts can fail while other parts continue to work.

**The most common way to scale horizontally is to run several copies of the service behind a load balancer, and to change the number of copies automatically with traffic.** We follow these steps:

1. **Make the service stateless.** We keep sessions and files in a shared place, such as Redis or object storage.
2. **Put the copies behind a load balancer.** It sends each request to a healthy copy.
3. **Turn on autoscaling.** It adds copies when CPU use or the request count is high, and removes them when it is low.
4. **Set a minimum and a maximum.** We run at least 2 copies, so one failure does not stop the service, and we set a limit to control cost.
5. **Watch the database.** More copies open more connections, so the database often becomes the next limit.

In Kubernetes, the Horizontal Pod Autoscaler adds and removes pods for us.

For databases, we use two different approaches to handle more read and write requests. For read requests, we add [read replicas](#read-replicas) to distribute the load. For write requests, we use [sharding](#sharding), which means splitting data across multiple machines. We use sharding only when one machine can no longer handle all the write requests or store all the data.

**In practice, we use both types of scaling.** For web servers, we add more servers, because they are stateless, so this is cheap and safe. For databases, we first move to a bigger machine. We split the data across multiple machines only at the end, because this is the hardest change to make.

## 2. Load Balancing

<div style="break-inside: avoid">

A **load balancer** is a server that receives every request and sends each one to one of several identical backend servers.

For example, we run three order servers, and the load balancer sends each request to one of them.

**Why we need it.** A client does not know which server to call. If every client calls server 1, that server becomes overloaded while the other two do nothing. If server 2 fails, clients that still call it get errors. So we need one address for all clients, and one component that chooses the server.

<figure>
<svg viewBox="0 0 700 240" width="640" xmlns="http://www.w3.org/2000/svg" style="font-family: Calibri, Carlito, Arial, sans-serif">
<defs><marker id="ah1" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" fill="#2f5d8a"/></marker><marker id="ah1r" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" fill="#b3382f"/></marker></defs>
<rect x="20" y="90" width="120" height="60" rx="6" fill="#f4f5f7" stroke="#d8dce1"/>
<text x="80" y="126" text-anchor="middle" font-size="17" fill="#1a1d21">Clients</text>
<line x1="140" y1="120" x2="228" y2="120" stroke="#2f5d8a" stroke-width="2" marker-end="url(#ah1)"/>
<rect x="230" y="65" width="170" height="110" rx="6" fill="#1e3f5f"/>
<text x="315" y="108" text-anchor="middle" font-size="18" font-weight="700" fill="#ffffff">Load balancer</text>
<text x="315" y="132" text-anchor="middle" font-size="14" fill="#ffffff">picks a server</text>
<text x="315" y="152" text-anchor="middle" font-size="14" fill="#ffffff">runs health checks</text>
<line x1="400" y1="105" x2="518" y2="46" stroke="#2f5d8a" stroke-width="2" marker-end="url(#ah1)"/>
<line x1="400" y1="120" x2="518" y2="122" stroke="#2f5d8a" stroke-width="2" marker-end="url(#ah1)"/>
<line x1="400" y1="135" x2="518" y2="196" stroke="#b3382f" stroke-width="2" stroke-dasharray="6 4" marker-end="url(#ah1r)"/>
<rect x="520" y="20" width="160" height="52" rx="6" fill="#2f7d4f"/>
<text x="600" y="42" text-anchor="middle" font-size="16" font-weight="700" fill="#ffffff">Server 1</text>
<text x="600" y="61" text-anchor="middle" font-size="13" fill="#ffffff">healthy</text>
<rect x="520" y="96" width="160" height="52" rx="6" fill="#2f7d4f"/>
<text x="600" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#ffffff">Server 2</text>
<text x="600" y="137" text-anchor="middle" font-size="13" fill="#ffffff">healthy</text>
<rect x="520" y="172" width="160" height="52" rx="6" fill="#ffffff" stroke="#b3382f" stroke-width="2" stroke-dasharray="6 4"/>
<text x="600" y="194" text-anchor="middle" font-size="16" font-weight="700" fill="#b3382f">Server 3</text>
<text x="600" y="213" text-anchor="middle" font-size="13" fill="#b3382f">failed, gets no traffic</text>
</svg>
<figcaption>Clients see one address. The load balancer chooses a healthy server and stops sending to a failed one.</figcaption>
</figure>

</div>

**The load balancer gives clients one address, divides the requests between servers, and stops sending requests to a server that fails its [health check](#8-heartbeats-health-checks).** So we can add, remove or replace a server, and the clients do not notice any change. This works because the servers are stateless, so any server can handle any request.

The load balancer does the health check: for example, every 5 seconds it calls `/health` on each server. We, the developers or the DevOps team, configure this interval and how many failures in a row mark a server as unhealthy.

**Round Robin does not check how busy a server is.** It simply sends requests in order: Server 1, Server 2, Server 3, and then starts again from Server 1. It works well when all requests take almost the same time. But when requests take very different amounts of time, we use the Least Connections approach, which sends new requests to the server handling the fewest active connections.

For example, one request takes 10 milliseconds and another takes 5 seconds. Round robin can send a second slow request to a server that is already busy, while another server has nothing to do.

In practice, we start with round robin, which is the default in Nginx and in the GCP (Google Cloud Platform) Application Load Balancer. Reports, file uploads and AI (Artificial Intelligence) calls are typical cases where request times differ a lot.

**Hash-based routing sends requests from the same client or with the same key to the same server.** IP (Internet Protocol) Hash and Consistent Hash are useful when each server stores its own local cache for users. However, this can make some servers much busier than others. For example, many users may share the same IP address, causing most of their requests to go to one server. Another option is Weighted Round Robin, which sends more requests to servers with higher capacity.

**A load balancer can work at Layer 4 or Layer 7.** A Layer 4 load balancer only looks at the connection details, such as the IP address and port. A Layer 7 load balancer reads the HTTP (Hypertext Transfer Protocol) request, including its URL (Uniform Resource Locator) path, headers and cookies. For example, it can send requests for `/orders` to order servers and `/menu` to menu servers. Layer 7 is commonly used for web applications, while Layer 4 is better for normal TCP (Transmission Control Protocol) traffic. We use Layer 4 for database connections or when handling a very large number of connections because it does less work for each request. Layer 7 needs more CPU because it reads the HTTP request.

**A Sticky Session sends requests from the same client to the same server every time.** The load balancer uses a cookie to remember which server should handle that client. However, this can make some servers busier than others. Also, users may lose their sessions if their assigned server fails. Instead, we can store sessions in a shared storage system like Redis. This removes the need for Sticky Sessions.

**A load balancer should not become a Single Point of Failure.** This means its failure should not stop the entire system. To avoid this, we run two or more load balancers in different zones and make them available through one address. We can also use a managed load balancer service provided by the cloud provider.

When an application runs in multiple regions, DNS (Domain Name System) sends users to the nearest region. However, DNS responses are cached, so if a region fails, it can take a few minutes to send users to another region.

## 3. Caching

A **cache** keeps a copy of data in a place that is fast to read, when the original source is slow. So repeated reads do not go to the slow source. We can cache at several levels: the browser, a [CDN (Content Delivery Network)](#4-cdn), the memory of the application, a shared cache such as Redis, and the database itself.

For example, a restaurant menu is read 1,000 times a minute but changes only once a day.

**Why we need it.** A database read takes about 50 milliseconds, but a read from memory takes about 1 millisecond. If we read the menu from the database every time, we waste time and database capacity, even though the menu has not changed.

<div style="break-inside: avoid">

**The pattern we use most is cache aside.** First, the application checks the cache. If the key is there, which is called a hit, it returns the cached copy. If the key is not there, which is called a miss, it reads the database, stores the result in the cache, and returns it.

```text
read:  cache hit  → return the copy
       cache miss → read the database → store in the cache → return
write: update the database → delete the cached key
```

</div>

**The most important number is the hit ratio, the percentage of reads that the cache answers.** For example, with a hit ratio of 90 percent, 10 of every 100 reads go to the database. With 99 percent, only 1 does. So a small increase in the hit ratio greatly reduces the database load.

**A cache has one problem that the database does not have: its copy can be old.** When we update the database, the cache still has the old value until something changes it. This is the main problem with any cache. So when we design a cache, we mainly decide how old the data is allowed to be.

**We have three ways to limit old data.** A TTL (Time To Live) removes an entry after a set time, so the data can be out of date only for that time. We can also delete the key when we write, which removes the old copy immediately, if the delete succeeds.

The third way is a versioned key, such as `menu:41:v7`. A new version gets a new key, so the data is never old. However, the client must know the current version.

**Write through and write back write to the database at different times.** Write through writes to the cache and the database in the same call, so both have the same data, but every write is slower. Write back writes only to the cache and updates the database later. It is the fastest, but we lose data if the cache fails first. So we can use it for counters, but never for payments.

**Eviction means choosing which entry to remove when the cache is full.** LRU (Least Recently Used) removes the entry that has not been used for the longest time. LFU (Least Frequently Used) removes the entry that is used least often. Neither is always right. For example, one large scan can remove all the frequently used entries from an LRU cache.

## 4. CDN

A **CDN** is a group of servers placed in different locations around the world. It stores copies of website content, such as images, videos and files, and delivers them from the server geographically closest to the user.

For example, if a user is in Chennai, the CDN may send images and files from a server in Chennai or Mumbai instead of a server in the USA (United States of America).

**Why we need it.** A long distance makes requests slow. For example, suppose a user in Chennai calls our server in Virginia, in the USA. Each request must travel to the other side of the world and come back. This takes about 250 milliseconds before the server even starts working, and one page makes many requests. However, images and scripts are the same for every user. So, a copy stored in Chennai can reach the user in about 20 milliseconds.

<div style="break-inside: avoid">

The CDN server near the user is called the edge. Our own main server, where the content is created, is called the origin.

```text
user → nearest edge server → hit:  reply from the edge
                           → miss: origin → edge stores a copy → reply
```

</div>

**A CDN reduces the distance between users and servers.** It also protects the main server (origin) from heavy traffic. The origin receives only those requests that the CDN cannot handle. So, even if website traffic suddenly increases, most requests do not reach the origin. However, there are some drawbacks. Users may see old copies of content, we have to pay for the data delivered by the CDN, and debugging becomes harder because users may see a cached copy that is different from the latest content on the origin server.

**Pull is the default approach, while Push is useful for a few large files that we know about in advance.** With Pull, the CDN gets a file from the origin server when a user requests it for the first time. It then stores a copy for future requests. So, the first user in each region may have to wait. With Push, we upload files to the CDN before anyone requests them, for example, during a release or before sharing a video. However, we must manually remove old files when they are no longer needed.

**The cache key decides which requests get the same stored copy.** By default, the key is made from the host, the path and the query string. For example, a tracking parameter such as `?utm_source=mail` creates a separate copy for every campaign link. So, we remove from the key any parameter that does not change the response.

**A cache key with too many parts only makes the site slower, but a key with too few parts shows wrong results.** For example, suppose the response changes with the language header, but the header is not part of the key. Then one user may see the page in another user's language. The `Vary` header lists the other parts that the key must include.

**The origin uses the `Cache-Control` header to tell the CDN how long to keep a copy.** Some files are fingerprinted, which means the file name has a short code made from the file content, such as `app.3f9a1c.js`. Such a file never changes, so we can use <code style="white-space:nowrap">max-age=31536000, immutable</code>. This tells the CDN to keep it for one year. Pages that change often are kept only for a short time.

**We change the file name instead of purging.** Purging means asking every CDN server to delete a file. For example, suppose we release new code and purge `app.js`. This takes from a few seconds to a few minutes, and we cannot be sure that every server has finished. But if we give the file a new name, such as `app.7b2e90.js`, the CDN treats it as a new file. So, users never get the old copy, and we do not need to purge.

**We must never store private responses on the CDN.** For example, suppose a page shows a user's name or orders, and the CDN stores a copy by its address. Then the next visitor gets the same page and can see that private data. So, we store only public content. We mark every other response as `private` or `no-store`.

## 5. Database Scaling

**Database scaling** means keeping a database fast as data and traffic grow.

For example, we first fix slow queries with indexes, and we split the data across several machines only at the end.

**Why the order matters.** Each step costs more than the one before it, and it is harder to undo. So we take the steps in this order, and we stop as soon as the problem is solved.

```text
indexes → cache → bigger machine → read replicas → partitions → shards
```

1. **[Indexes](#6-indexing).** We first fix slow queries. An index lets the database find rows without reading the whole table.
2. **Cache.** We keep data that is read often in a fast store such as Redis, so fewer requests reach the database.
3. **Bigger machine.** We add CPU, memory or faster disk, whichever is running out. This is vertical scaling.
4. **Read replicas.** We add copies of the database that answer read requests, while writes still go to the main database. This is horizontal scaling.
5. **Partitioning.** We split a large table into smaller parts inside the same database, so a query that needs only one part does not read the others.
6. **Sharding.** We split the data across several machines, so each machine handles only a part of the writes. This is also horizontal scaling.

<div style="break-inside: avoid">

<span id="read-replicas"></span>A **read replica** is a copy of the database that handles reads. The main database, called the primary, handles every write and copies the changes to the replicas.

<figure>
<svg viewBox="0 0 700 240" width="640" xmlns="http://www.w3.org/2000/svg" style="font-family: Calibri, Carlito, Arial, sans-serif">
<defs><marker id="ah2" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" fill="#2f5d8a"/></marker><marker id="ah2g" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" fill="#5b6067"/></marker></defs>
<rect x="20" y="95" width="120" height="60" rx="6" fill="#f4f5f7" stroke="#d8dce1"/>
<text x="80" y="131" text-anchor="middle" font-size="17" fill="#1a1d21">Application</text>
<line x1="140" y1="108" x2="258" y2="52" stroke="#2f5d8a" stroke-width="2" marker-end="url(#ah2)"/>
<text x="178" y="68" font-size="13" fill="#2f5d8a" font-weight="700">writes</text>
<line x1="140" y1="125" x2="258" y2="126" stroke="#2f5d8a" stroke-width="2" marker-end="url(#ah2)"/>
<line x1="140" y1="142" x2="258" y2="198" stroke="#2f5d8a" stroke-width="2" marker-end="url(#ah2)"/>
<text x="178" y="190" font-size="13" fill="#2f5d8a" font-weight="700">reads</text>
<rect x="260" y="20" width="170" height="56" rx="6" fill="#1e3f5f"/>
<text x="345" y="45" text-anchor="middle" font-size="17" font-weight="700" fill="#ffffff">Primary</text>
<text x="345" y="64" text-anchor="middle" font-size="13" fill="#ffffff">takes every write</text>
<rect x="260" y="100" width="170" height="52" rx="6" fill="#2f5d8a"/>
<text x="345" y="123" text-anchor="middle" font-size="16" font-weight="700" fill="#ffffff">Replica 1</text>
<text x="345" y="141" text-anchor="middle" font-size="13" fill="#ffffff">serves reads</text>
<rect x="260" y="172" width="170" height="52" rx="6" fill="#2f5d8a"/>
<text x="345" y="195" text-anchor="middle" font-size="16" font-weight="700" fill="#ffffff">Replica 2</text>
<text x="345" y="213" text-anchor="middle" font-size="13" fill="#ffffff">serves reads</text>
<path d="M430,48 C490,48 490,126 432,126" fill="none" stroke="#5b6067" stroke-width="2" stroke-dasharray="6 4" marker-end="url(#ah2g)"/>
<path d="M430,56 C540,56 540,198 432,198" fill="none" stroke="#5b6067" stroke-width="2" stroke-dasharray="6 4" marker-end="url(#ah2g)"/>
<text x="560" y="115" font-size="14" fill="#5b6067">changes are copied</text>
<text x="560" y="134" font-size="14" fill="#5b6067">after the commit, so</text>
<text x="560" y="153" font-size="14" fill="#5b6067">replicas run a little</text>
<text x="560" y="172" font-size="14" fill="#5b6067">behind the primary</text>
</svg>
<figcaption>Writes go to the primary. Replicas copy the changes and serve reads.</figcaption>
</figure>

</div>

**Read replicas help with reads, but not with writes.** Every write still goes to one primary, and each replica holds a full copy of the data. Most applications read much more than they write, so replicas remove a lot of load from the primary. However, all the data must still fit on one machine.

**The primary copies changes to the replicas by itself.** It records every change in a log and sends that log to each replica, usually after it has already replied "success" to our application.

**Replication lag means a replica can return old data.** Replication is usually asynchronous, which means the primary confirms a write before the replicas receive it. For example, a user saves a profile. The next page reads from a replica and shows the old profile. This is called a read after write problem.

**Usually, we fix this by reading from the primary for a short time after a write.** Another option is synchronous replication, where the primary waits until a replica has the data. However, writes become slower, and they stop if the replica is down. So we decide which reads must show the latest data.

**If the primary fails, we can make a replica the new primary, but we can lose the latest writes.** With asynchronous replication, some changes may not have reached the replica yet, so they are lost. This is the same trade-off again: faster writes mean the data is less safe.

**Partitioning splits one large table into smaller parts inside one database.** We can split by range, such as orders by month, by list, such as region, or by hash. A query that filters on the partition key reads only one part. We can remove an old month by deleting its partition. Partitioning does not add machines, so we are still limited to one machine.

<div style="break-inside: avoid">

<span id="sharding"></span>**Sharding** splits the data across several databases, called shards, and each shard holds one part of the data. A shard key decides which shard stores a row.

<figure>
<svg viewBox="0 0 700 230" width="640" xmlns="http://www.w3.org/2000/svg" style="font-family: Calibri, Carlito, Arial, sans-serif">
<defs><marker id="ah3" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" fill="#2f5d8a"/></marker></defs>
<rect x="20" y="85" width="120" height="60" rx="6" fill="#f4f5f7" stroke="#d8dce1"/>
<text x="80" y="121" text-anchor="middle" font-size="17" fill="#1a1d21">Application</text>
<line x1="140" y1="115" x2="228" y2="115" stroke="#2f5d8a" stroke-width="2" marker-end="url(#ah3)"/>
<rect x="230" y="65" width="170" height="100" rx="6" fill="#1e3f5f"/>
<text x="315" y="103" text-anchor="middle" font-size="18" font-weight="700" fill="#ffffff">Router</text>
<text x="315" y="127" text-anchor="middle" font-size="14" fill="#ffffff">shard key: customer_id</text>
<text x="315" y="146" text-anchor="middle" font-size="14" fill="#ffffff">customer_id mod 3</text>
<line x1="400" y1="100" x2="518" y2="44" stroke="#2f5d8a" stroke-width="2" marker-end="url(#ah3)"/>
<line x1="400" y1="115" x2="518" y2="116" stroke="#2f5d8a" stroke-width="2" marker-end="url(#ah3)"/>
<line x1="400" y1="130" x2="518" y2="188" stroke="#2f5d8a" stroke-width="2" marker-end="url(#ah3)"/>
<rect x="520" y="16" width="160" height="56" rx="6" fill="#2f5d8a"/>
<text x="600" y="40" text-anchor="middle" font-size="16" font-weight="700" fill="#ffffff">Shard 0</text>
<text x="600" y="60" text-anchor="middle" font-size="13" fill="#ffffff">customers 9, 12, 15</text>
<rect x="520" y="88" width="160" height="56" rx="6" fill="#2f5d8a"/>
<text x="600" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#ffffff">Shard 1</text>
<text x="600" y="132" text-anchor="middle" font-size="13" fill="#ffffff">customers 7, 10, 13</text>
<rect x="520" y="160" width="160" height="56" rx="6" fill="#2f5d8a"/>
<text x="600" y="184" text-anchor="middle" font-size="16" font-weight="700" fill="#ffffff">Shard 2</text>
<text x="600" y="204" text-anchor="middle" font-size="13" fill="#ffffff">customers 8, 11, 14</text>
</svg>
<figcaption>The shard key sends every row of one customer to one database.</figcaption>
</figure>

</div>

**The shard key is the most difficult decision to change later.** A good key has many different values, divides the load evenly and appears in most queries, so each query goes to only one shard. `customer_id` is a good key for an order service. A timestamp is a bad key, because all new writes go to the newest shard. A country is also bad, because a few countries have most of the users.

**There are three ways to map a key to a shard: range, hash and directory.** Range gives each shard a continuous group of keys. This helps range queries, but all new writes go to the newest range. Hash divides the keys evenly, but a range query must then read every shard.

A directory is a lookup table that stores which shard holds each key. With it, we can move one large customer without moving the others. The directory must be fast and always available.

**If we use simple modulo and add a shard, most of the data has to move.** For example, a key goes to shard `key mod number of shards`. When we go from 4 shards to 5, key 7 moves from shard 3 to 2, key 10 from 2 to 0, key 13 from 1 to 3, and only key 22 stays on shard 2. So three of the four keys moved, and we must copy each moved row.

**Consistent hashing moves much less data.** It places the shards and the keys on a circle, called a ring. So a new shard takes only the keys that are next to it. Many teams also create more logical shards than machines, so a new machine can simply take some complete shards.

**A hot shard is the most common problem.** A hot shard gets more traffic than the other shards, because one customer is very large or one key is very popular. Adding more shards does not help, because the popular key is still on one shard. Instead, we split that shard, give the large customer a separate shard, or cache the data that is read very often.

**With sharding, we lose features that a single database gives us, so we use it only at the end.** One statement can no longer join or update data across shards. Auto increment ids from different shards can be the same, so we use an id generator. A report must query every shard. A distributed database can manage the shards for us, but it has the same trade-offs.

## 6. Indexing

**Indexing** is a way to organize data so we can find information faster without searching through every record.

For example, in a database, an index on the `email` column helps us find a user's record quickly instead of checking every row one by one.

**Why we need it.** For example, an `orders` table has 10 million rows, and we search for `WHERE customer_id = 41`. Without an index, the database reads every row, which is called a full table scan, and it takes seconds. With an index on `customer_id`, it reads only a few pages.

<div style="break-inside: avoid">

**Most indexes are B-trees, which are sorted trees of pages.** A page is a block of keys. Each page in the upper levels shows which child page holds which range of keys. The bottom pages, called leaves, point to the rows. A search starts at the top page, called the root, and follows one path down to a leaf.

<figure>
<svg viewBox="0 0 700 250" width="640" xmlns="http://www.w3.org/2000/svg" style="font-family: Calibri, Carlito, Arial, sans-serif">
<defs><marker id="b1" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" fill="#b3382f"/></marker><marker id="b2" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" fill="#5b6067"/></marker></defs>
<rect x="260" y="20" width="180" height="46" rx="6" fill="#1e3f5f"/>
<text x="350" y="50" text-anchor="middle" font-size="19" font-weight="700" fill="#ffffff">30  |  60</text>
<text x="456" y="48" font-size="13" fill="#5b6067">root page</text>
<line x1="320" y1="68" x2="150" y2="126" stroke="#5b6067" stroke-width="2" marker-end="url(#b2)"/>
<line x1="350" y1="68" x2="350" y2="126" stroke="#b3382f" stroke-width="3" marker-end="url(#b1)"/>
<line x1="380" y1="68" x2="550" y2="126" stroke="#5b6067" stroke-width="2" marker-end="url(#b2)"/>
<text x="362" y="100" font-size="13" fill="#b3382f" font-weight="700">30 &lt; 50 &lt; 60</text>
<rect x="40" y="128" width="220" height="46" rx="6" fill="#2f5d8a"/>
<text x="150" y="158" text-anchor="middle" font-size="18" font-weight="700" fill="#ffffff">10 | 20 | 25</text>
<rect x="260" y="128" width="180" height="46" rx="6" fill="#2f5d8a" stroke="#b3382f" stroke-width="3"/>
<text x="350" y="158" text-anchor="middle" font-size="18" font-weight="700" fill="#ffffff">40 | 50 | 55</text>
<rect x="460" y="128" width="200" height="46" rx="6" fill="#2f5d8a"/>
<text x="560" y="158" text-anchor="middle" font-size="18" font-weight="700" fill="#ffffff">70 | 80 | 90</text>
<text x="150" y="196" text-anchor="middle" font-size="13" fill="#5b6067">leaf pages</text>
<text x="350" y="196" text-anchor="middle" font-size="13" fill="#5b6067">leaf: 50 points to its row</text>
<text x="560" y="196" text-anchor="middle" font-size="13" fill="#5b6067">leaf pages</text>
<text x="350" y="232" text-anchor="middle" font-size="14" fill="#1a1d21">Two page reads find key 50, without looking at any other key.</text>
</svg>
<figcaption>A lookup for 50 reads the root and one leaf. Real pages hold hundreds of keys, so ten million rows need only three or four levels.</figcaption>
</figure>


</div>

**A tree has only a few levels because each page holds hundreds of keys.** Ten million rows need only three or four levels, so a search reads three or four pages instead of ten million rows. If we add a hundred times more rows, the tree gets only about one more level. So searches stay fast as the table grows.

**Because the index is sorted, it also helps range queries and sorting.** The leaf pages are linked in order. So for `WHERE created_at BETWEEN a AND b`, the database finds the first key and then reads the next leaves one by one. A hash index is even faster for one exact value, but it cannot search a range. That is why the B-tree is the default.

**A covering index answers a query without reading the table.** For example, we have an index on `(customer_id, total)`. The query `SELECT total WHERE customer_id = 41` can be answered from the index alone, because the index already has both columns. However, the index becomes bigger.

**In a sharded database, an index can be local or global.** A local index is stored on each shard and covers only the data on that shard. So a query that includes the shard key uses one index on one shard. A query on another column must ask every shard.

A global index is a separate lookup table for all shards, and it is itself sharded by the indexed column. It makes queries on that column fast, but every write must now update two places.

## 7. Forward Proxy vs. Reverse Proxy

A **proxy** is a server that sits between clients and servers and passes requests from one to the other. A forward proxy works for the clients, and a reverse proxy works for the servers.

A **Forward Proxy** is a server that sits between users and the internet. Instead of connecting directly to a website, our requests go through the proxy server, which forwards them to the website.

For example, a company can use a forward proxy to control which websites employees can access and hide their IP addresses from those websites.

A **Reverse Proxy** is a server that sits between users and our backend servers. Instead of connecting directly to a backend server, user requests first go through the reverse proxy, which forwards them to the correct server.

For example, we can use a reverse proxy to distribute requests across multiple backend servers, improve security, and hide our backend server details.

**Why we need two kinds.** There are two different needs. A company wants to control which websites its employees can visit. A website wants to protect its own servers and give users one entry point. In both cases, we put a server in the middle. The difference is which side the proxy works for.

<div style="break-inside: avoid">

<figure>
<svg viewBox="0 0 700 250" width="640" xmlns="http://www.w3.org/2000/svg" style="font-family: Calibri, Carlito, Arial, sans-serif">
<defs><marker id="p1" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" fill="#2f5d8a"/></marker></defs>
<text x="170" y="26" text-anchor="middle" font-size="18" font-weight="700" fill="#1a1d21">Forward proxy</text>
<text x="170" y="46" text-anchor="middle" font-size="13" fill="#5b6067">works for the clients</text>
<rect x="10" y="100" width="80" height="60" rx="6" fill="#f4f5f7" stroke="#d8dce1"/>
<text x="50" y="136" text-anchor="middle" font-size="15" fill="#1a1d21">Clients</text>
<line x1="90" y1="130" x2="128" y2="130" stroke="#2f5d8a" stroke-width="2" marker-end="url(#p1)"/>
<rect x="130" y="95" width="90" height="70" rx="6" fill="#1e3f5f"/>
<text x="175" y="126" text-anchor="middle" font-size="15" font-weight="700" fill="#ffffff">Forward</text>
<text x="175" y="146" text-anchor="middle" font-size="15" font-weight="700" fill="#ffffff">proxy</text>
<line x1="220" y1="130" x2="258" y2="130" stroke="#2f5d8a" stroke-width="2" marker-end="url(#p1)"/>
<rect x="260" y="100" width="80" height="60" rx="6" fill="#2f7d4f"/>
<text x="300" y="126" text-anchor="middle" font-size="15" font-weight="700" fill="#ffffff">Servers</text>
<text x="300" y="145" text-anchor="middle" font-size="12" fill="#ffffff">on the internet</text>
<text x="175" y="210" text-anchor="middle" font-size="14" fill="#5b6067">the server sees the proxy,</text>
<text x="175" y="230" text-anchor="middle" font-size="14" fill="#5b6067">not the client</text>
<line x1="352" y1="20" x2="352" y2="235" stroke="#d8dce1" stroke-width="2"/>
<text x="530" y="26" text-anchor="middle" font-size="18" font-weight="700" fill="#1a1d21">Reverse proxy</text>
<text x="530" y="46" text-anchor="middle" font-size="13" fill="#5b6067">works for the servers</text>
<rect x="370" y="100" width="80" height="60" rx="6" fill="#f4f5f7" stroke="#d8dce1"/>
<text x="410" y="136" text-anchor="middle" font-size="15" fill="#1a1d21">Clients</text>
<line x1="450" y1="130" x2="488" y2="130" stroke="#2f5d8a" stroke-width="2" marker-end="url(#p1)"/>
<rect x="490" y="95" width="90" height="70" rx="6" fill="#1e3f5f"/>
<text x="535" y="126" text-anchor="middle" font-size="15" font-weight="700" fill="#ffffff">Reverse</text>
<text x="535" y="146" text-anchor="middle" font-size="15" font-weight="700" fill="#ffffff">proxy</text>
<line x1="580" y1="118" x2="608" y2="92" stroke="#2f5d8a" stroke-width="2" marker-end="url(#p1)"/>
<line x1="580" y1="142" x2="608" y2="168" stroke="#2f5d8a" stroke-width="2" marker-end="url(#p1)"/>
<rect x="610" y="66" width="80" height="44" rx="6" fill="#2f7d4f"/>
<text x="650" y="93" text-anchor="middle" font-size="14" font-weight="700" fill="#ffffff">Server 1</text>
<rect x="610" y="150" width="80" height="44" rx="6" fill="#2f7d4f"/>
<text x="650" y="177" text-anchor="middle" font-size="14" font-weight="700" fill="#ffffff">Server 2</text>
<text x="530" y="210" text-anchor="middle" font-size="14" fill="#5b6067">the client sees the proxy,</text>
<text x="530" y="230" text-anchor="middle" font-size="14" fill="#5b6067">not the servers</text>
</svg>
<figcaption>A forward proxy stands in front of the clients. A reverse proxy stands in front of the servers.</figcaption>
</figure>


</div>

**A load balancer, an API gateway and a CDN edge are all reverse proxies that do extra work.** A load balancer also chooses a server and runs health checks. An API gateway also checks logins and limits the number of requests. A CDN edge also caches content close to the user. So forward and reverse describe the direction, and the other names describe the extra work.

**A proxy adds one more step and one more thing that can fail.** Every request passes through one more machine, which adds a small delay. If the proxy is down, no requests reach the servers. So in production we run several copies of it, just like a load balancer.

## 8. Heartbeats & Health Checks

A **heartbeat** is a small message that a server or process (called a node) sends regularly to show that it is alive. A **health check** is a request we send to a node to check whether it is working properly.

For example, a server sends a heartbeat every few seconds. If we stop receiving these signals, we know the server may have failed or become unavailable.

**Why we need them.** In a distributed system, a node can fail without sending any message. The other nodes must find this out, so they can stop sending it work, choose a new leader, or replace it. Without heartbeats or health checks, requests continue to go to the failed node, and they fail.

```text
node → "alive" every 2 seconds → monitor
monitor: no message for 3 intervals (6 seconds) → suspect the node is dead
```

**With a heartbeat, the node sends the message. With a health check, the monitor asks the node.** For example, replicas send heartbeats to a leader, and a load balancer calls `/health` on each server. In both cases, if a node does not respond, or gives bad answers several times in a row, we treat it as down.

**A missing heartbeat does not prove that the node is dead.** The node may be slow, paused while it frees memory (garbage collection), or unreachable because of a network problem. We cannot be sure. So choosing the timeout is a trade-off. A short timeout finds real failures quickly, but it causes false alarms. A long timeout avoids false alarms, but users wait longer for a dead node.

**A false alarm is expensive, because it causes a failover.** A failover means another node takes over as leader. The old leader is still running, so now there are two leaders. This is called split brain. So a failover also needs a vote and a fencing token.

A node should also pass several health checks in a row before we use it again. This stops it from being removed and added again and again.

**A health check can be shallow or deep.** A shallow check only asks whether the process responds, so it can miss a broken database. A deep check also tests the database and other dependencies. However, if the database is only slow, a deep check can remove every server at once.

## 9. Idempotency

**Idempotency** means performing the same operation multiple times has the same result as performing it once.

For example, if we send the same payment request twice, the system should charge the customer only once, not twice.

**Why we need it.** A network can deliver a request and then lose the reply. For example, a client sends "charge 20 dollars for order 41", the server charges the card, but the reply is lost. The client does not know whether the payment worked, so it sends the request again, and the customer is charged twice. We need retries, so it must be safe to repeat the operation.

**Some operations are idempotent by default, but others are not.** "Set the order status to paid" gives the same result twice. "Add 20 dollars to the balance" does not. A POST that creates something is not idempotent, so we must make it safe ourselves.

**We do this with an idempotency key.** For each action, the client creates one unique value, such as a UUID (Universally Unique Identifier), and sends it with every attempt of that action. The server stores the key together with the result.

```text
request with key K → seen K before?
                     yes → return the stored result
                     no  → do the work, store K and the result, return it
```

**Two retries that arrive at the same moment must not both pass the check.** If both look for the key and find nothing, both do the work. So the server first saves the key in one atomic step, which cannot be interrupted. For example, it inserts a row with a unique constraint. Only one request succeeds. The other waits for the result, or is told that the first one is still running.

**The key and the work must be saved in the same transaction.** If the server does the work and crashes before it saves the key, the retry does the work again. A single database transaction solves this problem. However, we have to store the keys, and we delete them after some time, such as 24 hours. If the same key arrives with a different body, we reject it as a mistake.

**Queue consumers need the same protection.** A message can be delivered twice. So the consumer stores the message id or a business key, and it ignores a repeated message.

## 10. Bloom Filters

A **Bloom Filter** is a memory-efficient way to check whether an item might exist in a set of data.

It can tell us that an item is definitely not present or might be present. However, it can sometimes say an item might exist when it actually does not.

**Why we need it.** For example, a sign-up form needs to check whether a username is already taken among 10 million usernames. Checking the database every time can be slow. A cache does not help when a username is not found, because it is not stored in the cache. This problem is called Cache Penetration. A Bloom Filter can store all 10 million usernames using about 12 MB (Megabytes) of memory and check them in microseconds.

<div style="break-inside: avoid">

**It is a row of bits and a few hash functions.** At the start, all bits are 0. To add an item, we hash it three times and set those three bits to 1. To check an item, we hash it in the same way and read the three bits. If any bit is 0, the item was never added. If all three are 1, the item was probably added.

<figure>
<svg viewBox="0 0 700 260" width="640" xmlns="http://www.w3.org/2000/svg" style="font-family: Calibri, Carlito, Arial, sans-serif">
<text x="108" y="22" font-size="16" font-weight="700" fill="#2f7d4f">add "pizza"</text>
<text x="360" y="22" font-size="16" font-weight="700" fill="#2f5d8a">add "sushi"</text>
<line x1="150" y1="30" x2="146" y2="98" stroke="#2f7d4f" stroke-width="2"/>
<line x1="150" y1="30" x2="322" y2="98" stroke="#2f7d4f" stroke-width="2"/>
<line x1="150" y1="30" x2="498" y2="98" stroke="#2f7d4f" stroke-width="2"/>
<line x1="400" y1="30" x2="234" y2="98" stroke="#2f5d8a" stroke-width="2" stroke-dasharray="6 4"/>
<line x1="400" y1="30" x2="322" y2="98" stroke="#2f5d8a" stroke-width="2" stroke-dasharray="6 4"/>
<line x1="400" y1="30" x2="542" y2="98" stroke="#2f5d8a" stroke-width="2" stroke-dasharray="6 4"/>
<rect x="80" y="100" width="44" height="44" fill="#f4f5f7" stroke="#d8dce1"/>
<text x="102" y="129" text-anchor="middle" font-size="18" font-weight="700" fill="#5b6067">0</text>
<text x="102" y="160" text-anchor="middle" font-size="12" fill="#5b6067">0</text>
<rect x="124" y="100" width="44" height="44" fill="#1e3f5f" stroke="#d8dce1"/>
<text x="146" y="129" text-anchor="middle" font-size="18" font-weight="700" fill="#ffffff">1</text>
<text x="146" y="160" text-anchor="middle" font-size="12" fill="#5b6067">1</text>
<rect x="168" y="100" width="44" height="44" fill="#f4f5f7" stroke="#d8dce1"/>
<text x="190" y="129" text-anchor="middle" font-size="18" font-weight="700" fill="#5b6067">0</text>
<text x="190" y="160" text-anchor="middle" font-size="12" fill="#5b6067">2</text>
<rect x="212" y="100" width="44" height="44" fill="#1e3f5f" stroke="#d8dce1"/>
<text x="234" y="129" text-anchor="middle" font-size="18" font-weight="700" fill="#ffffff">1</text>
<text x="234" y="160" text-anchor="middle" font-size="12" fill="#5b6067">3</text>
<rect x="256" y="100" width="44" height="44" fill="#f4f5f7" stroke="#d8dce1"/>
<text x="278" y="129" text-anchor="middle" font-size="18" font-weight="700" fill="#5b6067">0</text>
<text x="278" y="160" text-anchor="middle" font-size="12" fill="#5b6067">4</text>
<rect x="300" y="100" width="44" height="44" fill="#1e3f5f" stroke="#d8dce1"/>
<text x="322" y="129" text-anchor="middle" font-size="18" font-weight="700" fill="#ffffff">1</text>
<text x="322" y="160" text-anchor="middle" font-size="12" fill="#5b6067">5</text>
<rect x="344" y="100" width="44" height="44" fill="#f4f5f7" stroke="#d8dce1"/>
<text x="366" y="129" text-anchor="middle" font-size="18" font-weight="700" fill="#5b6067">0</text>
<text x="366" y="160" text-anchor="middle" font-size="12" fill="#5b6067">6</text>
<rect x="388" y="100" width="44" height="44" fill="#f4f5f7" stroke="#d8dce1"/>
<text x="410" y="129" text-anchor="middle" font-size="18" font-weight="700" fill="#5b6067">0</text>
<text x="410" y="160" text-anchor="middle" font-size="12" fill="#5b6067">7</text>
<rect x="432" y="100" width="44" height="44" fill="#f4f5f7" stroke="#d8dce1"/>
<text x="454" y="129" text-anchor="middle" font-size="18" font-weight="700" fill="#5b6067">0</text>
<text x="454" y="160" text-anchor="middle" font-size="12" fill="#5b6067">8</text>
<rect x="476" y="100" width="44" height="44" fill="#1e3f5f" stroke="#d8dce1"/>
<text x="498" y="129" text-anchor="middle" font-size="18" font-weight="700" fill="#ffffff">1</text>
<text x="498" y="160" text-anchor="middle" font-size="12" fill="#5b6067">9</text>
<rect x="520" y="100" width="44" height="44" fill="#1e3f5f" stroke="#d8dce1"/>
<text x="542" y="129" text-anchor="middle" font-size="18" font-weight="700" fill="#ffffff">1</text>
<text x="542" y="160" text-anchor="middle" font-size="12" fill="#5b6067">10</text>
<rect x="564" y="100" width="44" height="44" fill="#f4f5f7" stroke="#d8dce1"/>
<text x="586" y="129" text-anchor="middle" font-size="18" font-weight="700" fill="#5b6067">0</text>
<text x="586" y="160" text-anchor="middle" font-size="12" fill="#5b6067">11</text>
<text x="360" y="195" text-anchor="middle" font-size="15" fill="#b3382f" font-weight="700">taco: bits 2, 5, 11. Bit 2 is 0, so taco is definitely not in the set.</text>
<text x="360" y="222" text-anchor="middle" font-size="15" fill="#1a1d21" font-weight="700">burger: bits 1, 3, 9. All are 1, so burger is probably in the set.</text>
<text x="360" y="244" text-anchor="middle" font-size="14" fill="#5b6067">It was never added. Other items set those bits, so this is a false positive.</text>
</svg>
<figcaption>Each item sets three bits. A check looks at the same three bits.</figcaption>
</figure>


</div>

**A Bloom filter never says no by mistake, but it can say yes by mistake.** "Definitely not" is always correct, because adding an item sets all of its bits. "Probably yes" can be wrong, because other items may have set the same bits. This is called a false positive. More bits for each item mean fewer false positives. About 10 bits for each item give about 1 percent false positives.

**We use it to avoid expensive lookups, and a wrong "probably yes" costs only one extra lookup.** Before we read the database, we ask the filter. If the answer is "definitely not", we skip the database. If the answer is "probably yes", we do the lookup. Databases such as Cassandra keep a filter for each file on disk, so most reads for missing keys never read the disk.

**It has limits: we cannot delete items or list them.** If we clear a bit, we could also remove another item that uses the same bit. A version that keeps counters allows deletion, but it uses more memory. The filter also cannot grow, so we must rebuild it when there are too many items. In short, we save a lot of memory, but we accept a small chance of a wrong answer.

## 11. Distributed Transactions

A **distributed transaction** is one operation that changes data in more than one database or service. Either all the changes must happen, or none of them.

For example, when we place an order, we save the order, charge the card and reserve the stock, and each service has its own database.

**Why we need it.** One database transaction cannot cover three databases. If we charge the card but cannot reserve the stock, the customer has paid for an item that is not reserved for them.

<div style="break-inside: avoid">

**Two phase commit makes all the databases commit together.** A coordinator manages it in two phases. In phase 1, it asks every database to prepare. Each database checks that it can commit, locks the rows, saves a promise on disk and answers yes or no. In phase 2, if all answered yes, the coordinator tells all of them to commit. If any answered no, it tells all of them to cancel.

<figure>
<svg viewBox="0 0 700 260" width="640" xmlns="http://www.w3.org/2000/svg" style="font-family: Calibri, Carlito, Arial, sans-serif">
<defs><marker id="t1" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" fill="#2f5d8a"/></marker><marker id="t2" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" fill="#5b6067"/></marker></defs>
<rect x="20" y="95" width="130" height="70" rx="6" fill="#1e3f5f"/>
<text x="85" y="126" text-anchor="middle" font-size="17" font-weight="700" fill="#ffffff">Coordinator</text>
<text x="85" y="146" text-anchor="middle" font-size="13" fill="#ffffff">runs the commit</text>
<line x1="150" y1="108" x2="478" y2="40" stroke="#2f5d8a" stroke-width="2" marker-end="url(#t1)"/>
<line x1="478" y1="56" x2="150" y2="116" stroke="#5b6067" stroke-width="2" stroke-dasharray="6 4" marker-end="url(#t2)"/>
<line x1="150" y1="122" x2="478" y2="122" stroke="#2f5d8a" stroke-width="2" marker-end="url(#t1)"/>
<line x1="478" y1="138" x2="150" y2="138" stroke="#5b6067" stroke-width="2" stroke-dasharray="6 4" marker-end="url(#t2)"/>
<line x1="150" y1="150" x2="478" y2="206" stroke="#2f5d8a" stroke-width="2" marker-end="url(#t1)"/>
<line x1="478" y1="222" x2="150" y2="158" stroke="#5b6067" stroke-width="2" stroke-dasharray="6 4" marker-end="url(#t2)"/>
<rect x="480" y="16" width="200" height="54" rx="6" fill="#2f5d8a"/>
<text x="580" y="40" text-anchor="middle" font-size="16" font-weight="700" fill="#ffffff">Order database</text>
<text x="580" y="58" text-anchor="middle" font-size="13" fill="#ffffff">saves the order</text>
<rect x="480" y="100" width="200" height="54" rx="6" fill="#2f5d8a"/>
<text x="580" y="124" text-anchor="middle" font-size="16" font-weight="700" fill="#ffffff">Payment database</text>
<text x="580" y="142" text-anchor="middle" font-size="13" fill="#ffffff">charges the card</text>
<rect x="480" y="190" width="200" height="54" rx="6" fill="#2f5d8a"/>
<text x="580" y="214" text-anchor="middle" font-size="16" font-weight="700" fill="#ffffff">Inventory database</text>
<text x="580" y="232" text-anchor="middle" font-size="13" fill="#ffffff">reserves the stock</text>
<text x="300" y="112" text-anchor="middle" font-size="13" fill="#2f5d8a" font-weight="700">1 prepare?   3 commit</text>
<text x="300" y="158" text-anchor="middle" font-size="13" fill="#5b6067" font-weight="700">2 yes or no</text>
</svg>
<figcaption>Phase 1: every database promises it can commit. Phase 2: if all said yes, the coordinator tells them to commit.</figcaption>
</figure>


</div>

**The main problem with two phase commit is blocking.** After a database answers yes, it must wait for the decision, and it keeps its locks. If the coordinator crashes at that moment, those rows stay locked until it comes back. Each step also waits for the slowest database, and all must be running. So we use it only for a few databases that we control, not for many services or outside partners.

Between services, we usually use a **Saga**. A Saga is a series of small transactions, where each service handles its own transaction. Each step also has a reverse action (called a compensating action) to undo it, such as giving a refund. For example, if the stock check fails after a payment is made, the Saga triggers a refund. No locks are held between steps, but other users may see the data while the process is still in progress.

**It is best to avoid distributed transactions.** Data that must change together should be in one service and one database. If that is not possible, we choose a saga, because the services stay available. We also make every step idempotent, because steps can be repeated. Outside the database itself, two phase commit is rare.

<div style="break-inside: avoid">

## The pieces together

| Piece | What it answers |
| --- | --- |
| Vertical and horizontal scaling | How we add capacity, and why servers must be stateless |
| Load balancing | Which server gets each request, and what happens when one server fails |
| Caching | How repeated reads avoid the slow source, and what problem old data causes |
| CDN | How users get content from a copy near them |
| Read replicas | How we handle more reads, and why a read can return old data |
| Sharding | How we handle more writes and more data, and why we do it last |
| Indexing | How a search reads a few pages instead of the whole table |
| Forward and reverse proxy | Which side a proxy works for, and what it hides |
| Heartbeats and health checks | How we find a dead node, and why we cannot be sure it is dead |
| Idempotency | How a retry avoids doing the work twice |
| Bloom filters | How we avoid a lookup for an item that is definitely missing |
| Distributed transactions | How one operation changes several databases, and why we prefer sagas |

</div>

For example, an order service in a food delivery application runs on six identical web servers behind a layer 7 load balancer. The load balancer uses least connections and calls `/ready` every five seconds. Sessions are stored in Redis, so any server can handle any request, and a failed server is removed within seconds.

Nginx is the reverse proxy in front of the servers, and it handles TLS (Transport Layer Security). We cache the menu with cache aside and a five minute TTL, so most reads never reach the database. Images and scripts come from a CDN, and their file names are fingerprinted, so we do not need to purge after a release.

All orders are written to one primary, and order history is read from two replicas. The tables have an index on `customer_id`, so a history page reads only a few pages. If one primary is no longer enough, only then do we shard by customer id. The primary sends a heartbeat every two seconds, so the replicas know when it stops responding.

A Bloom filter that holds all valid restaurant ids is checked before the menu cache. So a request for an id that does not exist never reaches the database. Placing an order is a saga across the order, payment and inventory services. The app sends an idempotency key with the payment, so if the reply is lost and the app retries, the card is charged only once.

<div style="break-inside: avoid">

One evening, a customer places an order and immediately opens the order history. The history page reads from a replica that is two seconds behind, so the new order is missing, and the customer orders it again. So replication lag caused a duplicate order. To fix this, we read from the primary for a short time after a write.

The main idea in this topic is that every scaling step either divides the work or copies the data, and then we must keep all the parts consistent.

</div>
