# System Design 2

## 1. Replication

**Replication** means keeping a copy of the same data on more than one machine.

For example, if the disk of our only database machine fails, we lose the data and the service stops. With a copy on a second machine, that machine can take over.

**Why we need it.** It is risky to keep data on only one database machine. The copies can also handle reads. Here the main questions are which machine accepts changes, and what happens when copies are different.

<div style="break-inside: avoid">

There are three common designs. A leader is a machine that accepts changes, and a follower only copies the changes of the leader.

<figure>
<svg viewBox="0 0 700 250" width="640" xmlns="http://www.w3.org/2000/svg" style="font-family: Calibri, Carlito, Arial, sans-serif">
<defs><marker id="m1" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" fill="#2f5d8a"/></marker><marker id="m2" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" fill="#5b6067"/></marker></defs>
<line x1="110" y1="12" x2="110" y2="48" stroke="#2f5d8a" stroke-width="2" marker-end="url(#m1)"/>
<text x="122" y="34" font-size="13" fill="#2f5d8a" font-weight="700">writes</text>
<rect x="65" y="50" width="90" height="42" rx="6" fill="#1e3f5f"/>
<text x="110" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#ffffff">Leader</text>
<line x1="95" y1="94" x2="62" y2="146" stroke="#5b6067" stroke-width="2" stroke-dasharray="6 4" marker-end="url(#m2)"/>
<line x1="125" y1="94" x2="158" y2="146" stroke="#5b6067" stroke-width="2" stroke-dasharray="6 4" marker-end="url(#m2)"/>
<rect x="15" y="148" width="90" height="40" rx="6" fill="#2f5d8a"/>
<text x="60" y="173" text-anchor="middle" font-size="15" font-weight="700" fill="#ffffff">Follower</text>
<rect x="115" y="148" width="90" height="40" rx="6" fill="#2f5d8a"/>
<text x="160" y="173" text-anchor="middle" font-size="15" font-weight="700" fill="#ffffff">Follower</text>
<text x="110" y="216" text-anchor="middle" font-size="16" font-weight="700" fill="#1a1d21">Leader and followers</text>
<text x="110" y="236" text-anchor="middle" font-size="13" fill="#5b6067">one machine decides the order</text>
<line x1="300" y1="12" x2="300" y2="62" stroke="#2f5d8a" stroke-width="2" marker-end="url(#m1)"/>
<text x="288" y="34" text-anchor="end" font-size="13" fill="#2f5d8a" font-weight="700">writes</text>
<line x1="420" y1="12" x2="420" y2="62" stroke="#2f5d8a" stroke-width="2" marker-end="url(#m1)"/>
<text x="432" y="34" font-size="13" fill="#2f5d8a" font-weight="700">writes</text>
<rect x="255" y="64" width="90" height="56" rx="6" fill="#1e3f5f"/>
<text x="300" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#ffffff">Leader</text>
<text x="300" y="107" text-anchor="middle" font-size="13" fill="#ffffff">Mumbai</text>
<rect x="375" y="64" width="90" height="56" rx="6" fill="#1e3f5f"/>
<text x="420" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#ffffff">Leader</text>
<text x="420" y="107" text-anchor="middle" font-size="13" fill="#ffffff">Delhi</text>
<line x1="347" y1="84" x2="373" y2="84" stroke="#b3382f" stroke-width="2" marker-end="url(#m2)"/>
<line x1="373" y1="102" x2="347" y2="102" stroke="#b3382f" stroke-width="2" marker-end="url(#m2)"/>
<text x="360" y="150" text-anchor="middle" font-size="13" fill="#b3382f" font-weight="700">changes conflict</text>
<text x="360" y="216" text-anchor="middle" font-size="16" font-weight="700" fill="#1a1d21">Multi-leader</text>
<text x="360" y="236" text-anchor="middle" font-size="13" fill="#5b6067">each region has its own leader</text>
<rect x="545" y="12" width="90" height="36" rx="6" fill="#f4f5f7" stroke="#d8dce1"/>
<text x="590" y="35" text-anchor="middle" font-size="15" fill="#1a1d21">Client</text>
<line x1="570" y1="50" x2="520" y2="108" stroke="#2f5d8a" stroke-width="2" marker-end="url(#m1)"/>
<line x1="590" y1="50" x2="590" y2="108" stroke="#2f5d8a" stroke-width="2" marker-end="url(#m1)"/>
<line x1="610" y1="50" x2="660" y2="108" stroke="#2f5d8a" stroke-width="2" marker-end="url(#m1)"/>
<rect x="490" y="110" width="60" height="44" rx="6" fill="#2f7d4f"/>
<text x="520" y="137" text-anchor="middle" font-size="15" font-weight="700" fill="#ffffff">Node</text>
<rect x="560" y="110" width="60" height="44" rx="6" fill="#2f7d4f"/>
<text x="590" y="137" text-anchor="middle" font-size="15" font-weight="700" fill="#ffffff">Node</text>
<rect x="630" y="110" width="60" height="44" rx="6" fill="#2f7d4f"/>
<text x="660" y="137" text-anchor="middle" font-size="15" font-weight="700" fill="#ffffff">Node</text>
<text x="590" y="216" text-anchor="middle" font-size="16" font-weight="700" fill="#1a1d21">Leaderless</text>
<text x="590" y="236" text-anchor="middle" font-size="13" fill="#5b6067">the client writes to several nodes</text>
</svg>
<figcaption>The three ways to decide who accepts a write.</figcaption>
</figure>


