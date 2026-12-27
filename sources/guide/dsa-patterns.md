# DSA (Data Structures and Algorithms) Patterns: Part 1

## How to choose a pattern

We follow these steps before writing code.

1. **Look at the data.** It can be an array, a string, a linked list, a grid, a tree or a graph. We also check whether it is sorted, and whether the numbers can be negative.
2. **Look at the question.** We check what it asks for, such as a pair, a longest part, a count, every possible answer or the smallest cost.
3. **Look at the limits.** The size of the input tells us how slow our solution can be.
4. **Say the simple solution first.** Then we find the work that it repeats.
5. **Choose the pattern that removes the repeated work.** We explain the choice to the interviewer and then write the code.

If the interviewer does not give the limits, we ask for them.

| Input size n | Time that is usually fine | What we can use |
| --- | --- | --- |
| Up to 10 | O(n!) | Backtracking over every order |
| Up to 20 | O(2ⁿ) | Backtracking over every choice |
| Up to 5,000 | O(n²) | Two loops, or dynamic programming with two positions |
| Up to 10,00,000 | O(n) or O(n log n) | Sorting, hash map, two pointers, sliding window, stack, heap |
| Very large, such as 10⁹ | O(log n) or O(1) | Binary search or a formula |

<div style="break-before: page"></div>

## Words in the problem

This table is the quickest way to start. The words only suggest a pattern, so we still check the conditions given in that pattern's section.

