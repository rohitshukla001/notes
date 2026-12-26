# Multithreading

**Multithreading** means running multiple threads within a single process at the same time, to perform tasks concurrently. Concurrently means that the tasks make progress during the same period of time.

```text
1. Process        → Independent running program
2. Thread         → Smallest unit of execution inside a process
3. Multithreading → Multiple threads executing concurrently within a process
```

Several threads in one process share the same memory. This makes them fast, but it also makes them difficult to use correctly.

A reading order:

```text
Threads and their cost → Creating one → The lifecycle → The race condition
    → synchronized → volatile and atomics → Locks → Deadlock
    → Executors → Future → Concurrent collections → Virtual threads
```

<div style="break-inside: avoid">

## 1. Threads and what they cost

A **thread** is one path of work inside a process. A **process** is a running program, and it has at least one thread.

For example, a server waits for a database for one request, and a second thread can serve another request in that time.

**Why we need it.** With one thread, a program does only one thing at a time, so one slow step delays everything after it.

| | Process | Thread |
| --- | --- | --- |
| Memory | Its own | Shared with the other threads |
| Created by | The operating system, at a high cost | The JVM (Java Virtual Machine), at a lower cost |
| A crash | Affects only itself | Can take the whole process down |
| Talking to another | Through pipes or sockets | Through shared fields |

</div>

The JVM is the program that runs Java code. A pipe and a socket are channels that carry data between processes. A field is a variable that belongs to a class or an object.

**The last row is the most important one.** Threads can read and write the same field directly. However, nothing stops two threads from doing this at the same moment.

**Almost every concurrency bug comes from shared mutable state.** This means data that several threads can reach and that can change. A field that no thread writes, or that only one thread can see, needs no protection.

**A crash in one thread does not always stop the process.** In Java, an exception that no code catches ends only the thread that threw it. However, a failure such as running out of memory can affect the whole process.

<div style="break-inside: avoid">

## 2. Creating a thread

**Creating a thread** means making a `Thread` object, giving it work and starting it. We can create a thread by extending `Thread`, by implementing `Runnable` or by passing a lambda. A `Runnable` is an interface with one method, `run`, which holds the work of the thread.

For example, the code below creates three threads in the three ways, and the last way is the one that we use most.

**Why we need it.** Java does not start a second thread for us, so we must create one and give it work.

```java
// 1. extend Thread
class Worker extends Thread {
    @Override
    public void run() {
        System.out.println("working in " + Thread.currentThread().getName());
    }
}
new Worker().start();

// 2. implement Runnable
class Task implements Runnable {
    @Override
    public void run() {
        System.out.println("working");
    }
}
new Thread(new Task()).start();

// 3. a lambda, because Runnable has one method
new Thread(() -> System.out.println("working")).start();
```

</div>

<div style="break-inside: avoid">

**`start()` and `run()` are not the same.** `start()` asks the JVM for a new thread, which then calls `run()`. A direct call to `run()` is an ordinary method call on the current thread:

```java
Thread thread = new Thread(() -> System.out.println(
        Thread.currentThread().getName()));

thread.start();   // prints Thread-0
thread.run();     // prints main
```

</div>

**Extending `Thread` uses the only parent class that a class can have, and we gain nothing from it.** If we implement `Runnable` or pass a lambda, our class can still extend another class.

<div style="break-inside: avoid">

## 3. The thread lifecycle

The **thread lifecycle** is the set of states that a thread moves through, from its creation to its end. `Thread.getState()` returns one of six values.

For example, a thread is `NEW` after we create it, `RUNNABLE` after `start()` and `TERMINATED` after `run()` returns.

**Why we need it.** When a program hangs, the states tell us what each thread is doing.