</div>

**Leader and followers is the simplest design, because one machine decides the order of writes.** All writes go to the leader, and the followers apply the same changes in the same order. So all copies agree about what happened first. However, one machine must handle every write, and writes are slower for users who are far from it.

**With multi-leader, each region has its own leader, but the leaders can conflict.** A conflict means two different changes to the same data. For example, a restaurant owner in Mumbai and a manager in Delhi change the same opening hours at the same moment. The leader in each region accepts the change, and later the two leaders have different values for the same field.

**In a leaderless database, the client writes to several nodes itself.** A node is one server in the system. All nodes are equal, so there is no leader that can fail. However, conflicts can still happen, and we need a rule for how many nodes must answer.

**We need a rule to solve conflicts.** The first rule is last write wins, which keeps the change with the later timestamp. It is simple, but we lose the other change without any warning. Also, the clocks of two machines are never exactly the same.

The better rule keeps both versions, and the application combines them. For example, it can combine two shopping carts into one. We do not lose any data, but we have to write more code.

<div style="break-inside: avoid">

A **quorum** is the number of nodes that must confirm an operation before it counts. There are N copies of the data. A write waits until W copies confirm it, and a read asks R copies. If W + R is greater than N, every read reaches at least one copy that has the latest write.

<figure>
<svg viewBox="0 0 700 250" width="640" xmlns="http://www.w3.org/2000/svg" style="font-family: Calibri, Carlito, Arial, sans-serif">
<defs><marker id="qa" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" fill="#2f5d8a"/></marker><marker id="qg" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" fill="#5b6067"/></marker></defs>
<rect x="20" y="95" width="120" height="60" rx="6" fill="#f4f5f7" stroke="#d8dce1"/>
<text x="80" y="121" text-anchor="middle" font-size="16" fill="#1a1d21">Writer</text>
<text x="80" y="141" text-anchor="middle" font-size="13" fill="#5b6067">W = 2</text>
<line x1="140" y1="108" x2="268" y2="48" stroke="#2f5d8a" stroke-width="2" marker-end="url(#qa)"/>
<line x1="140" y1="125" x2="268" y2="124" stroke="#2f5d8a" stroke-width="2" marker-end="url(#qa)"/>
<line x1="140" y1="142" x2="268" y2="200" stroke="#5b6067" stroke-width="2" stroke-dasharray="6 4" marker-end="url(#qg)"/>
<rect x="270" y="20" width="170" height="56" rx="6" fill="#2f7d4f"/>
<text x="355" y="44" text-anchor="middle" font-size="16" font-weight="700" fill="#ffffff">Node A</text>
<text x="355" y="63" text-anchor="middle" font-size="13" fill="#ffffff">version 2, saved</text>
<rect x="270" y="96" width="170" height="56" rx="6" fill="#2f7d4f"/>
<text x="355" y="120" text-anchor="middle" font-size="16" font-weight="700" fill="#ffffff">Node B</text>
<text x="355" y="139" text-anchor="middle" font-size="13" fill="#ffffff">version 2, saved</text>
<rect x="270" y="172" width="170" height="56" rx="6" fill="#ffffff" stroke="#5b6067" stroke-width="2" stroke-dasharray="6 4"/>
<text x="355" y="196" text-anchor="middle" font-size="16" font-weight="700" fill="#5b6067">Node C</text>
<text x="355" y="215" text-anchor="middle" font-size="13" fill="#5b6067">still version 1, slow</text>
<line x1="440" y1="124" x2="558" y2="118" stroke="#2f5d8a" stroke-width="2" marker-end="url(#qa)"/>
<line x1="440" y1="200" x2="558" y2="140" stroke="#2f5d8a" stroke-width="2" marker-end="url(#qa)"/>
<rect x="560" y="95" width="120" height="60" rx="6" fill="#f4f5f7" stroke="#d8dce1"/>
<text x="620" y="121" text-anchor="middle" font-size="16" fill="#1a1d21">Reader</text>
<text x="620" y="141" text-anchor="middle" font-size="13" fill="#5b6067">R = 2</text>
<text x="620" y="178" text-anchor="middle" font-size="13" fill="#5b6067">sees versions 2 and 1,</text>
<text x="620" y="196" text-anchor="middle" font-size="13" fill="#5b6067">returns the newest</text>
</svg>
<figcaption>With N = 3, W = 2 and R = 2, any two nodes written and any two nodes read share at least one node.</figcaption>
</figure>

</div>

**The usual setting is N = 3, W = 2 and R = 2.** Two written nodes and two read nodes out of three always share a node, so a read finds the latest value, and one node can be down. W = 1 is fast, but a read may return old data. W = 3 is the safest for writes, but one slow node stops all writes. A quorum makes old data unlikely, but it does not fully guarantee it.

**Many replication problems happen during failover.** Failover means a follower becomes the new leader when the old leader seems to be dead. However, the old leader may only be disconnected from the network. If it connects again and still accepts writes, there are two leaders, and their data becomes different. This is called split brain.

**We use two methods to prevent split brain.** First, the followers vote, and a new leader needs more than half of the votes. So a small disconnected group cannot choose its own leader. Second, each new leader gets a higher number, called a fencing token, and the storage rejects any write with an older number.

