# String Coding Problems

Java interviews often include a short coding problem about strings. This document covers eight of them. Each one has an easy answer and a better answer, so we learn both, and we also learn to say why one is better.

<div style="break-inside: avoid">

## 1. Reverse a String

To **reverse a string** means to write its characters in the opposite order.

For example, `"hello"` becomes `"olleh"`. We do this first with a library class and then by hand.

**Why we need it.** Interviewers ask this question to see whether we can work with the characters by their positions.

**The one-line answer is a good first thing to say.** `StringBuilder` is a class for text that we can change, and it has a `reverse()` method.

```java
public class Main {
    public static void main(String[] args) {
        String s = "hello";
        System.out.println(new StringBuilder(s).reverse().toString());
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
olleh
```

</div>

**The interviewer usually wants the two-pointer swap.** A pointer here is a variable that holds a position in the string. We keep one at each end, swap the two characters and move both toward the middle. This answer shows how the reversal works, and it does not rely on the library.

<figure>
<svg viewBox="0 0 718 172" width="100%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle">
  <g font-size="10" fill="#5b6067"><text x="236" y="12">i</text><text x="484" y="12">j</text><text x="183" y="47">before</text><text x="183" y="127">after</text><text x="298" y="163">i</text><text x="422" y="163">j</text></g>
  <g fill="#2e7d4f"><rect x="208" y="21" width="56" height="44" rx="3"/><rect x="456" y="21" width="56" height="44" rx="3"/><rect x="270" y="101" width="56" height="44" rx="3"/><rect x="394" y="101" width="56" height="44" rx="3"/></g>
  <g fill="#4a7fb5"><rect x="270" y="21" width="56" height="44" rx="3"/><rect x="332" y="21" width="56" height="44" rx="3"/><rect x="394" y="21" width="56" height="44" rx="3"/><rect x="208" y="101" width="56" height="44" rx="3"/><rect x="332" y="101" width="56" height="44" rx="3"/><rect x="456" y="101" width="56" height="44" rx="3"/></g>
  <g font-size="14" fill="#ffffff"><text x="236" y="48">h</text><text x="298" y="48">e</text><text x="360" y="48">l</text><text x="422" y="48">l</text><text x="484" y="48">o</text><text x="236" y="128">o</text><text x="298" y="128">e</text><text x="360" y="128">l</text><text x="422" y="128">l</text><text x="484" y="128">h</text></g>
  <path d="M360 69 V90" stroke="#5b6067" stroke-width="1.4" fill="none"/>
  <path d="M360 98 L355 88 H365 Z" fill="#5b6067"/>
  <text x="370" y="86" font-size="10" fill="#5b6067" text-anchor="start">swap, then i++ and j--</text>
</svg>
<figcaption>The pointers move toward each other and stop when they meet. A string of odd length leaves its middle character in place, which is correct.</figcaption>
</figure>

<div style="break-inside: avoid">

```java
static String reverse(String s) {
    char[] c = s.toCharArray();
    int i = 0, j = c.length - 1;
    while (i < j) {
        char tmp = c[i];
        c[i++] = c[j];
        c[j--] = tmp;
    }
    return new String(c);
}
```

</div>

<div style="break-inside: avoid">

**A good follow-up question is what happens to an emoji.** A Java `char` is a 16-bit unit of the UTF-16 (Unicode Transformation Format) encoding. One code point, which is the number of one Unicode character, can need two such units. These two units are called a surrogate pair, and most emoji use one.

```java
String s = "ab😀";        // a, b, and one emoji
String library = new StringBuilder(s).reverse().toString();
String manual  = reverse(s);

System.out.println(library);
System.out.println(library.equals(manual));
System.out.println(s.codePointCount(0, s.length()));
System.out.println(manual.codePointCount(0, manual.length()));
```

</div>

<div style="break-inside: avoid">

Output:

```text
😀ba
false
3
4
```

</div>

**`StringBuilder.reverse()` keeps a surrogate pair together.** The manual swap puts the two halves of the emoji in the wrong order, so the result is broken. Java then counts four code points instead of three. Explaining this is usually worth more to the interviewer than the loop itself.

