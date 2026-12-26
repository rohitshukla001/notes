# Redis

<div style="break-inside: avoid">

## 1. What is Redis?

**Redis** is an in-memory data store, used as a cache, a database and a message broker. It keeps data in memory and usually answers in well under a millisecond. A message broker passes messages from one program to another.

For example, a thousand users open the same product page, so we keep the product in Redis and do not read the database a thousand times.

**Why we need it.** Reading from a disk database takes longer, and many requests ask for the same data.

</div>

The name is short for Remote Dictionary Server, and it describes the product. Redis is a dictionary that other machines can reach over the network. A dictionary stores each value under a name, which is called the key.

**The values are [data structures](#7-redis-data-types).** So Redis is a key-value store, but a value can be more than text. It can be a string, a list, a set, a hash or a sorted set. Redis has commands that change these values where they are stored, and this is the difference from a plain cache.

<div style="break-inside: avoid">

## 2. Why use Redis?

A **cache** is a fast store that keeps a copy of data from a slower place. Redis is often used as a [cache](#14-why-redis-is-used-as-a-cache), but it also solves other problems.

For example, a user logs in on one copy of a service, and the next request reaches another copy, which must know about the session.

**Why we need it.** Several copies of one service often need to share fast data.

</div>

| Problem | What Redis does |
| --- | --- |
| The database is the bottleneck on reads | Serve the answer from memory |
| A session must be shared across instances | Keep it in one place every instance reaches |
| Something is counted on every request | `INCR`, with no read-modify-write |
| Requests need rate limiting | A counter with an expiry |
| Two services need a queue | Lists, or streams |
| Several instances must not act at once | A lock, from a single atomic `SET` |

A bottleneck is the slowest part, which limits the whole system. An instance is one running copy of a service. Read-modify-write means to read a value, change it and write it back in three steps. Rate limiting means to allow only a certain number of requests in a period. Atomic means that an operation happens completely or not at all.

**The speed comes from memory and simple design.** The data is in RAM (Random Access Memory), the protocol between client and server is small, and Redis runs [one command at a time](#12-the-single-threaded-execution-model).

<div style="break-inside: avoid">

## 3. Redis vs a traditional database

A traditional **relational database** stores data in tables on disk and finds rows by any column.

For example, we look up one session by its id in Redis, but we search all orders of one month in a relational database.

**Why we need it.** We must choose the right store for each kind of data.

</div>

| | Redis | Relational database |
| --- | --- | --- |
| Data lives in | Memory, optionally saved to disk | Disk |
| Latency | Under a millisecond | Single-digit milliseconds |
| Finds data by | The exact key | Any column, joined across tables |
| Schema | None | Defined and enforced |
| Transactions | Limited. No rollback on a failed command | Full ACID (Atomicity, Consistency, Isolation, Durability) |
| Size limit | The available memory | The available disk |

Latency is the time that one request takes. A schema is the fixed list of tables and columns. A join combines rows from several tables. A rollback undoes the earlier steps of a transaction. ACID is the set of guarantees that a transaction is complete, correct, isolated and permanent.

**The two stores answer different questions.** Redis answers "give me this key" very fast. A relational database can answer "which rows match this", for almost any condition. Most systems use both, and replacing one with the other usually causes problems.

<div style="break-inside: avoid">

## 4. In-memory data store

**In-memory** means that the data is held in RAM and not on disk. This is where the speed comes from, but it has two costs.

For example, the server has 4 GB for Redis, and our data grows past that during a sale.

**Why we need it.** We must plan for a full memory and for a restart.

</div>

<div style="break-inside: avoid">

**Memory is limited.** All the data must fit. So we set a memory limit and a policy, which decides what Redis removes when the limit is reached.

```text
maxmemory 4gb
maxmemory-policy allkeys-lru
```

</div>

The policy `allkeys-lru` removes the keys that have not been used for the longest time. This is called LRU (Least Recently Used). The default policy is `noeviction`, and with it Redis removes nothing and rejects commands that need more memory.

<div style="break-inside: avoid">

**Memory is volatile.** This means that a restart loses all data that was not written somewhere else. Redis can write it to disk in two ways.

| | RDB (Redis Database) | AOF (Append-Only File) |
| --- | --- | --- |
| Writes | A point-in-time snapshot | Every write command, appended |
| On restart | Loads the last snapshot | Replays the log |
| Loses | Everything since the last snapshot | A second at most |
| Cost | Small | Larger files, slower restart |

</div>

A snapshot is a copy of all data at one moment. By default Redis takes RDB snapshots from time to time, but AOF is off until we set `appendonly yes`.

**Redis is safe enough for a cache but not for a money ledger.** With AOF on, the default setting saves the file to disk once a second, so a crash can lose the last second. Data that must not be lost belongs in a database, with Redis as a cache in front of it.

<div style="break-inside: avoid">

## 5. Redis architecture

In the **Redis architecture**, one server process holds the data and answers clients over a TCP (Transmission Control Protocol) port, which is 6379 by default. A client is a program that sends commands to the server.

For example, a hundred clients can send requests together, but their commands wait in one line.

**Why we need it.** The design explains why [one slow command](#12-the-single-threaded-execution-model) delays all clients.

</div>

<figure>
<svg viewBox="0 0 700 175" width="96%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle" font-size="12">
  <defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#5b6067"/></marker></defs>
  <text x="338" y="13" fill="#14181c" font-weight="bold" font-size="13">Redis server</text>
  <rect x="180" y="22" width="316" height="148" rx="5" fill="#f4f5f7" stroke="#8a8f96" stroke-dasharray="4 4"/>
  <g fill="#6b7280"><rect x="10" y="40" width="110" height="28" rx="3"/><rect x="10" y="82" width="110" height="28" rx="3"/><rect x="10" y="124" width="110" height="28" rx="3"/><rect x="560" y="52" width="130" height="28" rx="3"/><rect x="560" y="112" width="130" height="28" rx="3"/></g>
  <rect x="198" y="38" width="280" height="30" rx="3" fill="#4a7db5"/>
  <rect x="198" y="82" width="280" height="30" rx="3" fill="#2f7d4f"/>
  <rect x="198" y="126" width="280" height="30" rx="3" fill="#1e3f5f"/>
  <g stroke="#5b6067" fill="none"><path d="M120 54H152V138H120M120 96H152"/><g marker-end="url(#a)"><path d="M152 54H196"/><path d="M338 68V80"/><path d="M338 112V124"/><path d="M496 66H558"/><path d="M496 126H558"/></g></g>
  <g fill="#ffffff"><text x="65" y="58">client</text><text x="65" y="100">client</text><text x="65" y="142">client</text><text x="338" y="57">I/O threads</text><text x="338" y="101">Command execution, one thread</text><text x="338" y="145">Keyspace, in memory</text><text x="625" y="70">replica</text><text x="625" y="130">RDB / AOF on disk</text></g>
  <g fill="#5b6067"><text x="528" y="60">replicate</text><text x="528" y="120">persist</text></g>
</svg>
<figcaption>Many clients and several I/O threads are possible, but one thread executes the commands.</figcaption>
</figure>

A thread is one line of work inside a process. The [I/O (Input/Output) threads](#13-i-o-threading-in-redis-7) move data to and from the network. The keyspace is the whole set of keys and values.

<div style="break-inside: avoid">

Beyond one server there are three optional pieces, and each one solves one problem.

| Piece | Solves |
| --- | --- |
| Replication | Read scaling, and a copy of the data |
| Sentinel | Automatic failover when the primary dies |
| Cluster | Splitting a dataset larger than one machine |

</div>

The primary is the server that accepts writes, and a replica is a server that copies it. Failover means that a replica takes over when the primary fails.

<div style="break-inside: avoid">

## 6. Key-value model

In the **key-value model**, every value is found by its exact key. The basic data types give no way to search by value.

For example, to find a user by email address, we must store a second key that contains the email address and points to the user id.

**Why we need it.** The exact-key rule decides how we design the data.

</div>

<div style="break-inside: avoid">

Keys are plain strings. The usual practice is to divide a key into parts with colons.

```text
user:41:name
user:41:session
order:9012:status
```

</div>

**We cannot query by value with basic commands.** Anything that we want to look up must be a key, or we must build a second key for it. So Redis data modeling is mostly the work of choosing the keys.

**Newer versions can also index values.** Redis 8 and Redis Stack include a Query Engine, which builds indexes over hashes and JSON (JavaScript Object Notation) documents. We must define such an index first.

<div style="break-inside: avoid">

## 7. Redis data types

A **data type** decides what a value can hold and which commands work on it.

For example, a sorted set keeps game scores in order, so we do not sort them in Java.

**Why we need it.** The right type does the work inside Redis, so our code does less.

</div>

| Type | Holds | Typical use |
| --- | --- | --- |
| String | Bytes, up to 512 MB | Cached values, counters |
| Hash | Field-value pairs | One object, updated field by field |
| List | An ordered sequence, duplicates allowed | Queues, recent items |
| Set | Unique members, unordered | Membership, tags |
| Sorted set | Unique members, each with a score | Leaderboards, ranges by score |
| Stream | An append-only log with ids | Event streams, consumer groups |
| Bitmap | Bits inside a string | One flag per user, at scale |
| HyperLogLog | An approximate distinct count | Unique visitors, cheaply |
| Geospatial | Coordinates, in a sorted set | What is near this point |

A consumer group is a set of readers that share the entries of one stream. The last three types are less familiar, and each one solves one problem very well.

<div style="break-inside: avoid">

```text
SETBIT active:2026-09-16 41 1        user 41 was active today
BITCOUNT active:2026-09-16           how many users were

PFADD visitors:2026-09-16 "u41"      record a visitor
PFCOUNT visitors:2026-09-16          roughly how many distinct ones

GEOADD stores 12.49 41.89 "rome"     add a location
GEOSEARCH stores FROMLONLAT 12.5 41.9 BYRADIUS 5 km ASC
```

</div>

**A bitmap is not a separate type.** It is a string that we treat as a row of bits. With one bit for each user, a day of activity for a million users takes 125 kilobytes, when the user ids are numbers from 0 to about a million.

**HyperLogLog is not exact, but it saves memory.** It counts distinct items in at most about 12 kilobytes, with a standard error of 0.81%, however many items there are. We use it when the exact number does not matter.

**Geospatial data is stored in a sorted set.** The score holds the coordinates in an encoded form. This is why a search within a radius is fast, and why the places behave like set members.

<div style="break-inside: avoid">

## 8. Redis commands

A **command** is one instruction that a client sends to the server, such as `SET` or `GET`.

For example, we store a user name, give it a lifetime of 1800 seconds and then check the time that is left.

**Why we need it.** Commands are how we read, write and expire data.

</div>

<div style="break-inside: avoid">

```text
SET user:41:name "Rohit"
OK
GET user:41:name
"Rohit"
EXPIRE user:41:name 1800
(integer) 1
TTL user:41:name
(integer) 1800
INCR page:views
(integer) 1
```

</div>

| Command | Does |
| --- | --- |
| `SET` / `GET` / `DEL` / `EXISTS` | Write, read, remove, and test a key |
| `EXPIRE` / `TTL` | Set and read a lifetime, in seconds |
| `INCR` / `DECR` | Atomic counters |
| `HSET` / `HGET` | Fields of a hash |
| `LPUSH` / `RPOP` | Both ends of a list |
| `SADD` / `SISMEMBER` | Set membership |
| `ZADD` / `ZRANGE` | Sorted sets, by score |
| `SCAN` | Walk the keyspace in batches, safely |

TTL (Time To Live) is the time before a key expires.

**We never run `KEYS` on a production server.** It checks every key in one operation, so no other command runs until it finishes. `SCAN` does the same work in small batches and lets other commands run between them. `SCAN` can return the same key twice, so our code must accept that.

**`EXPIRE` is what makes Redis a cache.** Without a lifetime, a key stays until we delete it or an eviction policy removes it. Eviction means removal to free memory. So the memory limit is reached sooner than we expect.

<div style="break-inside: avoid">

## 9. Redis client

The **client library** is the part of our application that speaks the Redis protocol over TCP. In Java the two common choices are Jedis and Lettuce, and Spring Boot uses Lettuce by default.

For example, with the Spring class `StringRedisTemplate`, one line saves a user name for 30 minutes.

**Why we need it.** We do not want to write network code ourselves.

</div>

<div style="break-inside: avoid">

```java
@Autowired
StringRedisTemplate redis;

public void cacheName(long userId, String name) {
    redis.opsForValue().set("user:" + userId + ":name", name,
        Duration.ofMinutes(30));
}

public String readName(long userId) {
    return redis.opsForValue().get("user:" + userId + ":name");
}
```

</div>

**The client library does the work that Redis does not do.** It manages the pool of connections, tries again after errors and turns objects into bytes. Redis only stores bytes and does not know what they mean.

<div style="break-inside: avoid">

## 10. Redis server

The **Redis server** is the process that holds the keyspace and executes commands.

For example, requests become slow, so we run `INFO` to check the memory use and the number of clients.

**Why we need it.** We configure and watch the server in production.

</div>

| | Detail |
| --- | --- |
| Port | 6379 by default |
| Configuration | `redis.conf`, or `CONFIG SET` at run time |
| Statistics | `INFO`, which covers memory, clients, persistence and more |
| Scaling up | More instances, not more threads |

**One Redis process uses roughly [one core for commands](#12-the-single-threaded-execution-model).** So a machine with sixteen cores can run up to sixteen Redis instances instead of one large one. Redis Cluster also divides a dataset across several instances, and each part is called a shard.

<div style="break-inside: avoid">

## 11. Redis databases and SELECT

By default, one Redis server holds sixteen numbered **logical databases**, from 0 to 15. A connection chooses one with `SELECT`, and it starts on 0.

For example, a test run uses database 1 and clears it without touching database 0.

**Why we need it.** We may find these databases in an existing system, so we must know their limits.

</div>

<div style="break-inside: avoid">

```text
SELECT 1
OK
SET key "value"
OK
FLUSHDB          clears database 1 only
FLUSHALL         clears all sixteen
```

</div>

**These databases are not isolated from each other.** All sixteen share one process, one memory limit and one command thread. So a slow command in database 3 also delays database 0.

**We should not use them to separate applications or customers.** Redis Cluster supports only database 0, so data that depends on the others cannot be moved to a cluster easily. A prefix at the start of each key does the same job and still works in a cluster.

<div style="break-inside: avoid">

## 12. The single-threaded execution model

In the **single-threaded execution model**, Redis executes one command at a time, in one thread.

For example, two requests add to the same counter, and Redis runs one addition completely before the other.

**Why we need it.** The single thread explains both the speed and the main risk.

</div>

One thread sounds like a limitation, but it is one of the main reasons why Redis is fast.

| Because there is one thread | Result |
| --- | --- |
| No locks are needed | No time is spent acquiring them |
| No context switching between commands | Predictable, low latency |
| Two commands never interleave | Every command is atomic for free |

A lock stops two threads from changing the same data at once. A context switch is the work of moving a processor from one thread to another. To interleave means to mix the steps of two operations.

**Each command is atomic without extra work.** So `INCR` cannot lose an update. `SET key value NX` writes only when the key does not exist, so it either succeeds or does nothing. This is why it works as a lock, and neither command needs a transaction.

**One slow command stops all other commands.** Examples are `KEYS` on a large keyspace, `DEL` on a very large collection and a long Lua script. A Lua script is a small program that runs inside Redis. For large values, `UNLINK` removes the key and frees the memory in another thread.

**The usual bottleneck is the network and not the processor.** One thread can handle well over a hundred thousand simple commands a second, and most applications need less.

<div style="break-inside: avoid">

## 13. I/O threading in Redis 7

**I/O threading** means that Redis uses several threads to move data on the network connections. Redis 7 can do this, but it still executes commands in one thread. This feature exists since Redis 6.

For example, hundreds of clients read large values, and one thread cannot send the replies fast enough.

**Why we need it.** Network work can become heavy before command work does.

</div>

<div style="break-inside: avoid">

```text
io-threads 4
io-threads-do-reads yes
```

</div>

The first line makes the I/O threads write the replies. In Redis 6 and 7, the second line is also needed so that they read the requests. Redis 8 reads with the I/O threads without it. These settings are made at startup.

<div style="break-inside: avoid">

With both kinds of I/O threading on, the work is divided as follows.

| Stage | Threads |
| --- | --- |
| Reading and parsing the request from the socket | Several |
| Executing the command | One, always |
| Writing the reply to the socket | Several |

</div>

A socket is one end of a network connection. To parse means to read the text of a request and understand it. In this mode the I/O threads can parse the request, but only one thread executes it.

**Commands still do not run in parallel.** They run one at a time, so each command is still atomic, and a slow command still delays everything.

**It helps only when the network work is the bottleneck.** This happens with many connected clients or with large values. It does nothing when the commands themselves are slow.

**We leave it off until a measurement shows a need.** The default is one I/O thread, and most installations never need more.

<div style="break-inside: avoid">

## 14. Why Redis is used as a cache

As a **cache**, Redis stands in front of something slower. It fits this job because reads take under a millisecond, keys can expire by themselves and every instance of the service reaches the same copy.

For example, a price changes in the database, and the cache still shows the old price.

**Why we need it.** A cache reduces the load on the database. However, as this example shows, it also brings new problems.

</div>

Five problems come with caching. Each one has a name, and all of them happen in real systems.

| Problem | What happens | The usual fix |
| --- | --- | --- |
| Invalidation | The cache still holds what the database no longer says | A TTL, plus deleting the key on write |
| Warming | A cold cache after a restart sends everything to the database | Load the hot keys before taking traffic |
| Stampede | A hot key expires and every request misses at once | One request refills while the others wait |
| Penetration | Requests for keys that exist nowhere, so nothing is ever cached | Cache the "not found", or a bloom filter |
| Avalanche | Many keys expire at the same moment | Add jitter to the TTL |

A cold cache is an empty one, and a hot key is a key that is read very often. A miss is a read that does not find the key. A bloom filter is a small structure that can say that a key certainly does not exist. Jitter is a small random amount of time.

**Invalidation is the hardest one, because no choice is perfect.** A short TTL means more misses, and a long one means older data. [Deleting the key on write](#15-the-cache-aside-pattern) works only if the delete succeeds. There is a well-known saying that cache invalidation is one of the two hard problems in computing.

**Attackers can use penetration.** A request for `user:99999999` misses the cache and misses the database, so nothing is cached. An attacker can repeat it to load the database. We stop this when we cache the empty result with a short TTL.

<div style="break-inside: avoid">

**We usually cause an avalanche ourselves.** If we load a thousand keys at startup with the same TTL of thirty minutes, all thousand expire in the same second. A random TTL within a range spreads them out.

```java
Duration ttl = Duration.ofMinutes(30).plusSeconds(random.nextInt(300));
```

</div>

<div style="break-inside: avoid">

## 15. The cache-aside pattern

In the **cache-aside pattern**, the application manages the cache. It looks in the cache first. On a miss, it reads the database, writes the answer into the cache and returns it.

For example, the first request for a profile reads the database, and the later requests read Redis.

**Why we need it.** We need a clear rule for who fills the cache and when.

</div>

<div style="break-inside: avoid">

```java
public Profile getProfile(long userId) {
    String key = "user:" + userId + ":profile";

    Profile cached = cache.get(key);
    if (cached != null) {
        return cached;
    }

    Profile profile = repository.findById(userId).orElseThrow();
    cache.put(key, profile, ttlWithJitter());
    return profile;
}
```

</div>

**It is the default pattern because it is simple.** Only the data that someone asked for is cached. If Redis stops and our code handles that error, the service becomes slow but still works.

Five things can go wrong with this pattern, and it helps to know them by name.

**Race conditions.** A race condition is a fault that depends on which request is faster. A reader reads the old row, then a writer updates the row and deletes the key. After that, the reader writes its old value into the empty cache. The cache is then wrong until the TTL ends.

**Two readers that miss together are usually harmless.** Both read the database and both write the same value.

**Old data.** After a write, the cache still holds the earlier value. We delete the key on write and do not update it, because two writers can update a cache in the wrong order. A deleted key is simply read from the database again.

<div style="break-inside: avoid">

**Cache stampede.** When a hot key expires, all the waiting requests go to the database at once. A short lock around the refill lets one request do the work.

```java
if (cache.setIfAbsent(key + ":lock", "1", Duration.ofSeconds(10))) {
    // this request refills
} else {
    // the others wait briefly, or serve the stale value
}
```

</div>

The lock expires after 10 seconds, so a crashed request cannot hold it forever. The request that refills should delete the lock when it finishes.

**Database overload.** This is the general case. A cold cache after a deploy, or many keys that expire together, sends much more traffic to the database than normal. The answers are warming, a random expiry time and a limit on refills that run at the same time.

**Failure between the database and Redis.** The database commit can succeed while the cache delete fails, or the reverse. No transaction covers both, so we cannot prevent this. We can only limit it: we delete after the commit, retry a failed delete and rely on the TTL.

**The TTL limits the damage in all five cases.** Each of the other measures can fail, but a lifetime on the key turns a permanent wrong answer into a temporary one. A cache entry with no expiry can stay wrong until someone notices it.

<div style="break-inside: avoid">

## The pieces together

| Piece | What it is |
| --- | --- |
| In-memory | Why it is fast, and why it can lose data |
| Key-value | Found by exact key, and searching by value needs an index |
| Data structures | Lists, sets, hashes and sorted sets, not just strings |
| `EXPIRE` | What makes it a cache rather than a store |
| Single thread | Why every command is atomic, and why one slow command delays all others |
| I/O threads | Several threads for the sockets, one for the commands |
| `SELECT` | Sixteen numbered databases that are not isolated |
| Replication, Sentinel, Cluster | Copies, failover and sharding |
| Bitmap, HyperLogLog, Geo | Special types for flags, distinct counts and locations |
| Cache-aside | Look in the cache, read the database on a miss, fill the cache |
| Stampede, penetration, avalanche | Three ways in which a cache sends extra load to the database |

</div>

For example, a service reads a user profile on every request. The profile is cached under `user:41:profile` with an expiry of thirty minutes. So almost every request is answered from memory, and the database receives only a small part of the load.

A counter under `ratelimit:41` is increased with `INCR` and expires after a minute. Each command is atomic, so two instances cannot miscount it. One night somebody runs `KEYS user:*` to see how many profiles are cached, and every request waits until it finishes.

**Practice:** we start a local Redis, set a key with a short expiry and watch its `TTL` count down.