The disadvantage is that the smaller group cannot accept writes until it connects to the other nodes again.

## 2. CAP Theorem

The **CAP (Consistency, Availability, Partition tolerance) theorem** says this. When the network between our data centers fails, a database must choose one of two things: answer every request, or always give the correct answer.

<div style="break-inside: avoid">

For example, a bank balance is stored in two data centers, A and B, and the connection between them fails. One client writes a new balance to A, and another client reads the balance from B.

<figure>
<svg viewBox="0 0 700 220" width="640" xmlns="http://www.w3.org/2000/svg" style="font-family: Calibri, Carlito, Arial, sans-serif">
<defs><marker id="c1" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" fill="#2f5d8a"/></marker></defs>
<line x1="145" y1="14" x2="145" y2="66" stroke="#2f5d8a" stroke-width="2" marker-end="url(#c1)"/>
<text x="157" y="40" font-size="14" fill="#2f5d8a" font-weight="700">client writes balance = 100</text>
<line x1="555" y1="66" x2="555" y2="14" stroke="#2f5d8a" stroke-width="2" marker-end="url(#c1)"/>
<text x="543" y="40" text-anchor="end" font-size="14" fill="#2f5d8a" font-weight="700">client reads balance = ?</text>
<rect x="60" y="70" width="170" height="90" rx="6" fill="#1e3f5f"/>
<text x="145" y="108" text-anchor="middle" font-size="17" font-weight="700" fill="#ffffff">Data center A</text>
<text x="145" y="132" text-anchor="middle" font-size="14" fill="#ffffff">balance = 100 (new)</text>
<rect x="470" y="70" width="170" height="90" rx="6" fill="#2f5d8a"/>
<text x="555" y="108" text-anchor="middle" font-size="17" font-weight="700" fill="#ffffff">Data center B</text>
<text x="555" y="132" text-anchor="middle" font-size="14" fill="#ffffff">balance = 50 (old)</text>
<line x1="232" y1="115" x2="468" y2="115" stroke="#b3382f" stroke-width="2" stroke-dasharray="6 4"/>
<text x="350" y="112" text-anchor="middle" font-size="26" font-weight="700" fill="#b3382f">✕</text>
<text x="350" y="140" text-anchor="middle" font-size="14" fill="#b3382f" font-weight="700">link cut</text>
<text x="555" y="188" text-anchor="middle" font-size="15" font-weight="700" fill="#b3382f">B must refuse, or answer 50</text>
</svg>
<figcaption>With the link cut, B cannot know about the new balance.</figcaption>
</figure>


B has two choices. It can refuse to answer until the connection works again. The data stays correct, but B is not available. Or it can answer 50, so B stays available, but the answer is wrong. There is no third choice, and this is the whole theorem.

</div>

**We need to know the meaning of three words.** Consistency means every read returns the latest write. Availability means every request to a working node gets an answer. A partition means the network fails, so some nodes cannot reach other nodes. Partition tolerance means the system continues to work during a partition.

**Partitions will happen, so the real choice is between consistency and availability.** Networks lose and delay messages, and we cannot prevent this. Only a system with a single machine has no partitions. So we do not choose two of the three. We choose consistency or availability, and only while the network is broken.

**A database that refuses to answer is called CP (Consistency and Partition tolerance), and a database that answers with the data it has is called AP (Availability and Partition tolerance).** Examples of CP are etcd, ZooKeeper and a SQL (Structured Query Language) database with one primary. We use them for balances and stock counts, but users see errors during a partition.

Examples of AP are Cassandra, DynamoDB and DNS (Domain Name System). We use them for shopping carts and like counts. However, after the partition ends, the data from both sides must be combined.

**Consistency in CAP and consistency in ACID (Atomicity, Consistency, Isolation, Durability) have different meanings.** In CAP, it means all copies show the same data, which is also called linearizability. In ACID, it means the data follows its rules, for example a balance can never be below zero. Interviewers check that we know this difference.

**Usually, a whole system is not only CP or only AP.** Many databases let us choose for each query, for example by setting how many replicas must answer. An order service can use CP for payments and AP for the menu.

**CAP does not say anything about normal times, so we also use PACELC.** It means: if there is a Partition, we choose Availability or Consistency; Else, we choose Latency or Consistency. Latency is the time a request takes. Waiting for more copies to agree takes more time even when the network works, so a consistent design is always slower.

## 3. Consistency Models

A **consistency model** is a promise about which value a read can return when the data has several copies.

For example, a customer places an order, which is saved in copy 1. The customer refreshes the page, and the page reads copy 2. Without a promise, the order may be missing.

**Why we need a promise.** The copies are not updated at the same moment, so a read can reach a copy that does not have a recent write yet.

<div style="break-inside: avoid">

Each model tells us what the customer can see. The list starts with the strongest promise and ends with the weakest.

| Model | The promise | Example in a food delivery app |
| --- | --- | --- |
| Strong (linearizable) | A read returns the latest completed write, as if there is only one copy | The balance when we take a payment |
| Causal | We never see a result before its cause | A reply never appears before the comment that it answers |
| Session | A user always sees their own writes and never sees older data again | A customer sees the order that was just placed |
| Eventual | If writes stop, all copies become the same after some time | The number of reviews of a restaurant |

</div>

**Strong consistency works as if there is only one copy, but it has a cost for every request.** The database checks with other copies before it answers. So each request is slower, and it cannot answer during a partition. We use it for money and stock, because a wrong number there can cost real money.

