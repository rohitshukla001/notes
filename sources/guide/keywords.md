# Java Keywords

A **keyword** is a word that has a fixed meaning in Java. Java reserves about fifty such words. We cannot use a keyword as the name of a variable, method or class, because the compiler already gives it a meaning.

We use only a small number of them every day. We group those keywords by what they do, with the ones that we type most often first.

```text
Access and object behavior → Classes and inheritance → Control flow
    → Exception handling → Types and checks → Threads and storage
    → Organizing code
```

<div style="break-inside: avoid">

## 1. Access and object behavior

**Access and object behavior keywords** control who can see a member, and how the member belongs to the class. A member is a field or a method of a class.

For example, an employee's name can be read by anyone, but only the `Employee` class should touch the salary. So we make the name `public` and the salary `private`.

**Why we need them.** Some data must not be changed from outside.

| Keyword | What it does |
| --- | --- |
| `public` | Makes a member visible everywhere |
| `private` | Restricts a member to its own class |
| `protected` | Allows access within the package and subclasses |
| *(nothing)* | Restricts a member to the same package. Called package-private |
| `static` | Makes a member belong to the class rather than an object |
| `final` | Stops something from being changed |
| `new` | Creates an object |

</div>

A package is a group of related classes, and a subclass is a class that extends another class.

<div style="break-inside: avoid">

```java
class Employee {
    public String name;            // anyone can read this
    private double salary;         // only this class can touch it
    protected String department;   // this class, subclasses, same package

    static int count = 0;                  // one copy for all employees
    final String company = "TechCorp";     // cannot be reassigned

    Employee(String name, double salary) {
        this.name = name;
        this.salary = salary;
        count++;
    }

    public double getSalary() {
        return salary;
    }
}

public class Main {
    public static void main(String[] args) {
        Employee e1 = new Employee("Ravi", 50000);
        Employee e2 = new Employee("Amit", 60000);

        System.out.println(e1.name);
        System.out.println(e1.getSalary());
        System.out.println(Employee.count);
        System.out.println(e1.company);
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
Ravi
50000.0
2
TechCorp
```

</div>

**A `static` field has only one copy, which all objects share.** `count` is `static`, so both employees share it, and it reads 2. Every other field belongs to one object. So `e1` and `e2` each have their own name and salary.

<div style="break-inside: avoid">

**`final` has three uses, and each one stops a different change.** To reassign a variable means to give it a new value. To override a method means that a subclass writes its own version of it.

```text
final variable → cannot be reassigned
final method   → cannot be overridden
final class    → cannot be extended
```

</div>

<div style="break-inside: avoid">

## 2. Classes and inheritance

**Class and inheritance keywords** create a type and connect it to other types. **Inheritance** means that one class gets the fields and methods of another class.

For example, every person has a name and can sleep, but only some people work as developers. So we write the common parts once in `Person`, and `Developer` adds the parts that only a developer has.

**Why we need them.** Without them, we would write the same common parts again in every class.

| Keyword | What it does |
| --- | --- |
| `class` | Defines a blueprint for objects |
| `interface` | Defines a contract a class must follow |
| `abstract` | Defines a class that cannot be instantiated or a method without a body |
| `extends` | Inherits from a parent class |
| `implements` | Makes a class follow an interface |
| `super` | Refers to the parent class |
| `this` | Refers to the current object |

</div>

A blueprint is a plan from which objects are created. A contract is a list of methods that a class promises to write. To instantiate a class means to create an object from it.

<div style="break-inside: avoid">

First, we write the contract and the parent class:

```java
interface Workable {
    void work();
}

abstract class Person {
    protected String name;

    Person(String name) {
        this.name = name;
    }

    abstract void introduce();

    void sleep() {
        System.out.println(name + " is sleeping");
    }
}
```

</div>

<div style="break-inside: avoid">

Then we write the class that uses both of them:

```java
class Developer extends Person implements Workable {
    private String language;

    Developer(String name, String language) {
        super(name);          // calls the Person constructor
        this.language = language;
    }

    @Override
    void introduce() {
        System.out.println(name + " writes " + language);
    }

    @Override
    public void work() {
        System.out.println(name + " is writing code");
    }
}
```

</div>

<div style="break-inside: avoid">

The program that runs it:

```java
public class Main {
    public static void main(String[] args) {
        Developer dev = new Developer("Priya", "Java");

        dev.introduce();
        dev.work();
        dev.sleep();
    }
}
```