<div style="break-inside: avoid">

The interviewer may ask for the cost of each approach. `O(n)` means that the time or the memory grows in line with the length `n`. Recursion means that a method calls itself, and each call uses space on the call stack.

| Approach | Time | Space |
| --- | --- | --- |
| `StringBuilder.reverse()` | O(n) | O(n) |
| Two pointers on a `char[]` | O(n) | O(n) for the array |
| Recursion on a `char[]` | O(n) | O(n) stack, and it overflows on long input |

</div>

<div style="break-inside: avoid">

## 2. Reverse words in a String

To **reverse words in a string** means to change the order of the words in a sentence.

For example, `"the sky is blue"` becomes `"blue is sky the"`.

**Why we need it.** It tests whether we can split text into words and put them back together cleanly.

**Ask which reversal is meant first.** There are two meanings, and if we answer the wrong one, we waste the question:

```text
"the sky is blue"  →  "blue is sky the"    the word order
"the sky is blue"  →  "eht yks si eulb"    each word in place
```

</div>

<div style="break-inside: avoid">

The interviewer nearly always means the first one, which changes the word order. We remove the outer spaces, split the sentence into words and then add the words from last to first.

```java
public class Main {
    public static void main(String[] args) {
        String s = "  the   sky is blue  ";
        String[] words = s.trim().split("\\s+");

        StringBuilder out = new StringBuilder();
        for (int i = words.length - 1; i >= 0; i--) {
            out.append(words[i]);
            if (i > 0) out.append(' ');
        }
        System.out.println("[" + out + "]");
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
[blue is sky the]
```

</div>

<div style="break-inside: avoid">

**Interviewers check how we handle messy input.** The example has spaces at the start, at the end and between words on purpose, because interviewers add them after the first working answer. The text `\\s+` is a regular expression, which is a pattern for matching text. It matches one or more space characters.

| Detail | Why it matters |
| --- | --- |
| `trim()` before `split` | `" a b".split("\\s+")` returns an empty first element |
| `\\s+` not `" "` | Splitting on one space turns <code>"a&nbsp;&nbsp;b"</code> into three elements |
| Building with `StringBuilder` | Joining in a loop with `+` is O(n²) |

</div>

`O(n²)` means that the time grows with the square of the length, so long input becomes very slow.

<div style="break-inside: avoid">

**The library can do the same work.** We can show this version after we have written the manual one:

```java
String[] words = s.trim().split("\\s+");
Collections.reverse(Arrays.asList(words));
System.out.println(String.join(" ", words));
```

</div>

<div style="break-inside: avoid">

**For the second meaning, we reverse each word where it is.** The order of the words stays the same. We use a stream, which is a way to process a list of items one step after another.

```java
String flipped = Arrays.stream(s.trim().split("\\s+"))
        .map(w -> new StringBuilder(w).reverse().toString())
        .collect(Collectors.joining(" "));
System.out.println(flipped);
```

</div>

<div style="break-inside: avoid">

Output:

```text
eht yks si eulb
```

</div>

<div style="break-inside: avoid">

## 3. Check palindrome

A **palindrome** is text that reads the same forward and backward.

For example, we check `"racecar"`, `"hello"`, an empty string and a single letter, and only `"hello"` is not a palindrome.

**Why we need it.** This problem tests whether we can compare two positions and stop as soon as we know the answer.

**We should write the two-pointer version.** It uses no extra memory that grows with the input, and it stops at the first pair of characters that do not match.

```java
static boolean isPalindrome(String s) {
    int i = 0, j = s.length() - 1;
    while (i < j) {
        if (s.charAt(i) != s.charAt(j)) return false;
        i++;
        j--;
    }
    return true;
}

System.out.println(isPalindrome("racecar"));
System.out.println(isPalindrome("hello"));
System.out.println(isPalindrome(""));
System.out.println(isPalindrome("a"));
```

</div>

<div style="break-inside: avoid">

Output:

```text
true
false
true
true
```

</div>