**Eventual consistency only promises that the copies will become the same, but it does not say when.** Usually this takes milliseconds, but with heavy load or a partition it can take minutes. The product must accept that two users can see different values for a short time.

**Causal and session consistency are between these two, and they are often enough.** A cause is a write that another write depends on, such as a comment before its reply. These models are cheaper than strong consistency, because only related operations need to stay in order.

**We choose a model for each type of data.** An order total needs strong consistency, an order status can use session consistency, and a review count can use eventual consistency.

## 4. Consistent Hashing

**Consistent hashing** is a method to decide which node stores each key, so that only a few keys move when we add or remove a node.

For example, a cache has three nodes, and we add a fourth one. With consistent hashing, only a few keys move to the new node, so we do not have to copy most of the data again.

**Why we need it.** A cache or a sharded database divides keys between several nodes, and every client must know which node has a key. The simple rule is the key modulo the number of nodes. However, when the number of nodes changes, most keys move to a different node, and we must copy that data again.

**A hash function changes a key into a number.** The same key always gives the same number, and different keys give numbers that are spread evenly. Consistent hashing arranges these numbers in a circle, called the ring. We hash the name of each node to get its place on the ring, and we hash each key to get its place.

<div style="break-inside: avoid">

The rule is simple. From the place of the key, we move clockwise, and the first node we find stores the key. The figure shows a ring with positions from 0 to 99.

<figure>
<svg viewBox="0 0 700 270" width="640" xmlns="http://www.w3.org/2000/svg" style="font-family: Calibri, Carlito, Arial, sans-serif">
<defs><marker id="rg" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" fill="#b3382f"/></marker></defs>
<circle cx="230" cy="130" r="95" fill="none" stroke="#d8dce1" stroke-width="3"/>
<path d="M285.8,206.9 A95,95 0 0 1 200.6,220.4" fill="none" stroke="#b3382f" stroke-width="5"/>
<circle cx="286" cy="53" r="13" fill="#1e3f5f"/>
<text x="286" y="58" text-anchor="middle" font-size="14" font-weight="700" fill="#ffffff">A</text>
<text x="318" y="46" font-size="13" fill="#5b6067">at 10</text>
<circle cx="286" cy="207" r="13" fill="#1e3f5f"/>
<text x="286" y="212" text-anchor="middle" font-size="14" font-weight="700" fill="#ffffff">B</text>
<text x="308" y="228" font-size="13" fill="#5b6067">at 40</text>
<circle cx="140" cy="159" r="13" fill="#1e3f5f"/>
<text x="140" y="164" text-anchor="middle" font-size="14" font-weight="700" fill="#ffffff">C</text>
<text x="86" y="178" font-size="13" fill="#5b6067">at 70</text>
<circle cx="201" cy="220" r="13" fill="#ffffff" stroke="#b3382f" stroke-width="2" stroke-dasharray="4 3"/>
<text x="201" y="225" text-anchor="middle" font-size="14" font-weight="700" fill="#b3382f">D</text>
<text x="165" y="252" font-size="13" fill="#b3382f">new, at 55</text>
<circle cx="325" cy="130" r="6" fill="#2f7d4f"/>
<text x="337" y="135" font-size="13" fill="#2f7d4f">key 25 goes to B</text>
<circle cx="242" cy="224" r="6" fill="#2f7d4f"/>
<text x="250" y="246" font-size="13" fill="#2f7d4f">key 48</text>
<circle cx="153" cy="74" r="6" fill="#2f7d4f"/>
<text x="60" y="66" font-size="13" fill="#2f7d4f">key 85 goes to A</text>
<text x="230" y="126" text-anchor="middle" font-size="15" font-weight="700" fill="#1a1d21">hash ring</text>
<text x="230" y="146" text-anchor="middle" font-size="13" fill="#5b6067">clockwise to the next node</text>
<text x="460" y="96" font-size="15" font-weight="700" fill="#1a1d21">Before D joins</text>
<text x="460" y="116" font-size="14" fill="#1a1d21">key 48 goes to C, at 70</text>
<text x="460" y="154" font-size="15" font-weight="700" fill="#b3382f">After D joins</text>
<text x="460" y="174" font-size="14" fill="#1a1d21">key 48 goes to D, at 55</text>
<text x="460" y="194" font-size="14" fill="#1a1d21">keys 25 and 85 stay where they were</text>
</svg>
<figcaption>A new node takes over only the keys in the red arc, and no other key changes node.</figcaption>
</figure>

</div>

**When a node is added or removed, only the keys near that node move.** Node D is added at position 55, so it takes the keys between 40 and 55, which node C had before. Keys 25 and 85 stay on the same nodes. With n nodes, adding or removing one node moves about one key in every n keys.

**With one position for each node, the keys are not divided evenly, but virtual nodes solve this.** If three nodes have random places on a circle, one node can get a much larger part than the others. So we hash each real node many times, usually 100 or more, with names such as `A#0` and `A#1`.

Then each node has many small parts of the ring. So the load is divided evenly, and when a node fails, its keys are shared between many nodes, not only the next one.

<div style="break-inside: avoid">

In code, the ring is a sorted map from a position to a node. To find a node, we take the first position at or after the position of the key. If there is none, we go back to the start. The `hash` method mixes the bits, because the `hashCode` values of short strings are close to each other.

