# Design Principles

A **design principle** is a default way of writing code, but it is not a strict rule. Each principle describes what usually goes wrong when we ignore it. However, each principle also causes its own problems when we apply it without thinking.

A reading order:

```text
SOLID → KISS → DRY → YAGNI → Composition over inheritance
    → Coupling and cohesion → Four more → When they conflict
```

<div style="break-inside: avoid">

## 1. SOLID

**SOLID** is a set of five principles for writing object-oriented code that is flexible and easy to maintain. Object-oriented code is organized into classes, which hold data and the methods that work on that data.

For example, a new payment type should not break the card payments that already work.

**Why we need it.** A change in one part of a program can easily break another part, and these principles reduce that risk.

<figure>
<svg viewBox="0 0 800 185" width="100%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle">
  <g fill="#2f5d8a"><rect x="58" y="4" width="44" height="40" rx="4"/><rect x="218" y="4" width="44" height="40" rx="4"/><rect x="378" y="4" width="44" height="40" rx="4"/><rect x="538" y="4" width="44" height="40" rx="4"/><rect x="698" y="4" width="44" height="40" rx="4"/></g>
  <g fill="#ffffff" font-size="19" font-weight="bold"><text x="80" y="31">S</text><text x="240" y="31">O</text><text x="400" y="31">L</text><text x="560" y="31">I</text><text x="720" y="31">D</text></g>
  <g fill="#1a1d21" font-size="14" font-weight="bold"><text x="80" y="66">Single</text><text x="80" y="83">Responsibility</text><text x="240" y="66">Open</text><text x="240" y="83">Closed</text><text x="400" y="66">Liskov</text><text x="400" y="83">Substitution</text><text x="560" y="66">Interface</text><text x="560" y="83">Segregation</text><text x="720" y="66">Dependency</text><text x="720" y="83">Inversion</text></g>
  <g fill="#5b6067" font-size="13"><text x="80" y="108">one reason</text><text x="80" y="124">to change</text><text x="240" y="108">extend without</text><text x="240" y="124">modifying</text><text x="400" y="108">a subtype must</text><text x="400" y="124">substitute</text><text x="560" y="108">small interfaces,</text><text x="560" y="124">not large ones</text><text x="720" y="108">depend on</text><text x="720" y="124">abstractions</text></g>
  <g fill="#5b6067" font-size="14"><text x="400" y="156">Single Responsibility and Open Closed are about where we put code.</text><text x="400" y="174">Liskov Substitution, Interface Segregation and Dependency Inversion are about dependencies between types.</text></g>
</svg>
</figure>

</div>

A dependency means that one piece of code uses another, so a change in one can affect the other. A type is a class or an interface.

<div style="break-inside: avoid">

### S, Single Responsibility Principle

The **Single Responsibility Principle (SRP)** says that a class should have one reason to change.

For example, the `Payslip` class calculates the salary, creates the PDF (Portable Document Format) file and saves the record.

**Why we need it.** When one class does several jobs, a change for one job can break the other jobs.

```java
// three reasons to change: the calculation, the format, the storage
class Payslip {
    BigDecimal calculateNet() { }
    String toPdf() { }
    void save() { }
}
```

</div>

**This class has three reasons to change.** A new tax rule, a new document layout and a new database each force us to edit the same class, and each edit can break the other two jobs.

**We split the class into three classes.** `PayslipCalculator` does the calculation, `PayslipRenderer` creates the document and `PayslipRepository` saves the record. Each change now affects only one class.

**The common mistake is to read the principle as "a class should do one thing".** That reading produces fifty classes with one method each. The unit is a *reason to change*, which usually means one group of people who ask for changes.

<div style="break-inside: avoid">

### O, Open Closed Principle

The **Open Closed Principle (OCP)** says that code should be open for extension and closed for modification. So we should be able to add a new case without editing code that already works.

For example, one method calculates the fee for each payment type, such as card and UPI (Unified Payments Interface), which is a payment system used in India.

**Why we need it.** Every edit to working code can break it.

```java
// every new payment type edits this method
BigDecimal fee(String type, BigDecimal amount) {
    if (type.equals("CARD")) return amount.multiply(new BigDecimal("0.02"));
    if (type.equals("UPI"))  return BigDecimal.ZERO;
    ...
}
```

</div>

<div style="break-inside: avoid">

Every new payment type forces us to edit this method. Instead, we can create an interface, which is a list of methods that a class must provide.

```java
// a new payment type is a new class
public interface PaymentMethod {
    BigDecimal fee(BigDecimal amount);
}
```

</div>

**A new payment type is now a new class.** The new class implements `PaymentMethod`, and we do not edit the classes that already work.

**The `switch` or `if` chain is not always wrong.** A `switch` is a statement that chooses one branch based on a value. It becomes a problem when the list of cases grows often, because every addition can break the cases that are already there.

