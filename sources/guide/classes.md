# Java Classes

We declare most Java classes with the keyword `class`, and we can write many types of classes with it. Enums and records use their own words, `enum` and `record`. Some types are language features, and some are patterns that we write ourselves. This document covers the types that developers meet most often.

The list is ordered by how often each type appears in real code and in interviews, with the most common first.

```text
1. Concrete       6. Static nested    11. Utility
2. Abstract       7. Inner            12. Generic
3. POJO           8. Anonymous        13. Local
4. Record         9. Singleton
5. Enum          10. Final
```

<div style="break-inside: avoid">

## 1. Concrete class

A **concrete class** is an ordinary class. Every method in it has a body, so we can create objects from it. An object is one instance of a class, with its own data.

For example, we have several cars, and each car has a brand and a speed. We write one `Car` class that describes what every car has and does, and then we create one object for each car.

**Why we need it.** A program works with many things of the same kind.

```java
class Car {
    private String brand;
    private int speed;

    Car(String brand, int speed) {
        this.brand = brand;
        this.speed = speed;
    }

    void drive() {
        System.out.println(brand + " is driving at " + speed);
    }
}

public class Main {
    public static void main(String[] args) {
        Car car = new Car("Toyota", 100);
        car.drive();
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
Toyota is driving at 100
```

</div>

**The concrete class is our default choice.** A class has fields, which hold the data, and methods, which are the actions. The constructor `Car(String brand, int speed)` sets the fields when the object is created. We write a concrete class unless we have a clear reason to use another type.

<div style="break-inside: avoid">

## 2. Abstract class

An **abstract class** is a class that we cannot create an object from directly. It holds the behavior that its subclasses share, and it declares the methods that each subclass must write. A subclass is a class that extends another class.

For example, a circle and a square both print their area in the same way, but each one calculates the area differently. So we write the printing code once in `Shape`, and each subclass writes its own `area()`.

**Why we need it.** Related classes often share some behavior, but each one has to do one part in its own way.

```java
abstract class Shape {
    abstract double area();

    void describe() {
        System.out.println("Area is " + area());
    }
}

class Circle extends Shape {
    private final double radius;

    Circle(double radius) {
        this.radius = radius;
    }

    @Override
    double area() {
        return 3.14 * radius * radius;
    }
}

public class Main {
    public static void main(String[] args) {
        Shape shape = new Circle(2);
        shape.describe();
    }
}
```

Output:

```text
Area is 12.56
```

</div>

**An abstract class exists to be extended.** The line `new Shape()` does not compile, because `Shape` is abstract. However, a variable of type `Shape` can hold a `Circle`, so `shape.describe()` calls the `area()` of the circle. An abstract method is a method that is declared without a body.

<div style="break-inside: avoid">

## 3. POJO class

A **POJO (Plain Old Java Object)** is a class that holds data and nothing else. It has private fields, a constructor with no arguments, getters and setters, and it does not depend on any framework. A getter is a method that reads a field, and a setter is a method that changes it.

For example, an employee has a name and a salary. We put both in one `Employee` object and pass that object around.

**Why we need it.** We often need to move data from one part of a program to another.

```java
class Employee {
    private String name;
    private double salary;

    public Employee() { }

    public Employee(String name, double salary) {
        this.name = name;
        this.salary = salary;
    }

    public String getName()  { return name; }
    public void setName(String name) { this.name = name; }

    public double getSalary() { return salary; }
    public void setSalary(double salary) { this.salary = salary; }
}
```

</div>

<div style="break-inside: avoid">

Using it:

```java
public class Main {
    public static void main(String[] args) {
        Employee employee = new Employee("Ravi", 50000);
        employee.setSalary(55000);

        System.out.println(employee.getName() + " earns " + employee.getSalary());
    }
}
```

Output:

```text
Ravi earns 55000.0
```

</div>

**Most frameworks expect POJOs.** A framework is a library that calls our code, such as Spring. Request bodies, database rows and messages are usually POJOs. The framework creates the object with the constructor that has no arguments, and then it reads or fills the fields.

<div style="break-inside: avoid">

## 4. Record class

A **record** is a short way to write a POJO whose data never changes. Java generates the constructor, the accessors, `equals`, `hashCode` and `toString` for us. Records arrived in Java 16.

For example, a plain data class for an employee needs a lot of code, although we only want to store a name and a salary. With a record, we write one line, and Java writes the rest.

**Why we need it.** Most data classes need the same constructor and methods again and again.

```java
record Employee(String name, double salary) { }

public class Main {
    public static void main(String[] args) {
        Employee employee = new Employee("Ravi", 50000);

        System.out.println(employee.name());
        System.out.println(employee);
        System.out.println(employee.equals(new Employee("Ravi", 50000)));
    }
}
```

