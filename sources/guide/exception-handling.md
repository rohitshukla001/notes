# Exception Handling

An **exception** is an event that stops the normal flow of a program. The normal flow is the order in which the lines run when nothing goes wrong. Java signals the event by creating an exception object and throwing it.

**Exception handling** is how we catch that object and decide what happens next.

A reading order:

```text
What an exception is → try and catch → finally → The hierarchy
    → Checked and unchecked → throw and throws → Multiple catch
    → Custom exception → try-with-resources
```

<div style="break-inside: avoid">

## 1. What an exception is

An **exception** is the signal that Java throws when something goes wrong. If no code catches it, the thread stops at that line. A thread is one path of work, and these small programs have only one, so the whole program stops.

For example, we have an array of three numbers, and we ask for the number at index 5, which does not exist.

**Why we need it.** Without this signal, a program could continue with a wrong value and nobody would notice.

```java
public class Main {
    public static void main(String[] args) {
        int[] numbers = {1, 2, 3};

        System.out.println("Before");
        System.out.println(numbers[5]);
        System.out.println("After");
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
Before
Exception in thread "main" java.lang.ArrayIndexOutOfBoundsException:
        Index 5 out of bounds for length 3
        at Main.main(Main.java:6)
```

</div>

**`After` is never printed.** The program ends at the line that failed, so the lines below it do not run.

**The message tells us three things.** It says what went wrong, which value caused the problem and on which line it happened. This list of the method and line is called a stack trace.

<div style="break-inside: avoid">

## 2. try and catch

**`try`** wraps the code that might fail. **`catch`** says what to do when it does fail.

For example, we run the same bad line again, but this time we place it inside a `try` block.

**Why we need it.** We often know that one step can fail, and we want the program to continue afterwards.

```java
public class Main {
    public static void main(String[] args) {
        int[] numbers = {1, 2, 3};

        try {
            System.out.println(numbers[5]);
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.println("Caught: " + e.getMessage());
        }

        System.out.println("Program continues");
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
Caught: Index 5 out of bounds for length 3
Program continues
```

</div>

**The same line failed, but the program did not stop.** That is what `catch` is for. The method `getMessage()` returns the text that describes the problem.

<div style="break-inside: avoid">

## 3. finally

A **`finally` block** runs whether or not an exception was thrown. It is where we release something that we opened, such as a file or a database connection.

For example, we open a file, divide by zero and then close the file.

**Why we need it.** If a line fails, the lines after it in the `try` block are skipped, so a close call written there may never run.

```java
public class Main {
    public static void main(String[] args) {
        try {
            System.out.println("Opening the file");
            int result = 10 / 0;
            System.out.println(result);
        } catch (ArithmeticException e) {
            System.out.println("Caught: " + e.getMessage());
        } finally {
            System.out.println("Closing the file");
        }
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
Opening the file
Caught: / by zero
Closing the file
```

</div>

**The line that prints `result` never ran, but `finally` still did.** `finally` is skipped only in rare cases, when Java itself stops, for example after a call to `System.exit`.

<div style="break-inside: avoid">

The three blocks have separate jobs:

```text
try     → code that might fail
catch   → what to do when it does
finally → what to do either way
```

</div>

<div style="break-inside: avoid">

## 4. The exception hierarchy

The **exception hierarchy** is the tree of all the classes that can be thrown. All of them come from one class, `Throwable`, which splits into two branches called `Exception` and `Error`.

For example, a `catch` for `IndexOutOfBoundsException` also catches `ArrayIndexOutOfBoundsException`, because the second one is its child.

**Why we need it.** A `catch` for a parent class also catches all of its child classes.