<div style="break-inside: avoid">

### L, Liskov Substitution Principle

The **Liskov Substitution Principle (LSP)** says that a subtype must work anywhere its parent is expected. A subtype is a class that extends a parent class or implements an interface.

For example, `Square` extends `Rectangle` and overrides both setters. To override means to replace a method of the parent, and a setter is a method that sets a value.

**Why we need it.** Code that was written for the parent must still work when we pass it a subtype.

```java
class Rectangle {
    void setWidth(int w)  { this.width = w; }
    void setHeight(int h) { this.height = h; }
}

class Square extends Rectangle {
    @Override void setWidth(int w)  { this.width = w; this.height = w; }
    @Override void setHeight(int h) { this.width = h; this.height = h; }
}
```

</div>

<div style="break-inside: avoid">

The method below sets the width to 5 and the height to 4, so it expects an area of 20.

```java
void resize(Rectangle r) {
    r.setWidth(5);
    r.setHeight(4);
    assert r.area() == 20;      // fails for a Square
}
```

</div>

**The method fails for a `Square`.** The call `setHeight(4)` also changes the width to 4, so the area is 16 and not 20. Java checks an `assert` statement only when we start the program with the `-ea` option.

**A square is a rectangle in mathematics, but it is not a good subtype in code.** The setters of `Rectangle` guarantee that we can change one side without changing the other side, and `Square` cannot keep that guarantee.

**The JDK (Java Development Kit) has the same problem.** The JDK contains the standard Java classes. `Arrays.asList(...)` returns a `List` whose `add` method throws `UnsupportedOperationException`, so we cannot use it everywhere a `List` is expected.

**The `List` interface allows this, because `add` is an optional operation.** However, a caller cannot see this from the type, so the call fails only when the program runs.

**The warning sign is an overridden method that throws an exception, or that ignores its argument.** An argument is a value that we pass to a method.

<div style="break-inside: avoid">

### I, Interface Segregation Principle

The **Interface Segregation Principle (ISP)** says that no class should be forced to implement methods that it does not use.

For example, a robot can work, but it cannot eat, so it should not have to write an `eat` method.

**Why we need it.** A large interface forces some classes to write methods that make no sense for them.

```java
interface Worker {
    void work();
    void eat();
}

class Robot implements Worker {
    public void work() { }
    public void eat()  { throw new UnsupportedOperationException(); }
}
```

</div>

**We can split the interface into `Workable` and `Feedable`.** Each class then implements only what it can do. A class can implement many interfaces, so splitting an interface costs very little.

<div style="break-inside: avoid">

### D, Dependency Inversion Principle

The **Dependency Inversion Principle (DIP)** says that high-level code should depend on an abstraction, not on a detail. High-level code holds the business rules, and an abstraction is an interface or an abstract class.

For example, one `OrderService` creates its own email sender, so it can only send email. A second version receives the sender from outside, so it accepts any sender.

**Why we need it.** If a service creates its own tools, we cannot replace them without editing the service.

```java
// the service is tied to one implementation
class OrderService {
    private final SmtpEmailSender sender = new SmtpEmailSender();
}

// the service states what it needs
class OrderService {
    private final NotificationSender sender;

    OrderService(NotificationSender sender) {
        this.sender = sender;
    }
}
```

</div>

**The interface belongs to the caller, not to the class that implements it.** `OrderService` defines what it needs from a notification sender. The email, SMS (Short Message Service) and test implementations then follow that definition.

**Dependency injection and dependency inversion are not the same thing.** Dependency injection means that an object receives its dependencies from outside, and it is the mechanism. Dependency inversion is the principle. The two are often confused because Spring, a popular Java framework, does the injection for us.

<div style="break-inside: avoid">

## 2. KISS

**KISS (Keep It Simple, Stupid)** means that we keep code and design as simple as possible.

For example, we want to give a discount of ten percent, but someone builds a whole system for a requirement that nobody asked for.

**Why we need it.** Every extra class must be read, tested and maintained by someone.

```java
public interface DiscountStrategy {
    BigDecimal apply(BigDecimal amount);
}

public class DiscountEngine {

    private final Map<String, DiscountStrategy> strategies = new HashMap<>();

    public void register(String name, DiscountStrategy strategy) {
        strategies.put(name, strategy);
    }

    public BigDecimal apply(String name, BigDecimal amount) {
        return strategies.getOrDefault(name, a -> a).apply(amount);
    }
}
```

</div>

<div style="break-inside: avoid">

The same discount needs only one method:

```java
public BigDecimal applyDiscount(BigDecimal amount) {
    return amount.multiply(new BigDecimal("0.90"));
}
```

</div>

**The first version is not wrong.** However, it answers a question that nobody asked, and we must read, test and maintain it until somebody does ask.