```java
public class HashRing {
    private final TreeMap<Integer, String> ring = new TreeMap<>();
    private final int vnodes;

    HashRing(int vnodes) { this.vnodes = vnodes; }

    void add(String node) {
        for (int i = 0; i < vnodes; i++) ring.put(hash(node + "#" + i), node);
    }

    String nodeFor(String key) {
        Map.Entry<Integer, String> e = ring.ceilingEntry(hash(key));
        return (e != null ? e : ring.firstEntry()).getValue();
    }

    static int hash(String s) {
        int h = s.hashCode();
        h ^= h >>> 16; h *= 0x85ebca6b;
        h ^= h >>> 13; h *= 0xc2b2ae35;
        return h ^ (h >>> 16);
    }
}
```

</div>

The `main` method adds nodes A, B and C with 100 virtual nodes each. It places 10,000 keys such as `order:17`, and then it adds node D.

```text
moved: 2183 of 10000
moved to a node other than D: 0
```

About 22 percent of the keys moved, which is close to the expected 25 percent, and every moved key went to the new node.

**The ring does not solve the hot key problem.** A hot key is a very popular key. It is still stored on one node, even when the ring is divided evenly. So databases such as Cassandra also copy each key to the next nodes on the ring, which is replication again.

## 5. Message Queues

A **message queue** is a waiting line between a producer, which sends work, and a consumer, which does the work later.

For example, when a customer places an order, the order service adds one message to the queue and replies immediately. The kitchen, email and statistics work is done later.

**Why we need it.** Without a queue, the order service must call the kitchen, send the email and update the statistics itself. The customer then has to wait for all three, and if one fails, the order fails.

<div style="break-inside: avoid">

A message is a small record that describes the work, such as "order 41 was placed". The queue keeps the messages until a consumer takes them, and each message goes to only one consumer.

```text
producer → queue → consumer 1
                 → consumer 2   (each message goes to one consumer)
```

</div>


**With a queue, a sudden increase in traffic only causes a delay.** For example, orders arrive at 2,000 a second, but the kitchen service can handle only 500. The queue keeps the extra messages, and the service processes them later. However, the result is late, so we cannot use a queue when the caller needs the result immediately.

**If a queue can grow without a limit, the problem is only delayed.** If producers are always faster than consumers, messages wait longer and longer. Backpressure means telling the producers that the system is overloaded, so they slow down.