<figure>
<svg viewBox="43 340 808 636" width="100%" font-family="Calibri, Carlito, Arial, sans-serif" font-size="12.5" text-anchor="middle">
  <path d="M397 380 V401 M206 423 V401 H589 V423 M206 459 V641 M206 499 H251 M206 547 H251 M206 594 H251 M206 641 H251 M589 459 V661 M589 499 H617 M589 661 H617 M645 517 V603 M645 556 H673 M645 603 H673 M349 659 V839 M349 697 H394 M349 745 H394 M349 792 H394 M349 839 H394 M439 857 V951 M439 896 H484 M439 951 H484" stroke="#5b6067" stroke-width="1" fill="none"/>
  <g fill="#2f5d8a"><rect x="335" y="344" width="124" height="36" rx="3"/><rect x="133" y="423" width="146" height="36" rx="3"/><rect x="527" y="423" width="123" height="36" rx="3"/><rect x="251" y="481" width="197" height="36" rx="3"/><rect x="251" y="529" width="197" height="36" rx="3"/><rect x="251" y="576" width="197" height="36" rx="3"/><rect x="251" y="623" width="197" height="36" rx="3"/><rect x="617" y="481" width="185" height="36" rx="3"/><rect x="673" y="538" width="163" height="36" rx="3"/><rect x="673" y="585" width="163" height="36" rx="3"/><rect x="617" y="643" width="185" height="36" rx="3"/><rect x="394" y="679" width="225" height="36" rx="3"/><rect x="394" y="727" width="225" height="36" rx="3"/><rect x="394" y="774" width="225" height="36" rx="3"/><rect x="394" y="821" width="225" height="36" rx="3"/><rect x="484" y="878" width="270" height="36" rx="3"/><rect x="484" y="933" width="270" height="36" rx="3"/></g>
  <g fill="#ffffff"><text x="397" y="366">Throwable</text><text x="206" y="445">Exception</text><text x="589" y="445">Error</text><text x="349" y="503">IOException</text><text x="349" y="551">SQLException</text><text x="349" y="598">ClassNotFoundException</text><text x="349" y="645">RuntimeException</text><text x="709" y="503">VirtualMachineError</text><text x="754" y="560">StackOverflowError</text><text x="754" y="607">OutOfMemoryError</text><text x="709" y="665">AssertionError</text><text x="506" y="701">ArithmeticException</text><text x="506" y="749">NullPointerException</text><text x="506" y="796">NumberFormatException</text><text x="506" y="843">IndexOutOfBoundsException</text><text x="619" y="900">ArrayIndexOutOfBoundsException</text><text x="619" y="955">StringIndexOutOfBoundsException</text></g>
</svg>
<figcaption>Everything under RuntimeException is unchecked. Everything else under Exception is checked.</figcaption>
</figure>

</div>

**The figure leaves out one level.** `NumberFormatException` is a child of `IllegalArgumentException`, which is a child of `RuntimeException`. So a `catch` for `IllegalArgumentException` also catches a `NumberFormatException`.