| The problem says | Pattern to try |
| --- | --- |
| "have we seen", "how many times", "find the matching value" | [Hash map](#1-hash-map) |
| "sum between two positions", "how many subarrays add up to k" | [Prefix sum](#2-prefix-sum) |
| "pair in a sorted array", "from both ends", "in place" | [Two pointers](#3-two-pointers) |
| "longest" or "shortest" subarray or substring with a condition | [Sliding window](#4-sliding-window) |
| "cycle" or "middle" in a linked list | [Fast and slow pointers](#5-fast-and-slow-pointers) |
| "reverse the list", "reorder the nodes" | [Linked list reversal](#6-linked-list-reversal) |
| "matching brackets", "undo", "most recent first" | [Stack](#7-stack) |
| "next greater", "next smaller", "days until it gets warmer" | [Monotonic stack](#8-monotonic-stack) |
| "sorted", "first position that", "smallest value that works" | [Binary search](#9-binary-search) |
| "top k", "k-th largest", "k most frequent", "k smallest so far" | [Heap](#10-heap) |
| "meetings", "bookings", "start and end", "overlap" | [Intervals](#11-intervals) |

<div style="break-inside: avoid">

## 1. Hash map

A **hash map** stores keys with values, so we can find a key without searching the whole list.

<div class="question">

**Interview question: Two Sum**

Given an array `prices` with the item prices of a shop in Kanpur, and an amount `target`, return the indices of the two items whose prices add up to `target`. Return an empty array if there is no such pair.

**Input:** `prices = [8, 3, 11, 5]`, `target = 16`

**Output:** `[2, 3]`

**Constraints:**

- <code>2 &lt;= prices.length &lt;= 10<sup>5</sup></code>
- <code>1 &lt;= prices[i] &lt;= 10<sup>5</sup></code>
- <code>2 &lt;= target &lt;= 2 * 10<sup>5</sup></code>
- `prices` is not sorted.
- At most one pair exists, and the same item cannot be used twice.

</div>

For each price, we ask whether we have already seen 16 minus that price.

**Signals.** The problem asks us to find a value again and again, to count how many times something appears, to find repeated values, or to group items that share something. The data is usually not sorted. If we only need to know that a value exists, we use a hash set.

**Why we need it.** The simple solution compares every pair, which takes O(n²). A hash map remembers what we have seen, so one pass is enough and the time is O(n). The cost is extra memory.

```java
static int[] twoSum(int[] a, int target) {
    Map<Integer, Integer> seen = new HashMap<>();  // value -> index
    for (int i = 0; i < a.length; i++) {
        Integer j = seen.get(target - a[i]);
        if (j != null) {
            return new int[] {j, i};
        }
        seen.put(a[i], i);
    }
    return new int[0];
}
```

```go
func twoSum(a []int, target int) []int {
	seen := map[int]int{} // value -> index
	for i, x := range a {
		if j, ok := seen[target-x]; ok {
			return []int{j, i}
		}
		seen[x] = i
	}
	return []int{}
}
```

```python
def two_sum(a, target):
    seen = {}  # value -> index
    for i, x in enumerate(a):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return []
```

**It does not fit** when we need the keys in sorted order, or the nearest key to a value. A sorted map, such as Java's `TreeMap`, or a sorted array is better then.

</div>

<div style="break-inside: avoid">

## 2. Prefix sum

A **prefix sum** is the total of all numbers from the start of an array up to a position.

<div class="question">

**Interview question: Runs with a given total**

Given an array `orders` with the daily order count of a Chennai restaurant, and a number `k`, return how many runs of days in a row have a total of exactly `k`. A negative number means more returns than orders.

**Input:** `orders = [3, 4, -7, 7]`, `k = 7`

**Output:** `3`

**Constraints:**

- <code>1 &lt;= orders.length &lt;= 10<sup>5</sup></code>
- <code>-1000 &lt;= orders[i] &lt;= 1000</code>
- <code>-10<sup>8</sup> &lt;= k &lt;= 10<sup>8</sup></code>

</div>

**Signals.** The problem asks for the sum of a range many times, or for the number of subarrays with a given sum or a sum that divides by k.

**Why we need it.** Adding each range again takes a lot of repeated work. With prefix sums `p`, where `p[i]` is the total of the first `i` numbers and `p[0]` is 0, the sum from `l` to `r` is `p[r + 1] - p[l]`, so each question takes O(1).

To count the runs with sum k, we keep a hash map of the earlier prefix sums. A run ending here has sum k when an earlier prefix sum is `sum - k`.

```java
static long countSubarrays(int[] a, int k) {
    Map<Integer, Integer> seen = new HashMap<>();  // prefix sum -> times seen
    seen.put(0, 1);
    int sum = 0;
    long count = 0;
    for (int x : a) {
        sum += x;
        count += seen.getOrDefault(sum - k, 0);
        seen.merge(sum, 1, Integer::sum);
    }
    return count;
}
```

```go
func countSubarrays(a []int, k int) int {
	seen := map[int]int{0: 1} // prefix sum -> times seen
	sum, count := 0, 0
	for _, x := range a {
		sum += x
		count += seen[sum-k]
		seen[sum]++
	}
	return count
}
```

```python
def count_subarrays(a, k):
    seen = {0: 1}  # prefix sum -> times seen
    total = count = 0
    for x in a:
        total += x
        count += seen.get(total - k, 0)
        seen[total] = seen.get(total, 0) + 1
    return count
```

**It does not fit** when the array keeps changing between questions, because we must build the sums again.

</div>

<div style="break-inside: avoid">

## 3. Two pointers

**Two pointers** means keeping two positions in the data and moving them based on what we find.

<div class="question">

**Interview question: Two tickets in a sorted list**

Given an array `prices` of ticket prices sorted from low to high, and an amount `target`, return the indices of two tickets whose prices add up to `target`. Return an empty array if there is no such pair.

**Input:** `prices = [2, 4, 7, 11, 15]`, `target = 15`

**Output:** `[1, 3]`

**Constraints:**

- <code>2 &lt;= prices.length &lt;= 10<sup>5</sup></code>
- <code>1 &lt;= prices[i] &lt;= 10<sup>5</sup></code>
- <code>2 &lt;= target &lt;= 2 * 10<sup>5</sup></code>
- `prices` is sorted from low to high.
- At most one pair exists, and the same ticket cannot be used twice.
- Use <code>O(1)</code> extra memory.

</div>

We start with the smallest and the largest price, 2 + 15 = 17. It is too big, so the right pointer moves left and we get 2 + 11 = 13. It is too small, so the left pointer moves right and we get 4 + 11 = 15.

**Signals.** The array is sorted, or we may sort it. The problem asks for a pair or a group of three, compares both ends, or asks us to remove or move values in place.

**Why we need it.** If the total is too small, only moving the left pointer can make it bigger. If it is too big, only moving the right pointer can make it smaller. So one pass is enough, with O(n) time and no extra memory.

```java
static int[] pairInSorted(int[] a, int target) {
    int left = 0, right = a.length - 1;
    while (left < right) {
        int sum = a[left] + a[right];
        if (sum == target) {
            return new int[] {left, right};
        }
        if (sum < target) {
            left++;
        } else {
            right--;
        }
    }
    return new int[0];
}
```

```go
func pairInSorted(a []int, target int) []int {
	left, right := 0, len(a)-1
	for left < right {
		sum := a[left] + a[right]
		if sum == target {
			return []int{left, right}
		}
		if sum < target {
			left++
		} else {
			right--
		}
	}
	return []int{}
}
```

```python
def pair_in_sorted(a, target):
    left, right = 0, len(a) - 1
    while left < right:
        total = a[left] + a[right]
        if total == target:
            return [left, right]
        if total < target:
            left += 1
        else:
            right -= 1
    return []
```

**It does not fit** when the array is not sorted and we must return the original positions. Sorting loses them, so we use a hash map.

</div>

<div style="break-inside: avoid">

## 4. Sliding window

A **sliding window** is a continuous part of an array or string whose start and end move only forward.

<div class="question">

**Interview question: Longest run within a budget**

Given an array `expenses` with our daily expenses in rupees, and a budget `limit`, return the length of the longest run of days in a row whose total is at most `limit`.

**Input:** `expenses = [4, 2, 1, 1, 3]`, `limit = 5`

**Output:** `3`

**Constraints:**

- <code>1 &lt;= expenses.length &lt;= 10<sup>5</sup></code>
- <code>1 &lt;= expenses[i] &lt;= 10<sup>4</sup></code>
- <code>0 &lt;= limit &lt;= 10<sup>9</sup></code>

</div>

**Signals.** The problem asks for the longest, shortest or best continuous part that follows a rule. The words "subarray" or "substring" appear together with "at most", "at least", "no repeating" or "of size k".

**Why we need it.** Checking every part takes O(n²) or more. With a window, we add the new item at the right and remove items from the left until the rule is true again. Each item enters once and leaves once, so the time is O(n).

```java
static int longestWithin(int[] a, int limit) {  // all numbers are positive
    int left = 0, sum = 0, best = 0;
    for (int right = 0; right < a.length; right++) {
        sum += a[right];  // grow the window
        while (sum > limit) {
            sum -= a[left++];  // shrink it until it is valid
        }
        best = Math.max(best, right - left + 1);
    }
    return best;
}
```

```go
func longestWithin(a []int, limit int) int { // all numbers are positive
	left, sum, best := 0, 0, 0
	for right, x := range a {
		sum += x          // grow the window
		for sum > limit { // shrink it until it is valid
			sum -= a[left]
			left++
		}
		best = max(best, right-left+1)
	}
	return best
}
```

```python
def longest_within(a, limit):  # all numbers are positive
    left = total = best = 0
    for right, x in enumerate(a):
        total += x  # grow the window
        while total > limit:  # shrink it until it is valid
            total -= a[left]
            left += 1
        best = max(best, right - left + 1)
    return best
```

**It does not fit** when the numbers can be negative, because a bigger window can then have a smaller sum. Prefix sums with a hash map help only when we need an exact total. For "at most" or "at least" with negative numbers, we need a harder method, such as prefix sums with a monotonic queue. It also does not fit when the chosen items need not be next to each other.

</div>

<div style="break-inside: avoid">

## 5. Fast and slow pointers

**Fast and slow pointers** are two pointers on the same list, where one moves one step and the other moves two steps.

<div class="question">

**Interview question: Loop in a metro line**

A metro line is stored as a linked list of stations. Given the head of the list, return `true` if the line goes round in a loop, and `false` otherwise.

**Input:** `stations = ["A", "B", "C", "D"]`, `loops_back_to = 1`, so the station after D is B. Our function receives only the head.

**Output:** `true`

**Constraints:**

- <code>0 &lt;= stations.length &lt;= 10<sup>4</sup></code>
- Use <code>O(1)</code> extra memory.

</div>

**Signals.** The problem has a linked list and asks about a cycle, the middle node or the place where a cycle starts. It also appears when a number is changed by the same rule again and again, and we must find whether the values repeat.

**Why we need it.** A hash set of visited nodes also works, but it takes O(n) memory. With two speeds, the fast pointer meets the slow one inside a loop, using O(1) memory. When there is no loop, the fast pointer reaches the end, and the slow one is then at the middle.

```java
static class Node {
    String value;
    Node next;
    Node(String value) {
        this.value = value;
    }
}

static boolean hasCycle(Node head) {
    Node slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;  // one step
        fast = fast.next.next;  // two steps
        if (slow == fast) {
            return true;
        }
    }
    return false;
}
```

```go
type Node struct {
	Value string
	Next  *Node
}

func hasCycle(head *Node) bool {
	slow, fast := head, head
	for fast != nil && fast.Next != nil {
		slow = slow.Next      // one step
		fast = fast.Next.Next // two steps
		if slow == fast {
			return true
		}
	}
	return false
}
```

```python
class Node:
    def __init__(self, value, next=None):
        self.value = value
        self.next = next

def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next  # one step
        fast = fast.next.next  # two steps
        if slow is fast:
            return True
    return False
```

**It does not fit** when there is no "next" step to follow, such as when we only search a list for a value.

</div>

<div style="break-inside: avoid">

## 6. Linked list reversal

**Linked list reversal** means changing each link so that it points to the previous node.

<div class="question">

**Interview question: Return journey**

The stations of a train route are stored as a linked list. Given the head of the list, reverse the list for the return journey and return the new head.

**Input:** `stations = ["Delhi", "Aligarh", "Kanpur"]`

**Output:** `["Kanpur", "Aligarh", "Delhi"]`

**Constraints:**

- <code>0 &lt;= stations.length &lt;= 5000</code>
- We change the links of the given list.
- Use <code>O(1)</code> extra memory.

</div>

**Signals.** The problem asks us to reverse a whole list or a part of it, reverse nodes in groups, or check whether a list reads the same from both ends without extra memory.

**Why we need it.** Copying the values into an array takes extra memory. Changing the links takes one pass and O(1) memory. We save the next node before we change a link, or we lose the rest of the list.

```java
static Node reverse(Node head) {
    Node previous = null;
    while (head != null) {
        Node next = head.next;  // save the rest first
        head.next = previous;  // turn the link around
        previous = head;
        head = next;
    }
    return previous;
}
```

```go
func reverse(head *Node) *Node {
	var previous *Node
	for head != nil {
		next := head.Next    // save the rest first
		head.Next = previous // turn the link around
		previous = head
		head = next
	}
	return previous
}
```

```python
def reverse(head):
    previous = None
    while head:
        rest = head.next  # save the rest first
        head.next = previous  # turn the link around
        previous = head
        head = rest
    return previous
```

**It does not fit** when we are not allowed to change the list. In that case, we use a stack.

</div>

<div style="break-inside: avoid">

## 7. Stack

A **stack** is a list where the item added last is removed first.

<div class="question">

**Interview question: Balanced brackets**

Given a string `s` that contains only brackets, return `true` if every bracket is closed by the same type of bracket in the correct order, and `false` otherwise.

**Input:** `s = "{[()]}"`

**Output:** `true`

**Constraints:**

- <code>1 &lt;= s.length &lt;= 10<sup>4</sup></code>
- `s` contains only `(`, `)`, `[`, `]`, `{` and `}`.

</div>

**Signals.** The problem has nested things, such as brackets, folders or expressions. It also appears with "undo", "back" and "the most recent one first".

**Why we need it.** The last bracket that we open must be the first one that we close. A stack keeps the open ones in exactly this order, so one pass is enough.

```java
static boolean isBalanced(String s) {
    Deque<Character> open = new ArrayDeque<>();
    for (char c : s.toCharArray()) {
        if (c == '(') {
            open.push(')');  // the closer we expect
        } else if (c == '[') {
            open.push(']');
        } else if (c == '{') {
            open.push('}');
        } else if (open.isEmpty() || open.pop() != c) {
            return false;
        }
    }
    return open.isEmpty();
}
```

```go
func isBalanced(s string) bool {
	closer := map[rune]rune{'(': ')', '[': ']', '{': '}'}
	open := []rune{} // the closers we expect
	for _, c := range s {
		if want, ok := closer[c]; ok {
			open = append(open, want)
		} else if len(open) == 0 || open[len(open)-1] != c {
			return false
		} else {
			open = open[:len(open)-1]
		}
	}
	return len(open) == 0
}
```

```python
def is_balanced(s):
    closer = {"(": ")", "[": "]", "{": "}"}
    expected = []  # the closers we expect
    for c in s:
        if c in closer:
            expected.append(closer[c])
        elif not expected or expected.pop() != c:
            return False
    return not expected
```

**It does not fit** when items are handled in the order in which they arrive. That needs a queue.

</div>

<div style="break-inside: avoid">

## 8. Monotonic stack

A **monotonic stack** is a stack whose values always stay in increasing or decreasing order.

<div class="question">

**Interview question: Next warmer day**

Given an array `temps` with the daily temperatures in Delhi, return for each day the next temperature that is higher. Use `-1` if no later day is warmer.

**Input:** `temps = [41, 39, 40, 43, 38]`

**Output:** `[43, 40, 43, -1, -1]`

**Constraints:**

- <code>1 &lt;= temps.length &lt;= 10<sup>5</sup></code>
- <code>1 &lt;= temps[i] &lt;= 50</code>

</div>

**Signals.** For each item, the problem asks for the next or previous item that is greater or smaller. Words such as "how long until" or "how far can we see" also point to it.

**Why we need it.** Looking forward from every day takes O(n²). The stack keeps only the days that still have no answer. When a warmer day arrives, it answers them and removes them. Each day is added and removed once, so the time is O(n).

```java
static int[] nextWarmer(int[] temps) {
    int[] answer = new int[temps.length];
    Arrays.fill(answer, -1);
    Deque<Integer> waiting = new ArrayDeque<>();  // days with no answer yet
    for (int i = 0; i < temps.length; i++) {
        while (!waiting.isEmpty() && temps[waiting.peek()] < temps[i]) {
            answer[waiting.pop()] = temps[i];
        }
        waiting.push(i);
    }
    return answer;
}
```

```go
func nextWarmer(temps []int) []int {
	answer := make([]int, len(temps))
	waiting := []int{} // days with no answer yet
	for i, t := range temps {
		answer[i] = -1
		for len(waiting) > 0 && temps[waiting[len(waiting)-1]] < t {
			answer[waiting[len(waiting)-1]] = t
			waiting = waiting[:len(waiting)-1]
		}
		waiting = append(waiting, i)
	}
	return answer
}
```

```python
def next_warmer(temps):
    answer = [-1] * len(temps)
    waiting = []  # days with no answer yet
    for i, t in enumerate(temps):
        while waiting and temps[waiting[-1]] < t:
            answer[waiting.pop()] = t
        waiting.append(i)
    return answer
```

**It does not fit** when we must also remove old items from the other end, such as finding the largest value in every window of 3 days. That needs a monotonic queue.

</div>

<div style="break-inside: avoid">

## 9. Binary search

**Binary search** finds an answer by removing half of the possible values at each step.

<div class="question">

**Interview question: First order after a time**

Given an array `times` of order times sorted from early to late, and a time `t`, return the index of the first order placed at or after `t`. Return the length of the array if there is none.

**Input:** `times = [900, 915, 940, 1005, 1030]`, `t = 945`

**Output:** `3`

**Constraints:**

- <code>1 &lt;= times.length &lt;= 10<sup>6</sup></code>
- <code>0 &lt;= times[i] &lt;= 2359</code>
- <code>0 &lt;= t &lt;= 2359</code>
- `times` is sorted from early to late.
- The answer must take <code>O(log n)</code> time.

</div>

**Signals.** The data is sorted, or the problem asks for O(log n). The words "first", "last" or "position to insert" often appear.

**Why we need it.** Checking one by one takes O(n). Binary search takes O(log n), so about 20 steps are enough for 10,00,000 values.

```java
static int firstAtLeast(int[] a, int target) {  // a is sorted
    int low = 0, high = a.length;
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (a[mid] < target) {
            low = mid + 1;
        } else {
            high = mid;
        }
    }
    return low;
}
```

```go
func firstAtLeast(a []int, target int) int { // a is sorted
	low, high := 0, len(a)
	for low < high {
		mid := low + (high-low)/2
		if a[mid] < target {
			low = mid + 1
		} else {
			high = mid
		}
	}
	return low
}
```

```python
def first_at_least(a, target):  # a is sorted
    low, high = 0, len(a)
    while low < high:
        mid = (low + high) // 2
        if a[mid] < target:
            low = mid + 1
        else:
            high = mid
    return low
```

<div style="break-inside: avoid">

**Binary search can also work on the answer.** Here we search for the answer itself, not for a value in an array.

<div class="question">

**Interview question: Smallest truck**

A truck in Mumbai makes one trip each day and must deliver all the parcels within `days` days. The parcels are loaded in the given order. Return the smallest capacity of the truck that makes this possible.

**Input:** `parcels = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]`, `days = 5`

**Output:** `15`

**Constraints:**

- <code>1 &lt;= days &lt;= parcels.length &lt;= 5 * 10<sup>4</sup></code>
- <code>1 &lt;= parcels[i] &lt;= 500</code>

</div>

If one capacity works, every bigger capacity also works. So we search between the smallest and largest possible capacity.

The signals are "the smallest value that works" and "make the largest part as small as possible".

```java
static int smallestTruck(int[] parcels, int days) {
    int low = Arrays.stream(parcels).max().orElse(0);  // heaviest parcel
    int high = Arrays.stream(parcels).sum();  // everything in one day
    while (low < high) {
        int capacity = low + (high - low) / 2;
        int used = 1, load = 0;
        for (int p : parcels) {
            if (load + p > capacity) {
                used++;
                load = 0;
            }
            load += p;
        }
        if (used <= days) {
            high = capacity;  // it works, try smaller
        } else {
            low = capacity + 1;  // it fails, go bigger
        }
    }
    return low;
}
```

```go
func smallestTruck(parcels []int, days int) int {
	low, high := 0, 0
	for _, p := range parcels {
		low = max(low, p) // heaviest parcel
		high += p         // everything in one day
	}
	for low < high {
		capacity := low + (high-low)/2
		used, load := 1, 0
		for _, p := range parcels {
			if load+p > capacity {
				used, load = used+1, 0
			}
			load += p
		}
		if used <= days {
			high = capacity // it works, try smaller
		} else {
			low = capacity + 1 // it fails, go bigger
		}
	}
	return low
}
```

```python
def smallest_truck(parcels, days):
    low = max(parcels)  # heaviest parcel
    high = sum(parcels)  # everything in one day
    while low < high:
        capacity = (low + high) // 2
        used, load = 1, 0
        for p in parcels:
            if load + p > capacity:
                used, load = used + 1, 0
            load += p
        if used <= days:
            high = capacity  # it works, try smaller
        else:
            low = capacity + 1  # it fails, go bigger
    return low
```

**It does not fit** when the data is not sorted and there is no rule that changes from "no" to "yes" only once.

</div>

</div>

<div style="break-inside: avoid">

## 10. Heap

A **heap** is a structure that always gives us the smallest item, or the largest item, quickly. In Java it is the `PriorityQueue`, in Go we use `container/heap`, and in Python we use `heapq`.

<div class="question">

**Interview question: K-th highest score**

Given the scores of a game in Bengaluru as an array `scores`, and a number `k`, return the k-th highest score.

**Input:** `scores = [50, 90, 70, 60, 80]`, `k = 2`

**Output:** `80`

**Constraints:**

- <code>1 &lt;= k &lt;= scores.length &lt;= 10<sup>5</sup></code>
- <code>0 &lt;= scores[i] &lt;= 10<sup>4</sup></code>
- `k` is usually small.
- Repeated scores count separately.

</div>

**Signals.** The problem asks for the top k, the k-th largest, the closest k items or the k most frequent items. It also appears when we merge many sorted lists, or keep taking the smallest item while new items arrive.

**Why we need it.** Sorting everything takes O(n log n), and we must sort again when data arrives. A heap of only k items takes O(n log k). For the k largest values, we keep the smallest of them at the top, so we can remove it easily.

```java
static int kthLargest(int[] a, int k) {
    PriorityQueue<Integer> largest = new PriorityQueue<>();  // smallest on top
    for (int x : a) {
        largest.add(x);
        if (largest.size() > k) {
            largest.poll();  // keep only k values
        }
    }
    return largest.peek();
}
```

```go
import (
	"container/heap"
	"sort"
)

type minHeap struct{ sort.IntSlice }

func (h *minHeap) Push(x any) { h.IntSlice = append(h.IntSlice, x.(int)) }
func (h *minHeap) Pop() any {
	last := h.IntSlice[len(h.IntSlice)-1]
	h.IntSlice = h.IntSlice[:len(h.IntSlice)-1]
	return last
}

func kthLargest(a []int, k int) int {
	largest := &minHeap{} // smallest on top
	for _, x := range a {
		heap.Push(largest, x)
		if largest.Len() > k {
			heap.Pop(largest) // keep only k values
		}
	}
	return largest.IntSlice[0]
}
```

```python
import heapq

def kth_largest(a, k):
    largest = []  # smallest on top
    for x in a:
        heapq.heappush(largest, x)
        if len(largest) > k:
            heapq.heappop(largest)  # keep only k values
    return largest[0]
```

For the k most frequent items, we first count each item with a hash map. Then the heap keeps the k items with the highest counts.

A shortest path where the steps have different costs, none of them negative, also uses a heap. The Breadth-first search section in Part 2 shows it.

**It does not fit** when we need only the single largest value once. A simple loop is enough.

</div>

<div style="break-inside: avoid">

## 11. Intervals

An **interval** is a range with a start and an end, and this pattern handles many of them together.

<div class="question">

**Interview question: Merge meeting room bookings**

Given the bookings of a meeting room as pairs of start and end hours, merge all the bookings that overlap and return the merged list. Bookings that only touch, such as 9 to 10 and 10 to 11, stay separate.

**Input:** `bookings = [[9, 11], [13, 14], [10, 12]]`

**Output:** `[[9, 12], [13, 14]]`

**Constraints:**

- <code>1 &lt;= bookings.length &lt;= 10<sup>4</sup></code>
- <code>bookings[i].length == 2</code>
- <code>0 &lt;= bookings[i][0] &lt; bookings[i][1] &lt;= 24</code>
- `bookings` is not sorted.

</div>

**Signals.** The input is a list of pairs, such as meetings, bookings or time slots. The problem asks us to merge them, insert one, find overlaps or find free time.

**Why we need it.** After sorting by start time, an interval can overlap only with the joined interval just before it. So one pass after sorting is enough, and the time is O(n log n).

```java
static int[][] mergeMeetings(int[][] meetings) {
    Arrays.sort(meetings, Comparator.comparingInt(m -> m[0]));  // sort by start
    List<int[]> merged = new ArrayList<>();
    for (int[] m : meetings) {
        int[] last = merged.isEmpty() ? null : merged.get(merged.size() - 1);
        if (last != null && m[0] < last[1]) {
            last[1] = Math.max(last[1], m[1]);
        } else {
            merged.add(new int[] {m[0], m[1]});
        }
    }
    return merged.toArray(new int[0][]);
}
```

```go
import "slices"

func mergeMeetings(meetings [][]int) [][]int {
	slices.SortFunc(meetings, func(a, b []int) int { return a[0] - b[0] }) // by start
	merged := [][]int{}
	for _, m := range meetings {
		n := len(merged)
		if n > 0 && m[0] < merged[n-1][1] {
			merged[n-1][1] = max(merged[n-1][1], m[1])
		} else {
			merged = append(merged, []int{m[0], m[1]})
		}
	}
	return merged
}
```

```python
def merge_meetings(meetings):
    merged = []
    for start, end in sorted(meetings):  # by start
        if merged and start < merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged
```

To find how many rooms we need, we also keep a heap of the end times of the running meetings.

**It does not fit** when the positions are single points with no start and end.

</div>