<figure>
<svg viewBox="43 850 808 265" width="100%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle">
  <defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#5b6067"/></marker></defs>
  <path d="M223 881H373M521 881H671" stroke="#5b6067" fill="none" marker-end="url(#a)"/>
  <path d="M448 902V958" stroke="#5b6067" fill="none" marker-start="url(#a)" marker-end="url(#a)"/>
  <rect x="246" y="960" width="405" height="105" rx="3" fill="#eef3fa" stroke="#2f5d8a"/>
  <g fill="#2f5d8a"><rect x="77" y="861" width="146" height="40" rx="3"/><rect x="375" y="861" width="146" height="40" rx="3"/><rect x="673" y="861" width="146" height="40" rx="3"/><rect x="257" y="996" width="119" height="31" rx="3"/><rect x="388" y="996" width="119" height="31" rx="3"/><rect x="520" y="996" width="119" height="31" rx="3"/></g>
  <g fill="#ffffff" font-size="12.5"><text x="150" y="886">NEW</text><text x="448" y="886">RUNNABLE</text><text x="746" y="886">TERMINATED</text></g>
  <g fill="#ffffff" font-size="10.5"><text x="316" y="1015">BLOCKED</text><text x="448" y="1015">WAITING</text><text x="579" y="1015">TIMED_WAITING</text></g>
  <text x="448" y="980" font-size="11" font-weight="bold" fill="#2f5d8a">not runnable</text>
  <g fill="#5b6067" font-size="10"><text x="296" y="874">start()</text><text x="594" y="874">run() returns</text><text x="316" y="1047">wants a lock</text><text x="448" y="1047">wait(), join()</text><text x="579" y="1047">sleep(n)</text></g>
</svg>
<figcaption>All three states in the lower box return to RUNNABLE. Nothing goes back to NEW, and nothing leaves TERMINATED.</figcaption>
</figure>

</div>

**There is no `RUNNING` state.** `RUNNABLE` covers a thread that is running and a thread that is waiting for its turn, because the JVM cannot see the difference. The scheduler, which is the part that hands out processor time, decides who runs.

<div style="break-inside: avoid">

**The other three states differ in what the thread is waiting for:**

| State | Waiting for |
| --- | --- |
| `BLOCKED` | A monitor lock held by another thread |
| `WAITING` | Another thread to act, through `wait()`, `join()` or `park()` |
| `TIMED_WAITING` | The same, or a period of time |

A monitor lock is a lock that every Java object has, and only one thread can hold it at a time.

</div>

**A thread cannot be restarted.** Calling `start()` a second time on the same thread, even after it has ended, throws `IllegalThreadStateException`.

<div style="break-inside: avoid">

## 4. The race condition

A **race condition** is a bug in which the result depends on the timing of two or more threads.

For example, two threads add 1 to the same counter 10000 times each, so we expect 20000.

**Why we need to know it.** The code looks correct, but it can give a wrong answer. In this program, `join()` makes `main` wait until a thread ends.

```java
class Counter {
    int count = 0;

    void increment() {
        count++;
    }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        Counter counter = new Counter();

        Thread a = new Thread(() -> {
            for (int i = 0; i < 10000; i++) counter.increment();
        });
        Thread b = new Thread(() -> {
            for (int i = 0; i < 10000; i++) counter.increment();
        });

        a.start();
        b.start();
        a.join();
        b.join();

        System.out.println(counter.count);
    }
}
```

</div>

<div style="break-inside: avoid">

Output from one run:

```text
17423
```

</div>

**The total is often less than 20000, and it can change from run to run.** `count++` looks like one step, but it is three steps, which are to read the value, add one and write the result back.

<div style="break-inside: avoid">

**Two threads can read the same value, and then both write the same result.** One increment is lost:

```text
thread A reads 41
thread B reads 41
thread A writes 42
thread B writes 42        one increment lost
```

</div>

**A race condition can pass every test on a laptop and then fail in production.** Running the test again does not fix it, so we must prevent it in the design of the code.

<div style="break-inside: avoid">

## 5. synchronized

**`synchronized`** is a keyword that allows only one thread at a time to hold an object's monitor lock. Other threads that want the same lock must wait.

For example, we add `synchronized` to the counter, so only one thread at a time can run `count++` on it.

**Why we need it.** Without it, another thread can come between the three steps of `count++`.

```java
class Counter {
    private int count = 0;

    synchronized void increment() {
        count++;
    }

    synchronized int get() {
        return count;
    }
}
```

</div>

<div style="break-inside: avoid">

The field is now private, so `main` prints `counter.get()` instead of `counter.count`. The same program now prints:

```text
20000
```

</div>

**It prints 20000 on every run.** The result no longer depends on timing.

<div style="break-inside: avoid">

**The lock that a thread takes depends on where we write `synchronized`:**