**`Error` and its child classes are unchecked too.** The compiler does not force us to handle them. The words [checked and unchecked](#5-checked-and-unchecked-exceptions) describe whether the compiler checks that we have dealt with a problem.

<div style="break-inside: avoid">

| Branch | Examples | Do we catch it |
| --- | --- | --- |
| `Error` | `OutOfMemoryError`, `StackOverflowError` | No. The program cannot recover |
| `RuntimeException` | `NullPointerException`, `IllegalArgumentException` | Sometimes. Usually it is a bug to fix |
| Other `Exception` | `IOException`, `SQLException` | Yes. The compiler forces us |

For the last row, the compiler accepts either a `catch` or a declaration on the method.

</div>

**An `Error` is a serious problem that we normally cannot repair.** Catching `OutOfMemoryError` rarely helps, because there may be no memory left to run the handler. A handler is the code inside the `catch` block.

**Our own code can still cause one.** For example, a method that calls itself forever ends with a `StackOverflowError`. In that case, we fix the code.

<div style="break-inside: avoid">

## 5. Checked and unchecked exceptions

A **checked exception** must be handled or [declared](#6-throw-and-throws), and the compiler refuses to build until we do one of these. An **unchecked exception** is anything under `RuntimeException`, and we are not forced to do anything. `Error` is also unchecked.

For example, reading a file can fail even in correct code, so `IOException` is checked. Calling a method on `null` is our own mistake.

**Why we need it.** The two kinds separate outside failures from mistakes in our code.

```java
import java.io.FileReader;
import java.io.IOException;

public class Main {

    // IOException is checked, so the method must declare it
    static void readFile() throws IOException {
        FileReader reader = new FileReader("data.txt");
        reader.close();
    }

    public static void main(String[] args) {
        try {
            readFile();
        } catch (IOException e) {
            System.out.println("Could not read the file");
        }

        // NullPointerException is unchecked, nothing is forced
        String text = null;
        try {
            System.out.println(text.length());
        } catch (NullPointerException e) {
            System.out.println("Text was null");
        }
    }
}
```

</div>

<div style="break-inside: avoid">

Output when `data.txt` does not exist:

```text
Could not read the file
Text was null
```

</div>

**To declare an exception, we add `throws` to the method.** The method `readFile` does this, so `main` must handle or declare the `IOException`, and here it handles it. To handle it means to catch it and do something useful.

<div style="break-inside: avoid">

| | Checked | Unchecked |
| --- | --- | --- |
| Parent | `Exception` | `RuntimeException` |
| Compiler | Forces handle or declare | Forces nothing |
| Cause | Something outside the program | Usually a bug in the code |
| Examples | `IOException`, `SQLException` | `NullPointerException`, `ArithmeticException` |

```text
Checked   → something outside us failed, plan for it
Unchecked → we made a mistake, fix the code
```

</div>

<div style="break-inside: avoid">

## 6. throw and throws

**`throw`** raises an exception now. **`throws`** is written on a method and declares what the method may throw, so that the caller knows. The caller is the code that calls the method.

For example, an age cannot be negative, so the method `setAge` throws an exception when it receives -5.

**Why we need it.** Our own methods must also report that something is wrong.

```java
public class Main {

    static void setAge(int age) {
        if (age < 0) {
            throw new IllegalArgumentException("Age cannot be negative");
        }
        System.out.println("Age set to " + age);
    }

    public static void main(String[] args) {
        setAge(25);

        try {
            setAge(-5);
        } catch (IllegalArgumentException e) {
            System.out.println("Caught: " + e.getMessage());
        }
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
Age set to 25
Caught: Age cannot be negative
```

</div>

**It is better to check the value and throw early.** Otherwise a bad value reaches the rest of the program and fails in a place where the cause is hard to see.

<div style="break-inside: avoid">

## 7. Catching more than one exception

**Multi-catch** means that one `catch` block handles several exception types, which we separate with `|`.

For example, the method `process` can fail on text that is not a number and also on division by zero.

**Why we need it.** Two different failures often need the same response, and we should not write the same code twice.

```java
public class Main {

    static void process(String value) {
        try {
            int number = Integer.parseInt(value);
            System.out.println(100 / number);
        } catch (NumberFormatException | ArithmeticException e) {
            System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }

    public static void main(String[] args) {
        process("20");
        process("abc");
        process("0");
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
5
NumberFormatException: For input string: "abc"
ArithmeticException: / by zero
```

</div>

<div style="break-inside: avoid">

**With separate `catch` blocks, the order matters.** A child class must come before its parent class. Here the parent comes first:

```java
try {
    readFile();
} catch (Exception e) {          // too broad, and it comes first
} catch (IOException e) {        // Error: already caught by Exception
}
```

</div>

**The compiler rejects this code.** `Exception` already catches every `IOException`, so nothing could ever reach the second block.

<div style="break-inside: avoid">

## 8. Custom exceptions

A **custom exception** is an exception class that we write ourselves. We extend `Exception` to make a checked one, or `RuntimeException` to make an unchecked one.

For example, a bank account refuses a withdrawal that is larger than the balance.

**Why we need it.** A clear class name tells the reader what went wrong in the terms of our business.

```java
class InsufficientFundsException extends RuntimeException {
    public InsufficientFundsException(String message) {
        super(message);
    }
}

class BankAccount {
    private double balance = 1000;

    void withdraw(double amount) {
        if (amount > balance) {
            throw new InsufficientFundsException(
                    "Balance is " + balance + ", cannot withdraw " + amount);
        }
        balance -= amount;
        System.out.println("Withdrew " + amount + ", balance is now " + balance);
    }
}
```

</div>

<div style="break-inside: avoid">

We use the two classes like this:

```java
public class Main {
    public static void main(String[] args) {
        BankAccount account = new BankAccount();

        account.withdraw(300);

        try {
            account.withdraw(5000);
        } catch (InsufficientFundsException e) {
            System.out.println("Caught: " + e.getMessage());
        }
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
Withdrew 300.0, balance is now 700.0
Caught: Balance is 700.0, cannot withdraw 5000.0
```

</div>

**The name says what went wrong at the point where we catch it.** `InsufficientFundsException` tells us more than `IllegalArgumentException`, and far more than a method that only returns `false`.

**The example uses `double` to stay short.** In real code, we store money as `BigDecimal`, because `double` cannot hold many decimal amounts exactly.

<div style="break-inside: avoid">

## 9. try-with-resources

The **try-with-resources** statement is a form of `try` that opens a resource inside round brackets. A resource is something that must be closed after use, such as a file reader. The class must implement the `AutoCloseable` interface.

For example, we open `data.txt`, read the first line and let Java close the reader for us.

**Why we need it.** It is easy to forget to close a resource, and open resources can run out.

```java
import java.io.BufferedReader;
import java.io.FileReader;
import java.io.IOException;

public class Main {
    public static void main(String[] args) {
        try (BufferedReader reader =
                 new BufferedReader(new FileReader("data.txt"))) {
            System.out.println(reader.readLine());
        } catch (IOException e) {
            System.out.println("Could not read the file");
        }
    }
}
```

</div>

<div style="break-inside: avoid">

Output when `data.txt` does not exist:

```text
Could not read the file
```

</div>

**Java closes the reader when the block ends.** This happens whether or not an exception was thrown.

<div style="break-inside: avoid">

**The older way needs much more code.** It uses `finally`, a `null` check and a second `try` around the call to `close`:

```java
BufferedReader reader = null;
try {
    reader = new BufferedReader(new FileReader("data.txt"));
    System.out.println(reader.readLine());
} catch (IOException e) {
    System.out.println("Could not read the file");
} finally {
    if (reader != null) {
        try {
            reader.close();
        } catch (IOException e) {
            // nothing useful to do here
        }
    }
}
```

</div>

Both versions do the same work, but we prefer the first one, because there is less to write and less to get wrong.

<div style="break-inside: avoid">

## Practical rules

**Practical rules** are habits that keep failures visible. Interviewers often ask for them after the syntax questions.

| Rule | Why |
| --- | --- |
| Never leave a `catch` block empty | The failure disappears and nobody finds out |
| Catch the specific type, not `Exception` | A broad catch hides errors we did not expect |
| Put a useful value in the message | "Balance is 700.0" says more than "invalid amount" |
| Do not use exceptions for normal flow | They are slow and they hide the real path |
| Pass an exception on if we cannot handle it | The caller may know what to do |
| Use try-with-resources for anything we open | It closes even when something fails |

</div>

<div style="break-inside: avoid">

**An empty `catch` block is the worst of these mistakes.** It is the easiest one to write and the hardest one to debug:

```java
try {
    saveOrder(order);
} catch (Exception e) {
    // the order was never saved and nothing says so
}
```

</div>

<div style="break-inside: avoid">

## The pieces together

| Idea | In one line |
| --- | --- |
| Checked | The compiler makes us handle it, because the environment can fail |
| Unchecked | A bug in the caller, so it should reach a log and not a `catch` |
| Catch what we can act on | Anything else belongs further up |
| `finally` and try-with-resources | Release happens on every path, including the thrown one |
| Never swallow | An empty `catch` turns a failure into a wrong answer |
| Custom exceptions | Carry the reason, so the caller does not parse a message |

</div>

To swallow an exception means to catch it and do nothing. To parse a message means to read its text in code in order to find the reason.

For example, in an order service, reading the payment file can throw a checked `IOException`, so the method declares it. A negative order total throws an unchecked `IllegalArgumentException`, because it is a bug in the caller.

A declined card throws our own `PaymentDeclinedException`, which carries the reason. The payment file is opened with try-with-resources, so it is closed whatever happens.

As practice, we can take one method from a real project and decide, for each thing that can fail, whether it is our bug or a failure outside our code.
