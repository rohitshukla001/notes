# Search Techniques

**Search** is finding the records that answer a request, and then putting the best ones first. There are fifteen techniques here. Some of them are used by every application, and others are mostly found in large platforms and AI (Artificial Intelligence) systems. One such system is RAG (Retrieval Augmented Generation), where a model is given the retrieved records before it answers.

Search is not only a database feature. It is also part of file systems, APIs (Application Programming Interfaces), AI applications and distributed systems. A file manager searches metadata, an API takes filter parameters, and a search engine runs one query across many machines.

<div style="break-inside: avoid">

## 1. How the techniques are ranked

No published study measures these fifteen techniques side by side. So the order here is a judgement from three checks: how many kinds of application need the technique, whether PostgreSQL, Elasticsearch, MongoDB and Redis provide it built in, and the published figures.

For example, a small shop needs [exact-match search](#2-exact-match-search) long before [graph search](#15-graph-search).

**Why we need it.** An order tells us where to start.

</div>

<style>.rank th, .rank td { padding-top: 3px; padding-bottom: 3px; }</style>

<div class="rank" style="break-inside: avoid">

| Rank | Technique | Where it is used | In AI and RAG systems |
| --- | --- | --- | --- |
| 1 | Exact-match | Every application | Steady |
| 2 | Filtered | Every application with a list screen | Required on every retrieval |
| 3 | Keyword | Every search box | Growing again, as half of hybrid |
| 4 | Full-text | Products, documents, logs | Growing again, as half of hybrid |
| 5 | Faceted | Shops, catalogs, job boards | Steady |
| 6 | Fuzzy | Search boxes, name matching | Steady |
| 7 | Metadata | Files, media, logs | Growing |
| 8 | Geospatial | Maps, delivery, travel, property | Steady |
| 9 | Vector | Recommendations, similarity, RAG | Core |
| 10 | Semantic | Help centers, documents, RAG | Core |
| 11 | Hybrid | Search engines and RAG | Fast-growing default |
| 12 | Personalized | Large shops and media platforms | Growing |
| 13 | Federated | Enterprise search, assistants | Growing |
| 14 | Graph | Social networks, fraud, knowledge graphs | Growing from a small base |
| 15 | Multimodal | Image search, visual shopping | Growing |

</div>

**Techniques that are close in this list could swap places.** The groups are more reliable than the exact numbers. The first four are in almost every application, and the last four are mostly in large platforms or AI products.

**There are two different orders.** The rank shows general use. The last column shows growth inside AI and RAG systems, where vector, semantic and hybrid search are the techniques that everything else is built around.

<div style="break-inside: avoid">

These published figures support the AI column and a few of the ranks.

| Technique | Published evidence |
| --- | --- |
| Vector | The number of Databricks customers using vector databases grew 377% in a year (State of Data + AI, 2024) |
| Hybrid | Built into MongoDB as `$rankFusion` (generally available June 2026) and into Redis as `FT.HYBRID` (Redis 8.4). Elasticsearch has an RRF (Reciprocal Rank Fusion) retriever |
| Hybrid | Combining contextual embeddings with contextual BM25 (Best Matching 25) cut failed retrievals by 49%, from 5.7% to 2.9% (Anthropic, Contextual Retrieval, 2024) |
| Hybrid | Microsoft reports that hybrid search with its semantic ranker gives significant benefits in relevance (Azure AI Search documentation) |
| Faceted | 34% of the e-commerce sites that Baymard Institute tested have poor filtering, so filtering is a standard that sites are judged on |
| Multimodal | More than 20 billion visual searches a month on Google Lens (Google, 2025): very large in one product, rare in ordinary applications |

BM25 is the usual formula for scoring how well words match. Contextual means that a short note about the source document is added to each piece of text before it is indexed.

</div>

**The vendor figures only show a direction.** Databricks, MongoDB, Redis and Microsoft all sell search. Their numbers show where products are going, but they are not independent measures of market share. The Baymard figure is also old, since it was already reported in 2015.

<div style="break-inside: avoid">

## 2. Exact-match search

**Exact-match search** returns only the records whose value equals the query value, character for character.

For example, a user logs in with an email address, and we must find that one account and no other.

**Why we need it.** Some questions have exactly one correct answer.

</div>

<div style="break-inside: avoid">

A B-tree index is a sorted copy of a column that lets the database find a value without reading every row. Here the index is built on the uppercase form of the email.

```sql
CREATE UNIQUE INDEX customers_email ON customers (upper(email));

SELECT id, name FROM customers WHERE upper(email) = upper(?);
```

</div>

<div style="break-inside: avoid">

In Spring Data the same lookup is one method. `IgnoreCase` makes it compare with `upper(...)`, so the index must also use `upper(email)`. An index on `lower(email)` would not be used.

```java
Optional<Customer> findByEmailIgnoreCase(String email);
```

</div>

<div style="break-inside: avoid">

| Aspect | Detail |
| --- | --- |
| Used for | Login by email, an order by id, a product by SKU (Stock Keeping Unit), an invoice by number |
| Strength | Fast through a B-tree or hash index, and the answer is never in doubt |
| Limitation | One wrong character finds nothing. `"ORD-9012"` does not match `"ord 9012"` |

A SKU is the code of a product. A B-tree and a hash index are two common kinds of index.

</div>

**Normalize values before comparing them.** To normalize means to bring values to one standard form. We change emails to one case, remove extra spaces and remove separators from phone numbers, both when we write and when we read.

Most exact-match bugs happen because one value is spelled in two ways.

**In a search engine, exact match needs an unanalyzed field.** This is a field that is stored as it is, without being split into words. A `text` field is split into words, so a `term` query on it often finds nothing.

<div style="break-inside: avoid">

## 3. Filtered search

**Filtered search** limits the results to the records that meet fixed conditions, such as a status, a price range or a date.

For example, a customer wants to see only the shipped orders that were placed since 1 October.

**Why we need it.** A list is usually too long to read, and the user already knows some limits.

</div>

<div style="break-inside: avoid">

```sql
SELECT id, total, created_at
FROM orders
WHERE customer_id = ? AND status = 'SHIPPED'
  AND created_at >= DATE '2026-10-01'
ORDER BY created_at DESC
LIMIT 20;
```

</div>

<div style="break-inside: avoid">

| Aspect | Detail |
| --- | --- |
| Used for | Admin screens, order history, "price under 200", tenant and permission limits |
| Strength | Predictable, and cheap when the filter columns are indexed |
| Limitation | The user must already know the values. Several filters together often return nothing |

A tenant is one customer company in a system that serves many companies.

</div>

**A filter is a condition, not a preference.** It includes or excludes records, and it never changes which result is better. Elasticsearch calls this the filter context.

**In RAG, the filter applies the access rules.** It makes sure that a user only gets text that the user is allowed to read.

<div style="break-inside: avoid">

## 4. Keyword search

**Keyword search** returns the records that contain the words of the query as the user typed them. It matches words, not meaning.

For example, a shopper types "wireless headphones" and expects the products that contain those words.

**Why we need it.** Users often remember a word but not the exact value.

</div>

<div style="break-inside: avoid">

Keyword search is the default behind most search boxes. Small applications build it with `LIKE`, which finds a piece of text inside a column. Larger applications use a search engine and search several fields at once, giving some fields more weight.

```json
{
  "query": {
    "multi_match": {
      "query": "wireless headphones",
      "fields": ["name^3", "brand^2", "description"]
    }
  }
}
```

</div>

A match in `name` counts three times as much as a match in `description`. So a product named for the query usually ranks higher than one that only mentions it.

<div style="break-inside: avoid">

| Aspect | Detail |
| --- | --- |
| Used for | Site search, admin search, log search, product codes and error codes |
| Strength | Predictable and easy to explain: the word is there, or it is not |
| Limitation | Vocabulary mismatch. A search for "laptop" misses a page that says "notebook" |

</div>

**In RAG systems, "keyword search" means BM25.** It is the lexical half of [hybrid search](#12-hybrid-search), where lexical means based on the words. It finds the ids and rare terms that [vector search](#10-vector-search) misses.

<div style="break-inside: avoid">

## 5. Full-text search

**Full-text search** indexes all the words in long text, reduces them to a standard form, and ranks the matching documents by relevance.

For example, a customer searches a help center for "refund policy" and should also find a page that says "policies".

**Why we need it.** Long text is too big to scan with `LIKE`, and users expect the best match first.

</div>

Keyword search describes what is matched, and full-text search is the way to do it well on large data. It has three parts: analysis, an inverted index and a relevance score.

Analysis splits text into words and brings them to a standard form. An inverted index lists, for each word, the documents that contain it.

<div style="break-inside: avoid">

PostgreSQL has full-text search built in, so a separate engine is not always needed. A `tsvector` column holds the analyzed words, and a GIN (Generalized Inverted Index) is the inverted index over them.

```sql
ALTER TABLE articles ADD COLUMN search tsvector
  GENERATED ALWAYS AS (to_tsvector('english', title || ' ' || body)) STORED;
CREATE INDEX articles_search ON articles USING GIN (search);

SELECT id, title, ts_rank(search, q) AS rank
FROM articles, websearch_to_tsquery('english', 'refund policy') q
WHERE search @@ q
ORDER BY rank DESC
LIMIT 10;
```

</div>

<div style="break-inside: avoid">

| Aspect | Detail |
| --- | --- |
| Used for | Help centers, product catalogs, documentation, email, logs |
| Strength | Handles plurals and word forms, and ranks the results |
| Limitation | Still lexical. It does not know that "cancel" and "terminate" mean the same |

</div>

**BM25 is the standard relevance score.** Elasticsearch, OpenSearch and Solr all use it by default. The `ts_rank` function of PostgreSQL is simpler, and this is why extensions such as ParadeDB add BM25 to Postgres.

**We use Postgres until search quality needs a search engine.** The built-in full-text search usually handles a few million rows well. We move to Elasticsearch or OpenSearch when we need typo tolerance, facets and ranking that we can tune at a large scale.

<div style="break-inside: avoid">

## 6. Faceted search

**Faceted search** shows, beside the results, the values of several fields with a count for each value, and it lets the user narrow the results by clicking them.

For example, a shopper searches for "running shoes" and sees how many are made by each brand.

**Why we need it.** Users do not know which values exist until they see them.

```
Results for "running shoes"      Brand          Price
                                  Asics (41)     Under 100 (63)
                                  Nike (38)      100 to 200 (52)
                                  Brooks (17)    Over 200 (9)
```

</div>

<div style="break-inside: avoid">

The counts come from aggregations, which are calculations over all the matching records. They run on the same query as the results.

```json
{
  "query": { "match": { "name": "running shoes" } },
  "aggs": {
    "brands": { "terms": { "field": "brand" } },
    "prices": {
      "range": {
        "field": "price",
        "ranges": [ { "to": 100 }, { "from": 100, "to": 200 }, { "from": 200 } ]
      }
    }
  }
}
```

In a range, the `from` value is included and the `to` value is not. So a price of exactly 200 is counted in the last range.

</div>

<div style="break-inside: avoid">

| Aspect | Detail |
| --- | --- |
| Used for | Online shops, job boards, property sites, library catalogs |
| Strength | The user sees what exists before choosing, so a filter never leads to zero results |
| Limitation | Every query also computes the counts, which costs time on large result sets |

</div>

**A facet is a filter that shows its counts.** It works like filtered search, but the possible values are listed for the user.

**Selected facets need care.** When a user picks Asics, the Brand facet should still list the other brands with their counts, or the user cannot change the choice.

Elasticsearch does this with `post_filter`, which filters the results after the aggregations run. The other facets then need the same filter inside their own aggregations, so that their counts match the choice.

<div style="break-inside: avoid">

## 7. Fuzzy search

**Fuzzy search** matches words that are close to the query word, so a typing mistake still finds the result.

For example, a shopper types "headphnes", and we should still show headphones.

**Why we need it.** People type quickly and make mistakes.

</div>

<div style="break-inside: avoid">

Closeness is usually measured as edit distance, which is the number of single-letter changes needed to turn one word into the other. A change adds, removes or replaces a letter, so "headphnes" is one edit from "headphones". Elasticsearch also counts two swapped letters as one edit.

```json
{ "match": { "name": { "query": "headphnes", "fuzziness": "AUTO" } } }
```

</div>

<div style="break-inside: avoid">

`AUTO` allows no edits for words of up to two letters, one edit for words of three to five letters, and two edits for longer words. In PostgreSQL the `pg_trgm` extension does a similar job by comparing three-letter pieces of words. We enable it with `CREATE EXTENSION pg_trgm`.

```sql
SELECT name FROM customers
WHERE name % 'Jonh Smith'
ORDER BY similarity(name, 'Jonh Smith') DESC;
```

</div>

<div style="break-inside: avoid">

| Aspect | Detail |
| --- | --- |
| Used for | Search boxes on phones, people's names, addresses, company names |
| Strength | Recovers results that a typing mistake would lose |
| Limitation | Slower than exact matching, and it can match the wrong word: "cat" is one edit from "car" |

</div>

**Fuzzy search often goes wrong on short words.** This is why `AUTO` allows no edits on words of one or two letters. A three-letter word such as "cat" still gets one edit.

**Product codes and ids should never be fuzzy.** A near match on an order number is a wrong answer.

<div style="break-inside: avoid">

## 8. Metadata search

**Metadata search** finds objects by the facts recorded about them, such as owner, type, date, tags or camera model, and not by their content.

For example, we want the images of the launch project that were added in the last 30 days.

**Why we need it.** Some content cannot be searched directly, such as images, videos, audio, binary files and log events.

</div>

<div style="break-inside: avoid">

Here the `metadata` column is JSON (JavaScript Object Notation), and the `@>` operator means "contains".

```sql
CREATE INDEX files_metadata ON files USING GIN (metadata);

SELECT path FROM files
WHERE metadata @> '{"project": "launch", "type": "image"}'
  AND created_at > now() - interval '30 days';
```

</div>

<div style="break-inside: avoid">

| Aspect | Detail |
| --- | --- |
| Used for | File storage, media libraries, document management, logs and traces by tag |
| Strength | Works for any kind of object, and is fast and exact |
| Limitation | Only as good as the metadata. A file that nobody tagged cannot be found |

</div>

**Metadata search is filtered search over descriptive fields.** The difference is that it is the main search, not a step that narrows another one. Cloud storage now treats it as a feature, since Amazon S3 (Simple Storage Service) can keep object metadata in tables that are queried with SQL (Structured Query Language).

**We should generate metadata instead of asking people for it.** The system can record the file type, size, dates, the uploading user and the EXIF (Exchangeable Image File Format) data, which is the information a camera saves inside a photo. Tags that depend on a person are the ones that are often missing.

<div style="break-inside: avoid">

## 9. Geospatial search

**Geospatial search** finds records by location: within a distance of a point, inside an area, or nearest first.

For example, a delivery app shows the restaurants within 5 km of the customer.

**Why we need it.** Many questions are about what is nearby.

</div>

<div style="break-inside: avoid">

A spatial index groups nearby points, so a query reads only the area that it needs. There are two common structures.

| Index | How it works |
| --- | --- |
| Geohash | Encodes a point as a string. Nearby points usually share a prefix |
| R-tree | Nests rectangles around groups of shapes. PostGIS uses it, through GiST (Generalized Search Tree) |

PostGIS is the PostgreSQL extension for location data, and GiST is a kind of PostgreSQL index.

</div>

<div style="break-inside: avoid">

With PostGIS, this query returns the restaurants within 5 km, nearest first.

```sql
SELECT name
FROM restaurants
WHERE ST_DWithin(location, ST_MakePoint(77.59, 12.97)::geography, 5000)
ORDER BY location <-> ST_MakePoint(77.59, 12.97)::geography
LIMIT 20;
```

</div>

The same search in Elasticsearch is a `geo_distance` filter on a `geo_point` field. Redis has its own commands for it.

<div style="break-inside: avoid">

| Aspect | Detail |
| --- | --- |
| Used for | Delivery, ride hailing, store finders, property search, travel |
| Strength | Fast distance and area queries over millions of points |
| Limitation | Straight-line distance is not travel time. A shop across a river can be close and an hour away |

</div>

**Longitude comes first.** PostGIS, GeoJSON and Elasticsearch arrays take the longitude and then the latitude. If we reverse them, Bengaluru moves to Svalbard in the Arctic, and no error is reported.

<div style="break-inside: avoid">

## 10. Vector search

**Vector search** finds the stored vectors that are closest to a query vector. A vector is a list of numbers that represents an item, and it is also called an embedding.

For example, a shopper looks at one lamp, and we want to show other lamps that are like it.

**Why we need it.** Some similarity cannot be written as a word or a rule.

</div>

<div style="break-inside: avoid">

Anything that can be turned into a vector can be searched this way, such as text, an image, a product or a user.

In PostgreSQL with the `pgvector` extension, the search itself is ordinary SQL. Cosine distance measures the angle between two vectors.

```sql
SELECT id, title
FROM products
ORDER BY embedding <=> ?   -- cosine distance to the query vector
LIMIT 10;
```

</div>

<div style="break-inside: avoid">

| Aspect | Detail |
| --- | --- |
| Used for | Recommendations, similar products, duplicate detection, RAG retrieval |
| Strength | Finds similarity that no keyword or rule can describe |
| Limitation | Results are hard to explain, and it is weak on exact ids |

</div>

**Vector search is the method, not the goal.** [Semantic search](#11-semantic-search) is one use of it. "More like this" product suggestions, finding duplicate support tickets and matching a photo to a catalog are other uses.

<div style="break-inside: avoid">

## 11. Semantic search

**Semantic search** finds results by meaning, not only by words.

For example, a user asks how to get money back, and the help page only says "refund".

**Why we need it.** Users often describe a problem in their own words.

</div>

<div style="break-inside: avoid">

Most semantic search runs in two stages, and the second stage is often left out.

```
query → vector search, top 100   (fast, approximate)
      → rerank, top 10           (slow, precise)
```

A reranker is a model that reads the query and each candidate together and scores how well that candidate answers the query. It is too slow for millions of documents, but it is accurate enough to fix the order of a hundred.

</div>

<div style="break-inside: avoid">

| Aspect | Detail |
| --- | --- |
| Used for | Help centers, internal documents, support answers, RAG |
| Strength | Finds the answer when the user's words differ from the document's |
| Limitation | Needs an embedding model, and every document must be embedded again when the model changes |

</div>

**Reranking is often the cheapest improvement.** It changes no index and no embeddings, and we can add it after any first search, keyword or vector.

<div style="break-inside: avoid">

## 12. Hybrid search

**Hybrid search** runs keyword search and vector search on the same query and merges the two result lists into one.

For example, one user types an order number, and another only describes a missing payment, and one search box must serve both.

**Why we need it.** Each of the two searches misses something that the other finds.

</div>

<div style="break-inside: avoid">

The usual way to merge is RRF. It ignores the raw scores, because they are on different scales. It uses only the position of each document in each list.

```
score(d) = Σ  1 / (k + rank of d in that list)        k is usually 60
```

A document that is third in the keyword list and fifth in the vector list scores 1/63 + 1/65. A document that is first in one list and missing from the other scores 1/61. So a document that ranks high in both lists wins.

</div>

<div style="break-inside: avoid">

Elasticsearch offers this as an RRF retriever. The `knn` part is the vector search, short for k nearest neighbors.

```json
{
  "retriever": {
    "rrf": {
      "retrievers": [
        { "standard": {
            "query": { "match": { "body": "refund for order 9012" } } } },
        { "knn": { "field": "body_vector", "query_vector": [0.12, -0.03],
                   "k": 50, "num_candidates": 200 } }
      ]
    }
  }
}
```

</div>

<div style="break-inside: avoid">

| Aspect | Detail |
| --- | --- |
| Used for | RAG retrieval, site search, support search |
| Strength | Finds both "order 9012" and "my money has not come back" in one query |
| Limitation | Two indexes to build and keep in step, and two searches per query |

</div>

**Score fusion is the alternative to rank fusion.** It brings both scores to the range 0 to 1 and adds them with weights. We can tune it more finely, but it needs a set of test questions with known answers to choose the weights. RRF works without tuning.

**Hybrid search with a reranker is the usual RAG setup in 2026.** The two searches find the candidates, and the [reranker](#11-semantic-search) orders the merged list.

<div style="break-inside: avoid">

## 13. Personalized search

**Personalized search** ranks the same query differently for different users, using what we know about each user.

For example, a runner who usually buys Asics searches for "running shoes", and we show Asics first.

**Why we need it.** Two users who type the same words may want different things.

</div>

<div style="break-inside: avoid">

This query doubles the score of two brands. Boosting means raising the score of some results.

```json
{
  "query": {
    "function_score": {
      "query": { "match": { "name": "running shoes" } },
      "functions": [
        { "filter": { "terms": { "brand": ["Asics", "Brooks"] } }, "weight": 2 }
      ],
      "boost_mode": "multiply"
    }
  }
}
```

The brands come from the history of the user. The query still decides what matches, and the preferences of the user only change the order.

</div>

<div style="break-inside: avoid">

| Aspect | Detail |
| --- | --- |
| Used for | Large shops, streaming services, social feeds, job sites |
| Strength | Puts what this user is likely to want first |
| Limitation | No history for new users, privacy rules, and results that keep showing the same kind of item |

</div>

**We boost results, and we never filter them.** Personalization that removes results hides everything outside the past choices of the user, and the user cannot see what is missing. Raising the preferred results keeps the others available.

**Personalized search needs data that most applications do not have.** Useful personalization needs a history of searches, clicks and purchases for each user, which only platforms with many users collect.

<div style="break-inside: avoid">

## 14. Federated search

**Federated search** sends one query to several separate systems at the same time and combines their results into one list.

For example, an assistant searches a wiki, a ticket system and a shared drive for "refund".

**Why we need it.** The data often lives in several systems that we cannot or do not want to copy.

</div>

```java
import java.util.Arrays;
import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;

public class FederatedSearch {

    record Hit(String source, String title) {}

    record Source(String name, long delayMillis, String... titles) {
        List<Hit> search(String query) {
            try {
                Thread.sleep(delayMillis);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
            return Arrays.stream(titles).map(t -> new Hit(name, t)).toList();
        }
    }
```

Each source is called at the same time, and we stop waiting for a slow source after one second. The slow call itself keeps running, but its result is ignored.

```java
    public static void main(String[] args) {
        List<Source> sources = List.of(
                new Source("wiki", 100, "Refund policy", "Refund approval steps"),
                new Source("tickets", 200, "Refund failed for order 9012"),
                new Source("drive", 3000, "Refunds Q3.xlsx"));

        List<CompletableFuture<List<Hit>>> calls = sources.stream()
                .map(s -> CompletableFuture.supplyAsync(() -> s.search("refund"))
                        .completeOnTimeout(List.of(), 1, TimeUnit.SECONDS))
                .toList();

        calls.stream()
                .flatMap(call -> call.join().stream())
                .map(hit -> hit.source() + ": " + hit.title())
                .forEach(System.out::println);
    }
}
```

<div style="break-inside: avoid">

Output:

```
wiki: Refund policy
wiki: Refund approval steps
tickets: Refund failed for order 9012
```

The drive takes three seconds, so its file is not in the output.

</div>

<div style="break-inside: avoid">

| Aspect | Detail |
| --- | --- |
| Used for | Enterprise search, AI assistants connected to many tools, library catalogs |
| Strength | No copy of the data. Each system keeps its own data and its own permissions |
| Limitation | As slow as the slowest source, and the scores from different systems cannot be compared |

</div>

**We merge by rank, not by score.** Each source scores on its own scale, so [RRF](#12-hybrid-search) is the usual way to combine the lists.

**The alternative is one central index.** Copying everything into one search engine gives faster and better ranked results. However, it needs a pipeline for each source, which keeps copying the data. It also needs the permission rules of every system.

Federated search avoids both costs, and this is why AI assistants that connect to many tools use it.

<div style="break-inside: avoid">

## 15. Graph search

**Graph search** finds records by following the relationships between them, and not by matching their fields.

For example, a social network wants to suggest people whom a user may know, ranked by the number of mutual friends.

**Why we need it.** Some questions are about connections.

</div>

<div style="break-inside: avoid">

This query is written in Cypher, the query language of the Neo4j graph database.

```
MATCH (me:Person {id: 41})-[:KNOWS]->(friend)-[:KNOWS]->(other:Person)
WHERE other <> me AND NOT (me)-[:KNOWS]->(other)
RETURN other.id, other.name, count(friend) AS mutual
ORDER BY mutual DESC
LIMIT 10;
```

</div>

<div style="break-inside: avoid">

| Aspect | Detail |
| --- | --- |
| Used for | "People you may know", fraud rings, supply chains, access paths, knowledge graphs |
| Strength | Questions about connections several steps away stay fast |
| Limitation | Needs a graph model of the data, and a separate store in most systems |

A knowledge graph stores facts as things and the links between them.

</div>

**The kind of question decides whether we need a graph.** "Which accounts share a device with an account that was flagged for fraud?" takes three joins in SQL and one short pattern in a graph. A question about the fields of one record gains nothing from a graph.

**GraphRAG brings graph search into AI systems.** Entities and their relationships are taken from documents and stored as a graph. A question that needs facts from several documents can then follow the links, so we do not depend on the right pieces of text being found together.

<div style="break-inside: avoid">

## 16. Multimodal search

**Multimodal search** lets a query in one form, such as text, an image or audio, find results in another form.

For example, a shopper takes a photo of a chair and wants to find the same chair in our catalog.

**Why we need it.** Some things are easier to show than to describe.

</div>

<div style="break-inside: avoid">

Multimodal search works because a multimodal embedding model maps text and images into the same vector space. So a sentence and a photo of the same thing get similar vectors. An encoder is the part of the model that turns an input into a vector.

```
text query   →  text encoder   →  vector  →  nearest catalog image vectors
photo query  →  image encoder  →  vector  →  nearest catalog image vectors
```

</div>

<div style="break-inside: avoid">

| Aspect | Detail |
| --- | --- |
| Used for | Shopping by photo, finding a scene in video, searching image libraries with words |
| Strength | Searches content that has no useful text |
| Limitation | Larger vectors and more compute, and quality depends heavily on the model |

</div>

**Multimodal search is [vector search](#10-vector-search) with a different encoder.** The index, the distance and the store are the same as in vector search. The model that produces the vectors changes, and it must be the same model for the query and the catalog.

<div style="break-inside: avoid">

## The pieces together

| Technique | In one line |
| --- | --- |
| Exact-match | Equal value, through an index, after normalizing |
| Filtered | Fixed conditions that include or exclude |
| Keyword | The query's words, as typed |
| Full-text | Keyword search with analysis and BM25 ranking |
| Faceted | Filters that show counts for each value |
| Fuzzy | Close words, by edit distance |
| Metadata | Objects found by the facts recorded about them |
| Geospatial | Distance and area, through a spatial index |
| Vector | Nearest vectors, for anything that can be embedded |
| Semantic | Meaning, usually with a reranker as the second stage |
| Hybrid | Keyword and vector lists merged with RRF |
| Personalized | The same query, ordered for this user |
| Federated | One query sent to many systems, merged by rank |
| Graph | Relationships followed several steps away |
| Multimodal | Text and images in one vector space |

</div>

For example, in an online sports shop, a customer types "runing shoes". Fuzzy search corrects the typing mistake, full-text search ranks the products, and facets show brand and price with counts.

A returning customer who usually buys Asics sees Asics first, because personalization raises those products. The order page finds an order by its exact number, and the warehouse screen filters orders by status and date.

The shop also adds a photo search, which is multimodal search over the product images. The store finder is a geospatial query for shops within 10 km. The support assistant uses hybrid search with a reranker over help articles and past tickets, filtered to the customer's own orders.

Most search problems are solved by choosing the right technique for the question, not by tuning one technique harder. The first question to ask is whether the user knows the exact value, the words, or only the meaning.

As practice, we can pick one application that we use every day. For each way of searching in it, we name the technique and say what the user has to know.