| Form | The lock it takes |
| --- | --- |
| `synchronized` instance method | The object, `this` |
| `synchronized` static method | The `Class` object |
| `synchronized (obj) { }` block | Whatever `obj` is |

</div>

<div style="break-inside: avoid">

**A block is usually better than a method, because it holds the lock for less time.** Other threads then wait for a shorter period:

```java
void record(Order order) {
    Report report = buildReport(order);     // slow, and needs no lock

    synchronized (this) {
        totals.add(report.total());         // the only part that shares state
    }
}
```

</div>

**The getter needs the lock too.** If we lock only the writer, a reader can still see a value that is only partly updated, or an old value that it has kept in its cache. A cache is a small and fast store near the processor.

<div style="break-inside: avoid">

**It is safer to lock on a private field than on `this`.** Any code that has a reference to our object can also lock on it, and then two unrelated pieces of code wait for one lock:

```java
private final Object lock = new Object();
```

</div>

<div style="break-inside: avoid">

## 6. volatile and atomic types

**`volatile`** is a keyword that makes one thread's write to a field visible to the other threads. It solves visibility, but it does not solve atomicity. An **atomic operation** happens as one step that no other thread can interrupt.

For example, one thread runs a loop until another thread sets a flag to `false`.

**Why we need it.** A thread may keep a field in a register or a cache and never see another thread's write. A register is a very small store inside the processor.

```java
private volatile boolean running = true;

public void stop() {
    running = false;      // every thread sees this
}

public void run() {
    while (running) { }   // without volatile, this can loop forever
}
```

</div>

<div style="break-inside: avoid">

**`volatile` does not make `count++` safe.** Every thread sees the write, but `count++` is still three steps. For a counter, an atomic type gives us both visibility and atomicity:

```java
private final AtomicInteger count = new AtomicInteger();

void increment() {
    count.incrementAndGet();
}
```

</div>