Output:

```text
Priya writes Java
Priya is writing code
Priya is sleeping
```

</div>

**With `extends`, a class gets methods that it did not write.** `Developer` never wrote `sleep()`. It came from `Person` through `extends`. The line `super(name)` calls the constructor of `Person`, and `this.language` means the field of the current object.

<div style="break-inside: avoid">

```text
      Workable (interface)
          ↑ implements
      Developer
          ↑ extends
       Person (abstract)
```

</div>

**A class can extend only one class, but it can implement many interfaces.** An abstract method, such as `introduce()`, has no body, so `Developer` must write it. The method `work()` comes from the interface, so `Developer` must write that method too.

<div style="break-inside: avoid">

## 3. Control flow

**Control flow keywords** decide which line of code runs next.

For example, we have a list of scores. We want to skip the low scores, stop at an excellent score, and print the others. So we need a loop and conditions.

**Why we need them.** Without them, a program runs every line once, from top to bottom.

| Keyword | What it does |
| --- | --- |
| `if`, `else` | Runs a block when a condition is true |
| `switch`, `case` | Chooses one branch from several values |
| `default` | Runs when no `case` matched |
| `for`, `while`, `do` | Repeats a block while a condition is true |
| `break` | Exits the loop or the `switch` |
| `continue` | Skips to the next turn of the loop |
| `return` | Exits the method, with a value if it has one |

</div>

<div style="break-inside: avoid">

```java
public class Main {
    public static void main(String[] args) {
        int[] scores = {45, 78, 92, 30, 65};

        for (int score : scores) {
            if (score < 40) {
                continue;                 // skip this one, keep looping
            }
            if (score > 90) {
                System.out.println(score + ": excellent");
                break;                    // stop the loop completely
            }
            System.out.println(score + ": pass");
        }

        int day = 3;
        switch (day) {
            case 1:
                System.out.println("Monday");
                break;
            case 3:
                System.out.println("Wednesday");
                break;
            default:
                System.out.println("Another day");
        }
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
45: pass
78: pass
92: excellent
Wednesday
```

</div>

**`break` ends the whole loop, but `continue` skips only one turn.** The loop never reaches 30 or 65, because `break` ended it at 92. The `continue` line would skip any score below 40 and move to the next score.

```text
continue → skip this turn
break    → leave the loop
return   → leave the method
```

**A missing `break` in a `switch` is a common bug.** Without it, the program does not stop at the end of the matched `case`. It continues into the next `case` and runs that code too.

<div style="break-inside: avoid">

## 4. Exception handling

**Exception handling keywords** deal with what goes wrong. An **exception** is a problem that happens while the program runs, such as a file that cannot be found.

For example, we read a file that does not exist. We put the reading code inside `try`, and we handle the problem inside `catch`, so the program can continue.

**Why we need them.** Without them, one problem can stop the whole program.

| Keyword | What it does |
| --- | --- |
| `try` | Wraps code that might throw an exception |
| `catch` | Handles an exception of a given type |
| `finally` | A block that always executes, thrown exception or not |
| `throw` | Manually throws an exception |
| `throws` | Declares exceptions a method may throw |

</div>

**`throw` raises an exception now, but `throws` only warns the caller.** We write `throw` inside a method, at the point where the problem happens. We write `throws` in the first line of the method, so the caller knows that an exception may come.

<div style="break-inside: avoid">

## 5. Types and checks

**Type and check keywords** name the kind of data that a variable holds, or check it.

For example, a count is a whole number, so we use `int`. A price has decimals, so we use `double`.

**Why we need them.** Java must know the type of every variable before the program runs, so the compiler can find a wrong value early.

| Keyword | What it does |
| --- | --- |
| `int` | Holds a whole number |
| `long` | Holds a larger whole number |
| `double` | Holds a decimal number |
| `boolean` | Holds `true` or `false` |
| `char` | Holds a single character |
| `void` | Indicates that a method returns no value |
| `instanceof` | Checks whether an object is an instance of a type |
| `enum` | Declares a fixed set of named values |

</div>

<div style="break-inside: avoid">

