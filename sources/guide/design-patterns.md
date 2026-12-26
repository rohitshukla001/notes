# Design Patterns

A **design pattern** is a named solution to a problem that appears again and again. Half of its value is the name. When one engineer says "use a builder here", the other engineer knows what to write.

The book by the Gang of Four, who are its four authors, described twenty-three patterns in 1994, in three groups.

A reading order:

```text
The three groups → Singleton → Factory Method → Abstract Factory
    → Builder → Prototype → Structural → Behavioral → Where they already are
```

<div style="break-inside: avoid">

## 1. The three groups

The three **groups of design patterns** are creational, structural and behavioral patterns. A **creational pattern** is about how objects are made, a **[structural pattern](#7-structural-patterns)** is about how they are put together and a **[behavioral pattern](#8-behavioral-patterns)** is about how they communicate.

For example, if creating an object is difficult, we look at the creational patterns.

**Why we need them.** The group tells us what kind of problem a pattern solves.

<figure>
<svg viewBox="0 0 800 250" width="100%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle">
  <path d="M400 34V58M140 80V58H660V80M400 58V80" stroke="#8a9099" fill="none"/>
  <g fill="#2f5d8a"><rect x="310" y="2" width="180" height="32" rx="4"/><rect x="40" y="80" width="200" height="32" rx="4"/><rect x="300" y="80" width="200" height="32" rx="4"/><rect x="560" y="80" width="200" height="32" rx="4"/></g>
  <g fill="#ffffff" font-size="14" font-weight="bold"><text x="400" y="23">Design patterns</text><text x="140" y="101">Creational</text><text x="400" y="101">Structural</text><text x="660" y="101">Behavioral</text></g>
  <g fill="#5b6067" font-size="13"><text x="140" y="134">how objects are made</text><text x="400" y="134">how they are composed</text><text x="660" y="134">how they communicate</text></g>
  <g fill="#1a1d21" font-size="13"><text x="140" y="162">Singleton</text><text x="140" y="180">Factory Method</text><text x="140" y="198">Abstract Factory</text><text x="140" y="216">Builder</text><text x="140" y="234">Prototype</text><text x="400" y="162">Adapter</text><text x="400" y="180">Decorator</text><text x="400" y="198">Facade</text><text x="400" y="216">Proxy</text><text x="660" y="162">Strategy</text><text x="660" y="180">Observer</text><text x="660" y="198">Template Method</text><text x="660" y="216">Command</text><text x="660" y="234">Chain of Responsibility</text></g>
</svg>
<figcaption>Creational patterns answer "how is this built", structural patterns "how do these fit together" and behavioral patterns "who talks to whom".</figcaption>
</figure>

</div>

**A pattern is a description, not a library.** A library is ready code that we can call, but a pattern is only an idea that we write ourselves. A framework, such as Spring, is a large set of ready code that runs our application.

**It is more useful to recognize a pattern in a [framework](#9-where-they-already-are) than to add one.** Most of the patterns that a working developer meets were written by somebody else.

**The mistake to avoid is using a pattern only because it is a pattern.** Examples are an interface with one implementation, a factory that returns one type and a strategy that never changes. They look like patterns, but they give no benefit.

<div style="break-inside: avoid">

## 2. Singleton

A **Singleton** is a class that has only one instance for the whole application, and a global way to reach it. An instance is one object of a class.

For example, the application settings should exist only once, so every part of the application reads the same object.

**Why we need it.** Some things should exist only once.

The simple version creates the object when Java initializes the class, which happens the first time the class is used.

```java
public final class AppConfig {

    private static final AppConfig INSTANCE = new AppConfig();

    private AppConfig() { }

    public static AppConfig getInstance() {
        return INSTANCE;
    }
}
```

</div>

**This version is thread safe,** which means that many threads can use it at the same time without a problem. A thread is one path of execution in a program. Java initializes a class only once, before any thread can see the field.

However, the object is created as soon as the class is initialized, even if nothing ever calls `getInstance()`.

<div style="break-inside: avoid">

Creating the object only when we first ask for it needs more care. A lock allows only one thread at a time to run a block of code, and `synchronized` takes that lock.

```java
public final class AppConfig {

    private static volatile AppConfig instance;

    private AppConfig() { }

    public static AppConfig getInstance() {
        if (instance == null) {                      // no lock in the common case
            synchronized (AppConfig.class) {
                if (instance == null) {              // check again, holding the lock
                    instance = new AppConfig();
                }
            }
        }
        return instance;
    }
}
```

</div>

**The `volatile` keyword is required here.** It makes a change to the field visible to other threads in the correct order. Without it, a second thread can see the reference before the constructor has finished, and then use an object whose fields are still empty.

**This technique is called double-checked locking,** and a missing `volatile` is its classic bug.

<div style="break-inside: avoid">

**The enum version needs no lock and no `volatile`.** An enum is a type with a fixed list of objects, and this one has only `INSTANCE`. As in the simple version, the object is created when Java initializes the type.

```java
public enum AppConfig {
    INSTANCE;

    private String theme = "dark";

    public String getTheme() { return theme; }
}
```

</div>

**The enum version is thread safe and stays a single object after serialization.** Serialization means turning an object into bytes and reading it back. Reflection, which lets code inspect and create classes while it runs, cannot create a second instance either.

**Singleton is the most criticized pattern in the book.** It is global state, which is data that any code can reach. A class that uses it does not show that dependency in its constructor, and all the tests share the data that it holds.

**Spring gives one instance without this pattern.** A class marked `@Service` has one instance in each Spring container, and other classes still receive it through their constructors. So application code rarely needs to write a Singleton.

<div style="break-inside: avoid">

## 3. Factory Method

**Factory Method** is a pattern that moves the choice of which class to create out of the caller.

For example, a notification service sends a message, but a subclass decides which notification object to create.

**Why we need it.** With it, the caller can use a new kind of object without changing its own code.

```java
public abstract class NotificationService {

    protected abstract Notification create();     // the factory method

    public void notify(String message) {
        create().send(message);
    }
}

public class EmailNotificationService extends NotificationService {
    @Override
    protected Notification create() {
        return new EmailNotification();
    }
}
```

</div>

A subclass is a class that extends another class. `EmailNotificationService` creates an email, and an SMS (Short Message Service) version would create an SMS.

<div style="break-inside: avoid">

**A static factory method is used far more often.** It is a `static` method that returns an object. It is not the Gang of Four pattern, but people use the same name for it in conversation.

For example, a `rupees` method takes an amount and returns a `Money` object in Indian rupees.

```java
public static Money rupees(long amount) {
    return new Money(amount, Currency.getInstance("INR"));
}
```

</div>

**A static factory method is better than a constructor in three ways.** It has a name, so two methods with the same parameter types can both exist. It can return a cached object, which is one that was made earlier. It can also return a subtype.

When it returns a subtype, the caller depends only on the interface. `Integer.valueOf`, `List.of` and `Optional.of` are all static factory methods.

<div style="break-inside: avoid">

## 4. Abstract Factory

An **Abstract Factory** is a factory that creates a family of related objects, so that the objects match each other.

For example, a screen in the dark theme needs a dark button and a dark checkbox.

**Why we need it.** Some objects must be used together.

```java
public interface UiFactory {
    Button   createButton();
    Checkbox createCheckbox();
}

public class DarkUiFactory implements UiFactory {
    public Button   createButton()   { return new DarkButton(); }
    public Checkbox createCheckbox() { return new DarkCheckbox(); }
}
```

</div>

**The caller holds one `UiFactory`, so it gets objects from one family.** It cannot get a dark button next to a light checkbox from the same factory. That guarantee is the purpose of the pattern.

<div style="break-inside: avoid">

```text
Factory Method   → one product, chosen by a subclass
Abstract Factory → a family of products that must match
```

</div>

<div style="break-inside: avoid">

## 5. Builder

A **Builder** creates an object step by step. We use it when a constructor would need too many parameters.

For example, an `Employee` has a name, an email, a salary and a hiring date, and its builder sets them one at a time. The constructor of `Employee` is private.

**Why we need it.** A constructor with many parameters is hard to read and easy to call wrongly.

```java
public final class Employee {

    private final String name;
    private final String email;
    private final BigDecimal salary;
    private final LocalDate hiredOn;

    private Employee(Builder builder) {
        this.name    = builder.name;
        this.email   = builder.email;
        this.salary  = builder.salary;
        this.hiredOn = builder.hiredOn;
    }

    public static Builder builder() {
        return new Builder();
    }
}
```

</div>

<div style="break-inside: avoid">

The builder holds the default values and checks the input. Each of its methods returns `this`, so that we can chain the calls.

```java
public static final class Builder {

    private String name;
    private String email;
    private BigDecimal salary = BigDecimal.ZERO;
    private LocalDate hiredOn = LocalDate.now();

    public Builder name(String name)     { this.name = name; return this; }
    public Builder email(String email)   { this.email = email; return this; }
    public Builder salary(BigDecimal s)  { this.salary = s; return this; }

    public Employee build() {
        if (name == null || email == null) {
            throw new IllegalStateException("name and email are required");
        }
        return new Employee(this);
    }
}
```

</div>

<div style="break-inside: avoid">

The caller then names each value that it sets:

```java
Employee employee = Employee.builder()
        .name("Ravi")
        .email("ravi@example.com")
        .salary(new BigDecimal("75000"))
        .build();
```

</div>

<div style="break-inside: avoid">

**A Builder replaces the telescoping constructor,** which is a constructor that keeps getting more parameters.

For example, a call to such a constructor looks like this:

```java
new Employee("Ravi", "ravi@example.com", salary, hiredOn, null, null, true, false);
```

</div>

It is hard to know what each value in that call means. If we swap two arguments of the same type, the code still compiles.

**Validation belongs in `build()`, so an invalid `Employee` is never created.** If we check after the object is created, then there is a period of time in which an invalid object exists.

**Since Java 16, a record covers the simple cases.** A record is a short way to declare a class that holds data. It is immutable, which means that its fields cannot change, and its constructor can validate them. So a builder is most useful when there are many optional fields.

<div style="break-inside: avoid">

## 6. Prototype

**Prototype** means creating a new object by copying an existing one.

For example, a report template is copied from another template with a copy constructor, which is a constructor that takes an object of the same class.

**Why we need it.** It helps when creating an object from the beginning is expensive.

```java
public final class ReportTemplate {

    private final String title;
    private final List<Section> sections;

    public ReportTemplate(String title, List<Section> sections) {
        this.title = title;
        this.sections = sections;
    }

    public ReportTemplate(ReportTemplate other) {     // a copy constructor
        this.title = other.title;
        this.sections = new ArrayList<>(other.sections);
    }
}
```

</div>

**We should avoid `Cloneable`.** It is an interface with no methods, and `Object.clone` is `protected`, so other code usually cannot call it. Its default copy is shallow. A copy constructor or a static `copyOf` method does the same job in plain code.

<div style="break-inside: avoid">

A shallow copy shares the referenced objects with the original, but a deep copy has its own.

| Copy | What happens to a referenced list |
| --- | --- |
| Shallow | Both objects share the same list. A change shows in both |
| Deep | The copy gets its own list, and its own elements |

</div>

**The `ReportTemplate` copy is between the two.** It has a new list, but the list holds the same `Section` objects. That is correct when `Section` is immutable and wrong when it is not. This is the decision that the pattern requires from us.

**We use Prototype when creation is expensive and we need many similar objects.** Examples are a parsed template, a configured client and a prepared query.

<div style="break-inside: avoid">

## 7. Structural patterns

**Structural patterns** describe how objects fit together. These are four of them.

**Why we need them.** They let us connect or extend objects without rewriting them.

**Adapter** makes one interface look like another, so that two classes that were not designed to work together can do so.

For example, an old payment system expects the amount in paise, which are the small units of the Indian rupee. Our code has a `Money` object, so the adapter turns it into paise and calls the old system.

```java
public class LegacyPaymentAdapter implements PaymentClient {

    private final LegacyGateway legacy;

    public LegacyPaymentAdapter(LegacyGateway legacy) {
        this.legacy = legacy;
    }

    @Override
    public PaymentResult charge(Money amount) {
        int paise = amount.toPaise();                  // the old API's units
        return toResult(legacy.doPayment(paise));
    }
}
```

</div>

<div style="break-inside: avoid">

**Decorator** adds behavior by wrapping an object. We do not change its class, and we do not create a subclass.

For example, in the JDK (Java Development Kit), which has the standard Java classes, we wrap a file stream in an `InputStreamReader` and then in a `BufferedReader`.

```java
Reader reader = new BufferedReader(
                    new InputStreamReader(
                        new FileInputStream(file)));
```

</div>

**`BufferedReader` is the decorator here.** It receives a `Reader`, adds buffering and is still a `Reader`. `InputStreamReader` is an adapter, because it turns a stream of bytes into a reader of characters.

**Wrappers can be combined freely.** If we used subclasses instead, we would need a separate class for every combination of features.

<div style="break-inside: avoid">

**Facade** provides one simple method in front of a complicated part of the system.

For example, placing an order needs four services: inventory, payment, shipping and notifications.

```java
public class CheckoutFacade {

    public void placeOrder(Order order) {
        inventory.reserve(order);
        payment.charge(order);
        shipping.schedule(order);
        notifications.confirm(order);
    }
}
```

</div>

The caller learns one method instead of four services.

**Proxy** is an object that stands in front of another object and controls access to it.

For example, Spring's `@Transactional` works this way, because a proxy starts a database transaction, calls our method and then commits or rolls back. A transaction is a group of database changes that all succeed or all fail.

JPA (Java Persistence API), the Java standard for working with databases, also uses a proxy to load a related object only when we first use it, and then it runs the query.

<div style="break-inside: avoid">

| Pattern | It solves |
| --- | --- |
| Adapter | Two interfaces that do not match |
| Decorator | Adding behavior without subclassing |
| Facade | A subsystem that is hard to call |
| Proxy | Controlling access to an object |

</div>

**Adapter and Decorator both wrap an object, but for different reasons.** An adapter changes the interface. A decorator keeps the interface and adds behavior.

<div style="break-inside: avoid">

## 8. Behavioral patterns

**Behavioral patterns** describe how objects communicate.

**Why we need them.** They let us change who does the work without changing the code that asks for it.

**Strategy** lets us swap an algorithm, which is a method of calculation, while the program runs.

For example, shipping can be free or priced by weight.

```java
public interface ShippingCost {
    BigDecimal calculate(Order order);
}

ShippingCost free     = order -> BigDecimal.ZERO;
ShippingCost byWeight = order -> order.weight().multiply(RATE);
```

</div>

**Since Java 8, a strategy is usually a lambda,** which is a short method without a name. `Comparator` is a strategy that every Java developer already uses.

<div style="break-inside: avoid">

**Observer** tells many objects when one thing changes.

For example, when an order is placed, a listener reserves the stock.

```java
@Component
public class OrderPlacedListener {

    @EventListener
    public void on(OrderPlaced event) {
        inventory.reserve(event.orderId());
    }
}
```

</div>

**Spring's event publisher is this pattern.** The publisher does not know who is listening, so we can add a new listener without changing the publisher.

<div style="break-inside: avoid">

**Template Method** fixes the order of the steps and lets subclasses write some of the steps.

For example, every import job reads, validates and writes.

```java
public abstract class ImportJob {

    public final void run() {          // final: the order is not negotiable
        Data data = read();
        validate(data);
        write(data);
    }

    protected abstract Data read();
    protected abstract void write(Data data);

    protected void validate(Data data) { }    // optional hook
}
```

</div>

**Marking `run` as `final` is the important part.** Without it, a subclass could replace the order of the steps, which is what the parent class protects. A hook, such as `validate`, is a step that a subclass may override but does not have to.

<div style="break-inside: avoid">

**Command** turns a request into an object, so that we can put it in a queue, log it or undo it. A queue is a list of work that waits to be done.

For example, cancelling an order becomes a `CancelOrder` object. It holds the order id, and it cancels the order when `execute` is called.

```java
public interface Command {
    void execute();
}

public record CancelOrder(Long orderId, OrderService service) implements Command {
    public void execute() { service.cancel(orderId); }
}
```

</div>

**Code that puts tasks on a queue usually uses this pattern,** and `Runnable` is itself a command.

**Chain of Responsibility** passes a request along a line of handlers until one of them handles it. A handler is an object that can process a request.

For example, in a servlet filter chain, which processes web requests, each filter can stop the request or pass it on. It can also do some work before passing it on.

<div style="break-inside: avoid">

## 9. Where they already are

**Design patterns are already in the libraries** that the application uses, and a working developer meets most of them there.

For example, `Runtime.getRuntime()` in the JDK returns a single object.

**Why we need to know this.** Interviewers often ask for a real example of a pattern.

| Pattern | Already in |
| --- | --- |
| Singleton | Spring beans, `Runtime.getRuntime()` |
| Factory Method | `Collection.iterator()`. Static factory form: `Integer.valueOf`, `List.of`, `Optional.of` |
| Builder | `StringBuilder`, `HttpRequest.newBuilder`, `Stream.builder` |
| Prototype | Copy constructors, `List.copyOf` |
| Adapter | `Arrays.asList`, `InputStreamReader` |
| Decorator | `BufferedReader`, `Collections.unmodifiableList` |
| Facade | `JdbcTemplate`, `RestClient` |
| Proxy | `@Transactional`, JPA lazy loading, dynamic proxies |
| Strategy | `Comparator`, any functional interface |
| Observer | `ApplicationEventPublisher`, `PropertyChangeListener` |
| Template Method | `AbstractList`, `JdbcTemplate` |
| Chain of Responsibility | Servlet filters, the Spring Security filter chain |

</div>

A bean is an object that Spring creates and manages. A functional interface is an interface with one abstract method.

**The useful skill is naming the pattern in code that we did not write.** It explains why `BufferedReader` takes a `Reader` and why a `Comparator` is passed as an argument instead of subclassed.

**It also explains a common Spring problem.** `@Transactional` has no effect when a method calls another method of the same class, because that call does not go through the proxy.

<div style="break-inside: avoid">

## The pieces together

| Pattern | In one line |
| --- | --- |
| Singleton | One instance, reachable globally |
| Factory Method | A subclass decides which class to create |
| Abstract Factory | A family of products that must match |
| Builder | Step by step construction, validated at the end |
| Prototype | A new object copied from an existing one |
| Adapter | Makes one interface look like another |
| Decorator | Adds behavior by wrapping |
| Facade | One entry point over a subsystem |
| Proxy | Controls access to an object |
| Strategy | Swaps an algorithm at run time |
| Observer | Tells many objects when one changes |
| Template Method | A fixed sequence with steps left open |
| Command | A request as an object |
| Chain of Responsibility | Handlers in a line, until one acts |

</div>

For example, in an order service, `Order` is built with a builder, because it has four optional fields and must be valid when it is created. `ShippingCost` is a strategy, and we pass it as a lambda.

Placing an order publishes an event, and three listeners react to it, which is the Observer pattern. The payment provider is called through an adapter, so replacing the provider changes only one class.

We did not choose any of these because it is a pattern. Each one is the simple answer to a problem, and the name came afterwards.

As practice, we can open a class from a framework that we already use and name its pattern. `Comparator`, `BufferedReader` and `@Transactional` are three good places to start.