An empty string and a single character are both palindromes. The loop gives that answer without any special code, because it never runs for them.

<div style="break-inside: avoid">

**The real question usually uses messy text.** We must ignore capital letters, spaces and punctuation. A simple way is to clean the text first. The pattern `[^A-Za-z0-9]` matches every character that is not an English letter or a digit.

```java
static boolean isCleanPalindrome(String s) {
    String clean = s.replaceAll("[^A-Za-z0-9]", "").toLowerCase();
    return isPalindrome(clean);
}

System.out.println(isCleanPalindrome("A man, a plan, a canal: Panama"));
System.out.println(isCleanPalindrome("race a car"));
```

</div>

<div style="break-inside: avoid">

Output:

```text
true
false
```

</div>

**Cleaning first costs a second pass and a new string.** A pass means reading the whole text once. The better answer does not make a copy. Instead, each pointer moves past any character that is not a letter or a digit, and then we compare. Explaining this is usually enough, without writing the code.

<div style="break-inside: avoid">

The reverse-and-compare version is a good one-line answer to mention:

```java
return s.equals(new StringBuilder(s).reverse().toString());
```

</div>

**The one-line version is easy to read, but it does the most work.** It always builds a whole new string, and it never stops early.

<div style="break-inside: avoid">

**A palindrome number is the same question without a string.** The number `121` reads the same both ways. Turning the number into text is the obvious answer. However, the expected answer works with the digits, and it reverses only half of them:

```java
static boolean isPalindrome(int x) {
    if (x < 0 || (x % 10 == 0 && x != 0)) return false;
    int rev = 0;
    while (x > rev) {
        rev = rev * 10 + x % 10;
        x /= 10;
    }
    return x == rev || x == rev / 10;
}

System.out.println(isPalindrome(121));
System.out.println(isPalindrome(1221));
System.out.println(isPalindrome(-121));
System.out.println(isPalindrome(10));
```

</div>

<div style="break-inside: avoid">

Output:

```text
true
true
false
false
```

</div>

The first check handles the special inputs, which are called edge cases. A negative number is never a palindrome because of the minus sign. A number that ends in zero, other than zero itself, would need a zero at the start to match.

**The loop stops when `x > rev` is no longer true.** At that point we have reversed half of the digits, so the reversed number cannot become too large for an `int`.

**A harder follow-up is the longest palindromic substring.** A substring is a part of a string whose characters are next to each other. The approach is called expand around the center. We treat every character, and every gap between two characters, as a possible middle, and we move outward while the characters match.

This takes O(n²) time and O(1) space, where `O(1)` means that the extra memory stays the same for any length. It is the expected answer, unless the interviewer asks for Manacher's algorithm by name. That algorithm solves the problem in O(n) time.

<div style="break-inside: avoid">

## 4. Count characters

To **count characters** means to find how many characters a string holds, or how often a character appears in it.

For example, for the word `"programming"`, we can count the length, or we can count how many times `g` appears.

**Why we need it.** The question is not clear on purpose, so we should ask what to count.

**The first meaning is the length of the string.**

```java
System.out.println("programming".length());
```

</div>

<div style="break-inside: avoid">

Output:

```text
11
```

</div>

<div style="break-inside: avoid">

**The second meaning is how many times one character appears.** The first version uses a stream, and the second uses a normal loop.

```java
String s = "programming";

long gs = s.chars().filter(c -> c == 'g').count();
System.out.println(gs);

int count = 0;
for (char c : s.toCharArray()) {
    if (c == 'g') count++;
}
System.out.println(count);
```

</div>

<div style="break-inside: avoid">

Output:

```text
2
2
```

</div>

<div style="break-inside: avoid">

**The third meaning is the number of code points, which is not always the length.** The string below holds the letters `a` and `b` and one emoji.

```java
String emoji = "ab😀";

System.out.println(emoji.length());
System.out.println(emoji.codePointCount(0, emoji.length()));
```

</div>

<div style="break-inside: avoid">

Output:

```text
4
3
```

</div>