```java
enum Status {
    ACTIVE, INACTIVE, PENDING
}

public class Main {
    public static void main(String[] args) {
        int count = 10;
        long distance = 9876543210L;
        double price = 199.99;
        boolean active = true;
        char grade = 'A';

        System.out.println(count + " " + distance + " " + price
                + " " + active + " " + grade);

        Object value = "Hello";
        if (value instanceof String) {
            String text = (String) value;
            System.out.println("Length: " + text.length());
        }

        Status status = Status.PENDING;
        System.out.println(status);
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
10 9876543210 199.99 true A
Length: 5
PENDING
```

</div>

**A large `long` number needs the letter `L` at the end.** Without it, the compiler reads the number as an `int` and rejects it for being too large.

**`instanceof` checks the type before we cast.** A cast tells the compiler to treat a value as a certain type. `value` is declared as `Object`, so we first check that it really holds a `String`, and only then we use the methods of `String`.

<div style="break-inside: avoid">

## 6. Threads and storage

**Thread and storage keywords** control how threads share data and which data is saved. A **thread** is one line of execution in a program. These keywords appear less often in everyday code, but interviews ask about them.

For example, two threads add 1 to the same counter at the same moment, and one of the two updates is lost. With `synchronized`, only one thread can run that code at a time.

**Why we need them.** Threads share data, so we must control how they read and change it. We also need to mark the data that must not be saved.

| Keyword | What it does |
| --- | --- |
| `synchronized` | Marks a method or block as needing the object's lock |
| `volatile` | Forces every thread to read the field from main memory |
| `transient` | Prevents a field from being serialized |

</div>

A lock is something that only one thread can hold at a time. Main memory is the memory that all threads share. To serialize an object means to turn it into bytes, so that we can save or send it.

<div style="break-inside: avoid">

**`transient` is useful for data that we must not save.** A password is a common example, so we mark the field and it is left out of the saved bytes.

```java
private transient String password;      // skipped when the object is serialized
```

</div>

<div style="break-inside: avoid">

## 7. Organizing code

**Code organizing keywords** tell Java where a class lives and which other classes it uses.

For example, a payroll class lives in the package `com.example.payroll`, so it cannot be confused with a class in another package.

**Why we need them.** A large project has many classes, and two of them can have the same name.

| Keyword | What it does |
| --- | --- |
| `package` | Declares which package the file belongs to |
| `import` | Brings in a type from another package |

</div>

<div style="break-inside: avoid">

```java
package com.example.payroll;

import java.util.List;
import java.util.ArrayList;

public class Payroll {
    private List<String> employees = new ArrayList<>();
}
```

</div>

**`package` must be the first statement in the file.** It comes before any `import`. Types in `java.lang`, such as `String` and `System`, need no `import`.

<div style="break-inside: avoid">

## Words that are easy to confuse

Some words look alike but do different things. Interviews often ask for the difference.

| These look alike | What it does |
| --- | --- |
| `final` | Stops something from being changed |
| `finally` | Always runs after `try` |
| `finalize` | An old cleanup method. Deprecated, do not use it |
| `throw` | Manually throws an exception |
| `throws` | Declares exceptions a method may throw |
| `this` | Refers to the current object |
| `super` | Refers to the parent class |
| `break` | Exits the loop |
| `continue` | Skips one turn of the loop |
| `static` | Makes a member belong to the class |
| *(no keyword)* | Makes a member belong to the object |

</div>

Deprecated means that the method still exists, but we should not use it in new code.

**A `static` method cannot use `this`, because there is no object.** It can use other `static` members directly. To use a field or method that belongs to an object, it first needs a reference to that object.

**A `final` field must be given a value exactly once.** We do it either where the field is declared or in the constructor.

<div style="break-inside: avoid">

## The groups together

| Group | Keywords |
| --- | --- |
| Access and object behavior | `public`, `private`, `protected`, `static`, `final`, `new` |
| Classes and inheritance | `class`, `interface`, `abstract`, `extends`, `implements`, `super`, `this` |
| Control flow | `if`, `else`, `switch`, `case`, `default`, `for`, `while`, `do`, `break`, `continue`, `return` |
| Exception handling | `try`, `catch`, `finally`, `throw`, `throws` |
| Types and checks | `int`, `long`, `double`, `boolean`, `char`, `void`, `instanceof`, `enum` |
| Threads and storage | `synchronized`, `volatile`, `transient` |
| Organizing code | `package`, `import` |

</div>

Some words look like keywords but are not. `true`, `false` and `null` are literals, which means fixed values that we write directly in code. `var` is a reserved type name, and we can still use it as a variable name.

As practice, we can open any class from a real project and name the group of each keyword in it.
