# Java 8 Features

Java 8 was released in 2014, and it was one of the largest changes in the history of the language. The main additions are [lambda expressions](#1-lambda-expression), [functional interfaces](#2-functional-interface), [method references](#3-method-reference), the [Stream API (Application Programming Interface)](#4-stream-api), [`Optional`](#7-optional), [default methods in interfaces](#8-default-and-static-methods-in-interfaces) and a new [date and time API](#9-date-and-time-api).

A reading order:

```text
Lambda → Functional interface → Method reference → Stream
       → Optional → Default method → Date and Time
```

## 1. Lambda expression

A **lambda expression** is a short method without a name, which we can pass to another method. Before Java 8, we needed an anonymous class for this, which is a class with no name.

For example, we sort names with an anonymous class and then with a lambda.

**Why we need it.** An anonymous class takes many lines to do one small thing.

```java
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<String> names = new ArrayList<>();
        names.add("Ravi");
        names.add("Amit");
        names.add("Priya");

        // Before Java 8
        Collections.sort(names, new Comparator<String>() {
            @Override
            public int compare(String a, String b) {
                return a.compareTo(b);
            }
        });
        System.out.println(names);

        // With a lambda
        names.sort((a, b) -> b.compareTo(a));
        System.out.println(names);
    }
}
```

<div style="break-inside: avoid">

Output:

```text
[Amit, Priya, Ravi]
[Ravi, Priya, Amit]
```

</div>

**Six lines of sorting code became one.** A `Comparator` is an object that tells the sort which of two values comes first. The first sort puts the names in alphabetical order. The lambda compares `b` with `a`, so the second sort gives the reverse order.

<div style="break-inside: avoid">

**A lambda has two parts, which an arrow separates.** The parameters are on the left, and the body is on the right:

```java
(parameters) -> { body }
```

</div>

<div style="break-inside: avoid">

**We can drop the parts that the compiler can work out.** These are the short forms:

```java
(String a, String b) -> { return a.compareTo(b); }   // full
(a, b) -> a.compareTo(b)                             // types and return dropped
name -> name.length()                                // one parameter, no brackets
() -> System.out.println("Hi")                       // no parameter
```

</div>

<div style="break-inside: avoid">

## 2. Functional interface

A **functional interface** is an interface with exactly one abstract method. An abstract method is a method that has no body. We can only assign a lambda to a functional interface, because the lambda becomes the body of that method.

For example, a calculator has one method, `operate`, and two lambdas give it two different behaviours.

**Why we need it.** Every lambda must have a type, and the functional interface is that type.

```java
@FunctionalInterface
interface Calculator {
    int operate(int a, int b);
}

public class Main {
    public static void main(String[] args) {
        Calculator add = (a, b) -> a + b;
        Calculator multiply = (a, b) -> a * b;

        System.out.println(add.operate(5, 3));
        System.out.println(multiply.operate(5, 3));
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
8
15
```

</div>

**The `@FunctionalInterface` annotation is optional.** An annotation is a label on the code that gives extra information to the compiler. This one makes the compiler check the rule, so if someone adds a second abstract method later, the code does not compile.

<div style="break-inside: avoid">

**Java already supplies the interfaces that we need most often.** They are in the package `java.util.function`, so we rarely write our own.

| Interface | Method | Takes | Returns |
| --- | --- | --- | --- |
| `Predicate<T>` | `test` | one value | `boolean` |
| `Function<T, R>` | `apply` | one value | another value |
| `Consumer<T>` | `accept` | one value | nothing |
| `Supplier<T>` | `get` | nothing | one value |

The letters `T` and `R` stand for types that we choose when we use the interface.

</div>

<div style="break-inside: avoid">

This program uses all four interfaces:

```java
import java.util.function.Consumer;
import java.util.function.Function;
import java.util.function.Predicate;
import java.util.function.Supplier;

public class Main {
    public static void main(String[] args) {
        Predicate<Integer> isEven = n -> n % 2 == 0;
        Function<String, Integer> length = s -> s.length();
        Consumer<String> printer = s -> System.out.println("Value: " + s);
        Supplier<String> greeting = () -> "Hello";

        System.out.println(isEven.test(4));
        System.out.println(length.apply("Java"));
        printer.accept("test");
        System.out.println(greeting.get());
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
true
4
Value: test
Hello
```

</div>

<div style="break-inside: avoid">

## 3. Method reference

A **method reference** is a shorter way to write a lambda that only calls one existing method. We write it with `::`.

For example, `System.out::println` prints every name in a list, just as `name -> System.out.println(name)` does.

**Why we need it.** Such a lambda repeats the parameter name without adding any information.

```java
names.forEach(name -> System.out.println(name));   // lambda
names.forEach(System.out::println);                // method reference
```

</div>

<div style="break-inside: avoid">

**There are four kinds of method reference:**

| Kind | Syntax | Example |
| --- | --- | --- |
| Static method | `Class::method` | `Integer::parseInt` |
| Method of one object | `object::method` | `System.out::println` |
| Method of a type | `Class::method` | `String::toUpperCase` |
| Constructor | `Class::new` | `ArrayList::new` |

A static method belongs to the class itself, so we call it without creating an object. A constructor is the code that creates a new object.

</div>

<div style="break-inside: avoid">

This program prints three names with a method reference:

```java
import java.util.Arrays;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<String> names = Arrays.asList("Ravi", "Amit", "Priya");

        names.forEach(System.out::println);
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
Ravi
Amit
Priya
```

</div>

<div style="break-inside: avoid">

## 4. Stream API

A **stream** is a sequence of elements from a source, such as a list, that passes through a series of steps. We call this series of steps a pipeline. The classes and methods for streams form the Stream API. An API is the set of classes and methods that we call from our own code.

For example, we take a list of names, keep the ones that start with `A` and change them to upper case.

**Why we need it.** With a loop, we must write how to walk through the list and where to keep the results. With a stream, we only write what we want.

**A pipeline has three parts:**

```text
Source  →  Intermediate operations  →  Terminal operation
list       filter, map, sorted         collect, forEach, count
```

An intermediate operation returns another stream, so we can add more steps after it. A terminal operation produces the final result and ends the stream.

</div>

<div style="break-inside: avoid">

```java
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

public class Main {
    public static void main(String[] args) {
        List<String> names = Arrays.asList("Ravi", "Amit", "Priya", "Anil");

        List<String> result = names.stream()
                .filter(name -> name.startsWith("A"))
                .map(String::toUpperCase)
                .collect(Collectors.toList());

        System.out.println(result);
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
[AMIT, ANIL]
```

</div>

**The stream does not change the original list.** After this code runs, `names` still holds the four original values.

**Intermediate operations are lazy.** This means that `filter` and `map` do no work when we write them. The whole pipeline runs only when the terminal operation asks for a result.

<div style="break-inside: avoid">

## 5. Common stream operations

**Stream operations** are the steps that we call on a stream. The table shows the ones that we use most often, and the kind of each one.

For example, `filter` can keep only the numbers above 4 from a list, and `count` then counts them.

**Why we need them.** Each operation replaces a loop that we would otherwise write by hand.

| Operation | Kind | What it does |
| --- | --- | --- |
| `filter` | intermediate | Keeps the elements that match a condition |
| `map` | intermediate | Turns each element into something else |
| `sorted` | intermediate | Puts the elements in order |
| `distinct` | intermediate | Removes duplicates |
| `limit` | intermediate | Keeps the first n elements |
| `count` | terminal | Counts the elements |
| `sum` | terminal | Adds up a stream of numbers |
| `reduce` | terminal | Combines all the elements into one value |
| `anyMatch` | terminal | Returns true if any element matches |
| `collect` | terminal | Gathers the result into a collection |

</div>

<div style="break-inside: avoid">

We run several operations on the same list of numbers, which contains the number 3 twice:

```java
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

public class Main {
    public static void main(String[] args) {
        List<Integer> numbers = Arrays.asList(5, 3, 9, 3, 7, 1);

        System.out.println(numbers.stream().distinct().sorted()
                .collect(Collectors.toList()));
        System.out.println(numbers.stream().filter(n -> n > 4).count());
        System.out.println(numbers.stream().mapToInt(Integer::intValue).sum());
        System.out.println(numbers.stream().reduce(0, (a, b) -> a + b));
        System.out.println(numbers.stream().anyMatch(n -> n > 8));
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
[1, 3, 5, 7, 9]
3
28
28
true
```

</div>

**The sum appears twice, because there are two ways to get it.** `mapToInt` turns the stream into an `IntStream`, which is a stream of `int` values and has a `sum` method. `reduce` starts at 0 and adds each number to the total.

**We can use a stream only once.** A second terminal operation on the same stream throws `IllegalStateException`. That is why each line above calls `numbers.stream()` again to start a new stream.

<div style="break-inside: avoid">

## 6. Collecting results

**`collect`** is the terminal operation that builds a result. The `Collectors` class holds ready-made collectors, and a collector describes what kind of result to build.

For example, we join five names into one string, and then we group them by their first letter.

**Why we need it.** We often want one string or a map of groups at the end, not a stream.

```java
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

public class Main {
    public static void main(String[] args) {
        List<String> names = Arrays.asList("Ravi", "Amit", "Priya", "Anil", "Rahul");

        String joined = names.stream().collect(Collectors.joining(", "));
        System.out.println(joined);

        Map<Character, List<String>> byFirstLetter = names.stream()
                .collect(Collectors.groupingBy(name -> name.charAt(0),
                                               TreeMap::new,
                                               Collectors.toList()));
        System.out.println(byFirstLetter);
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
Ravi, Amit, Priya, Anil, Rahul
{A=[Amit, Anil], P=[Priya], R=[Ravi, Rahul]}
```

</div>

<div style="break-inside: avoid">

**`groupingBy` puts the names into groups.** The lambda returns a key for each name, which is the first letter here, and names with the same key go into the same group:

```text
       names
     /   |   \
    A    P    R
   / \   |   / \
Amit Anil Priya Ravi Rahul
```

</div>

**The `TreeMap::new` argument keeps the keys in sorted order.** Without it, `groupingBy` uses a `HashMap`, which does not promise any order for the keys.

**Three other common collectors** are `Collectors.toList()`, `Collectors.toSet()` and `Collectors.counting()`.

<div style="break-inside: avoid">

## 7. Optional

**`Optional`** is a container that either holds a value or is empty. When a method returns `Optional`, it tells the caller clearly that the value might be missing.

For example, we create one `Optional` with a name in it and one empty `Optional`.

**Why we need it.** A method that returns `null` gives no warning, so a caller who forgets to check gets a `NullPointerException`.

```java
import java.util.Optional;

public class Main {
    public static void main(String[] args) {
        Optional<String> present = Optional.of("Ravi");
        Optional<String> missing = Optional.empty();

        System.out.println(present.isPresent());
        System.out.println(present.get());
        System.out.println(missing.orElse("Unknown"));
        System.out.println(present.map(String::toUpperCase).orElse("Unknown"));
        System.out.println(missing.map(String::toUpperCase).orElse("Unknown"));
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
true
Ravi
Unknown
RAVI
Unknown
```

</div>

**The last two lines show the most useful part.** `map` runs its function only when a value is present. So we can chain several steps without a `null` check at each one.

<div style="break-inside: avoid">

| Method | What it does |
| --- | --- |
| `Optional.of(v)` | Wraps a value, and throws if the value is `null` |
| `Optional.ofNullable(v)` | Wraps a value that may be `null` |
| `Optional.empty()` | Creates an empty `Optional` |
| `isPresent()` | Returns true if there is a value |
| `orElse(other)` | Returns the value, or `other` if it is empty |
| `orElseThrow()` | Returns the value, or throws if it is empty |
| `map(f)` | Applies `f` if there is a value |
| `ifPresent(c)` | Runs `c` if there is a value |

</div>

**`orElseThrow()` without an argument was added in Java 10.** In Java 8, we pass it a lambda that creates the exception to throw.

<div style="break-inside: avoid">

In short:

```text
Optional = a value that might not be there, and the type says so
```

</div>

<div style="break-inside: avoid">

## 8. Default and static methods in interfaces

A **default method** is a method in an interface that has a body, and we mark it with `default`. A **static method** in an interface also has a body, but we call it on the interface name.

For example, `Car` implements `Vehicle` and writes only `start`.

**Why we need it.** Before Java 8, adding a method to a published interface broke every class that implemented it. A default method lets old classes keep compiling.

```java
interface Vehicle {
    void start();

    default void stop() {
        System.out.println("Vehicle stopped");
    }

    static String category() {
        return "Transport";
    }
}

class Car implements Vehicle {
    @Override
    public void start() {
        System.out.println("Car started");
    }
}

public class Main {
    public static void main(String[] args) {
        Car car = new Car();

        car.start();
        car.stop();
        System.out.println(Vehicle.category());
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
Car started
Vehicle stopped
Transport
```

</div>

**`Car` never wrote `stop()`, but it still has that method.** Java 8 used this to add `stream` to `Collection` and `forEach` to `Iterable`, which is the parent of `Collection`. No existing collection class had to change.

<div style="break-inside: avoid">

**Two interfaces can supply the same default method.** In that case, the code does not compile until the class overrides the method. To override means to write the method again in the class. The class can still call one of the two versions:

```java
class Report implements Printable, Exportable {
    @Override
    public void render() {
        Printable.super.render();
    }
}
```

</div>

<div style="break-inside: avoid">

## 9. Date and Time API

The **Date and Time API** is the package `java.time`, which holds the classes for dates, times and the gaps between them.

For example, a person joined a company on 15 June 2020, and we want to know how long they have worked there on 14 September 2026.

**Why we need it.** The old `java.util.Date` and `Calendar` objects could be changed after they were created, so it was not safe to share them between threads. Months in `Calendar` also started at 0, so December was month 11.

**Objects of the `java.time` date and time types are immutable.** This means that they cannot change after they are created. A method that looks as if it changes a date returns a new date.

</div>

<div style="break-inside: avoid">

| Type | What it represents |
| --- | --- |
| `LocalDate` | A date, with no time |
| `LocalTime` | A time, with no date |
| `LocalDateTime` | A date and a time |
| `Period` | A gap in years, months and days |
| `Duration` | A gap in hours, minutes and seconds |
| `DateTimeFormatter` | A pattern for printing or reading a date |

</div>

<div style="break-inside: avoid">

We can work out this period with `LocalDate` and `Period`:

```java
import java.time.LocalDate;
import java.time.Period;
import java.time.format.DateTimeFormatter;

public class Main {
    public static void main(String[] args) {
        LocalDate joining = LocalDate.of(2020, 6, 15);
        LocalDate today = LocalDate.of(2026, 9, 14);

        System.out.println(joining);
        System.out.println(joining.plusDays(10));
        System.out.println(joining.getMonth());

        Period served = Period.between(joining, today);
        System.out.println(served.getYears() + " years " + served.getMonths()
                + " months");

        System.out.println(today.format(DateTimeFormatter.ofPattern("dd-MM-yyyy")));
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
2020-06-15
2020-06-25
JUNE
6 years 2 months
14-09-2026
```

</div>

**`joining` still holds 15 June 2020 after `plusDays(10)` runs.** The method `plusDays` returned a new date, and we only printed it.

<div style="break-inside: avoid">

## The pieces together

| Feature | What it gives us | Written as |
| --- | --- | --- |
| Lambda | Code that we pass to a method | `(a, b) -> a + b` |
| Functional interface | The type that a lambda fits into | `Predicate`, `Function` |
| Method reference | A shorter lambda | `System.out::println` |
| Stream | A pipeline over a collection | `.filter().map().collect()` |
| Optional | A value that might be missing | `Optional<Customer>` |
| Default method | A safe way to add to an interface | `default void stop()` |
| `java.time` | Dates that cannot be changed | `LocalDate.of(...)` |

</div>

For example, in an order processing application, orders arrive as a list, and we add up their amounts with a stream. We pick out the large orders with `filter`, look up one order with `Optional` and store each order date as a `LocalDate`.

<div style="break-inside: avoid">

First, this is the class of the objects in the list:

```java
import java.time.LocalDate;

class Order {
    private final String customer;
    private final double amount;
    private final LocalDate placedOn;

    Order(String customer, double amount, LocalDate placedOn) {
        this.customer = customer;
        this.amount = amount;
        this.placedOn = placedOn;
    }

    String getCustomer()    { return customer; }
    double getAmount()      { return amount; }
    LocalDate getPlacedOn() { return placedOn; }
}
```

</div>

<div style="break-inside: avoid">

Then we do the work:

```java
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

public class Main {
    public static void main(String[] args) {
        List<Order> orders = Arrays.asList(
                new Order("Ravi", 1200.0, LocalDate.of(2026, 9, 1)),
                new Order("Amit", 450.0, LocalDate.of(2026, 9, 3)),
                new Order("Ravi", 800.0, LocalDate.of(2026, 9, 7)));

        double total = orders.stream()
                .mapToDouble(Order::getAmount)
                .sum();
        System.out.println("Total: " + total);

        List<String> largeOrders = orders.stream()
                .filter(order -> order.getAmount() > 500)
                .map(Order::getCustomer)
                .collect(Collectors.toList());
        System.out.println("Large orders: " + largeOrders);

        Optional<Order> amitOrder = orders.stream()
                .filter(order -> order.getCustomer().equals("Amit"))
                .findFirst();
        System.out.println("Amit paid: "
                + amitOrder.map(Order::getAmount).orElse(0.0));
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
Total: 2450.0
Large orders: [Ravi, Ravi]
Amit paid: 450.0
```

</div>

**The seven steps in these pipelines replace three loops.** We never declare a counter or a temporary list.

As practice, we can take a list of objects from any project and rewrite one loop over it as a stream.