**The test is whether the next person can change the code safely.** If someone needs an explanation before they can edit the code, then the code is too complicated, even if it is clever.

<div style="break-inside: avoid">

## 3. DRY

**DRY (Don't Repeat Yourself)** means that we avoid writing the same code or logic in more than one place.

For example, three places in the code know the tax rate, so when the rate changes, we have to change all three places.

**Why we need it.** When a rule is written in several places, we must change every copy, and it is easy to miss one.

```java
// three places that all know the tax rate
BigDecimal invoiceTotal = subtotal.multiply(new BigDecimal("1.18"));
BigDecimal quoteTotal   = subtotal.multiply(new BigDecimal("1.18"));
BigDecimal reportTotal  = subtotal.multiply(new BigDecimal("1.18"));
```

</div>

<div style="break-inside: avoid">

**DRY is about knowledge, not about text.** Two methods can look identical but still not be duplicates, because they change for different reasons. For example, an invoice total and a payroll total can have the same body:

```java
BigDecimal invoiceTotal(List<Line> lines) { /* same body */ }
BigDecimal payrollTotal(List<Line> lines) { /* same body */ }
```

</div>

**If we merge these two methods, both callers now depend on one method.** Later, invoices may need a rounding rule that payroll does not need. The shared method then gets one flag and then another, and it becomes harder to work with than two copies.

A flag is a parameter, usually `true` or `false`, that changes what a method does.

<div style="break-inside: avoid">

```text
Same text, different reason to change   → not duplication
Same knowledge, written twice           → duplication
```

</div>

**If code appears twice, it can be a coincidence.** When it appears a third time, we can see more clearly what the shared code should look like. A wrong shared method costs more to remove than duplicate code costs to keep.

<div style="break-inside: avoid">

## 4. YAGNI

**YAGNI (You Aren't Gonna Need It)** means that we do not build something until we actually need it.

For example, someone adds an interface in case we move to another database one day.

**Why we need it.** Code that we write for a future need must be maintained today, and the need may never arrive.

```java
// "in case we move off the database one day"
public interface EmployeeStore { }

public class JpaEmployeeStore implements EmployeeStore { }
```

</div>

**Six years later there is still only one implementation.** Everyone has read the interface and clicked through it to find the real code, but nobody has ever replaced the implementation.

**Code that we write on a guess is not free.** We must test, read and maintain it. It is also usually wrong when the requirement finally arrives, because we designed it without knowing the real need.

**The exception is anything that is expensive to change later,** such as the database, the shape of a public API (Application Programming Interface), the way we encrypt data and the boundary between two parts of a system. We think carefully about these decisions early.

An API is the set of operations that other code can call. YAGNI applies to code, but not to decisions that are hard to undo after other people depend on them.

<div style="break-inside: avoid">

## 5. Composition over inheritance

**Inheritance** means that one class extends another class and receives its methods. **Composition** means that a class holds another object in a field and uses it. A field is a variable that belongs to an object.

For example, we need a stack that stores history. The first version extends `Vector`, an old list class, so callers can also insert or remove items in the middle of the stack. The second version holds a `Deque`, a queue that we can use from both ends.

**Why we prefer composition.** Inheritance is the strongest [coupling](#6-coupling-and-cohesion) that Java offers. A subclass depends on how its parent is written, not only on what the parent says it does, and it also receives all the public methods of the parent.

</div>

<div style="break-inside: avoid">

```java
// every Vector method comes along, including the ones that break a stack
class HistoryStack<E> extends Vector<E> { }

// exactly four operations, and the implementation can change
final class HistoryStack<E> {
    private final Deque<E> items = new ArrayDeque<>();

    void push(E item)  { items.addLast(item); }
    E pop()            { return items.pollLast(); }
    E peek()           { return items.peekLast(); }
    boolean isEmpty()  { return items.isEmpty(); }
}
```

</div>

**The second version has exactly four operations,** and we can change its internal implementation without affecting any caller. The word `final` means that no class can extend it.

**We use inheritance only when three conditions are true.** The relationship is really "is a", the parent was designed to be extended, and the parent is our own code or does not change often. Otherwise we hold the object in a field.

<div style="break-inside: avoid">

## 6. Coupling and cohesion

**Coupling** and **cohesion** are two measures that tell us whether a design will be easy to change.

For example, if many classes read the fields of an `Order` directly, then renaming one field breaks all of them.

**Why we need them.** When coupling is high, one small change forces changes in many places.

| | Meaning | We want |
| --- | --- | --- |
| Coupling | How much one part depends on another | Low |
| Cohesion | How closely the members of one part belong together | High |

</div>

**A class is tightly coupled in three common cases.** It names a concrete class instead of an interface, it reads the fields of another object directly, or it depends on the order in which its methods are called.

**A class is cohesive when all its methods work on the same data.** A class named `Utils` usually is not cohesive, because it collects methods that have nothing to do with each other.

**Information hiding is how we keep coupling low.** No code outside a class can depend on a private field, and no code outside a package can depend on a package-private method. So we can change them freely later.

A package is a group of related classes. A package-private method has no access keyword, so only classes in the same package can call it.

<div style="break-inside: avoid">

## 7. Four more worth knowing

These are four smaller principles that interviewers often ask about.

| Principle | What it says |
| --- | --- |
| Law of Demeter | Talk to immediate neighbors only |
| Tell, Don't Ask | Tell an object what to do rather than asking for its state |
| Fail Fast | Reject bad input where it enters, not three layers in |
| POLA (Principle of Least Astonishment) | A method should do what its name suggests |

**Why we need them.** Each one prevents a common kind of bug. The state of an object is the data that it holds, and a neighbor is an object that our method can reach directly, such as a field or a parameter.

</div>

<div style="break-inside: avoid">

**Law of Demeter and Tell, Don't Ask are the same idea seen from two sides.**

For example, we add tax to an order when the customer is in India.

```java
// asking: the caller reaches through three objects and decides
if (order.getCustomer().getAddress().getCountry().equals("IN")) {
    total = total.multiply(new BigDecimal("1.18"));
}

// telling: the object that owns the data makes the decision
total = order.applyTax(total);
```

</div>

**The first version breaks when any class in that chain changes.** The second version makes the caller depend only on `Order`.

<div style="break-inside: avoid">

**Fail Fast stops a bad value before it reaches other code.**

For example, a constructor, which is the code that creates an object, rejects a negative amount.

```java
public Money(BigDecimal amount) {
    if (amount.signum() < 0) {
        throw new IllegalArgumentException("amount cannot be negative");
    }
    this.amount = amount;
}
```

</div>

**If nothing changes the amount later, no negative `Money` object can exist anywhere.** If we check at the point of use instead, then every method that uses the amount must check it, and we can easily forget one.

**Defensive programming means protecting code against bad input.** It is useful, but it is applied badly when it becomes a null check on every parameter of every method. We validate where the input enters the system, and then we trust the types inside it.

**POLA is the least discussed of these principles.**

For example, a method called `getUser` also creates a user when none exists. That is surprising, and every caller who did not read the method body now uses it wrongly.

<div style="break-inside: avoid">

## 8. When they conflict

A **conflict** happens when two principles ask us to do opposite things. This happens regularly, which is why the principles are defaults and not rules.

For example, DRY asks us to move repeated code into one method, but KISS asks us to keep the code easy to follow.

**Why we need to know this.** An interviewer often asks how we choose between two principles.

| Tension | How it shows |
| --- | --- |
| DRY against KISS | Removing duplication adds indirection, so we open three places to understand one behavior |
| YAGNI against Open Closed | One says do not build the extension point, the other says leave room for it |
| Single Responsibility against simplicity | Splitting too far gives fifty one-method classes and no obvious place to start reading |
| Fail Fast against tolerance | An input that a person typed is often better corrected than rejected |

</div>

Indirection means an extra step between the reader and the code that does the work. An extension point is a place where we can add new behavior without editing the existing code.

<div style="break-inside: avoid">

**We can resolve every conflict with the same two questions.** How likely is the change, and how expensive will it be to make later?

```text
Likely and expensive later  → build for it now
Unlikely or cheap later     → leave it simple
```

</div>

**An extension point for a change that will never happen is wasted work.** However, an extension point for a change that is certain to happen next quarter is cheap to build now and expensive to add later.

<div style="break-inside: avoid">

## The pieces together

| Principle | In one line |
| --- | --- |
| SRP | One reason to change |
| OCP | Extend without editing what already works |
| LSP | A subtype must work where its parent is expected |
| ISP | Small interfaces, not large ones |
| DIP | Depend on an abstraction, not on a detail |
| KISS | Keep code and design as simple as possible |
| DRY | One piece of knowledge in one place |
| YAGNI | Do not build something until it is actually needed |
| Composition over inheritance | Hold the object rather than extending it |
| Low coupling, high cohesion | Parts that can change separately |
| Law of Demeter | Talk to immediate neighbors only |
| Fail Fast | Reject bad input where it enters |

</div>

For example, in an order service, `Order` validates its own totals in its constructor, so no invalid order exists anywhere. The tax rate lives in one class, not in three.

`PaymentMethod` is an interface, so a new provider is a new class and not another branch in a `switch`. There is no `OrderStore` interface, because there is one database and no plan to change it.

The service receives a `NotificationSender` in its constructor, so it does not know whether it sends email.

As practice, we can take one class that is hard to change and name the principle that it breaks. Usually only one principle explains why it is hard to change.