**`length()` counts UTF-16 code units, not characters.** The first 65,536 code points are called the Basic Multilingual Plane, and each of them fits in one unit. Every code point outside it, which includes most emoji, takes two units. For plain English text the two numbers are the same, so this problem is often found only in production.

A code point is also not always what a person sees as one character, because some emoji are built from several code points.

<div style="break-inside: avoid">

| Question | Method |
| --- | --- |
| How long is it? | `length()` |
| How many code points? | `codePointCount(0, length())` |
| How many of this one? | `chars().filter(...).count()` |
| How many of each? | `merge` on a map, in a loop |

</div>

<div style="break-inside: avoid">

## 5. Count frequency of characters

The **frequency of a character** is the number of times it appears.

For example, in `"programming"`, the letter `r` appears twice and the letter `a` appears once.

**Why we need it.** Many string problems start by counting each character. We use a map, which stores a value for each key, so each character is a key and its count is the value.

```java
public class Main {
    public static void main(String[] args) {
        String s = "programming";
        Map<Character, Integer> freq = new TreeMap<>();

        for (char c : s.toCharArray()) {
            freq.merge(c, 1, Integer::sum);
        }
        System.out.println(freq);
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
{a=1, g=2, i=1, m=2, n=1, o=1, p=1, r=2}
```

</div>

**`merge` is a method worth remembering.** It replaces the longer `put(c, map.getOrDefault(c, 0) + 1)`. It stores 1 when the key is new, and it adds 1 to the old count when the key is already there.

**We chose a `TreeMap` so that the output has a fixed order.** A `TreeMap` sorts its keys. A `HashMap` gives the same counts, but we should not rely on its order. A `LinkedHashMap` keeps the order in which the keys were first added.

<div style="break-inside: avoid">

**When the set of characters is known and small, we can use an array.** Each letter gets its own position, so <code style="white-space: nowrap">c - 'a'</code> is 0 for `a` and 25 for `z`. This avoids boxing, which is the wrapping of a basic value in an object. It also avoids hashing, which is the calculation a `HashMap` uses to find a key.

```java
int[] counts = new int[26];
for (char c : s.toCharArray()) {
    counts[c - 'a']++;
}
System.out.println(counts['g' - 'a']);
```

</div>

<div style="break-inside: avoid">

Output:

```text
2
```

</div>

**An array of 26 works only for the lower-case English letters.** Any other character can throw an exception. An array made with `new int[128]`, indexed by the character itself, covers all of ASCII (American Standard Code for Information Interchange), which is the basic set of English letters, digits and symbols.

<div style="break-inside: avoid">

**The stream version is shorter but slower.** We should still know it, because interviewers ask for it by name. It groups equal characters and counts each group.

```java
Map<Character, Long> freq = s.chars()
        .mapToObj(c -> (char) c)
        .collect(Collectors.groupingBy(c -> c, TreeMap::new, Collectors.counting()));
```

</div>

