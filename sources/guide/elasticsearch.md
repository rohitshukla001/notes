# Elasticsearch

<div style="break-inside: avoid">

## 1. What is Elasticsearch?

**Elasticsearch** is a distributed search and analytics engine. It stores [JSON (JavaScript Object Notation) documents](#6-json-documents) and makes their fields searchable. Distributed means that it runs on several machines that work as one system.

For example, a shopper types "wireless headphones" and expects the best products first.

**Why we need it.** Users search with words and not with ids.

| Property | Detail |
| --- | --- |
| Built on | Apache Lucene, which does the actual indexing |
| Talked to over | HTTP (HyperText Transfer Protocol), with JSON request bodies |
| Distributed | Data is split across nodes and copied, by default |
| Part of | The Elastic Stack, with Kibana for viewing and Beats for sending data in |

</div>

Lucene is a search library written in Java. Indexing means preparing data so that it can be found quickly. A node is one running Elasticsearch process. Beats are small programs that send data into the stack.

**It is built first as a search engine, and storing data comes second.** It is not a database that also searches. This order explains most of its behavior.

<div style="break-inside: avoid">

## 2. What problem does Elasticsearch solve?

Elasticsearch solves the problem of **ranked search**, which means finding the documents that are the most relevant to some words. A plain database query finds the rows whose values match, but it does not tell us which of them are the most relevant.

For example, we have a million products, and the best ten must come first.

**Why we need it.** Search needs a ranked answer, and it needs it quickly.

| Question | A relational database | Elasticsearch |
| --- | --- | --- |
| The row with id 41 | Fast | Fast |
| Rows where status is OPEN | Fast, with an index | Fast |
| Products matching "wireless headphone" | `LIKE '%...%'`, a full scan without an extra index, no ranking | Ranked, in milliseconds |
| Logs mentioning a timeout in the last hour | Slow once there are billions | The job it is built for |
| Group 100 million rows by category | Minutes | Seconds |

</div>

A full scan means that the database reads every row. The times in this table are rough guides and not fixed limits.

**The difference is relevance and scale, not lookup.** Relevance means how well a result answers the question. PostgreSQL has its own full-text search with ranking, so it is often enough for simple search. Elasticsearch is built to rank results over very large data while somebody waits.

<div style="break-inside: avoid">

## 3. Elasticsearch vs a relational database

A **relational database** stores rows in tables that are linked to each other. **Elasticsearch** stores whole JSON documents in [indices](#11-index).

For example, the orders stay in PostgreSQL, and a copy of the products goes to Elasticsearch for search.

**Why we need it.** We must know which job each system does.

| | Elasticsearch | Relational database |
| --- | --- | --- |
| Unit of storage | A JSON document | A row |
| Grouped into | An index | A table |
| Schema | Inferred, or declared as a mapping | Declared before data is added |
| Joins | Almost none | Fully supported |
| Transactions | None across documents | Full ACID (Atomicity, Consistency, Isolation and Durability) |
| Consistency | Near real time | Immediate |
| Best at | Search, and aggregating at scale | Correctness and relationships |

</div>

A schema describes the fields and their types. A join combines rows from several tables. A transaction is a group of changes that all happen or none happen, and ACID is the set of guarantees for it. Aggregating means counting or summing over many records.

**Elasticsearch is normally the second copy, not the source of truth.** The source of truth is the system that owns the data. The database owns it and Elasticsearch is fed from it. Losing a search index is an inconvenience, but losing the money records is not.

<div style="break-inside: avoid">

## 4. Full-text search

**Full-text search** finds the documents that contain the words of a query and ranks them by how well they match. It is not an exact comparison.

For example, a search for "bluetooth headphones" must find "Wireless Bluetooth Headphones".

**Why we need it.** People do not type the exact stored text.

The main work happens when the document is indexed. The text is [analyzed](#15-analyzers), which means that it is split into small pieces called tokens and then cleaned.

```text
"Wireless Bluetooth Headphones"   →   [wireless, bluetooth, headphon]
```

</div>

This output comes from the `english` analyzer. It lowercases the words, drops common words such as "the" and cuts each word to its stem, which is its base form. The default analyzer, called `standard`, only splits and lowercases. It does not stem and it does not drop common words.

<div style="break-inside: avoid">

Those tokens go into an inverted index, which maps each term to the documents that contain it. A term is one token stored in the index.

```text
wireless   →  doc1, doc7
bluetooth  →  doc1, doc3
headphon   →  doc1, doc7, doc9
```

</div>

A search for "bluetooth headphones" is then a lookup and not a scan. The document `doc1` normally ranks first because it contains both terms.

**Ranking is what an ordinary database query does not do.** Elasticsearch scores each match on how often the term appears in the document, how rare the term is across all documents and how long the field is. A rare word in a short field counts for much more than a common word in a long one.

**This is why `LIKE '%headphone%'` is not the same thing.** It cannot use an ordinary index, it does not stem, and all rows that match count equally.

<div style="break-inside: avoid">

## 5. Document-oriented database

In a **document-oriented database** the unit of storage is a document. It is one complete JSON object, and not a row whose related data is in other tables.

For example, one order document already holds the customer name and the product names.

**Why we need it.** A search must not wait for joins.

```text
Relational      orders, order_lines, customers, products    joined at query time
Document        one order document containing all of it     joined at write time
```

</div>

**There are almost no joins, so the data is denormalized.** Denormalized means that values are copied to the places where they are read. A document holds everything that a query about it needs, including values from what would have been other tables.

**The cost is duplication.** A product name stored inside ten thousand order documents must be updated in ten thousand places when it changes. A relational database changes it once. We accept this cost because Elasticsearch is built for fast reads.

<div style="break-inside: avoid">

## 6. JSON documents

A **JSON document** is a JSON object, and Elasticsearch adds metadata around it. Metadata is information about the data.

For example, a search returns the product and also its index and id.

**Why we need it.** Each result must tell us which record it is.

```json
{
  "_index": "products",
  "_id": "41",
  "_version": 3,
  "_source": {
    "name": "Wireless Bluetooth Headphones",
    "category": "audio",
    "price": 129.99,
    "inStock": true,
    "tags": ["wireless", "bluetooth"]
  }
}
```

</div>

<div style="break-inside: avoid">

| Field | Is |
| --- | --- |
| `_index` | Which index it belongs to |
| `_id` | Its identifier, given or generated |
| `_version` | Goes up by one on every write |
| `_source` | The original JSON, returned with results |

</div>

**Documents are not changed in place.** An update reads the document, applies the change, writes a new version and marks the old one as deleted. The old copy takes space until a merge removes it, so an index with many updates grows. A merge combines small data files into larger ones.

<div style="break-inside: avoid">

## 7. Near-real-time search

**Near-real-time search** means that a new document can be found by search about one second after it is indexed, and not at once.

For example, a test saves a product, searches at once and gets no result.

**Why we need it.** This delay surprises people and can break tests.

New documents first go into a buffer in memory. A refresh turns that buffer into a segment, which is a small searchable part of the index. The refresh runs once a second by default. An index that nobody has searched for 30 seconds skips these refreshes until a search arrives.

| Operation | Sees a new document |
| --- | --- |
| `GET` by id | Immediately |
| Search | After the next refresh, about a second |

```text
PUT /products/_doc/41       then GET /products/_doc/41    found
PUT /products/_doc/41       then POST /products/_search    possibly not yet
```

</div>

**This behavior is normal, and it is worth knowing well.** A search right after a write can return nothing, but a fetch by id returns the document. Nothing is broken.

<div style="break-inside: avoid">

A write can force a refresh, but this has a real cost.

```text
PUT /products/_doc/41?refresh=true
```

</div>

**We do not use this to make a test pass.** A refresh on every write creates very many small segments and makes indexing much slower. A test can use `?refresh=wait_for` instead, which waits for the next refresh. It can also ask for one refresh after all its writes.

<div style="break-inside: avoid">

## 8. Elasticsearch architecture

The **Elasticsearch architecture** has three levels. A [cluster](#9-cluster) holds nodes, and a [node](#10-node) holds shards. A shard is a part of an index, and it is a Lucene index that holds documents.

For example, one of three nodes stops, and search still works.

**Why we need it.** One machine cannot hold all the data or survive every failure.

<figure>
<svg viewBox="0 0 700 180" width="92%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle" font-size="12">
  <text x="350" y="13" font-weight="bold" fill="#14181c">Cluster</text>
  <rect x="20" y="22" width="660" height="154" rx="6" fill="#f4f5f7" stroke="#9aa0a6" stroke-dasharray="5 4"/>
  <g fill="#ffffff" stroke="#5b6067"><rect x="45" y="44" width="190" height="118" rx="4"/><rect x="255" y="44" width="190" height="118" rx="4"/><rect x="465" y="44" width="190" height="118" rx="4"/></g>
  <g fill="#14181c"><text x="140" y="65">Node 1</text><text x="350" y="65">Node 2</text><text x="560" y="65">Node 3</text></g>
  <g fill="#2f7d4f"><rect x="67" y="76" width="146" height="32" rx="3"/><rect x="277" y="76" width="146" height="32" rx="3"/></g>
  <g fill="#4a7db5"><rect x="277" y="118" width="146" height="32" rx="3"/><rect x="487" y="76" width="146" height="32" rx="3"/></g>
  <g fill="#ffffff"><text x="140" y="96">Primary 0</text><text x="350" y="96">Primary 1</text><text x="350" y="138">Replica 0</text><text x="560" y="96">Replica 1</text></g>
</svg>
<figcaption>No node holds both copies of a shard, so losing any one of the three loses no data.</figcaption>
</figure>

</div>

<div style="break-inside: avoid">

| Level | Is |
| --- | --- |
| Cluster | Every node working together under one name |
| Node | One Elasticsearch process |
| Index | A named set of documents, split into shards |
| Shard and replica | A Lucene index, and its copy on another node |

</div>

A primary is the first copy of a shard, and a replica is an extra copy.

<div style="break-inside: avoid">

**A search runs on every shard and the results are merged.** Any node can do this.

1. The node that receives the request sends it to one copy of each shard.
2. It collects the answers.
3. It sorts them and replies.

</div>

<div style="break-inside: avoid">

## 9. Cluster

A **cluster** is one or more nodes that share a cluster name and hold the data between them.

For example, a new node joins with the same cluster name, and some shards move to it.

**Why we need it.** The nodes must behave as one system.

One node is elected master. It manages the cluster state, which records the indices, the places of the shards and the nodes that are present. Searches do not pass through the master.

```text
GET /_cluster/health
```

| Health | Means |
| --- | --- |
| Green | Every primary and every replica is assigned |
| Yellow | Every primary is assigned, some replica is not |
| Red | At least one primary is missing. Some data cannot be searched |

</div>

Assigned means that a node holds that shard copy.

**Yellow is normal on a cluster with one node.** A replica cannot be on the same node as its primary, so with one node there is no place for it. This is not a fault, and we do not need to fix it in development.

<div style="break-inside: avoid">

## 10. Node

A **node** is one Elasticsearch process. What it does depends on the roles that it is given.

For example, a large cluster gives the master job and the data job to separate nodes.

**Why we need it.** Different jobs need different machines.

| Role | Does |
| --- | --- |
| Master-eligible | Can be elected to manage cluster state |
| Data | Holds shards and runs queries against them |
| Ingest | Runs preprocessing pipelines before indexing |
| Coordinating | Routes a request, merges the results |

</div>

A pipeline is a list of steps that change a document before it is stored.

**Every node coordinates.** Any node can accept a search, send it to the shards and merge the answers, so clients can talk to any of them. Coordinating is not a role that we assign. A node whose role list is empty, `node.roles: []`, only coordinates.

**On a large cluster we give the master role to separate nodes.** A master that is busy with queries can miss its [election](#18-cluster-architecture-in-depth) time limits. A master that keeps changing is worse than a slow search.

<div style="break-inside: avoid">

## 11. Index

An **index** is a named collection of documents with a similar shape. It is roughly the same as a table.

For example, products get two shards, each with one replica.

**Why we need it.** Each kind of data needs its own settings.

```text
PUT /products
{
  "settings": { "number_of_shards": 2, "number_of_replicas": 1 }
}
```

</div>

**The number of primary shards is fixed when the index is created.** To change it we need a new index, made by reindexing or by the split or shrink API (Application Programming Interface). So we usually put an alias in front from the start. An alias is a second name, and we can point it at the new index without changing any client.

**Too many small shards is the common mistake.** Every shard has its own fixed cost, so a hundred shards of one megabyte each cost far more than a few of one gigabyte. A shard in the tens of gigabytes is a reasonable target.

<div style="break-inside: avoid">

**Index names are lowercase, with no spaces**, and they cannot begin with `-`, `_` or `+`. Apart from these rules, the naming is our design choice.

| Pattern | For |
| --- | --- |
| `products` | A stable set of entities |
| <code style="white-space: nowrap">logs-2026.09.16</code> | One index per day |
| <code style="white-space: nowrap">logs-000001</code> behind an alias | Rolled over by size or age |

</div>

Rolled over means that writing moves to a new index. For logs and other time series data, Elasticsearch recommends data streams, which manage such a set of indices behind one name.

**We use time-based indices so that we can delete old data as a whole index.** Deleting a month of documents means millions of single delete marks and a long merge. Deleting the whole index is immediate and frees the space at once.

<div style="break-inside: avoid">

## 12. Document

A **document** is one JSON object in an index, and an id identifies it.

For example, the price of product 41 changes, so we send a partial update.

**Why we need it.** We create, read, change and remove single records.

```text
PUT    /products/_doc/41      create or replace
GET    /products/_doc/41      fetch by id
POST   /products/_update/41   partial update
DELETE /products/_doc/41      delete
```

</div>

<div style="break-inside: avoid">

**`_id` is the identifier, and it is unique within the index.** We can give it, or Elasticsearch can generate it. This choice changes how writes behave.

| | A provided id | A generated id |
| --- | --- | --- |
| Writing the same document twice | Overwrites. The write is idempotent | Creates a second copy |
| Indexing speed | Slower. Existence has to be checked | Fastest |
| Right for | Records copied from a database | Logs and events |

</div>

Idempotent means that doing the same thing twice gives the same result as doing it once.

**We use the database primary key as the `_id` when we copy data.** Running a sync again then overwrites and does not duplicate, so the whole process is safe to repeat.

**`_source` is the original JSON, stored as it was sent.** Search results return it, and `update` and `reindex` read it to build a document again. Turning it off saves space, but we lose these features, so it is almost never worth it.

<div style="break-inside: avoid">

**A document goes through five stages**, and people often confuse two of them.

| Stage | What happens |
| --- | --- |
| Index | Written to an in-memory buffer and to the translog |
| Refresh | The buffer becomes a searchable segment. About a second |
| Flush | Segments are saved safely to disk and a new translog starts |
| Merge | Small segments are combined, deleted documents dropped |
| Delete | Marked deleted, and actually removed at the next merge |

</div>

The translog is a log on disk that records every write.

**Refresh makes a document searchable, and flush commits it to the index files.** They are different operations on different schedules. The translog keeps a written document safe until the flush happens.

<div style="break-inside: avoid">

## 13. Field

A **field** is one key and its value inside a document. Its type comes from the index [mapping](#14-mapping).

For example, we search the product name by its words, but we sort by the whole name.

**Why we need it.** The type decides what we can do with a field.

**`text` against `keyword` is the most important difference.** A `text` field is split into tokens, so it searches well, but by default it cannot be used for an exact match, a sort or an aggregation. A `keyword` field is stored whole, so it does all three, but it does not search as text.

We usually want both, so the common mapping indexes a field twice.

```json
"name": {
  "type": "text",
  "fields": {
    "keyword": { "type": "keyword", "ignore_above": 256 }
  }
}
```

</div>

`name` then searches as text, and `name.keyword` sorts, filters and aggregates. Dynamic mapping does this automatically for strings, so `somefield.keyword` appears although nobody created it. With `ignore_above`, a string longer than 256 characters is not indexed in the `keyword` part, but it stays in `_source`.

<div style="break-inside: avoid">

## 14. Mapping

A **mapping** is the schema of an index. It says which fields exist and what type each one has.

For example, a price stored as text does not sort as a number.

**Why we need it.** A wrong type is hard to fix later.

| Type | For |
| --- | --- |
| `text` | Full-text search. Analyzed into tokens |
| `keyword` | Exact values. Not analyzed |
| `long`, `double` | Numbers and range queries |
| `date` | Dates and range queries |
| `boolean` | True or false |
| `object`, `nested` | Documents inside documents |

</div>

A range query finds values between two limits.

<div style="break-inside: avoid">

**Explicit mapping declares the fields before anything is indexed.**

```text
PUT /products
{
  "mappings": {
    "properties": {
      "name":      { "type": "text" },
      "category":  { "type": "keyword" },
      "price":     { "type": "double" },
      "createdAt": { "type": "date" }
    }
  }
}
```

</div>

<div style="break-inside: avoid">

**Dynamic mapping guesses the type from the first document that contains the field.**

| First value seen | Becomes |
| --- | --- |
| `"audio"` | `text`, with a `.keyword` sub-field |
| `42` | `long` |
| `12.5` | `float` |
| `true` | `boolean` |
| `"2026-09-16"` | `date`, when date detection is on, which is the default |

</div>

**The type of a field cannot be changed once the field exists.** We can add new fields at any time, but the index for an old field was already built from its type. A new type needs a new index and a reindex, and the alias lets us switch without changing clients.

**Dynamic mapping is convenient, but we turn it off in production.** A number that first arrives in quotes makes the field `text` permanently. Documents with random field names make the mapping grow until the cluster has problems. With `"dynamic": "strict"`, a document that has an unknown field is rejected.

<div style="break-inside: avoid">

## 15. Analyzers

An **analyzer** turns text into the tokens that go into the inverted index. It runs when a document is indexed, and again on the query of a `match` search.

For example, "Headphones" and "headphones" must become the same token.

**Why we need it.** Stored words and typed words must take the same form.

```text
character filters  →  tokenizer  →  token filters
```

| Analyzer | Does | `"Wireless Headphones!"` becomes |
| --- | --- | --- |
| Standard | Splits on word boundaries, lowercases. The default | `[wireless, headphones]` |
| Keyword | Does not split at all | `[Wireless Headphones!]` |
| Custom | Whatever the parts are configured to do | Anything |

</div>

<div style="break-inside: avoid">

An analyzer works in this order.

1. A character filter changes characters.
2. The tokenizer splits the text.
3. The token filters change each token.

</div>

A `keyword` field behaves like the keyword analyzer, so it matches only the whole original string.

<div style="break-inside: avoid">

**A custom analyzer is built from these three stages.** We declare it in the index settings.

```json
"analysis": {
  "analyzer": {
    "product_name": {
      "type": "custom",
      "tokenizer": "standard",
      "filter": ["lowercase", "asciifolding", "porter_stem"]
    }
  }
}
```

</div>

Here `asciifolding` turns letters such as "é" into "e", and `porter_stem` cuts English words to their stems.

**The same analyzer runs on the query, and this is why matching works.** With this custom analyzer, a search for "Headphones" matches "headphone" because both become the same token. If the index and search analyzers differ, matches can fail and no error is reported.

<div style="break-inside: avoid">

The `_analyze` request shows exactly what an analyzer produces, so we can check a doubt in a few seconds.

```text
POST /_analyze
{ "analyzer": "standard", "text": "Wireless Headphones!" }
```

</div>

<div style="break-inside: avoid">

## 16. `match` against `term`

A **`match` query** analyzes the query text, but a **`term` query** does not. This one difference causes the most common mistake in Elasticsearch.

For example, we search a product name with `term` and find nothing.

**Why we need it.** A query can return nothing although the data is there.

```text
{ "match": { "name": "Wireless Headphones" } }     finds the document
{ "term":  { "name": "Wireless Headphones" } }     finds nothing
```

</div>

The field holds the tokens `[wireless, headphones]`. `match` turns the query into the same tokens and finds them. `term` looks for one token spelled `Wireless Headphones`, and no such token exists.

<div style="break-inside: avoid">

| | `match` | `term` |
| --- | --- | --- |
| Analyzes the query | Yes | No |
| Case sensitive | No, both sides are lowercased | Yes, exactly as stored |
| Use on | `text` fields | `keyword`, numbers, dates, booleans |
| Typical use | A search box | Filters, ids, status values |

</div>

**The rule is `match` on `text` and `term` on `keyword`.** A `term` query on a `text` field is the usual answer to "why does my query return nothing". A `match` query on a `keyword` field also compares the whole value, so it works, but `term` states the intent more clearly.

<div style="break-inside: avoid">

## 17. Query against filter

**Query context** and **filter context** are the two ways in which a condition selects documents. The difference is whether the result gets a score and whether it can be cached. A score is a number that says how well a document matches, and a cache keeps a result for reuse.

For example, the words rank the headphones, and the price limit removes the expensive ones.

**Why we need it.** Some conditions rank results and others only remove them.

| | Query context | Filter context |
| --- | --- | --- |
| Asks | How well does this match? | Does this match, yes or no? |
| Produces a `_score` | Yes | No |
| Cached | No | Frequently used ones |
| Speed | Slower | Faster |
| Suits | Relevance, from free text | Exact values, ranges, dates |

</div>

<div style="break-inside: avoid">

```json
{
  "query": {
    "bool": {
      "must":   [ { "match": { "name": "wireless headphones" } } ],
      "filter": [ { "term":  { "category": "audio" } },
                  { "range": { "price": { "lte": 200 } } } ]
    }
  }
}
```

</div>

`must` scores, so the text match decides the order of the results. `filter` does not score, so the category and the price range only include or exclude documents.

<div style="break-inside: avoid">

| Clause | Context | Effect |
| --- | --- | --- |
| `must` | Query | Must match, and contributes to the score |
| `should` | Query | Optional, and raises the score when it matches |
| `filter` | Filter | Must match, contributes nothing to the score |
| `must_not` | Filter | Must not match |

</div>

A `should` clause stops being optional when the query has no `must` and no `filter`. Then at least one `should` clause has to match.

**We put every yes-or-no condition in `filter`.** It skips the scoring work, and Elasticsearch can cache a filter that is used often for the next query. On a busy index this is an easy way to gain speed.

<div style="break-inside: avoid">

## 18. Cluster architecture in depth

**Cluster architecture** covers how the cluster decides where shards go and how it survives the loss of a node.

For example, a cluster with two master-eligible nodes loses one of them, and we cannot rely on it to keep working.

**Why we need it.** A wrong number of nodes can stop the whole cluster.

**The master assigns every shard.** A replica is never placed on the node that holds its primary, and shards are moved again when nodes join or leave. Allocation awareness applies the first rule to racks or zones, so a whole zone can fail without losing data.

</div>

A zone is a separate part of a data center with its own power and network. A quorum is the majority of votes that is needed to elect a master.

<div style="break-inside: avoid">

**A master election needs a majority, so we use an odd count.**

| Master-eligible nodes | Majority | Survives |
| --- | --- | --- |
| 1 | 1 | No failure |
| 2 | 1, because only one of them votes | No failure that we can rely on |
| 3 | 2 | One failure |
| 5 | 3 | Two failures |

</div>

**Two master-eligible nodes give no protection.** With an even number, Elasticsearch leaves one node out of the vote. The documentation says that both of two nodes must stay available. So three is the normal answer. Four nodes survive only one failure, the same as three.

<div style="break-inside: avoid">

**Nodes can be grouped into tiers by the age of the data.** New indices stay on fast disks, older ones move to cheaper storage and lifecycle policies move them. A lifecycle policy is a set of rules about the age of an index.

| Tier | Holds |
| --- | --- |
| Hot | Data being written and searched constantly |
| Warm | Read-only, still searched often |
| Cold, frozen | Rarely searched, on the cheapest storage |

</div>

<div style="break-inside: avoid">

What we add when we scale depends on the problem that we see.

| Symptom | What to add |
| --- | --- |
| Searches are slow and CPU (Central Processing Unit) is high | Data nodes, or more replicas |
| Indexing throughput is low | Primary shards, on a new index, and faster disks |
| The master is unstable | Dedicated master nodes, and fewer shards overall |
| Disks are filling | Nodes, or a colder tier for old indices |

</div>

Throughput is the amount of work done in a period of time.

**Replicas help reads and cost writes.** Every write must also reach each replica. So we add replicas to serve more searches, but never to index faster.

<div style="break-inside: avoid">

## 19. Indexing and refresh

The **write path** is the list of steps that a new document passes through. The order is fixed, and we can tune each step.

For example, we load ten million products, and we send them in groups.

**Why we need it.** Slow loading is usually fixed on this path.

```text
request → primary shard → translog and buffer → replicas → acknowledged
        → refresh (searchable) → flush (committed) → merge (space reclaimed)
```

</div>

<div style="break-inside: avoid">

**Bulk requests help loading speed the most.** One request carries many documents, so the fixed cost of a request is paid only once.

```text
POST /_bulk
{"index":{"_index":"products","_id":"41"}}
{"name":"Wireless Headphones","price":129.99}
{"index":{"_index":"products","_id":"42"}}
{"name":"USB-C Cable","price":9.99}
```

</div>

Between five and fifteen megabytes per request is a reasonable start. The documentation advises not to go much beyond a couple of tens of megabytes, so we test with our own data.

<div style="break-inside: avoid">

**During a large load we turn off the work that we do not need.**

```text
PUT /products/_settings
{ "index": { "refresh_interval": "-1", "number_of_replicas": 0 } }
```

| Setting during a load | Why |
| --- | --- |
| `refresh_interval: -1` | No segment per second, so far less merging afterwards |
| `number_of_replicas: 0` | The work is done once rather than twice |
| No explicit `_id` | Skips the check for an existing document |

</div>

We restore both settings when the load finishes, and the replicas are then built once. With no replica, losing a node loses data, so we do this only when we can run the load again.

**The translog keeps a write safe before the flush.** Every write is added to it, so after a crash the writes that were not flushed are replayed. By default it is forced to disk, with `fsync`, before the request is acknowledged. This is safe but not free. `async` durability is faster, but it can lose a few seconds of writes.

<div style="break-inside: avoid">

## 20. Performance optimization

**Performance optimization** means making searches and writes faster. It is usually one of the items below, listed roughly by how often they help.

For example, a user opens page 1,000 of the results, and the whole cluster slows down.

**Why we need it.** A few habits cause most slow searches.

**On the search side:**

| Do this | Because |
| --- | --- |
| Put non-scored conditions in `filter` | Cheap to repeat once cached |
| Use `search_after`, never deep `from` | Deep paging is very expensive |
| Return only the fields needed | Less to read, merge and send |
| Avoid leading wildcards and regex (regular expressions) | They must check very many terms |
| Avoid scripts in queries | They run per document, per shard |

</div>

A leading wildcard is a pattern that starts with `*`.

**Deep pagination can stop a cluster.** For `from: 10000, size: 10`, every shard collects 10,010 hits and one node sorts them all to return ten. By default Elasticsearch rejects it, because `from` plus `size` cannot be over 10,000.

**`search_after` starts from the sort values of the last result.** So a later page costs about the same as the first. We use it with a point in time, which is a fixed view of the index, so that pages stay consistent. Without one, we add a unique field to the sort, so that no two results have the same sort values.

<div style="break-inside: avoid">

**On the mapping side:**

| Do this | Because |
| --- | --- |
| Declare the mapping explicitly | Dynamic mapping guesses, and the guessed types stay |
| Set `"index": false` on fields only ever returned | They stay in `_source` but are not indexed |
| Keep shards in the tens of gigabytes | Too many small shards is only extra cost |
| Force-merge indices that are now read-only | One segment searches faster than fifty |

</div>

<div style="break-inside: avoid">

**On the cluster side:**

| Setting | Value |
| --- | --- |
| JVM (Java Virtual Machine) heap | At most half of the memory |
| Heap ceiling | 26 GB is safe, up to 30 GB on some systems |
| The other half of memory | Left free on purpose |
| Disk | Local SSD (Solid State Drive) |

</div>

The heap is the memory that the JVM manages for objects. Elasticsearch sets its size automatically by default.

**The free memory is not wasted, and it matters very much.** Lucene reads segments through the file cache of the operating system. So the memory outside the heap keeps searches away from the disk. A machine that gives all its memory to the JVM is slower than one that gives half.

**A heap above that ceiling is slower than a heap below it.** Above it the JVM can no longer use compressed object pointers, which are short memory addresses. Every reference then doubles in size and less fits in the cache. Two nodes with 30 GB of heap each do better than one with a 64 GB heap.

<div style="break-inside: avoid">

**We measure and do not guess.** The profile API splits a query into its parts and times each one. The slow log records the queries that take longer than the limits that we set.

```text
POST /products/_search
{ "profile": true, "query": { "match": { "name": "headphones" } } }
```

</div>

<div style="break-inside: avoid">

## 21. Exceptions and failure handling

An **exception** here is an error that Elasticsearch returns with a type name and an HTTP status code.

For example, a full queue returns 429, and the same write succeeds a second later.

**Why we need it.** Some errors go away if we retry, and others never do.

| Exception | Status | Means | Do |
| --- | --- | --- | --- |
| `version_conflict_engine_exception` | 409 | Two writes to one document at once | Retry, or set `retry_on_conflict` on an update |
| `document_parsing_exception` | 400 | A value does not fit its mapped type | Fix the document, or the mapping |
| `index_not_found_exception` | 404 | No such index or alias | Create it, or check the alias |
| `circuit_breaking_exception` | 429 | The request would use too much heap | Ask for less. Fewer buckets, smaller pages |
| `es_rejected_execution_exception` | 429 | The thread pool queue is full | Wait and retry |
| `cluster_block_exception` | 429 | The index is blocked for writes | Usually disk. Check the watermarks |

</div>

Older versions call the second error `mapper_parsing_exception`. A bucket is one group in an aggregation. A block that we set ourselves, such as `index.blocks.read_only`, returns 403.

**429 means that we wait and try again, and not that we give up.** Elasticsearch is protecting itself from a request that it cannot serve right now. A client that treats this as a permanent error loses work that a retry would have completed.

<div style="break-inside: avoid">

**A search can partly succeed and still return 200.** Every response has a `_shards` section, and a failed shard there means that the results are incomplete.

```json
"_shards": { "total": 5, "successful": 4, "failed": 1 }
```

</div>

Code that reads `hits` without checking `_shards` can return partial answers without knowing it, because the status code does not show it.

**A bulk request has the same problem for each document.** The request returns 200 even when some documents failed. The response then has `"errors": true` and a status for each item, so we must check both.

<div style="break-inside: avoid">

**Disk watermarks are the usual cause of a blocked index.** A watermark is a limit on how full the disk may be.

| Watermark | Default | Effect |
| --- | --- | --- |
| Low | 85% | No new shards are placed on the node |
| High | 90% | Shards are moved off it |
| Flood stage | 95% | Every index on it becomes read-only |

</div>

On very large disks each default limit also waits until the free space is below a fixed size, which is 200 GB, 150 GB and 100 GB.

<div style="break-inside: avoid">

**The flood stage block is removed automatically.** This happens when disk use falls below the high watermark. In old versions it stayed until it was removed by hand, and this request still does that.

```text
PUT /products/_settings
{ "index.blocks.read_only_allow_delete": null }
```

</div>

<div style="break-inside: avoid">

## The pieces together

| Piece | What it is |
| --- | --- |
| Cluster | The whole system, under one name |
| Node | One process, and the roles it is given |
| Index | Where documents of one kind live |
| Shard | How an index is divided and spread out |
| Replica | Why losing a node loses nothing |
| Document | One JSON object with an id |
| Field | One key and value, with a mapped type |
| Inverted index | Why searching is a lookup and not a scan |
| `text` and `keyword` | Searchable against exact |
| Mapping | The schema, and why a type cannot be changed |
| Analyzer | What turns text into tokens, on both sides |
| `match` and `term` | Analyzed against literal |
| Filter context | Unscored, can be cached, and faster |
| Quorum | Why master-eligible nodes come in threes |
| Bulk and `refresh_interval` | The two settings that matter most when loading |
| `search_after` | Why we never use deep pagination |
| Free memory | What the file cache uses, and why heap is at most half |
| `_shards` and bulk `errors` | Where a partial failure actually appears |
| Near real time | Indexed now, searchable in about a second |

</div>

For example, in a product catalog, PostgreSQL owns the products, and every change is copied into an Elasticsearch index with two shards and one replica each. A shopper searches for "wireless headphones", and the request reaches any node.

That node asks one copy of each shard, merges the scored results and returns the best ten in a few milliseconds. A product added a moment ago may not appear until the next refresh.

The category filter and the sort use `category`, which our explicit mapping declares as `keyword`. With dynamic mapping we would use `category.keyword`, because an analyzed `text` field cannot do either.

**Elasticsearch does much of its work at write time.** Analysis and the building of the inverted index happen when a document is indexed. So searching is fast, but a new document cannot be found at once. For practice, we run `_analyze` with the `standard` and `english` analyzers and compare the tokens.