Output:

```text
Ravi
Employee[name=Ravi, salary=50000.0]
true
```

</div>

**A record cannot change after it is created, so it has no setters.** The long POJO class became a single line. An accessor is a method that reads a value, and in a record it is `name()`, not `getName()`. Two records with the same values are equal, so `equals` returns `true` in the example.

So we choose between a POJO and a record by asking whether the data must change.

```text
POJO   → data that changes, setters included
Record → data that never changes
```

<div style="break-inside: avoid">

## 5. Enum class

An **enum** is a class with a fixed set of instances. Each constant in the list is an object, so an enum can have fields and methods like any other class.

For example, the status of a user can be only active, inactive or pending. If we store it as text, a spelling mistake such as `"ACTVE"` is accepted. With an enum, only the values in the list can be used.

**Why we need it.** Some values come from a short, fixed list, and any other value is a mistake.

```java
enum Status {
    ACTIVE("Working"),
    INACTIVE("Not working"),
    PENDING("Waiting for approval");

    private final String description;

    Status(String description) {
        this.description = description;
    }

    String getDescription() {
        return description;
    }
}

public class Main {
    public static void main(String[] args) {
        Status status = Status.PENDING;

        System.out.println(status);
        System.out.println(status.getDescription());

        for (Status value : Status.values()) {
            System.out.println(value + " = " + value.getDescription());
        }
    }
}
```

Output:

```text
PENDING
Waiting for approval
ACTIVE = Working
INACTIVE = Not working
PENDING = Waiting for approval
```

</div>

**An enum is safer than a set of `String` constants.** The compiler rejects a value that is not in the list, so we find the mistake before the program runs. Each constant passes its own description to the constructor, and `Status.values()` returns all the constants, so we can loop over them.

<div style="break-inside: avoid">

## Nested classes