We can do this in three ways. A bounded queue, which has a size limit, makes the producer wait or rejects the message with a [429](#6-rate-limiting) or 503 error. We can drop messages, but only for data such as metrics. Or we add more consumers, until the database behind them becomes the limit.

**We monitor the age of the oldest message, not only the number of messages in the queue.** For example, a queue with 10,000 messages is fine if the consumers finish them in a few seconds. A queue with 100 messages is a serious problem if the first message is one hour old. The age shows how long the user waits.

**In interviews, we say that the queue delivers at least once.** At most once means a message can be lost. At least once means a message is never lost, but it can arrive twice. For example, the work is done, but the confirmation is lost. The queue alone cannot deliver exactly once.

**Because a message can arrive twice, every consumer must be idempotent.** Idempotent means doing the work twice gives the same result as doing it once. For example, "set order 41 to paid" is idempotent, but "add 10 to the balance" is not.

**A message that always fails must be removed from the queue.** After a set number of attempts, it moves to a dead letter queue, where a person or a repair job checks it. Without this, the bad message is retried forever and stops the work behind it. However, the dead letter queue needs an alert and a person who is responsible for it.

## 6. Rate Limiting

**Rate limiting** means setting the maximum number of requests that one client can send in a period of time, and rejecting the extra requests.

For example, one client has a bug in its retry loop and sends 10,000 requests a second. The servers become busy, so all other clients have to wait.

**Why we need it.** A limit makes sure that one client cannot use all the capacity. The same problem happens during an attack, or when one partner app sends too many requests.

**A limit has three parts.** The key tells us whose requests we count, such as a user, an API (Application Programming Interface) key or an IP (Internet Protocol) address. The number tells us how many requests are allowed, and the window tells us in how much time. For example, 600 requests a minute for each API key. An IP address is not a good key, because many users can share one.

<div style="break-inside: avoid">

The algorithms count requests in different ways. A burst is many requests in a short time, faster than the average rate.

| Algorithm | How it counts | Cost |
| --- | --- | --- |
| Fixed window | One counter for each minute | Can allow twice the limit where two windows meet |
| Sliding window log | Stores the time of every request | Uses more memory when there is more traffic |
| Sliding window counter | Uses the count of the last window and the current one | The count is an estimate, not exact |
| Token bucket | Tokens are added at a fixed rate, and each request uses one | We must choose two settings |
| Leaky bucket | Requests leave a queue at a fixed rate | Requests wait, or are rejected when the queue is full |

</div>

**A token bucket allows a short burst but still limits the average rate.** For example, a bucket can hold 5 tokens and gets 1 new token every second. Each request uses one token. If a client has not sent requests for some time, the bucket is full, so it can send 5 requests at once. When there are no tokens, requests are rejected until a new token is added.

**A fixed window can allow twice the limit where two windows meet.** For example, the limit is 100 a minute, and a client sends 100 requests at 12:00:59 and 100 more at 12:01:00. So it sends 200 requests in two seconds, but each window counts only 100. A sliding window solves this, but it uses more memory or is less exact.

**All servers must share the counter, or the real limit is much higher.** For example, we have five servers, and each one counts on its own. So a limit of 100 becomes 500. We store the count in a shared place, such as Redis, with an expiry time. However, every request now needs one network call, and the rate limiter depends on Redis.

**We decide what happens when the shared store is down.** With fail open, we allow every request, but the servers can become overloaded. With fail closed, we reject every request, so a small failure stops the whole service. For limits that only protect against overload, most teams fail open. For paid or sensitive requests, they fail closed.

**A rejected request returns status 429 with a `Retry-After` header.** The header tells the client how many seconds to wait. A good client waits and then retries, with a longer delay each time.

<div style="break-inside: avoid">

The code below is a token bucket. We pass the time to it as an argument, so the result is the same every time we run it. The bucket holds 5 tokens and gets 1 new token every second. First, seven requests arrive together, and then seven more arrive after three seconds.

```java
public class TokenBucket {
    private final long capacity;
    private final double refillPerSecond;
    private double tokens;
    private long lastNanos;

    TokenBucket(long capacity, double refillPerSecond) {
        this.capacity = capacity;
        this.refillPerSecond = refillPerSecond;
        this.tokens = capacity;
    }

    synchronized boolean tryAcquire(long nowNanos) {
        double seconds = (nowNanos - lastNanos) / 1_000_000_000.0;
        tokens = Math.min(capacity, tokens + seconds * refillPerSecond);
        lastNanos = nowNanos;
        if (tokens < 1) return false;
        tokens -= 1;
        return true;
    }
}
```

</div>

```text
at 0 s, 7 requests: 5 allowed
at 3 s, 7 requests: 3 allowed
```

The bucket allowed the first 5 requests and rejected the other 2. Three seconds later, it had 3 new tokens, so it allowed 3 of the next 7 requests.

## 7. API Gateway

An **API gateway** is one entry point in front of our services. It does the checks that every request needs, and then it sends the request to the correct service.

For example, we have ten services. Without a gateway, each one needs its own TLS (Transport Layer Security), login check, rate limit and logging, and a mobile app needs ten addresses.

**Why we need it.** Without a gateway, each service does the common work a little differently. A gateway does this work once, in one place, and gives clients one address.

<div style="break-inside: avoid">

TLS encrypts the connection. To authenticate means to check who the caller is. To route means to choose the correct service from the path of the request.

<figure>
<svg viewBox="0 0 700 240" width="640" xmlns="http://www.w3.org/2000/svg" style="font-family: Calibri, Carlito, Arial, sans-serif">
<defs><marker id="g1" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" fill="#2f5d8a"/></marker></defs>
<rect x="20" y="90" width="110" height="60" rx="6" fill="#f4f5f7" stroke="#d8dce1"/>
<text x="75" y="126" text-anchor="middle" font-size="17" fill="#1a1d21">Clients</text>
<line x1="130" y1="120" x2="198" y2="120" stroke="#2f5d8a" stroke-width="2" marker-end="url(#g1)"/>
<rect x="200" y="30" width="200" height="180" rx="6" fill="#1e3f5f"/>
<text x="300" y="62" text-anchor="middle" font-size="18" font-weight="700" fill="#ffffff">API gateway</text>
<text x="300" y="104" text-anchor="middle" font-size="14" fill="#ffffff">handles TLS</text>
<text x="300" y="130" text-anchor="middle" font-size="14" fill="#ffffff">checks who the caller is</text>
<text x="300" y="156" text-anchor="middle" font-size="14" fill="#ffffff">applies the rate limit</text>
<text x="300" y="182" text-anchor="middle" font-size="14" fill="#ffffff">routes by path</text>
<line x1="400" y1="100" x2="498" y2="56" stroke="#2f5d8a" stroke-width="2" marker-end="url(#g1)"/>
<line x1="400" y1="120" x2="498" y2="120" stroke="#2f5d8a" stroke-width="2" marker-end="url(#g1)"/>
<line x1="400" y1="140" x2="498" y2="184" stroke="#2f5d8a" stroke-width="2" marker-end="url(#g1)"/>
<rect x="500" y="28" width="180" height="54" rx="6" fill="#2f7d4f"/>
<text x="590" y="52" text-anchor="middle" font-size="16" font-weight="700" fill="#ffffff">Order service</text>
<text x="590" y="71" text-anchor="middle" font-size="13" fill="#ffffff">/orders</text>
<rect x="500" y="93" width="180" height="54" rx="6" fill="#2f7d4f"/>
<text x="590" y="117" text-anchor="middle" font-size="16" font-weight="700" fill="#ffffff">Payment service</text>
<text x="590" y="136" text-anchor="middle" font-size="13" fill="#ffffff">/payments</text>
<rect x="500" y="158" width="180" height="54" rx="6" fill="#2f7d4f"/>
<text x="590" y="182" text-anchor="middle" font-size="16" font-weight="700" fill="#ffffff">Menu service</text>
<text x="590" y="201" text-anchor="middle" font-size="13" fill="#ffffff">/menu</text>
</svg>
<figcaption>Clients know one address. The gateway does the shared checks and routes each request.</figcaption>
</figure>


</div>

**The gateway checks who the caller is, and each service checks what the caller is allowed to do.** The gateway rejects an unknown caller early. Checking what a caller is allowed to do is called authorization. Only the order service knows that a customer can read their own orders, but not the orders of another customer.

**A gateway is not the same as a load balancer.** A load balancer knows the servers and their health, and chooses which server of one service gets a request. A gateway knows the APIs, the clients and their plans, and decides if a call is allowed and which service gets it. Kong and Spring Cloud Gateway are examples. Both a gateway and a load balancer are reverse proxies.

**The gateway can combine several calls, but then business logic can move into it.** For example, a mobile screen needs an order, a restaurant and a driver. Without a gateway, the app makes three calls. With a gateway, the app makes one call, and the gateway collects all three answers.

However, the gateway becomes bigger, and every team has to change it.

**The gateway is a single point of failure and adds one more network step.** If it is down, all services look down, even when they are working. So we run several copies behind a load balancer. We also keep its checks fast, because every request waits for them.

## 8. Monolith vs. Microservices

A **monolith** is one application that we deploy as a single unit. **Microservices** are several small applications. We deploy each one separately, and each one owns its data.

For example, in a monolith, orders, payments and menus are in one program.

**Why the choice matters.** At first a monolith is simple: one release, one database and one place to find bugs. When the team grows, a small change to the menu needs a release of the whole program. One bug can crash everything, and to scale one busy part we must scale everything.

<div style="break-inside: avoid">

**Microservices solve this by making each part independent.** Each service is released and scaled separately, and it can fail separately. The order team can release ten times a day without asking the menu team.

<figure>
<svg viewBox="0 0 700 250" width="640" xmlns="http://www.w3.org/2000/svg" style="font-family: Calibri, Carlito, Arial, sans-serif">
<text x="165" y="26" text-anchor="middle" font-size="18" font-weight="700" fill="#1a1d21">Monolith</text>
<rect x="20" y="42" width="290" height="150" rx="6" fill="#f4f5f7" stroke="#1e3f5f" stroke-width="2"/>
<text x="165" y="64" text-anchor="middle" font-size="13" fill="#5b6067">one application, one release</text>
<rect x="34" y="76" width="82" height="44" rx="6" fill="#1e3f5f"/>
<text x="75" y="103" text-anchor="middle" font-size="14" font-weight="700" fill="#ffffff">Orders</text>
<rect x="124" y="76" width="82" height="44" rx="6" fill="#1e3f5f"/>
<text x="165" y="103" text-anchor="middle" font-size="14" font-weight="700" fill="#ffffff">Payments</text>
<rect x="214" y="76" width="82" height="44" rx="6" fill="#1e3f5f"/>
<text x="255" y="103" text-anchor="middle" font-size="14" font-weight="700" fill="#ffffff">Menu</text>
<rect x="34" y="138" width="262" height="40" rx="6" fill="#2f5d8a"/>
<text x="165" y="163" text-anchor="middle" font-size="14" font-weight="700" fill="#ffffff">One database</text>
<line x1="335" y1="20" x2="335" y2="215" stroke="#d8dce1" stroke-width="2"/>
<text x="525" y="26" text-anchor="middle" font-size="18" font-weight="700" fill="#1a1d21">Microservices</text>
<rect x="360" y="60" width="100" height="44" rx="6" fill="#1e3f5f"/>
<text x="410" y="87" text-anchor="middle" font-size="14" font-weight="700" fill="#ffffff">Orders</text>
<rect x="475" y="60" width="100" height="44" rx="6" fill="#1e3f5f"/>
<text x="525" y="87" text-anchor="middle" font-size="14" font-weight="700" fill="#ffffff">Payments</text>
<rect x="590" y="60" width="100" height="44" rx="6" fill="#1e3f5f"/>
<text x="640" y="87" text-anchor="middle" font-size="14" font-weight="700" fill="#ffffff">Menu</text>
<rect x="360" y="138" width="100" height="40" rx="6" fill="#2f5d8a"/>
<text x="410" y="163" text-anchor="middle" font-size="13" font-weight="700" fill="#ffffff">Own database</text>
<rect x="475" y="138" width="100" height="40" rx="6" fill="#2f5d8a"/>
<text x="525" y="163" text-anchor="middle" font-size="13" font-weight="700" fill="#ffffff">Own database</text>
<rect x="590" y="138" width="100" height="40" rx="6" fill="#2f5d8a"/>
<text x="640" y="163" text-anchor="middle" font-size="13" font-weight="700" fill="#ffffff">Own database</text>
<line x1="410" y1="106" x2="410" y2="136" stroke="#5b6067" stroke-width="2"/>
<line x1="525" y1="106" x2="525" y2="136" stroke="#5b6067" stroke-width="2"/>
<line x1="640" y1="106" x2="640" y2="136" stroke="#5b6067" stroke-width="2"/>
<text x="165" y="222" text-anchor="middle" font-size="14" fill="#5b6067">parts call each other as methods</text>
<text x="525" y="222" text-anchor="middle" font-size="14" fill="#5b6067">separate releases, calls go over the network</text>
</svg>
<figcaption>A monolith is one deployable unit. Microservices are separate units that each own their data.</figcaption>
</figure>


</div>

**The main cost is the network.** In a monolith, one part calls another part as a method. This takes nanoseconds, and the call cannot fail by itself. Between services, the call goes over the network. It takes milliseconds, it can time out, and then we do not know if it worked.


**A network call can fail even when the service that makes the call is working.** For example, the payment service is slow, but the order service must not wait forever. So the caller needs a timeout, a limited number of retries, and a plan for when the other service is down. A retry can do an action twice, so the other service must be idempotent.

**We split a system to make its parts independent, not because it is big.** Good reasons to split are a part that must scale separately, a team that must release without waiting for others, and a part that must keep working when another part fails. Messy code is not a good reason, because after splitting, the code is still messy and also harder to debug.

**We start with a monolith that has clear modules, and we split it only when we have a real problem.** A small team gets no benefit from ten release pipelines and ten on call schedules. If the modules of a monolith have clear boundaries, it is easy to move them into separate services later.

**We move away from a monolith one part at a time, and this is called the strangler approach.**

1. We put a gateway in front.
2. We build one clearly separate part as a new service and send its requests there.
3. We move its data last.
4. We remove the old code when no requests use it.

However, both versions have to run for some time.

## 9. SQL vs. NoSQL

**SQL databases** store data in tables with a fixed schema and use one standard query language. **NoSQL (Not only SQL)** means databases that store data in other ways, and they usually do not have some of these features.

For example, in SQL, a menu is stored in separate tables for items, options and prices, and we join them to show the page. In a document database, the whole menu is one JSON (JavaScript Object Notation) document, so one read returns the whole page.

**We need to know a few terms.** A schema is the list of columns and types that every row must follow. A join combines rows from two tables, such as an order and its customer. A transaction groups several changes, so that either all of them happen or none of them happens.

<div style="break-inside: avoid">

**We choose the database based on the access pattern, not on what is popular.** The access pattern is the list of questions that the application asks about its data.

| | SQL | NoSQL |
| --- | --- | --- |
| Data shape | Tables and rows, with a fixed schema | Keys, documents, columns or graphs, often with a flexible schema |
| Joins | Supported | Usually not supported, so related data is stored together |
| Transactions | Full ACID across tables | Often limited to one record or one key |
| Scaling | First a bigger machine, then replicas and shards | Designed to divide data across many machines |

</div>

SQL is flexible, because for a new question we only write a new query. With NoSQL, we design the data around questions that we already know, so one lookup returns everything that a screen needs. However, for a new question, we may need another copy of the data, or we must read all the data.

<div style="break-inside: avoid">

There are four types of NoSQL databases, and each one stores data in a different way.

| Type | Data looks like | Good for | Example |
| --- | --- | --- | --- |
| Key and value | A key that returns one value | Sessions, caches, counters | Redis, DynamoDB |
| Document | A JSON document for each item | Menus and profiles that we read all at once | MongoDB |
| Wide column | Rows with a key and sorted columns | A very large number of writes, data over time | Cassandra |
| Graph | Nodes and the links between them | Recommendations and questions about relationships | Neo4j |

</div>

**SQL is the right default choice, because we can still ask new questions later.** Joins, constraints and transactions solve problems that we would otherwise solve with our own code. For most services, one relational database with good indexes and replicas is enough.

**We use NoSQL when the data does not fit on one machine, or when the data is naturally one document.** The costs are weaker transactions, no built in joins, and data that is often only eventually consistent.

**Most systems use both, and this is called polyglot persistence.** We store orders and payments in a relational database, because they need transactions. We store the menu as a document, sessions in Redis and search data in Elasticsearch. However, we must run more systems and keep their data the same.

<div style="break-inside: avoid">

## The pieces together

| Piece | What it answers |
| --- | --- |
| Replication | Which machine accepts writes, and how we avoid two leaders after a failover |
| CAP theorem | What a database gives up when the network fails |
| Consistency models | What a read can return, for each type of data |
| Consistent hashing | How a key finds its node, and why only a few keys move |
| Message queues | How extra traffic waits in a queue, and where failed messages go |
| Rate limiting | How we stop one client from using all the capacity |
| API gateway | Where we do the checks that every request needs, only once |
| Monolith or microservices | When splitting is worth the network cost, and how to move step by step |
| SQL or NoSQL | Which type of database fits the questions that we know |

</div>

For example, take the order service in a food delivery application. The orders are stored in a relational database with one leader and two followers, because orders need transactions. If the leader fails, a majority vote chooses a new leader, and each leader gets a fencing token.

The menu is stored as documents in a database that prefers availability, so users can still read the menu during a network partition.

The menu data is cached on six nodes on a hash ring, with 100 virtual nodes each. If we add a seventh node, only about one key in seven moves. Partner apps and the mobile app call one gateway. It checks the token, limits each API key to 600 requests a minute with a token bucket, and sends `/orders` requests to the order service.

The team moved the order service out of the first monolith with the strangler approach, because they needed to release it without waiting for other teams.

When a customer places an order, a message goes to a bounded queue for the kitchen service, and a consumer takes it. If the consumer has already handled the order id, it ignores the message. A message that fails five times moves to a dead letter queue, and we get an alert when the oldest message becomes too old.

One evening, the network between two zones fails. The old leader of the orders database is in the smaller group, and it does not know that there is a new leader. A service that still has an open connection to it sends a write, and the old leader accepts it.

The storage sees that the fencing token of this write is older than the current one, so it rejects the write. The customer gets one error and tries again, and the order is saved once, by the new leader. Without the fencing token, two leaders would accept orders, and the data would become different.

The main idea in this topic is that machines communicate over a network that can lose or delay messages. So for every part, we must decide what we give up when that happens.