Finding the [first non-repeating character](#6-find-the-first-non-repeating-character), finding [duplicate characters](#7-find-duplicate-characters-in-a-string) and checking [anagrams](#8-check-anagram) can all start from this counting step.

<div style="break-inside: avoid">

## 6. Find the first non-repeating character

A **non-repeating character** is one that appears exactly once in the string.

For example, in `"swiss"`, `s` appears three times, and `w` is the first character that appears once.

**Why we need it.** This problem tests whether we know which collections keep their order.

**The problem needs two passes.** We cannot decide anything about the first character until we have read the whole string. So the first pass counts the characters, and the second pass finds the answer.

```java
static Character firstUnique(String s) {
    Map<Character, Integer> freq = new LinkedHashMap<>();
    for (char c : s.toCharArray()) {
        freq.merge(c, 1, Integer::sum);
    }
    for (Map.Entry<Character, Integer> e : freq.entrySet()) {
        if (e.getValue() == 1) return e.getKey();
    }
    return null;
}

System.out.println(firstUnique("swiss"));
System.out.println(firstUnique("aabb"));
```

</div>

<div style="break-inside: avoid">

Output:

```text
w
null
```

</div>

**We need a `LinkedHashMap`, not a `HashMap`.** The second pass reads the map and not the string. It finds the first unique character only if the map keeps the order in which the keys were added. Using a `HashMap` here is the most common mistake in this problem.

<div style="break-inside: avoid">

**The array version avoids this mistake completely.** Its second pass reads the string, so the order is already correct.

```java
static int firstUniqueIndex(String s) {
    int[] counts = new int[256];
    for (char c : s.toCharArray()) counts[c]++;
    for (int i = 0; i < s.length(); i++) {
        if (counts[s.charAt(i)] == 1) return i;
    }
    return -1;
}

System.out.println(firstUniqueIndex("swiss"));
System.out.println(firstUniqueIndex("aabb"));
```

</div>

<div style="break-inside: avoid">

Output:

```text
1
-1
```

</div>

This method usually returns a position, and `-1` means that there is no answer. So we do not have to choose a special character to return.

An array of 256 covers only the first 256 `char` values. A larger value throws `ArrayIndexOutOfBoundsException`, so for text in any language we use the map version.

<div style="break-inside: avoid">

## 7. Find duplicate characters in a String

A **duplicate character** is one that appears more than once.

For example, in `"programming"`, the letters `r`, `m` and `g` appear twice.

**Why we need it.** This problem tests whether we know what a `Set` can tell us. A `Set` is a collection that never holds the same value twice.

**The one-pass version uses two sets.** One set holds the characters we have seen, and the other holds the duplicates.

```java
public class Main {
    public static void main(String[] args) {
        String s = "programming";
        Set<Character> seen = new HashSet<>();
        Set<Character> dupes = new LinkedHashSet<>();

        for (char c : s.toCharArray()) {
            if (!seen.add(c)) dupes.add(c);
        }
        System.out.println(dupes);
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
[r, m, g]
```

</div>

**`Set.add` returns `false` when the value is already in the set.** So we do not need to count anything. `dupes` is also a set, so a character that appears three times is still reported only once.

<div style="break-inside: avoid">

**When we also want the counts, we use the frequency map.** We then remove every character whose count is 1.

```java
Map<Character, Integer> freq = new TreeMap<>();
for (char c : s.toCharArray()) {
    freq.merge(c, 1, Integer::sum);
}
freq.entrySet().removeIf(e -> e.getValue() == 1);
System.out.println(freq);
```

</div>

<div style="break-inside: avoid">

Output:

```text
{g=2, m=2, r=2}
```

</div>

**Ask whether capital letters matter.** In `"Programming"`, `P` and `p` are different characters to Java. Whether they count as a duplicate depends on a rule that the question has not given yet.

<div style="break-inside: avoid">

## 8. Check anagram

Two strings are **anagrams** when one can be made by changing the order of the letters in the other.

For example, `"listen"` and `"silent"` use the same six letters, so they are anagrams.

**Why we need it.** This problem tests whether we can improve a simple answer.

**Sorting is the answer to give first, because it is clearly correct.** When the letters of both strings are sorted, two anagrams become equal.

```java
static boolean isAnagramBySorting(String a, String b) {
    if (a.length() != b.length()) return false;
    char[] x = a.toCharArray();
    char[] y = b.toCharArray();
    Arrays.sort(x);
    Arrays.sort(y);
    return Arrays.equals(x, y);
}
```

</div>

<div style="break-inside: avoid">

**Counting is the answer to write.** Sorting takes O(n log n) time, which grows a little faster than the length. Counting takes only O(n). We use one array, and we add 1 for each letter of the first string and subtract 1 for each letter of the second. Anagrams leave every count at zero.

```java
static boolean isAnagram(String a, String b) {
    if (a.length() != b.length()) return false;
    int[] counts = new int[26];
    for (int i = 0; i < a.length(); i++) {
        counts[a.charAt(i) - 'a']++;
        counts[b.charAt(i) - 'a']--;
    }
    for (int c : counts) {
        if (c != 0) return false;
    }
    return true;
}

System.out.println(isAnagram("listen", "silent"));
System.out.println(isAnagram("hello", "world"));
System.out.println(isAnagram("ab", "abc"));
```

</div>

<div style="break-inside: avoid">

Output:

```text
true
false
false
```

</div>

**The length check is needed for a correct answer, not for speed.** Without it, the loop fails with an exception when the second string is shorter. When the second string is longer, the loop ignores the extra letters, so `"ab"` and `"abc"` would pass.

<div style="break-inside: avoid">

| Detail | Decision |
| --- | --- |
| Different lengths | Never anagrams. Return early |
| Case | `"Listen"` and `"silent"` only match after lower-casing |
| Spaces and punctuation | Remove them first, if phrases are allowed |
| Beyond lower-case ASCII | `new int[26]` does not work. Use a map |

</div>

<div style="break-inside: avoid">

**The follow-up is grouping anagrams.** We sort the letters of each word, and the sorted text becomes the key of its group.

```java
String[] words = {"eat", "tea", "tan", "ate", "nat", "bat"};
Map<String, List<String>> groups = new TreeMap<>();

for (String w : words) {
    char[] c = w.toCharArray();
    Arrays.sort(c);
    groups.computeIfAbsent(new String(c), k -> new ArrayList<>()).add(w);
}
System.out.println(groups);
```

</div>

<div style="break-inside: avoid">

Output:

```text
{abt=[bat], aet=[eat, tea, ate], ant=[tan, nat]}
```

</div>

**`computeIfAbsent` makes the list for a key when there is none.** It then returns the list, so we can add the word to it. It is the usual method for grouping, just as `merge` is for counting.

<div style="break-inside: avoid">

## The pieces together

In this table, `n` is the length of the string. `k` is the number of different characters, and `m` is the length of one word. For grouping anagrams, `n` is the number of words.

| Problem | Best approach | Time | Space |
| --- | --- | --- | --- |
| Reverse a string | Two pointers on `char[]` | O(n) | O(n) |
| Reverse words | `trim`, `split("\\s+")`, build backward | O(n) | O(n) |
| Palindrome | Two pointers, no copy | O(n) | O(1) |
| Palindrome number | Reverse half the digits | O(log n) | O(1) |
| Count one character | Single pass | O(n) | O(1) |
| Count all characters | Map, or an array for a known alphabet | O(n) | O(k) |
| First non-repeating | Count, then read the string again | O(n) | O(k) |
| Duplicate characters | One pass, a seen set and a duplicate set | O(n) | O(k) |
| Anagram | One `int[26]`, up for one string and down for the other | O(n) | O(1) |
| Group anagrams | Sorted string as the map key | O(n·m log m) | O(n·m) |

</div>

For a palindrome number, `O(log n)` is about the number itself, because the work grows with its count of digits.

**Three methods cover most of the code, so we should know them by name.** They are `map.merge` for counting, `map.computeIfAbsent` for grouping, and `set.add`, which returns `false` when the value is already there.

<div style="break-inside: avoid">

**Four habits cover most of what the interviewer checks:**

**Say the library answer, and then write the manual one.** Knowing that `StringBuilder.reverse()` exists is not a weakness, and pretending that we do not know it wastes time.

**Ask about the input before writing.** Repeated spaces, empty strings, capital letters and non-ASCII characters lead to most follow-up questions. Asking first is faster than being corrected.

**Build strings with `StringBuilder` in any loop.** Joining with `+` inside a loop is O(n²), and interviewers often lower our score for it.

**Say the time and space cost without being asked.** One sentence at the end of each answer is enough.

For example, the interviewer asks for the first non-repeating character in `"swiss"`.

1. We first ask whether capital letters matter.
2. We count each character in a `LinkedHashMap`.
3. We read the map in order and return `w`.
4. We finish by saying that it takes O(n) time and O(k) space.

If we had used a `HashMap` there, the code could return the wrong character for some inputs, because the map would not keep the order of the string.

As practice, we can write each of the eight solutions without looking. Then we test each one with an empty string, repeated spaces and an emoji, and we explain every result.

</div>