A **nested class** is any class that is declared inside another class. There are four kinds: [static nested](#6-static-nested-class), [inner](#7-inner-class), [local](#13-local-class) and [anonymous](#8-anonymous-class).

<figure>
<svg viewBox="0 0 718 170" width="100%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle">
  <rect x="279" y="4" width="160" height="30" rx="3" fill="#2f5d8a"/>
  <text x="359" y="23" font-size="12" fill="#ffffff">Nested class</text>
  <path d="M359 34 V58 M89 58 H629 M89 58 V76 M269 58 V76 M449 58 V76 M629 58 V76" stroke="#8a9096" fill="none"/>
  <g fill="#2f5d8a">
    <rect x="9" y="76" width="160" height="30" rx="3"/>
    <rect x="189" y="76" width="160" height="30" rx="3"/>
    <rect x="369" y="76" width="160" height="30" rx="3"/>
    <rect x="549" y="76" width="160" height="30" rx="3"/>
  </g>
  <g font-size="12" fill="#ffffff">
    <text x="89" y="95">Static nested</text>
    <text x="269" y="95">Inner</text>
    <text x="449" y="95">Local</text>
    <text x="629" y="95">Anonymous</text>
  </g>
  <g font-size="11" fill="#5b6067">
    <text x="89" y="128">No link to an</text><text x="89" y="144">outer object</text>
    <text x="269" y="128">Tied to an</text><text x="269" y="144">outer object</text>
    <text x="449" y="128">Declared inside</text><text x="449" y="144">a method</text>
    <text x="629" y="128">No name, created</text><text x="629" y="144">and used once</text>
  </g>
</svg>
<figcaption>Static nested and inner classes are members of the outer class. Local and anonymous classes are declared inside a method.</figcaption>
</figure>

</div>

<div style="break-inside: avoid">

## 6. Static nested class

A **static nested class** is declared inside another class with the word `static`, and it has no link to an object of the outer class. So we can create it without creating an outer object first.

For example, the common use is a builder, which is a helper object that creates another object step by step. A pizza has a size and a cheese option, and with a builder we set only the values that we want. The other values keep their defaults.

**Why we need it.** A helper class often belongs to one outer class, but we need it before any outer object exists.

```java
class Pizza {
    private final String size;
    private final boolean cheese;

    private Pizza(Builder builder) {
        this.size = builder.size;
        this.cheese = builder.cheese;
    }

    static class Builder {
        private String size = "medium";
        private boolean cheese = false;

        Builder size(String size) {
            this.size = size;
            return this;
        }

        Builder cheese(boolean cheese) {
            this.cheese = cheese;
            return this;
        }

        Pizza build() {
            return new Pizza(this);
        }
    }

    @Override
    public String toString() {
        return size + " pizza, cheese: " + cheese;
    }
}
```

</div>

<div style="break-inside: avoid">

Using it:

```java
public class Main {
    public static void main(String[] args) {
        Pizza pizza = new Pizza.Builder()
                .size("large")
                .cheese(true)
                .build();

        System.out.println(pizza);
    }
}
```

Output:

```text
large pizza, cheese: true
```

</div>

**`static` lets us create the builder before any pizza exists.** The line `new Pizza.Builder()` needs no `Pizza` object. Each builder method returns `this`, so we can chain the calls. At the end, `build()` passes the builder to the private constructor of `Pizza`.

<div style="break-inside: avoid">

## 7. Inner class

An **inner class** is a nested class without the word `static`. Every inner object belongs to one object of the outer class, so it can read the private fields of that outer object.

For example, an engine belongs to one car, and it needs the brand of that car. As an inner class, `Engine` can read `brand` directly, and we do not have to pass it in.

**Why we need it.** Some objects make sense only as a part of another object.

```java
class Car {
    private String brand = "Toyota";

    class Engine {
        void start() {
            System.out.println("Starting the engine of " + brand);
        }
    }
}

public class Main {
    public static void main(String[] args) {
        Car car = new Car();
        Car.Engine engine = car.new Engine();

        engine.start();
    }
}
```

Output:

```text
Starting the engine of Toyota
```

</div>

**An inner object cannot exist without an outer object.** The syntax `car.new Engine()` shows this, because we create the engine from a car that already exists.

<div style="break-inside: avoid">

| | Static nested | Inner |
| --- | --- | --- |
| Declared | `static class` | `class` |
| Created with | `new Outer.Nested()` | `outer.new Inner()` |
| Outer object | Not needed | Required |
| Outer private fields | Static fields directly, other fields only through an outer object | Reachable |
| Memory | Independent | Keeps the outer object in memory |

</div>

**We prefer a static nested class.** An inner object keeps a reference to its outer object. So the outer object stays in memory as long as the inner object is in use. This is a common cause of memory leaks, which means memory that the program no longer needs but cannot free.

<div style="break-inside: avoid">

## 8. Anonymous class

An **anonymous class** is a class with no name. We declare it and create its only object in the same expression.

For example, we need one formal greeting, so we write the `Greeting` code at the point where we use it.

**Why we need it.** Sometimes we need an implementation of an interface in only one place, so a separate named class is not useful.

```java
interface Greeting {
    void greet();
}

public class Main {
    public static void main(String[] args) {
        Greeting formal = new Greeting() {
            @Override
            public void greet() {
                System.out.println("Good morning");
            }
        };

        // Since Java 8, a lambda does the same job in one line
        Greeting casual = () -> System.out.println("Hey");

        formal.greet();
        casual.greet();
    }
}
```

Output:

```text
Good morning
Hey
```

</div>

**A lambda can replace an anonymous class only when the interface has exactly one abstract method.** A lambda is a short way to write the body of that one method. For an interface with more abstract methods, or when we need state, we still use an anonymous class. State means fields that keep values between calls.

<div style="break-inside: avoid">

## 9. Singleton class

A **singleton** is a class that allows exactly one object. The constructor is private, and a static method returns that single object.

For example, an application has one set of settings. If two parts of the code create their own settings objects, one part can change the theme and the other part does not see the change. With a singleton, both parts use the same object.

**Why we need it.** Some things must exist only once, so that every part of the program sees the same values.

```java
class Settings {
    private static final Settings INSTANCE = new Settings();

    private String theme = "dark";

    private Settings() { }

    static Settings getInstance() {
        return INSTANCE;
    }

    String getTheme() {
        return theme;
    }
}

public class Main {
    public static void main(String[] args) {
        Settings a = Settings.getInstance();
        Settings b = Settings.getInstance();

        System.out.println(a.getTheme());
        System.out.println(a == b);
    }
}
```

Output:

```text
dark
true
```

</div>

**Both names point at the same object, so `a == b` is `true`.** The object is stored in a `static final` field, so it is created once. No other class can call `new Settings()`, because the constructor is private.

<div style="break-inside: avoid">

**An enum gives the same guarantee with less code.** It is also safe when many threads use it at the same time, and it stays a single object after serialization, without any extra work. A thread is one line of execution in a program. Serialization turns an object into bytes, so that we can save or send it.

```java
enum Settings {
    INSTANCE;

    private String theme = "dark";

    String getTheme() {
        return theme;
    }
}
```

</div>

<div style="break-inside: avoid">

## 10. Final class

A **final class** is a class that cannot be extended.

For example, a `Money` object promises that its amount never changes. A subclass could override `getAmount()` and return a different value each time. With `final`, the compiler does not allow any subclass.

**Why we need it.** A subclass could break a promise that the class makes, so we mark such a class `final`.

```java
final class Money {
    private final double amount;

    Money(double amount) {
        this.amount = amount;
    }

    double getAmount() {
        return amount;
    }
}

// class Rupee extends Money { }   // Error: cannot inherit from final Money
```

</div>

**`String`, `Integer` and `LocalDate` are all final.** `String` has to be final, because the whole language depends on the fact that a string never changes after it is created. A `private final` field can be set only once, so `amount` keeps its first value.

<div style="break-inside: avoid">

## 11. Utility class

A **utility class** is a class that holds only static methods. A static method belongs to the class itself, so we call it without creating an object. We never create an object of a utility class, so its constructor is private and the class is final.

For example, finding the square of a number needs no stored data. So we put such helper methods together in `MathUtils` and call `MathUtils.square(5)`.

**Why we need it.** Some helper methods need no stored data, so there is no reason to create an object for them.

```java
final class MathUtils {

    private MathUtils() { }      // nobody can create one

    static int square(int n) {
        return n * n;
    }

    static int max(int a, int b) {
        return a > b ? a : b;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(MathUtils.square(5));
        System.out.println(MathUtils.max(3, 9));
    }
}
```

Output:

```text
25
9
```

</div>

**The JDK (Java Development Kit) has many utility classes.** `Math`, `Collections` and `Arrays` all hold only static methods. The JDK is the set of tools and libraries that we use to write Java programs.

<div style="break-inside: avoid">

## 12. Generic class

A **generic class** is a class that works with many types, while the compiler still checks them. We give the type when we create the object.

For example, we need a box that holds a text in one place and a number in another. With `Box<T>`, one class does both.

**Why we need it.** Without generics, we would write one class for each type, or use `Object` and lose the type check.

```java
class Box<T> {
    private T item;

    void put(T item) {
        this.item = item;
    }

    T get() {
        return item;
    }
}

public class Main {
    public static void main(String[] args) {
        Box<String> stringBox = new Box<>();
        stringBox.put("Hello");
        System.out.println(stringBox.get());

        Box<Integer> intBox = new Box<>();
        intBox.put(42);
        System.out.println(intBox.get() + 1);
    }
}
```

Output:

```text
Hello
43
```

</div>

**Generics move type errors from run time to compile time.** Without generics, the field would be `Object`, and every read would need a cast that could fail while the program runs. A cast tells the compiler to treat a value as a certain type. The letter `T` stands for the type that we give, such as `String` or `Integer`.

<div style="break-inside: avoid">

## 13. Local class

A **local class** is a class that is declared inside a method, and it exists only there.

For example, a method adds the same prefix, such as `INFO`, to its messages. We declare a small `Labeller` class inside that method, so no other code can see it.

**Why we need it.** Some helper code is useful in one method only.

```java
public class Main {

    static void process(String prefix) {
        class Labeller {
            String label(String text) {
                return prefix + ": " + text;
            }
        }

        Labeller labeller = new Labeller();
        System.out.println(labeller.label("order created"));
    }

    public static void main(String[] args) {
        process("INFO");
    }
}
```

Output:

```text
INFO: order created
```

</div>

**A local class can read the variables of its method, but only if they never change after they are set.** Java calls such a variable effectively final. The local class is the rarest of the four nested kinds, and a lambda or a static nested class is usually easier to read.

<div style="break-inside: avoid">

## The types together

| Rank | Type | What it is | When we use it |
| --- | --- | --- | --- |
| 1 | Concrete | An ordinary class | The default |
| 2 | Abstract | Cannot be created, holds shared behavior | Several subclasses share code |
| 3 | POJO | Private fields with getters and setters | Data that changes |
| 4 | Record | An immutable data carrier | Data that does not change |
| 5 | Enum | A fixed set of instances | A closed list of values |
| 6 | Static nested | Inside a class, no outer link | Builders, helpers |
| 7 | Inner | Inside a class, tied to an instance | Needs the outer object's state |
| 8 | Anonymous | No name, created once | An implementation used only once |
| 9 | Singleton | Exactly one instance | Shared configuration or a cache |
| 10 | Final | Cannot be extended | Subclassing would break a promise |
| 11 | Utility | Only static methods | A group of stateless helpers |
| 12 | Generic | Works with many types | A container or a reusable algorithm |
| 13 | Local | Declared inside a method | Rare. Prefer a lambda |

</div>

For example, in an order service, `Order` and `Customer` are records, because they never change after they are created. `OrderStatus` is an enum. `OrderProcessor` is a concrete class, and its `Builder` is a static nested class.

`PriceCalculator` is a utility class with static methods. The database configuration is a singleton, and the cache is a generic class.

As practice, we can open a class from a real project and decide which of the thirteen types it is, and whether another type would be better for it.