**An atomic type works without a [lock](#7-locks).** It uses a compare-and-set instruction of the processor, which writes the new value only if the old value has not changed. If it has changed, the code tries again.

<div style="break-inside: avoid">

| Need | Use |
| --- | --- |
| One thread writes a flag, others read it | `volatile` |
| Several threads change one number | `AtomicInteger`, `AtomicLong` |
| Several threads swap one reference | `AtomicReference` |
| Several statements must happen together | `synchronized` or a lock |

</div>

**The atomic classes protect only one variable.** If two fields must change together, we still need a lock.

<div style="break-inside: avoid">

## 7. Locks

A **lock** is an object that only one thread can hold at a time. `ReentrantLock` does what `synchronized` does, and it adds features that `synchronized` does not have. Reentrant means that the thread that holds the lock can take it again.

For example, a money transfer takes the lock, does its work and always releases the lock in a `finally` block.

**Why we need it.** With `synchronized`, a waiting thread cannot give up.

```java
private final ReentrantLock lock = new ReentrantLock();

void transfer(Account to, BigDecimal amount) {
    lock.lock();
    try {
        // the critical section
    } finally {
        lock.unlock();     // never outside a finally
    }
}
```

</div>

The critical section is the code that only one thread may run at a time.

<div style="break-inside: avoid">

| Feature | `synchronized` | `ReentrantLock` |
| --- | --- | --- |
| Releasing the lock | Automatic, at the end of the block | Our job, in a `finally` |
| Trying without blocking | No | `tryLock()` |
| Giving up after a wait | No | `tryLock(2, SECONDS)` |
| Interruptible | No | `lockInterruptibly()` |
| Fairness | No | Optional, at a cost |

Interruptible means that another thread can tell a waiting thread to stop waiting. A fair lock serves the longest waiting thread first.

</div>

**`ReadWriteLock` is also useful.** Many readers may hold it at the same time, but a writer holds it alone. It suits data that is read far more often than it changes.

**`synchronized` remains the default choice, because we cannot forget to release it.** We use a `ReentrantLock` when we need a feature from the table.

<div style="break-inside: avoid">

## 8. Deadlock

A **deadlock** happens when two threads each hold a lock that the other one wants, so both wait forever.

For example, thread A locks `first` and then `second`, but thread B locks them in the opposite order.

**Why we need to know it.** A deadlock stops the work without printing an error.

```java
// thread A
synchronized (first) {
    synchronized (second) { }
}

// thread B
synchronized (second) {
    synchronized (first) { }
}
```

</div>

**If A takes `first` and B takes `second`, neither thread can continue.** The JVM does not break a deadlock, so the program hangs. A thread dump, which is a list of what every thread is doing, reports the deadlock.

<div style="break-inside: avoid">

**A deadlock needs four conditions at the same time, and removing any one of them prevents it:**

| Condition | Removing it |
| --- | --- |
| Mutual exclusion | Use an immutable object or an atomic type |
| Hold and wait | Take every lock at once, or none |
| No preemption | Use `tryLock` with a timeout and release what we hold |
| Circular wait | Always take locks in the same order |

Mutual exclusion means that only one thread can hold the lock. No preemption means that nobody can take a lock away from its holder. An immutable object cannot change after it is created.

</div>

**The same lock order is the most practical fix.** We order the locks by a value that does not change, such as an account id. Then two transfers between the same pair of accounts can never take the locks in opposite order.

**Two related problems are livelock and starvation.** In a livelock, threads keep reacting to each other but make no progress. In starvation, a thread never gets the lock, because other threads keep taking it.

<div style="break-inside: avoid">

## 9. Executors and thread pools

A **thread pool** is a fixed or managed group of threads that run many tasks. An **executor** is the object that accepts tasks and gives them to threads.

For example, we have a hundred tasks and four threads, and each thread picks up the next task when it finishes one.

**Why we need it.** Creating one thread per task stops working quickly. A thread takes about a megabyte of stack, which is its memory for method calls, and thousands of threads spend much time switching between each other.

</div>

<div style="break-inside: avoid">

```java
ExecutorService pool = Executors.newFixedThreadPool(4);

for (int i = 0; i < 100; i++) {
    int task = i;
    pool.submit(() -> System.out.println("task " + task));
}

pool.shutdown();
pool.awaitTermination(10, TimeUnit.SECONDS);
```

</div>

<div style="break-inside: avoid">

**Java has factory methods that create the common pools:**

| Factory | What it gives |
| --- | --- |
| `newFixedThreadPool(n)` | Exactly n threads, with an unbounded queue |
| `newCachedThreadPool()` | A new thread only when no idle one is free |
| `newSingleThreadExecutor()` | One thread, so tasks run in order |
| `newScheduledThreadPool(n)` | Tasks that run later or repeatedly |
| `newVirtualThreadPerTaskExecutor()` | A [virtual thread](#12-virtual-threads) per task, Java 21 |

</div>

**We prefer `new ThreadPoolExecutor(...)` in production.** `newFixedThreadPool` has no limit on its queue, so waiting tasks use more and more memory. The program then fails with `OutOfMemoryError` instead of rejecting a task that the caller could handle.

**`shutdown()` stops the pool from accepting new work, but the submitted tasks still finish.** `shutdownNow()` interrupts the running tasks and does not start the waiting ones.

<div style="break-inside: avoid">

## 10. Future and CompletableFuture

A **`Future`** is an object that stands for a result that does not exist yet. The method `submit` returns one.

For example, we submit a total calculation and then ask for the value.

**Why we need it.** A task in a pool finishes later, so we need a way to get its result.

```java
Future<BigDecimal> total = pool.submit(() -> calculateTotal(orderId));

BigDecimal value = total.get();    // blocks until it is ready
```

</div>

**`Future.get()` blocks.** This means that the calling thread waits and does nothing else until the result is ready.

<div style="break-inside: avoid">

A **`CompletableFuture`** is a `Future` that lets us describe what happens next, without waiting.

For example, we need an employee and a tax rate to calculate a tax. Both calls can run at the same time, and the results are combined when both have finished.

```java
CompletableFuture<Employee> employee =
        CompletableFuture.supplyAsync(() -> repository.findById(id), pool);

CompletableFuture<BigDecimal> tax =
        CompletableFuture.supplyAsync(() -> taxService.rateFor(id), pool);

employee.thenCombine(tax, (e, rate) -> e.getSalary().multiply(rate))
        .thenAccept(System.out::println)
        .exceptionally(error -> {
            log.error("failed", error);
            return null;
        });
```

</div>

<div style="break-inside: avoid">

| Method | What it does |
| --- | --- |
| `supplyAsync` | Runs something that returns a value |
| `thenApply` | Transforms the result |
| `thenCompose` | Chains another future and flattens it |
| `thenCombine` | Waits for two futures and merges them |
| `allOf`, `anyOf` | Waits for all of them, or for the first one |
| `exceptionally`, `handle` | Recovers from a failure |

To flatten means to return one future instead of a future inside a future.

</div>

**We always pass an executor.** Without one, methods such as `supplyAsync` run on the common `ForkJoinPool`. This pool is shared with parallel streams, and its size is meant for processor work, not for waiting.

<div style="break-inside: avoid">

## 11. Concurrent collections

A **concurrent collection** is a collection that several threads can use safely at the same time.

For example, if two threads write to one `HashMap`, its internal structure can become corrupted.

**Why we need it.** `ArrayList` and `HashMap` are not safe for concurrent use.

| Instead of | Use |
| --- | --- |
| `HashMap` | `ConcurrentHashMap` |
| `ArrayList` | `CopyOnWriteArrayList`, for many reads and few writes |
| A queue that we build | `BlockingQueue`, `ConcurrentLinkedQueue` |
| `Collections.synchronizedMap` | `ConcurrentHashMap`, which locks less |

</div>

<div style="break-inside: avoid">

**A thread-safe collection does not make a sequence of calls safe.** For example, we want to add a key only if it is not there yet:

```java
if (!map.containsKey(key)) {     // two threads can both pass this
    map.put(key, value);
}

map.putIfAbsent(key, value);     // one call, and safe
```

</div>

**Each method is atomic, but two methods together are not.** That is why `ConcurrentHashMap` has `putIfAbsent`, `computeIfAbsent` and `merge`, which each do the whole job in one call.

<div style="break-inside: avoid">

## 12. Virtual threads

A **virtual thread** is a thread that the JVM schedules itself, instead of the operating system. Virtual threads arrived in Java 21, and they are cheap enough to create one per task. The older kind of thread is called a **platform thread**.

For example, we submit a hundred thousand calls to another service.

**Why we need it.** A service often spends most of its time waiting, and a waiting platform thread still uses memory.

```java
try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 100_000; i++) {
        pool.submit(() -> callAnotherService());
    }
}
```

</div>

**A hundred thousand platform threads is not practical, but that many virtual threads is normal.** A virtual thread runs on a carrier, which is a platform thread. While it waits for input or output, it leaves the carrier free.

<div style="break-inside: avoid">

| | Platform thread | Virtual thread |
| --- | --- | --- |
| Backed by | An operating system thread | A JVM object on a carrier thread |
| Cost to create | About a megabyte of stack | A few hundred bytes |
| How many | Thousands | Millions |
| Good for | Work that uses the processor | Work that waits |

</div>

**Virtual threads help with waiting, not with computing.** A task that uses the processor all the time gains nothing, because it still needs a real core. The gain is for services that wait for a database or another service, as most do.

**We also do not need to pool them,** because virtual threads are not expensive.

<div style="break-inside: avoid">

## The pieces together

| Piece | What it solves |
| --- | --- |
| `synchronized` | One thread at a time through a section |
| `volatile` | One thread's write becomes visible to the others |
| `AtomicInteger` | A counter without a lock |
| `ReentrantLock` | A lock that can time out or be interrupted |
| Lock ordering | Deadlock |
| `ExecutorService` | Reusing threads instead of creating them |
| `CompletableFuture` | Combining results without blocking |
| `ConcurrentHashMap` | A map that several threads can use |
| Virtual threads | One thread per task, when tasks wait |

</div>

For example, in an order service, each request already has its own thread, so most code needs nothing extra. A cache of exchange rates uses `ConcurrentHashMap` with `computeIfAbsent`.

A report that calls three services uses `CompletableFuture`, so the three calls run at the same time. A running total is an `AtomicLong`. The only `synchronized` block protects two related fields, and it locks a private object, not `this`.

As practice, we can take one field that two threads can reach and decide what it needs. It needs nothing if it never changes, `volatile` if one thread writes it, an atomic type if it is one number, or a lock if it is more than one field.
