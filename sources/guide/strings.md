# Strings

Every Java interview asks about `String`, and most of the questions come from one fact: a `String` cannot be changed after it is created. This document covers those questions. Each one gives the answer first, and then the proof.

<div style="break-inside: avoid">

## 1. What is String in Java?

**`String`** is a class in `java.lang` that holds a sequence of characters, such as a name or a sentence. It is not a primitive type. A primitive type is a basic type such as `int` or `char`, which holds only a value and has no methods.

For example, we store the name `"Rohit"`, and we want to know how many characters it has. Because `String` is a class, the name is an object, so we can call methods such as `length()` on it.

**Why we need it.** Programs work with text all the time.

```java
public class Main {
    public static void main(String[] args) {
        String name = "Rohit";

        System.out.println(name.length());
        System.out.println(name.getClass().getName());
        System.out.println(name instanceof Object);
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
5
java.lang.String
true
```

</div>

<div style="break-inside: avoid">

Three properties are important, and many of the questions about strings depend on them:

| Property | What it means |
| --- | --- |
| `final` class | Nothing can extend `String` |
| [Immutable](#2-what-is-string-immutability-and-why-is-string-immutable) | The characters never change after construction |
| [Pooled](#4-what-is-the-string-pool) | Identical literals share one object |

</div>

**`String` implements three important interfaces.** They are `CharSequence`, `Comparable<String>` and `Serializable`. An interface is a list of methods that a class promises to provide. `Comparable` is why a `String` works as a sorted key, for example in a `TreeMap`. We can also use a `String` in a `switch`, which the language supports since Java 7.

**`String` looks like a primitive, but it is not one.** The line `String s = "hello"` does not use the word `new`, but `s` still refers to an object. We can also join strings with `+`, although Java does not let us define operators for our own classes. Both features make strings easier to write, and `String` is still a class.

<div style="break-inside: avoid">

## 2. What is String immutability, and why is String immutable?

**String immutability** means that the value of a `String` cannot change after the object is created. So every method that appears to change a `String` returns a new `String` instead.

For example, we call `concat` and `toUpperCase` on `"hello"`, but the original string is still `"hello"` when we print it.

**Why we need it.** Many parts of a program can hold the same string, and they all expect it to stay the same.

```java
public class Main {
    public static void main(String[] args) {
        String s = "hello";

        s.concat(" world");
        s.toUpperCase();
        System.out.println(s);

        String t = s.concat(" world");
        System.out.println(t);
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
hello
hello world
```

</div>

**The first two calls create a new string, and we do not keep it.** So `s` is still `"hello"`. To keep a result, we have to assign it to a variable, as the line with `t` does. Forgetting this is a very common beginner mistake, and it is also the quickest way to show that a `String` never changes.

<div style="break-inside: avoid">

**Java makes `String` immutable for four reasons.** An interviewer usually expects them in this order.

| Reason | Detail |
| --- | --- |
| The pool needs it | Many variables share one object. If one could edit it, all would change |
| Security | A file path or URL (Uniform Resource Locator) checked by one method cannot be changed before another uses it |
| Thread safety | Nothing can change, so no synchronization is ever needed |
| Cached hash | The hash can never become wrong, so it is computed once and stored |

</div>

**Threads can safely share a string.** A thread is one line of execution in a program. Synchronization means making threads take turns, so that two threads do not change the same data at the same time. A string never changes, so its readers do not have to take turns.

**The stored hash makes `String` a good key for a `HashMap`.** A hash is a number that is calculated from the content, and a `HashMap` uses it to find a key. If a key could change after we put it in the map, its hash would change too, and the map could not find it again.

**The cost of immutability is many short-lived objects.** When we build a string in a loop, each step creates a new object, and the old ones have to be removed from memory later. This is why `StringBuilder` exists. A `StringBuilder` changes its own characters, so it does not create a new object at every step.

<div style="break-inside: avoid">

## 3. What are String literals?

A **literal** is a value that we write directly in the code. A `String` literal is written in double quotes, such as `"hello"`. Java places literals in the [String Pool](#4-what-is-the-string-pool), so identical literals share one object.

For example, we create `"hello"` in four ways, and then we check which variables point to the same object.

**Why we need it.** Programs repeat the same text many times, and one shared object saves memory.

```java
public class Main {
    public static void main(String[] args) {
        String a = "hello";
        String b = "hello";
        String c = "hel" + "lo";
        String d = new String("hello");

        System.out.println(a == b);
        System.out.println(a == c);
        System.out.println(a == d);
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
```

</div>

**`a == c` is `true` because of constant folding.** Both `"hel"` and `"lo"` are known at compile time, which is when the compiler reads the code. So the compiler joins them itself, and the result is the same literal `"hello"`. Nothing is joined while the program runs.

<div style="break-inside: avoid">

**A variable changes the answer.** If one half is a normal variable, Java joins the parts while the program runs, and that creates a new object.

```java
String part = "hel";
String e = part + "lo";     // built at run time, a new object
System.out.println(a == e); // false
```

</div>

<div style="break-inside: avoid">

**A `final` variable allows the folding again.** A `final` variable that is set to a literal is a compile-time constant, so the compiler can join the parts again.

```java
final String part = "hel";
String f = part + "lo";
System.out.println(a == f); // true
```

</div>

**This is why `==` is not reliable for strings.** The answer depends on how the value was created, and we often cannot see that from the line that compares the two strings.

<div style="break-inside: avoid">

## 4. What is the String Pool?

The **String Pool** is a cache of `String` objects that the JVM (Java Virtual Machine) keeps, so that identical literals are stored once and shared. The JVM is the program that runs Java code. A cache is a store of values that we keep so that we can use them again.

For example, three variables hold the text `"hello"`. Two of them use a literal, and the third one uses `new`, so it gets a separate object.

**Why we need it.** Strings are the most common objects in most programs, and many of them repeat.

</div>

<figure>
<svg viewBox="0 0 718 214" width="100%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle">
  <g font-size="11" font-weight="700" fill="#1f2328"><text x="84" y="14">Stack</text><text x="455" y="14">Heap</text></g>
  <rect x="230" y="21" width="450" height="190" rx="4" fill="#f7f8fa" stroke="#8a9096" stroke-dasharray="5 4"/>
  <rect x="255" y="46" width="250" height="90" rx="4" fill="#ffffff" stroke="#8a9096" stroke-dasharray="5 4"/>
  <text x="380" y="65" font-size="9" fill="#5b6067">String Pool</text>
  <g fill="#6b7280">
    <rect x="30" y="41" width="110" height="32" rx="3"/>
    <rect x="30" y="91" width="110" height="32" rx="3"/>
    <rect x="30" y="151" width="110" height="32" rx="3"/>
  </g>
  <rect x="275" y="76" width="210" height="40" rx="3" fill="#4a7fb5"/>
  <rect x="275" y="151" width="210" height="40" rx="3" fill="#2e7d4f"/>
  <path d="M140 57 H210 V107 H140 M210 96 H268 M140 167 H225 V171 H268" stroke="#5b6067" stroke-width="1.4" fill="none"/>
  <path d="M275 96 L265 91 V101 Z M275 171 L265 166 V176 Z" fill="#5b6067"/>
  <g font-size="10" fill="#ffffff">
    <text x="85" y="61">s1</text><text x="85" y="111">s2</text><text x="85" y="171">s3</text>
    <text x="380" y="100">"hello"</text><text x="380" y="175">"hello"</text>
  </g>
  <text x="380" y="204" font-size="9" fill="#5b6067">a separate object, from new String("hello")</text>
</svg>
<figcaption>Two literals with the same characters are one object. The same characters passed to <code>new</code> make a second object with equal content.</figcaption>
</figure>

**The stack holds the local variables, and the heap holds the objects.** The heap is the area of memory where Java creates objects. A variable such as `s1` holds a reference, which is a value that points to an object. So `s1` and `s2` point to the same `"hello"`, but `s3` points to a different object.

<div style="break-inside: avoid">

```java
String a = "hello";
String b = "hello";     // no new object created
String c = new String("hello");   // a new object, always
```

</div>

**`new String(...)` always creates a new object outside the pool.** So writing `new String("hello")` has little use in real code, apart from showing this difference in an interview. Other constructors are useful, for example `new String(bytes, StandardCharsets.UTF_8)`, which turns bytes into text.

<div style="break-inside: avoid">

## 5. Where is the String Pool located?

The **String Pool** is in the heap since Java 7. Before that, it was in PermGen (Permanent Generation), which was a separate memory area for class information.

For example, an application stores a very large number of different strings in the pool.

**Why we need it.** The location decides which error we get when the pool grows too large, and how we fix it.

| Java version | Pool location |
| --- | --- |
| 6 and earlier | PermGen, a fixed-size area outside the heap |
| 7 | Moved into the heap |
| 8 and later | Still the heap. PermGen itself was replaced by Metaspace |

</div>

**The pool moved because PermGen had a fixed size.** We set the size when the program started. An application that added many strings to the pool could fill PermGen and stop with `OutOfMemoryError: PermGen space`. To tune it, we had to guess the size before we ran the program.

The move had two important results.

**Unused strings in the pool are now removed like other objects.** Garbage collection is the process that frees the memory of objects that nothing uses. In the heap, a pooled string that nothing references can be collected normally. In PermGen, this happened only rarely, during a full collection.

**Running out of space is now a normal heap problem.** We get the usual `OutOfMemoryError: Java heap space`, and we use the usual tools to find the cause. There is no separate area with its own setting for the strings.

<div style="break-inside: avoid">

**The pool is a hash table, and we can set its size.** A hash table stores each value in a group called a bucket, and the hash of the value decides the bucket. This option sets the number of buckets.

```text
-XX:StringTableSize=60013
```

</div>

**Since Java 11, the table can grow by itself.** So the option sets only the starting size. The default is 65536 buckets in current versions, and most applications do not need to change it.

<div style="break-inside: avoid">

## 6. What is the difference between `==` and `equals()`?

**`==`** compares references, so it asks whether two variables point to the same object. **`equals()`** compares content, so it asks whether two strings hold the same characters.

For example, we compare a literal with another literal, and then with a string that was created with `new`.

**Why we need it.** Two different objects can hold the same text.

```java
public class Main {
    public static void main(String[] args) {
        String a = "hello";
        String b = "hello";
        String c = new String("hello");

        System.out.println(a == b);
        System.out.println(a == c);
        System.out.println(a.equals(c));
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
true
false
true
```

</div>

<div style="break-inside: avoid">

| | `==` | `equals()` |
| --- | --- | --- |
| Compares | The reference | The characters |
| Defined by | The language | `String`, overriding `Object` |
| `"hello"` and `"hello"` | `true`, the pool shares them | `true` |
| `"hello"` and `new String("hello")` | `false` | `true` |

</div>

**We always use `equals()` to compare strings.** `==` sometimes gives the right answer, and this makes the mistake hard to find. The code works in a test with literals, but it fails when the value comes from a file or a network call.

<div style="break-inside: avoid">

**We can put the literal on the left to avoid a `null` check.** `null` means that the variable points to no object, so we cannot call a method on it.

```java
if ("admin".equals(role)) { ... }     // safe when role is null
if (role.equals("admin")) { ... }     // NullPointerException when role is null
```

</div>

<div style="break-inside: avoid">

## 7. What is the difference between `trim()` and `strip()`?

**`trim()` and `strip()`** both remove whitespace from both ends of a string. Whitespace means characters such as spaces and tabs. `trim()` removes characters at or below `U+0020`. `strip()` removes the characters that Java's `Character.isWhitespace` method accepts.

For example, we clean one string with normal spaces and one string with the Unicode space `\u2000`.

**Why we need it.** Text from users often has extra spaces, and some of them are not the normal space.

```java
public class Main {
    public static void main(String[] args) {
        String ascii   = "  hello  ";
        String unicode = "\u2000hello\u2000";

        System.out.println("[" + ascii.trim()  + "]");
        System.out.println("[" + ascii.strip() + "]");
        System.out.println(unicode.trim().length());
        System.out.println(unicode.strip().length());
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
[hello]
[hello]
7
5
```

</div>

**The last two lines show the difference.** `trim()` left seven characters, because `U+2000` is above `U+0020`, so `trim()` does not remove it. `strip()` removed it from both ends and left five characters. Unicode is the standard that gives a number to every character, and `U+2000` is one of those numbers.

<div style="break-inside: avoid">

| | `trim()` | `strip()` |
| --- | --- | --- |
| Added in | Java 1.0 | Java 11 |
| Removes | Characters <= `U+0020` | Anything `Character.isWhitespace` accepts |
| Unicode aware | No | Yes |
| One-sided version | None | `stripLeading()`, `stripTrailing()` |

</div>

**We use `strip()` in new code.** `trim()` is older, and Java keeps it so that old code still works. If the text is ASCII (American Standard Code for Information Interchange), which is the basic set of English characters, we usually see the same result. So the difference often appears only when real user data arrives.

**`strip()` does not remove every kind of space.** A non-breaking space, `U+00A0`, is a space that keeps two words on the same line. `Character.isWhitespace` does not accept it, so `strip()` leaves it in the string.

<div style="break-inside: avoid">

`isBlank()` was added in Java 11 together with `strip()`. It answers a related question, whether a string has anything other than whitespace.

```java
"   ".isEmpty()   // false, it has three characters
"   ".isBlank()   // true, it is only whitespace
```

</div>

<div style="break-inside: avoid">

## 8. What does `equals()` do?

**`equals()`** returns `true` when the other object is a `String` with the same characters, in the same order and in the same case.

For example, we compare `"Hello"` with the same word, with a different case, with an extra space, with `null` and with a number. Only the same word gives `true`.

**Why we need it.** We need to check whether two pieces of text are the same.

</div>

<div style="break-inside: avoid">

```java
public class Main {
    public static void main(String[] args) {
        String a = "Hello";

        System.out.println(a.equals("Hello"));
        System.out.println(a.equals("hello"));
        System.out.println(a.equals("Hello "));
        System.out.println(a.equals(null));
        System.out.println(a.equals(42));
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
true
false
false
false
false
```

</div>

**`equals()` does the fast checks first.** If both references point to the same object, it returns `true` immediately. If the argument is not a `String`, or the length is different, it returns `false`. Only after these checks does it compare the characters.

**`equals()` does not throw an exception for a `null` argument.** It returns `false`. So `null` causes a problem only when the object on which we call the method is `null`.

**When we override `equals`, we also override `hashCode`.** `String` overrides both, and this makes it a safe `HashMap` key. Two equal objects must have the same hash. If a class overrides only one of the two methods, collections that use hashes do not work correctly with it.

<div style="break-inside: avoid">

## 9. What does `equalsIgnoreCase()` do?

**`equalsIgnoreCase()`** compares two strings in the same way as `equals()`, but it ignores the difference between capital and small letters.

For example, a role can be typed as `"admin"`, `"Admin"` or `"ADMIN"`, and we want to accept all three.

**Why we need it.** Users type the same word with different letter cases.

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("ADMIN".equals("admin"));
        System.out.println("ADMIN".equalsIgnoreCase("admin"));
        System.out.println("ADMIN".equalsIgnoreCase("Admin"));
        System.out.println("  admin".equalsIgnoreCase("admin"));
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
false
true
true
false
```

</div>

**It ignores case and nothing else.** Spaces, accents and length still count, and the fourth line shows this, because the two extra spaces make the result `false`.

**We prefer it to converting both sides to lower case.** `a.toLowerCase().equals(b.toLowerCase())` can create two new strings. It also depends on the locale, which is the language and country setting of the computer. With a Turkish locale, `I` becomes a dotless `ı`, so the comparison fails. `equalsIgnoreCase` avoids both problems.

<div style="break-inside: avoid">

## 10. What does `compareTo()` return?

**`compareTo()`** returns an `int` that shows the order of two strings. The number is negative when this string comes first, zero when both are equal, and positive when this string comes later.

For example, `"apple".compareTo("banana")` gives a negative number, because `"apple"` comes first.

**Why we need it.** `equals()` only says whether two strings are the same, but sorting needs to know which one comes first.

</div>

<div style="break-inside: avoid">

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("apple".compareTo("banana"));
        System.out.println("apple".compareTo("apple"));
        System.out.println("banana".compareTo("apple"));
        System.out.println("apple".compareTo("app"));
        System.out.println("Apple".compareTo("apple"));
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
-1
0
1
2
-32
```

</div>

**The number comes from a fixed calculation.** At the first position where the strings differ, it is the difference between the two characters. When one string is the start of the other, it is the difference between the two lengths.

<div style="break-inside: avoid">

| Comparison | Result | Why |
| --- | --- | --- |
| `"apple"` to `"banana"` | -1 | `'a'` is 97, `'b'` is 98 |
| `"apple"` to `"app"` | 2 | No difference found, so 5 minus 3 |
| `"Apple"` to `"apple"` | -32 | `'A'` is 65, `'a'` is 97 |

</div>

**Our code should depend only on the sign of the result.** We test whether it is `< 0`, `== 0` or `> 0`, and we do not test for an exact number. Other `Comparable` types do not promise any particular number.

**Capital letters come before small letters.** This is their order in the character set. So a list of names that looks unsorted is often sorted correctly, with all the capital names first.

`TreeSet`, `TreeMap` and `Collections.sort` use `compareTo` for strings. For `String`, it agrees with `equals`, which means that it returns zero only when `equals` returns `true`.

<div style="break-inside: avoid">

## 11. What does `compareToIgnoreCase()` do?

**`compareToIgnoreCase()`** orders two strings in the same way as `compareTo()`, but it ignores the letter case.

For example, we compare `"Apple"` with `"apple"`, and then `"apple"` with `"Banana"`.

**Why we need it.** People expect a sorted list to ignore capital letters.

</div>

<div style="break-inside: avoid">

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Apple".compareTo("apple"));
        System.out.println("Apple".compareToIgnoreCase("apple"));
        System.out.println("apple".compareToIgnoreCase("Banana"));
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
-32
0
-1
```

</div>

**The third line shows why this matters.** With `compareTo`, `"Banana"` comes before `"apple"`, because `'B'` is 66 and `'a'` is 97. When we ignore the case, `"apple"` comes first, which is the order that a person expects.

<div style="break-inside: avoid">

We can see the same difference when we sort a list:

```java
List<String> names = new ArrayList<>(List.of("banana", "Cherry", "apple"));

names.sort(String::compareTo);
System.out.println(names);

names.sort(String::compareToIgnoreCase);
System.out.println(names);
```

</div>

<div style="break-inside: avoid">

Output:

```text
[Cherry, apple, banana]
[apple, banana, Cherry]
```

</div>

**The first list looks wrong, but it is correct.** Every capital letter comes before every small letter, so `Cherry` is first. `String.CASE_INSENSITIVE_ORDER` is a ready-made comparator that ignores the case. A comparator is an object that decides the order of two values.

**This ordering does not agree with `equals`.** `"Apple".compareToIgnoreCase("apple")` is zero, but `equals` is `false`. So a `TreeSet` that uses this comparator treats the two strings as one entry, and it keeps only the first one.

<div style="break-inside: avoid">

## 12. `replace()` against `replaceAll()` and `replaceFirst()`

**`replace()`** works with plain text and replaces every match. `replaceAll()` and `replaceFirst()` take a regular expression, which is a pattern that describes what text to find.

For example, we have the version number `"1.4.2"`, and we want to replace the dots with dashes.

**Why we need it.** We often need to change one part of a text.

```java
public class Main {
    public static void main(String[] args) {
        String version = "1.4.2";

        System.out.println(version.replace(".", "-"));
        System.out.println(version.replaceAll(".", "-"));
        System.out.println(version.replaceFirst("\\.", "-"));
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
1-4-2
-----
1-4.2
```

</div>

**The second line is a common mistake.** In a regular expression, `.` means any character. So `replaceAll` replaced all five characters, not only the dots. In the third line, `"\\."` means a real dot, and only the first one is replaced.

<div style="break-inside: avoid">

| Method | Pattern is | Replaces |
| --- | --- | --- |
| `replace()` | Literal text | Every occurrence |
| `replaceAll()` | A regular expression | Every match |
| `replaceFirst()` | A regular expression | The first match only |

</div>

**The method names can confuse us.** `replace` sounds as if it replaces one match, but it replaces all of them. `replaceAll` sounds similar, but it reads its first argument as a pattern, so it behaves very differently.

**We use `replace()` unless we really need a pattern.** It searches for the exact text, so a special character in a regular expression, called a metacharacter, cannot surprise us. It also does not have to build a pattern first.

<div style="break-inside: avoid">

**The replacement text has special characters too.** In `replaceAll` and `replaceFirst`, `$1` means the text of the first group in the pattern, and `\` escapes the next character. So we pass text from outside the program through `Matcher.quoteReplacement`, which makes it plain text.

```java
"cost: 100".replace("100", "$5");         // cost: $5
"cost: 100".replaceAll("100", "$5");      // IndexOutOfBoundsException: No group 5
```

</div>

<div style="break-inside: avoid">

## 13. What is String interning?

**Interning** means asking for the pooled copy of a string. The `intern()` method adds the string to the pool, or it returns the pooled object if one with the same characters is already there.

For example, we create `b` with `new` and then call `intern()` on it, so we get the pooled `"hello"` object.

**Why we need it.** A program that reads data can create many separate objects with the same text.

```java
public class Main {
    public static void main(String[] args) {
        String a = "hello";
        String b = new String("hello");
        String c = b.intern();

        System.out.println(a == b);
        System.out.println(a == c);
        System.out.println(a.equals(b));
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
false
true
true
```

</div>

**`intern()` does not change `b`.** It returns the pooled object, which is the same object that `a` points to. So `a == c` is `true`, although `a == b` is `false`.

<div style="break-inside: avoid">

**Java interns literals automatically.** So `intern()` is useful only for strings that are created while the program runs, for example from a file, a request or a database column.

```java
String country = row.getString("country").intern();
```

</div>

**We rarely need to call it.** It can help when we read many rows and one column repeats very often, such as a country code. A million rows with thirty different codes can then hold a million references to thirty objects, and they do not need a million separate objects.

**The whole JVM shares one pool.** So interning affects the whole application, and this is the main reason to be careful.

<div style="break-inside: avoid">

Interning also has three costs:

| Cost | Detail |
| --- | --- |
| Time | Every call hashes the string and searches the pool |
| A shared table | Heavy use makes one large table that the whole application shares |
| Usually no benefit | For a value that rarely repeats, it only adds work |

</div>

**We measure before we use it.** Interning saves memory but uses processor time, so without measuring we may only make the program slower.

<div style="break-inside: avoid">

## The pieces together

| Question | The short answer |
| --- | --- |
| What is it | A final, immutable class in `java.lang` |
| Why immutable | Pool sharing, security, thread safety, cached hash |
| What is the pool | A cache so identical literals are one object |
| Where is the pool | The heap, since Java 7 |
| `==` or `equals` | `equals` for content, always |
| `trim` or `strip` | `strip`, unless the code must run before Java 11 |
| What `compareTo` returns | A number, but only its sign matters |
| `replace` or `replaceAll` | `replace` for text, `replaceAll` for a pattern |
| What interning is | Putting a run-time string into the pool, on purpose |

</div>

For example, we read a file with a million rows, and each row has a country code. If we create each code with `new String(...)` or by joining text, we get a million objects that hold perhaps thirty different values.

When we call `intern()` on that one column, the rows share the pooled objects. However, we still compare them with `equals`, because a later change might read this column from a different source.

As practice, we can use `equals` every time we compare strings. When a question asks about `==`, we first find out where each string came from. Many interview puzzles about strings depend on exactly this point.
