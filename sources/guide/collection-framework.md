# Collection Framework

The **Java Collection Framework (JCF)** is a set of interfaces, classes, and utility methods that provides ready-made data structures for storing and manipulating groups of objects. A data structure is a way of arranging data so that we can add, find and remove items.

Instead of building our own data structures, we can use the ones that Java provides, such as [`ArrayList`](#3-arraylist), [`LinkedList`](#4-linkedlist), [`HashSet`](#5-hashset), [`HashMap`](#10-hashmap), and [`PriorityQueue`](#9-priorityqueue).

**Important:** `Map` is part of the Collection Framework, but it does not extend the `Collection` interface.

A reading order:

```text
What it is → The hierarchy → The List classes → The Set classes
    → The Queue classes → The Map classes → Legacy and concurrent
    → Choosing one
```

<div style="break-inside: avoid">

## 1. What it is

The **Collection Framework** has three parts, which are interfaces, implementations and helpers. An interface lists the methods that a type must have, but it does not say how they work. An implementation is a class that does the actual work. A helper is a ready-made method for a common task.

For example, we need a list of names, so we use `ArrayList` through the `List` interface and write no storage code.

**Why we need it.** Without the framework, every project would have to write its own lists and maps.

| Part | Examples |
| --- | --- |
| Interfaces | `List`, `Set`, `Queue`, `Map` |
| Implementations | `ArrayList`, `HashSet`, `ArrayDeque`, `HashMap` |
| Helpers | `Collections.sort`, `Arrays.asList`, `List.of` |

</div>

<div style="break-inside: avoid">

**We declare the interface and create the implementation.** The left side of the line names the interface, and the right side names the class:

```java
List<String> names = new ArrayList<>();
```

</div>

**The class can then be changed in one place.** We can replace `ArrayList` with `LinkedList` by changing one word, and the code that calls us does not have to change. However, if we declare `ArrayList names`, every method that receives it is tied to that one class.

<div style="break-inside: avoid">

## 2. The hierarchy

The **hierarchy** is the arrangement of the types in the framework, with one type built on another. It shows which interface builds on which, and which class implements which interface. To extend means to build one type on top of another, and to implement means that a class provides the methods of an interface.

For example, `ArrayDeque` is under `Deque`, and `Deque` is under `Queue`, so an `ArrayDeque` can be passed wherever a `Queue` is expected.

**Why we need it.** The hierarchy tells us what a class can do before we read its documentation.

<figure>
<img src="collection-framework.fig.png" alt="The collection hierarchy" style="width: 100%">
<figcaption>An arrow points from a type to the one above it. Solid is extends, dashed is implements.</figcaption>
</figure>

</div>

<div style="break-inside: avoid">

Each interface guarantees something about how its elements behave. An element is one item inside a collection.

| Interface | What it guarantees |
| --- | --- |
| `Collection` | A group of elements: add, remove, size, iterate |
| `List` | Order, and access by index. Duplicates allowed |
| `Set` | No duplicates |
| `Queue` | Elements waiting their turn, in a defined order |
| `Deque` | A queue that is open at both ends |
| `SortedSet`, `SortedMap` | The same, kept in order |
| `BlockingQueue` | A queue where taking from it can wait |
| `Map` | Keys mapped to values. No duplicate keys |

To iterate means to visit the elements one by one. An index is the position of an element, and it starts at 0.

</div>

**`LinkedList` appears under two parents.** It implements both `List` and `Deque`, so we can use it as a list, a queue or a stack. A queue gives out the oldest element first, and a stack gives out the newest element first.

**The light blue boxes are older than the framework.** `Vector`, `Stack` and `Hashtable` existed before it and were changed to fit into it, so they are a little apart on the diagram. They are the [legacy classes](#13-the-legacy-classes). For new code, we use `ArrayList`, `ArrayDeque` and `HashMap` in their place.

**The diagram simplifies two of the lines.** It does not show that `LinkedHashSet` also extends `HashSet`. In the same way, it does not show that `LinkedHashMap` extends `HashMap`. Both classes add ordering to an existing implementation, so they are not built again from the beginning.

<div style="break-inside: avoid">

## 3. ArrayList

**`ArrayList`** is a resizable array that stores elements in insertion order and allows duplicates. Insertion order means the order in which we added the elements, and a duplicate is an element that is equal to one already in the list.

For example, we start with an empty list, add three names and then insert a fourth one in the middle. We never say how large the list should be.

**Why we need it.** A plain Java array has a fixed size, but we often do not know the number of items in advance.

```java
public class Main {
    public static void main(String[] args) {
        List<String> names = new ArrayList<>();

        names.add("Ravi");
        names.add("Amit");
        names.add("Ravi");            // duplicates are allowed

        names.add(1, "Priya");        // insert at an index

        System.out.println(names);
        System.out.println(names.get(2));
        System.out.println(names.indexOf("Ravi"));
        System.out.println(names.contains("Neha"));
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
[Ravi, Priya, Amit, Ravi]
Amit
0
false
```

</div>

**Reading by index is immediate, but inserting in the middle is not.** The list can go straight to any position. However, an insert in the middle must move every later element one place to the right.

**We use `ArrayList` unless there is a reason not to.** It is the right answer for almost every list, and there are only a few exceptions.

<div style="break-inside: avoid">

## 4. LinkedList

**`LinkedList`** is a list where each element is connected to the next element and to the previous one. The object that holds one element and these two connections is called a node, and a connection is called a link.

For example, we add one name in the usual way, one at the front and one at the end, and then we remove the first one.

**Why we need it.** `LinkedList` lets us add and remove at either end without moving the other elements.

```java
public class Main {
    public static void main(String[] args) {
        LinkedList<String> queue = new LinkedList<>();

        queue.add("Amit");
        queue.addFirst("Ravi");       // only a LinkedList or Deque can do this
        queue.addLast("Priya");

        System.out.println(queue);
        System.out.println(queue.getFirst());
        System.out.println(queue.removeFirst());
        System.out.println(queue);
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
[Ravi, Amit, Priya]
Ravi
Ravi
[Amit, Priya]
```

</div>

**The ends are fast, but the middle is slow.** Adding at either end is immediate. However, to reach index 500 in a long list, Java must follow about 500 links one after another. Java starts from whichever end is nearer.

**The extra methods come from `Deque`.** `LinkedList` implements `List` and `Deque`, so it has `addFirst` and `removeFirst` as well as `get(index)`.

**Java 21 gave these methods to every `List`.** So the comment in the code is true only for older versions. On an `ArrayList`, `addFirst` still has to move every element, so it is slow for a long list.

**`LinkedList` is chosen more often than it should be.** For work at the ends, `ArrayDeque` is faster and uses less memory. For work by index, `ArrayList` is better. This leaves very few cases for `LinkedList`.

<div style="break-inside: avoid">

## 5. HashSet

**`HashSet`** stores unique elements without maintaining insertion order. Unique means that no two elements in the set are equal.

For example, we add `"Ravi"`, `"Amit"` and `"Ravi"` again to a set, and the set keeps only two names.

**Why we need it.** We often want to know only whether a value is present, and we do not care about its position.

```java
public class Main {
    public static void main(String[] args) {
        Set<String> names = new HashSet<>();

        System.out.println(names.add("Ravi"));
        System.out.println(names.add("Amit"));
        System.out.println(names.add("Ravi"));    // already present

        System.out.println(names.size());
        System.out.println(names.contains("Amit"));
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
true
true
false
2
true
```

</div>

**`add` tells us whether the set changed.** It returns `false` when the value is already there, so it is a cheap way to test whether we have seen a value before.

**It decides duplicates with `equals` and `hashCode`.** `equals` checks whether two objects mean the same thing. `hashCode` returns a number that the set uses to choose where to store an object.

**A class that defines neither method is compared by identity.** This means that only the very same object counts as a duplicate. So two objects with identical fields are both stored.

<div style="break-inside: avoid">

## 6. LinkedHashSet

**`LinkedHashSet`** stores unique elements while maintaining insertion order. It works like a `HashSet`, but it also remembers which element was added first.

For example, we add three names and then add `"Amit"` a second time. The set still has three names, in the order in which we first added them.

**Why we need it.** Sometimes we need to remove duplicates and still keep the original order.

```java
public class Main {
    public static void main(String[] args) {
        Set<String> names = new LinkedHashSet<>();

        names.add("Ravi");
        names.add("Amit");
        names.add("Priya");
        names.add("Amit");

        System.out.println(names);
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
[Ravi, Amit, Priya]
```

</div>

**We use it when a person reads the output.** A `HashSet` gives no guarantee about the order. Its order can change when the set grows or when we move to another Java version, so a report or a test that depends on it is hard to trust.

<div style="break-inside: avoid">

## 7. TreeSet

**`TreeSet`** stores unique elements in sorted order. It keeps them sorted at all times, so we never call a sort method ourselves.

For example, we create a `TreeSet` from the names `"Ravi"`, `"Amit"` and `"Priya"`, and it keeps them as Amit, Priya, Ravi.

**Why we need it.** Some questions depend on order, such as which name comes first or which names come before a given one.

```java
public class Main {
    public static void main(String[] args) {
        TreeSet<String> names = new TreeSet<>(List.of("Ravi", "Amit", "Priya"));

        System.out.println(names);
        System.out.println(names.first());
        System.out.println(names.last());
        System.out.println(names.headSet("Priya"));
        System.out.println(names.ceiling("B"));
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
[Amit, Priya, Ravi]
Amit
Ravi
[Amit]
Priya
```

</div>

**Each insert costs a little more, but we get range methods.** A range method answers a question about part of the sorted data. `first`, `last`, `headSet`, `tailSet`, `ceiling` and `floor` are all available.

**`headSet` and `ceiling` treat the boundary differently.** `headSet("Priya")` returns the elements that come before `"Priya"`, without `"Priya"` itself. `ceiling("B")` returns the smallest element that is equal to or greater than `"B"`.

**With the natural order, it cannot hold `null`.** The natural order is the default order of a type, such as alphabetical order for text. `null` means no object, and it cannot be compared. Only a custom `Comparator` that handles `null` allows it.

<div style="break-inside: avoid">

## 8. ArrayDeque

**`ArrayDeque`** is a resizable double-ended queue that allows adding and removing elements from both ends. It is the right choice for a queue and for a stack.

For example, we use one `ArrayDeque` as a queue, so `"first"` comes out before `"second"`. We use another one as a stack, so `"b"` comes out before `"a"`.

**Why we need it.** Many programs must handle work in the order it arrives, or must go back to the most recent item first.

```java
public class Main {
    public static void main(String[] args) {
        Deque<String> queue = new ArrayDeque<>();

        queue.offer("first");
        queue.offer("second");
        System.out.println(queue.poll());     // first in, first out

        Deque<String> stack = new ArrayDeque<>();
        stack.push("a");
        stack.push("b");
        System.out.println(stack.pop());      // last in, first out
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
first
b
```

</div>

<div style="break-inside: avoid">

**Each operation has two forms, and they differ only in how they fail.** One form throws an exception, which is Java's way of reporting an error. The other form returns a special value, such as `null` or `false`.

| Task | Throws when it cannot | Returns a value instead |
| --- | --- | --- |
| Insert | `add` | `offer` |
| Remove | `remove` | `poll` |
| Look | `element` | `peek` |

For example, `poll` on an empty queue returns `null`, but `remove` on an empty queue throws `NoSuchElementException`.

</div>

**We use it instead of `Stack`.** `Stack` extends `Vector`, so every call takes a lock even when only one thread uses it. A thread is one path of work inside a program, and a lock lets only one thread in at a time. It also lets a caller change items in the middle, which a stack should not allow.

<div style="break-inside: avoid">

## 9. PriorityQueue

**`PriorityQueue`** is a queue that processes elements based on their priority. By default, the smallest element has the highest priority and comes out first.

For example, we add 30, 10 and 20, and then we remove three elements. They come out as 10, 20 and 30.

**Why we need it.** Sometimes the next item to handle is the most urgent one, not the oldest one.

```java
public class Main {
    public static void main(String[] args) {
        PriorityQueue<Integer> queue = new PriorityQueue<>();

        queue.offer(30);
        queue.offer(10);
        queue.offer(20);

        System.out.println(queue.poll());
        System.out.println(queue.poll());
        System.out.println(queue.poll());
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
10
20
30
```

</div>

<div style="break-inside: avoid">

**A `Comparator` can reverse the order or order objects.** A `Comparator` is an object that says which of two items comes first. Here `byValue` gives out the order with the highest total first:

```java
PriorityQueue<Order> byValue =
        new PriorityQueue<>(Comparator.comparing(Order::total).reversed());
```

</div>

**Only the head is ordered.** The head is the element that `poll` returns next. Inside, the queue uses a heap, which is a tree stored in an array where a parent never comes after its children.

**Printing the queue does not show a sorted list.** For the three numbers above, printing shows `[10, 30, 20]`. To read the elements in order, we call `poll` in a loop, and this also empties the queue.

<div style="break-inside: avoid">

## 10. HashMap

**`HashMap`** stores data as key-value pairs and allows fast lookup using a key. A key is the value that we search by, and the value is the data stored under it. It is the default map, and it keeps no order that we can rely on.

For example, we store a score for each name, so we can find the score of `"Ravi"` by the name. When we store a new score for `"Ravi"`, it replaces the old one.

**Why we need it.** We often need to find one piece of data from another, without searching every item.

```java
public class Main {
    public static void main(String[] args) {
        Map<String, Integer> scores = new HashMap<>();

        scores.put("Ravi", 90);
        scores.put("Amit", 85);
        scores.put("Ravi", 95);              // replaces, does not add

        System.out.println(scores.get("Ravi"));
        System.out.println(scores.size());
        System.out.println(scores.getOrDefault("Neha", 0));

        for (Map.Entry<String, Integer> entry : scores.entrySet()) {
            System.out.println(entry.getKey() + " = " + entry.getValue());
        }
    }
}
```

</div>

<div style="break-inside: avoid">

Output, with the two entries in whichever order the map holds them:

```text
95
2
0
Ravi = 95
Amit = 85
```

</div>

**A second `put` with the same key replaces the value.** It does not add a new entry, so the size stays 2. An entry is one key together with its value.

<div style="break-inside: avoid">

**Four methods remove most of the `if` statements around a map.** Absent means that the map does not have the key yet.

| Method | What it does |
| --- | --- |
| `getOrDefault(k, d)` | The value, or `d` when the key is absent |
| `putIfAbsent(k, v)` | Stores only when the key is absent |
| `computeIfAbsent(k, f)` | Stores the result of `f` when the key is absent |
| `merge(k, v, f)` | Combines a new value with any existing one |

```java
counts.merge(word, 1, Integer::sum);       // counting, with no null check
```

In this line, `merge` stores 1 for a new word, and for a known word it adds 1 to the old count.

</div>

**It allows one `null` key and any number of `null` values.**

<div style="break-inside: avoid">

## 11. LinkedHashMap

**`LinkedHashMap`** is a `Map` that stores key-value pairs and maintains insertion order. It works like a `HashMap`, but it also remembers the order of the entries.

For example, we add scores for Ravi, Amit and Priya, and printing the map shows them in that order.

**Why we need it.** We may want fast lookup and a predictable order at the same time.

```java
public class Main {
    public static void main(String[] args) {
        Map<String, Integer> scores = new LinkedHashMap<>();

        scores.put("Ravi", 90);
        scores.put("Amit", 85);
        scores.put("Priya", 78);

        System.out.println(scores);
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
{Ravi=90, Amit=85, Priya=78}
```

</div>

<div style="break-inside: avoid">

**Access order can turn it into a cache.** A cache keeps a limited number of items that we may need again. With access order, each read moves that entry to the end, so the least recently used entry stays at the front.

```java
new LinkedHashMap<>(16, 0.75f, true) {
    @Override
    protected boolean removeEldestEntry(Map.Entry<String, Integer> eldest) {
        return size() > 100;
    }
};
```

</div>

**The method `removeEldestEntry` decides whether the oldest entry is removed.** The map calls it after each new entry, and it removes the oldest entry when the method returns `true`. Here that happens once there are more than 100 entries. We assign the object to a `Map<String, Integer>` variable, so that Java knows the types.

**The three arguments have separate jobs.** 16 is the starting capacity, and 0.75 is the load factor, which says how full the map may get before it grows. `true` selects access order.

**We use it when the order of the output matters.** We also use it when we want the simple cache shown above. When we need neither, a `HashMap` is cheaper.

<div style="break-inside: avoid">

## 12. TreeMap

**`TreeMap`** is a `Map` that stores key-value pairs in sorted order of keys. The values play no part in the order.

For example, we add scores for Ravi, Amit and Priya in that order, and the map keeps the keys as Amit, Priya, Ravi.

**Why we need it.** Some questions are about a range of keys, such as all the entries before a certain one.

```java
public class Main {
    public static void main(String[] args) {
        TreeMap<String, Integer> scores = new TreeMap<>();

        scores.put("Ravi", 90);
        scores.put("Amit", 85);
        scores.put("Priya", 78);

        System.out.println(scores);
        System.out.println(scores.firstKey());
        System.out.println(scores.headMap("Priya"));
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
{Amit=85, Priya=78, Ravi=90}
Amit
{Amit=85}
```

</div>

**We use it when a range or an order is part of the question.** Examples are every entry before a date, the lowest key, or a report that must come out in alphabetical order. Otherwise, a `HashMap` is cheaper.

**Like `TreeSet`, it rejects a `null` key when it uses the natural order.**

<div style="break-inside: avoid">

## 13. The legacy classes

A **legacy class** is an old class that is kept so that old code still works. `Vector`, `Stack` and `Hashtable` come from Java 1.0 and were fitted into the framework later.

For example, an old program uses `Vector` for a list, and we change it to `ArrayList`.

**Why we need it.** We still see these classes in old projects and in interview questions, so we should know what replaces each one.

| Legacy | Replace with |
| --- | --- |
| `Vector` | `ArrayList` |
| `Stack` | `ArrayDeque` |
| `Hashtable` | `HashMap`, or `ConcurrentHashMap` |

</div>

**All three synchronize their methods.** To synchronize means to let only one thread at a time run the code on that object. This costs something on every call.

**A sequence of calls is still not safe.** Another thread can change the object between two calls, for example between checking for a key and adding it. So the locking does not solve the usual problem.

<div style="break-inside: avoid">

## 14. Choosing one

**Choosing a collection** means matching the class to what our data needs. We first pick the interface, and then we pick the implementation.

For example, if each customer id must appear only once, we pick a `Set` and not a `List`.

**Why we need it.** A wrong choice can make a program slow or can give the wrong result.

**The first question is what shape the data has:**

```text
keys and values     → Map
no duplicates       → Set
order and an index  → List
waiting their turn  → Queue or Deque
```

</div>

<div style="break-inside: avoid">

**The second question is what else we need inside that shape:**

| If also | List | Set | Map |
| --- | --- | --- | --- |
| Nothing special | `ArrayList` | `HashSet` | `HashMap` |
| Insertion order matters | `ArrayList` | `LinkedHashSet` | `LinkedHashMap` |
| Sorted | Sort the `ArrayList` | `TreeSet` | `TreeMap` |
| Several threads | `CopyOnWriteArrayList` | `ConcurrentHashMap.newKeySet()` | `ConcurrentHashMap` |

`CopyOnWriteArrayList` copies the whole array on every change, so it suits lists that we read often and change rarely.

</div>

**We start with `ArrayList`, `HashSet` and `HashMap`.** They are the right choice most of the time. The ordered and sorted versions cost more, and most code does not need the extra guarantee.

Two rules apply to whichever class we choose.

<div style="break-inside: avoid">

**Removing while iterating usually throws.** If we remove from the list inside a for-each loop, Java normally reports `ConcurrentModificationException`. The method `removeIf` does the same job safely:

```java
for (String name : names) {
    if (name.equals("Amit")) {
        names.remove(name);          // ConcurrentModificationException
    }
}

names.removeIf(name -> name.equals("Amit"));   // correct, and shorter
```

</div>

**The exception is not guaranteed.** If we remove the second element from the end of an `ArrayList`, the loop stops without any error and never checks the last element. So we should not rely on the exception to find this mistake.

<div style="break-inside: avoid">

**A list from `List.of` cannot be changed.** The same is true for `Set.of` and `Map.of`. Any attempt to add or remove throws `UnsupportedOperationException`:

```java
List<String> fixed = List.of("Ravi", "Amit");
fixed.add("Priya");                  // UnsupportedOperationException
```

</div>

**This makes them safe to share and to return from a method.** They also reject `null`, so a missing value is found at the moment the list is created.

<div style="break-inside: avoid">

## The pieces together

| Class | Order | Choose it when |
| --- | --- | --- |
| `ArrayList` | Insertion | The default list |
| `LinkedList` | Insertion | Rarely. `ArrayDeque` or `ArrayList` usually wins |
| `HashSet` | None | The default set |
| `LinkedHashSet` | Insertion | The output is read by a person |
| `TreeSet` | Sorted | Ranges, or a sorted report |
| `ArrayDeque` | Insertion | A queue or a stack |
| `PriorityQueue` | By priority | The smallest or largest comes next |
| `HashMap` | None | The default map |
| `LinkedHashMap` | Insertion or access | Predictable output, or a cache |
| `TreeMap` | Sorted by key | Ranges, or a sorted report |
| `ConcurrentHashMap` | None | Several threads |

</div>

For example, in an order service, the lines on an order are stored in an `ArrayList`, because order matters and the same product can appear twice. The countries that we ship to are stored in a `HashSet`, because each country appears only once.

Orders that are waiting to be processed sit in an `ArrayDeque`. Orders that are being retried sit in a `PriorityQueue`, which is ordered by the number of attempts. Prices by product id are kept in a `HashMap` and filled with `computeIfAbsent`. The monthly report uses a `TreeMap`, because it is the only part that must come out in sorted order.

As practice, we can take one collection in a real project and say which guarantee it actually needs. Most `LinkedList` declarations turn out to need only an `ArrayList`.
