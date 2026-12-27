# DSA (Data Structures and Algorithms) Patterns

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
| "sorted array", "pair", "from both ends", "in place" | [Two pointers](#3-two-pointers) |
| "longest" or "shortest" subarray or substring with a condition | [Sliding window](#4-sliding-window) |
| "cycle" or "middle" in a linked list | [Fast and slow pointers](#5-fast-and-slow-pointers) |
| "reverse the list", "reorder the nodes" | [Linked list reversal](#6-linked-list-reversal) |
| "matching brackets", "undo", "most recent first" | [Stack](#7-stack) |
| "next greater", "next smaller", "days until it gets warmer" | [Monotonic stack](#8-monotonic-stack) |
| "sorted", "first position that", "smallest value that works" | [Binary search](#9-binary-search) |
| "top k", "k-th largest", "smallest so far" | [Heap](#10-heap) |
| "meetings", "bookings", "start and end", "overlap" | [Intervals](#11-intervals) |
| "fewest steps", "nearest", "level by level" | [BFS](#12-breadth-first-search) |
| "all connected cells", "every path", "depth of a tree" | [DFS](#13-depth-first-search) |
| "must be done before", "depends on", "valid order" | [Topological sort](#14-topological-sort) |
| "are these two connected", "number of groups", "links are added" | [Union find](#15-union-find) |
| "prefix", "starts with", "suggest words" | [Trie](#16-trie) |
| "all possible", "every combination", "place so that no two" | [Backtracking](#17-backtracking) |
| "most meetings", "can we reach", "take the best one now" | [Greedy](#18-greedy) |
| "how many ways", "minimum cost", "each choice affects the next" | [Dynamic programming](#19-dynamic-programming) |
| "every number appears twice except one" | [Bit manipulation](#20-bit-manipulation) |

<div style="break-inside: avoid">

## 1. Hash map

A **hash map** stores keys with values, so we can find a key without searching the whole list.

<div class="question">

**Interview question: Two Sum**

Given an array `prices` with the item prices of a shop in Kanpur, and an amount `target`, return the indices of the two items whose prices add up to `target`. Return an empty array if there is no such pair.

**Input:** `prices = [8, 3, 11, 5]`, `target = 16`

**Output:** `[2, 3]`

**Constraints:** Up to 1,00,000 items. The prices are not sorted.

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

**Constraints:** Up to 1,00,000 days. The numbers can be negative.

</div>

**Signals.** The problem asks for the sum of a range many times, or for the number of subarrays with a given sum or a sum that divides by k.

**Why we need it.** Adding each range again takes a lot of repeated work. With prefix sums `p`, the sum from `l` to `r` is `p[r + 1] - p[l]`, so each question takes O(1).

To count the runs with sum k, we keep a hash map of the earlier prefix sums. A run ending here has sum k when an earlier prefix sum is `sum - k`.

```java
static int countSubarrays(int[] a, int k) {
    Map<Integer, Integer> seen = new HashMap<>();  // prefix sum -> times seen
    seen.put(0, 1);
    int sum = 0, count = 0;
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

**Constraints:** Up to 1,00,000 prices. Use no extra memory.

</div>

We start with the smallest and the largest price, and we reach 4 and 11.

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

**Constraints:** Up to 1,00,000 days. Every expense is positive.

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

**It does not fit** when the numbers can be negative, because a bigger window can then have a smaller sum. We use prefix sums for such problems. It also does not fit when the chosen items need not be next to each other.

</div>

<div style="break-inside: avoid">

## 5. Fast and slow pointers

**Fast and slow pointers** are two pointers on the same list, where one moves one step and the other moves two steps.

<div class="question">

**Interview question: Loop in a metro line**

A metro line is stored as a linked list of stations. Given the head of the list, return `true` if the line goes round in a loop, and `false` otherwise.

**Input:** `stations = ["A", "B", "C", "D"]`, `loops_back_to = 1`, so the station after D is B

**Output:** `true`

**Constraints:** Up to 10,000 stations. Use O(1) extra memory.

</div>

**Signals.** The problem has a linked list and asks about a cycle, the middle node or the place where a cycle starts. It also appears when a number is changed by the same rule again and again, and we must find whether the values repeat.

**Why we need it.** A hash set of visited nodes also works, but it takes O(n) memory. With two speeds, the fast pointer meets the slow one inside a loop, using O(1) memory. When there is no loop, the fast pointer reaches the end, and the slow one is then at the middle.

```java
static class Node {
    int value;
    Node next;
    Node(int value) {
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
	Value int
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

**It does not fit** when we can jump to any position, as in an array. Simple positions are enough then.

</div>

<div style="break-inside: avoid">

## 6. Linked list reversal

**Linked list reversal** means changing each link so that it points to the previous node.

<div class="question">

**Interview question: Return journey**

The stations of a train route are stored as a linked list. Given the head of the list, reverse the list for the return journey and return the new head.

**Input:** `stations = ["Delhi", "Aligarh", "Kanpur"]`

**Output:** `["Kanpur", "Aligarh", "Delhi"]`

**Constraints:** Up to 5,000 stations. Change the links of the given list, and use O(1) extra memory.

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

**Constraints:** Up to 10,000 characters.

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

**Constraints:** Up to 1,00,000 days.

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

**It does not fit** when we need the largest value in a whole range, rather than the nearest greater value.

</div>

<div style="break-inside: avoid">

## 9. Binary search

**Binary search** finds an answer by removing half of the possible values at each step.

<div class="question">

**Interview question: First order after a time**

Given an array `times` of order times sorted from early to late, and a time `t`, return the index of the first order placed at or after `t`. Return the length of the array if there is none.

**Input:** `times = [900, 915, 940, 1005, 1030]`, `t = 945`

**Output:** `3`

**Constraints:** Up to 10,00,000 orders. The answer must take O(log n) time.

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

**Constraints:** Up to 50,000 parcels. Each weight is from 1 to 500.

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

**Constraints:** Up to 1,00,000 scores, and `k` is much smaller than the number of scores.

</div>

**Signals.** The problem asks for the top k, the k-th largest or the closest k items. It also appears when we merge many sorted lists, or keep taking the smallest item while new items arrive.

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

A shortest path where the steps have different costs also uses a heap. This method is called Dijkstra's algorithm.

**It does not fit** when we need only the single largest value once. A simple loop is enough.

</div>

<div style="break-inside: avoid">

## 11. Intervals

An **interval** is a range with a start and an end, and this pattern handles many of them together.

<div class="question">

**Interview question: Merge meeting room bookings**

Given the bookings of a meeting room as pairs of start and end hours, merge all the bookings that overlap and return the merged list.

**Input:** `bookings = [[9, 11], [13, 14], [10, 12]]`

**Output:** `[[9, 12], [13, 14]]`

**Constraints:** Up to 10,000 bookings. They are not sorted.

</div>

**Signals.** The input is a list of pairs, such as meetings, bookings or time slots. The problem asks us to merge them, insert one, find overlaps or find free time.

**Why we need it.** After sorting by start time, an interval can overlap only with the joined interval just before it. So one pass after sorting is enough, and the time is O(n log n).

```java
static int[][] mergeMeetings(int[][] meetings) {
    Arrays.sort(meetings, Comparator.comparingInt(m -> m[0]));  // sort by start
    List<int[]> merged = new ArrayList<>();
    for (int[] m : meetings) {
        int[] last = merged.isEmpty() ? null : merged.get(merged.size() - 1);
        if (last != null && m[0] <= last[1]) {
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
		if n > 0 && m[0] <= merged[n-1][1] {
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
        if merged and start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged
```

To find how many rooms we need, we also keep a heap of the end times of the running meetings.

**It does not fit** when the positions are single points with no start and end.

</div>

<div style="break-inside: avoid">

## 12. Breadth-first search

**BFS (Breadth-First Search)** visits all places one step away, then all places two steps away, and so on.

<div class="question">

**Interview question: Fewest stops**

Given a metro map that lists the stations we can reach from each station in one stop, a `start` station and a `target` station, return the fewest stops needed. Return `-1` if we cannot reach the target.

**Input:** `metro = {"A": ["B", "C"], "B": ["D"], "C": ["D"], "D": ["E"]}`, `start = "A"`, `target = "E"`

**Output:** `3`

**Constraints:** Up to 10,000 stations. Every stop takes the same time.

</div>

**Signals.** The problem asks for the fewest steps or moves, the nearest item, or a tree level by level. Something that spreads to its neighbours every minute also points to BFS.

**Why we need it.** BFS reaches places in order of distance. So the first time we reach the target, we have the fewest steps. We mark each place as visited, so we handle each station and link only once.

```java
static int fewestStops(Map<String, List<String>> metro, String from, String to) {
    Queue<String> queue = new ArrayDeque<>(List.of(from));
    Set<String> visited = new HashSet<>(List.of(from));
    for (int stops = 0; !queue.isEmpty(); stops++) {
        for (int n = queue.size(); n > 0; n--) {  // one level at a time
            String station = queue.poll();
            if (station.equals(to)) {
                return stops;
            }
            for (String next : metro.getOrDefault(station, List.of())) {
                if (visited.add(next)) {
                    queue.add(next);
                }
            }
        }
    }
    return -1;
}
```

```go
func fewestStops(metro map[string][]string, from, to string) int {
	queue := []string{from}
	visited := map[string]bool{from: true}
	for stops := 0; len(queue) > 0; stops++ {
		for n := len(queue); n > 0; n-- { // one level at a time
			station := queue[0]
			queue = queue[1:]
			if station == to {
				return stops
			}
			for _, next := range metro[station] {
				if !visited[next] {
					visited[next] = true
					queue = append(queue, next)
				}
			}
		}
	}
	return -1
}
```

```python
from collections import deque

def fewest_stops(metro, start, target):
    queue = deque([start])
    visited = {start}
    stops = 0
    while queue:
        for _ in range(len(queue)):  # one level at a time
            station = queue.popleft()
            if station == target:
                return stops
            for nxt in metro.get(station, []):
                if nxt not in visited:
                    visited.add(nxt)
                    queue.append(nxt)
        stops += 1
    return -1
```

**It does not fit** when the steps have different costs, such as different travel times. We use a heap then.

</div>

<div style="break-inside: avoid">

## 13. Depth-first search

**DFS (Depth-First Search)** follows one path as far as it can, then comes back and tries the next path.

<div class="question">

**Interview question: Number of islands**

Given a grid in which `"1"` is land and `"0"` is water, return the number of islands. Land cells that touch up, down, left or right belong to the same island.

**Input:** `grid = [["1", "1", "0"], ["0", "1", "0"], ["0", "0", "1"]]`

**Output:** `2`

**Constraints:** The grid has up to 300 rows and 300 columns.

</div>

**Signals.** The problem asks about connected areas, whether a path exists, all paths, or the height, depth or path sum of a tree.

**Why we need it.** One DFS from any land cell visits its whole island. So the number of times we start a new DFS is the number of islands.

```java
static int countIslands(char[][] grid) {
    int islands = 0;
    for (int r = 0; r < grid.length; r++) {
        for (int c = 0; c < grid[0].length; c++) {
            if (grid[r][c] == '1') {
                islands++;
                sink(grid, r, c);
            }
        }
    }
    return islands;
}

static void sink(char[][] grid, int r, int c) {
    if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length) {
        return;
    }
    if (grid[r][c] != '1') {
        return;
    }
    grid[r][c] = '0';  // mark as visited
    sink(grid, r + 1, c);
    sink(grid, r - 1, c);
    sink(grid, r, c + 1);
    sink(grid, r, c - 1);
}
```

```go
func countIslands(grid [][]byte) int {
	islands := 0
	for r := range grid {
		for c := range grid[0] {
			if grid[r][c] == '1' {
				islands++
				sink(grid, r, c)
			}
		}
	}
	return islands
}

func sink(grid [][]byte, r, c int) {
	if r < 0 || c < 0 || r >= len(grid) || c >= len(grid[0]) {
		return
	}
	if grid[r][c] != '1' {
		return
	}
	grid[r][c] = '0' // mark as visited
	sink(grid, r+1, c)
	sink(grid, r-1, c)
	sink(grid, r, c+1)
	sink(grid, r, c-1)
}
```

```python
def count_islands(grid):
    def sink(r, c):
        if r < 0 or c < 0 or r >= len(grid) or c >= len(grid[0]):
            return
        if grid[r][c] != "1":
            return
        grid[r][c] = "0"  # mark as visited
        sink(r + 1, c)
        sink(r - 1, c)
        sink(r, c + 1)
        sink(r, c - 1)

    islands = 0
    for r in range(len(grid)):
        for c in range(len(grid[0])):
            if grid[r][c] == "1":
                islands += 1
                sink(r, c)
    return islands
```

**It does not fit** when we need the fewest steps, because the first path that DFS finds can be long. On a very large grid, deep recursion can also overflow the call stack, so we use BFS or our own stack.

</div>

<div style="break-inside: avoid">

## 14. Topological sort

A **topological sort** puts tasks in an order where every task comes after the tasks that it needs.

<div class="question">

**Interview question: Course order**

A college has `courses` courses, numbered from 0. A pair `[a, b]` means `a` comes before `b`. Return an order to do all courses, or an empty array if there is none.

**Input:** `courses = 3`, `before = [[0, 1], [1, 2]]`

**Output:** `[0, 1, 2]`

**Constraints:** Up to 2,000 courses and 5,000 pairs.

</div>

**Signals.** The problem has tasks, courses, packages or build steps with "before", "after" or "depends on". It asks for a valid order, or whether all of them can be finished.

**Why we need it.** We start with the tasks that wait for nothing. When we finish one, the tasks that were waiting for it have one less to wait for. If some tasks never become ready, they depend on each other in a cycle.

```java
static List<Integer> courseOrder(int courses, int[][] before) {  // {a, b}: a first
    List<List<Integer>> next = new ArrayList<>();
    for (int i = 0; i < courses; i++) {
        next.add(new ArrayList<>());
    }
    int[] waitingFor = new int[courses];
    for (int[] rule : before) {
        next.get(rule[0]).add(rule[1]);
        waitingFor[rule[1]]++;
    }
    Queue<Integer> ready = new ArrayDeque<>();
    for (int i = 0; i < courses; i++) {
        if (waitingFor[i] == 0) {
            ready.add(i);
        }
    }
    List<Integer> order = new ArrayList<>();
    while (!ready.isEmpty()) {
        int course = ready.poll();
        order.add(course);
        for (int later : next.get(course)) {
            if (--waitingFor[later] == 0) {
                ready.add(later);
            }
        }
    }
    return order.size() == courses ? order : List.of();  // empty means a cycle
}
```

```go
func courseOrder(courses int, before [][]int) []int { // {a, b}: a first
	next := make([][]int, courses)
	waitingFor := make([]int, courses)
	for _, rule := range before {
		next[rule[0]] = append(next[rule[0]], rule[1])
		waitingFor[rule[1]]++
	}
	order := []int{} // also used as the queue
	for i := range courses {
		if waitingFor[i] == 0 {
			order = append(order, i)
		}
	}
	for i := 0; i < len(order); i++ {
		for _, later := range next[order[i]] {
			waitingFor[later]--
			if waitingFor[later] == 0 {
				order = append(order, later)
			}
		}
	}
	if len(order) < courses {
		return []int{} // empty means a cycle
	}
	return order
}
```

```python
def course_order(courses, before):  # [a, b]: a first
    later = [[] for _ in range(courses)]
    waiting_for = [0] * courses
    for a, b in before:
        later[a].append(b)
        waiting_for[b] += 1
    order = [i for i in range(courses) if waiting_for[i] == 0]
    for course in order:  # the list grows as we read it
        for nxt in later[course]:
            waiting_for[nxt] -= 1
            if waiting_for[nxt] == 0:
                order.append(nxt)
    return order if len(order) == courses else []  # empty means a cycle
```

**It does not fit** when the links have no direction, such as friendships.

</div>

<div style="break-inside: avoid">

## 15. Union find

**Union find** keeps track of groups, so we can join two groups and ask whether two items are in the same group.

<div class="question">

**Interview question: Friend groups**

There are `people` people, numbered from 0, and a list of friendships. Friends of friends are in the same group. Return the number of friend groups.

**Input:** `people = 5`, `friendships = [[0, 1], [1, 2], [3, 4]]`

**Output:** `2`

**Constraints:** Up to 1,00,000 people. New friendships keep arriving.

</div>

**Signals.** The problem asks for the number of connected groups, or whether two items are connected while new links keep arriving. It also finds the link that creates a cycle in a graph without directions.

**Why we need it.** A new DFS after every new link repeats the same work. Union find joins two groups almost in constant time.

```java
static int countGroups(int people, int[][] friendships) {
    int[] parent = new int[people];
    for (int i = 0; i < people; i++) {
        parent[i] = i;
    }
    int groups = people;
    for (int[] f : friendships) {
        int a = find(parent, f[0]), b = find(parent, f[1]);
        if (a != b) {
            parent[a] = b;  // join the two groups
            groups--;
        }
    }
    return groups;
}

static int find(int[] parent, int x) {
    while (parent[x] != x) {
        parent[x] = parent[parent[x]];  // shorten the path
        x = parent[x];
    }
    return x;
}
```

```go
func countGroups(people int, friendships [][]int) int {
	parent := make([]int, people)
	for i := range parent {
		parent[i] = i
	}
	groups := people
	for _, f := range friendships {
		a, b := find(parent, f[0]), find(parent, f[1])
		if a != b {
			parent[a] = b // join the two groups
			groups--
		}
	}
	return groups
}

func find(parent []int, x int) int {
	for parent[x] != x {
		parent[x] = parent[parent[x]] // shorten the path
		x = parent[x]
	}
	return x
}
```

```python
def count_groups(people, friendships):
    parent = list(range(people))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]  # shorten the path
            x = parent[x]
        return x

    groups = people
    for a, b in friendships:
        root_a, root_b = find(a), find(b)
        if root_a != root_b:
            parent[root_a] = root_b  # join the two groups
            groups -= 1
    return groups
```

**It does not fit** when links are removed, or when we need the path itself.

</div>

<div style="break-inside: avoid">

## 16. Trie

A **trie** is a tree of letters, where words with the same beginning share the same path.

<div class="question">

**Interview question: City name search**

Design a data structure that stores city names and returns how many of them start with a given prefix.

**Input:** `names = ["chennai", "chandigarh", "kanpur"]`, `prefix = "ch"`

**Output:** `2`

**Constraints:** Up to 1,00,000 names and many prefix requests.

</div>

**Signals.** The problem has many words and asks about prefixes, search suggestions, or finding many words in a grid of letters.

**Why we need it.** Checking every word for every prefix is slow. In a trie, the time depends on the length of the prefix, and not on the number of words.

```java
static class Trie {
    private final Map<Character, Trie> children = new HashMap<>();
    private int words;  // words through here

    void add(String word) {
        Trie node = this;
        for (char c : word.toCharArray()) {
            node = node.children.computeIfAbsent(c, key -> new Trie());
            node.words++;
        }
    }

    int countStartingWith(String prefix) {
        Trie node = this;
        for (char c : prefix.toCharArray()) {
            node = node.children.get(c);
            if (node == null) {
                return 0;
            }
        }
        return node.words;
    }
}
```

```go
type Trie struct {
	children map[rune]*Trie
	words    int // words through here
}

func (t *Trie) Add(word string) {
	node := t
	for _, c := range word {
		if node.children == nil {
			node.children = map[rune]*Trie{}
		}
		if node.children[c] == nil {
			node.children[c] = &Trie{}
		}
		node = node.children[c]
		node.words++
	}
}

func (t *Trie) CountStartingWith(prefix string) int {
	node := t
	for _, c := range prefix {
		node = node.children[c]
		if node == nil {
			return 0
		}
	}
	return node.words
}
```

```python
class Trie:
    def __init__(self):
        self.children = {}
        self.words = 0  # words through here

    def add(self, word):
        node = self
        for c in word:
            node = node.children.setdefault(c, Trie())
            node.words += 1

    def count_starting_with(self, prefix):
        node = self
        for c in prefix:
            node = node.children.get(c)
            if node is None:
                return 0
        return node.words
```

**It does not fit** when we only check whether a complete word exists. A hash set is simpler and uses less memory.

</div>

<div style="break-inside: avoid">

## 17. Backtracking

**Backtracking** builds an answer one choice at a time, and removes the last choice to try another one.

<div class="question">

**Interview question: Groups that add up to a total**

Given an array `values` of different positive numbers and a number `target`, return every group of values that adds up to `target`. Each value can be used only once in a group.

**Input:** `values = [2, 3, 5, 7]`, `target = 10`

**Output:** `[[2, 3, 5], [3, 7]]`

**Constraints:** Up to 20 values.

</div>

**Signals.** The problem asks for all answers, such as every subset, combination or order. Puzzles such as Sudoku, or placing items so that no two attack each other, are also common. The input is small, often 20 items or fewer.

**Why we need it.** We cannot write a fixed number of loops when the number of choices changes. The method calls itself for the next choice and then undoes the current one. We stop early when a choice cannot lead to an answer.

```java
static List<List<Integer>> combinations(int[] a, int target) {  // positive numbers
    List<List<Integer>> found = new ArrayList<>();
    choose(a, 0, target, new ArrayList<>(), found);
    return found;
}

static void choose(int[] a, int start, int left, List<Integer> picked,
                   List<List<Integer>> found) {
    if (left == 0) {
        found.add(new ArrayList<>(picked));
        return;
    }
    for (int i = start; i < a.length; i++) {
        if (a[i] > left) {
            continue;
        }
        picked.add(a[i]);  // choose
        choose(a, i + 1, left - a[i], picked, found);  // explore
        picked.remove(picked.size() - 1);  // undo
    }
}
```

```go
import "slices"

func combinations(a []int, target int) [][]int { // positive numbers
	found := [][]int{}
	picked := []int{}
	var choose func(start, left int)
	choose = func(start, left int) {
		if left == 0 {
			found = append(found, slices.Clone(picked))
			return
		}
		for i := start; i < len(a); i++ {
			if a[i] > left {
				continue
			}
			picked = append(picked, a[i])   // choose
			choose(i+1, left-a[i])          // explore
			picked = picked[:len(picked)-1] // undo
		}
	}
	choose(0, target)
	return found
}
```

```python
def combinations(a, target):  # positive numbers
    found, picked = [], []

    def choose(start, left):
        if left == 0:
            found.append(picked.copy())
            return
        for i in range(start, len(a)):
            if a[i] > left:
                continue
            picked.append(a[i])  # choose
            choose(i + 1, left - a[i])  # explore
            picked.pop()  # undo

    choose(0, target)
    return found
```

**It does not fit** when we need only the number of answers and the input is large. We use dynamic programming then.

</div>

<div style="break-inside: avoid">

## 18. Greedy

A **greedy** solution takes the best choice available now and never changes it.

<div class="question">

**Interview question: Can we reach the end**

Given an array `jumps`, where each number is the longest jump we can make from that position, start at the first position and return `true` if we can reach the last one.

**Input:** `jumps = [2, 3, 1, 1, 4]`

**Output:** `true`

**Constraints:** Up to 10,000 positions. No number is negative.

</div>

**Signals.** The problem asks for the most or fewest of something, and there is a clear best choice at each step, often after sorting. In the question “attend the most meetings”, we always take the meeting that ends first.

**Why we need it.** It is usually the shortest and fastest solution. Here we only remember the furthest position that we can reach.

```java
static boolean canReachEnd(int[] jumps) {
    int furthest = 0;
    for (int i = 0; i < jumps.length; i++) {
        if (i > furthest) {
            return false;  // we cannot even get here
        }
        furthest = Math.max(furthest, i + jumps[i]);
    }
    return true;
}
```

```go
func canReachEnd(jumps []int) bool {
	furthest := 0
	for i, jump := range jumps {
		if i > furthest {
			return false // we cannot even get here
		}
		furthest = max(furthest, i+jump)
	}
	return true
}
```

```python
def can_reach_end(jumps):
    furthest = 0
    for i, jump in enumerate(jumps):
        if i > furthest:
            return False  # we cannot even get here
        furthest = max(furthest, i + jump)
    return True
```

**It does not fit** when a good choice now can block a better result later. Before we use it, we try a small example that could break it. With coins 1, 3 and 4, taking the largest coin first gives 4 + 1 + 1 for 6, but 3 + 3 is better.

</div>

<div style="break-inside: avoid">

## 19. Dynamic programming

**Dynamic programming** solves a problem by solving smaller problems once and saving their answers.

<div class="question">

**Interview question: Fewest coins**

Given coin values `coins` and an `amount`, return the fewest coins that make the amount. We can use each coin any number of times. Return `-1` if it is not possible.

**Input:** `coins = [1, 3, 4]`, `amount = 6`

**Output:** `2`

**Constraints:** Up to 12 coin values, and `amount` is up to 10,000.

</div>

**Signals.** The problem asks for the number of ways, the smallest or largest result, or whether something is possible. Each choice changes what we can choose next, and the same smaller problem appears again and again.

**Why we need it.** Trying every choice solves the same amount many times. We save each result and use it again. We decide what one saved value means, how it uses smaller values, and where it starts. Here `best[sum]` is the fewest coins for that sum.

```java
static int fewestCoins(int[] coins, int amount) {
    int[] best = new int[amount + 1];
    Arrays.fill(best, amount + 1);  // means "not possible"
    best[0] = 0;
    for (int sum = 1; sum <= amount; sum++) {
        for (int coin : coins) {
            if (coin <= sum) {
                best[sum] = Math.min(best[sum], best[sum - coin] + 1);
            }
        }
    }
    return best[amount] > amount ? -1 : best[amount];
}
```

```go
func fewestCoins(coins []int, amount int) int {
	best := make([]int, amount+1)
	for sum := 1; sum <= amount; sum++ {
		best[sum] = amount + 1 // means "not possible"
		for _, coin := range coins {
			if coin <= sum {
				best[sum] = min(best[sum], best[sum-coin]+1)
			}
		}
	}
	if best[amount] > amount {
		return -1
	}
	return best[amount]
}
```

```python
def fewest_coins(coins, amount):
    best = [0] + [amount + 1] * amount  # amount + 1 means "not possible"
    for total in range(1, amount + 1):
        for coin in coins:
            if coin <= total:
                best[total] = min(best[total], best[total - coin] + 1)
    return -1 if best[amount] > amount else best[amount]
```

**It does not fit** when the smaller problems never repeat, or when we must list every answer.

</div>

<div style="break-inside: avoid">

## 20. Bit manipulation

**Bit manipulation** means working directly with the bits of a number.

<div class="question">

**Interview question: The number without a pair**

Given an array `numbers` in which every number appears twice except one, return the number that appears only once.

**Input:** `numbers = [4, 7, 9, 4, 9]`

**Output:** `7`

**Constraints:** Up to 30,000 numbers. Use O(1) extra memory.

</div>

**Signals.** The problem says that numbers appear twice except one or two, talks about powers of two or set bits, or asks for no extra memory. A small set of on and off choices can also be stored in one number.

**Why we need it.** A hash map also works, but it takes extra memory. XOR (Exclusive OR) of two equal numbers is 0, so all pairs cancel out.

```java
static int onlyOnce(int[] a) {  // others appear twice
    int result = 0;
    for (int x : a) {
        result ^= x;  // equal numbers cancel out
    }
    return result;
}
```

```go
func onlyOnce(a []int) int { // others appear twice
	result := 0
	for _, x := range a {
		result ^= x // equal numbers cancel out
	}
	return result
}
```

```python
def only_once(a):  # others appear twice
    result = 0
    for x in a:
        result ^= x  # equal numbers cancel out
    return result
```

**It does not fit** when numbers can appear any number of times. We count them with a hash map.

</div>

<div style="break-before: page"></div>

## Problems that look the same

A small change in the problem can change the pattern. These pairs are worth checking in an interview.

| First problem | Changed problem | Why the pattern changes |
| --- | --- | --- |
| Pair with a given sum, sorted array: **two pointers** | Unsorted, return positions: **hash map** | Sorting loses the positions |
| Longest part with a sum limit, positive numbers: **sliding window** | Count parts with sum k, negative numbers too: **prefix sum** | A bigger window can have a smaller sum |
| Fewest moves, every move costs the same: **BFS** | Moves have different costs: **heap** | More moves can cost less |
| Fewest notes of ₹500, ₹200, ₹100: **greedy** | Coins of 1, 3 and 4: **dynamic programming** | The largest coin first can be wrong |
| Count the ways: **dynamic programming** | List every way: **backtracking** | We need the answers, not only a number |
| One connection question on a fixed graph: **DFS or BFS** | Questions while links are added: **union find** | We should not search again each time |
| Join overlapping meetings: **intervals** | Count the rooms needed: **intervals with a heap** | We must know which meeting ends next |

<div style="break-before: page"></div>

## Practice: name the pattern

<div style="font-size: 14px; line-height: 1.35">

For each problem, we name the pattern and the words that pointed to it. We do not write code. The answers are after the questions.

1. A printer works on only one job in each hour, even if that job finishes early. We must find the fewest pages per hour that finishes all jobs in 8 hours.
2. A text editor must undo actions, starting with the latest one.
3. A search box suggests city names as we type the first letters. New names are added often.
4. We have 30 exam seats and many seat ranges booked by schools. We must join the ranges that overlap.
5. A log is sorted by time. We must find the first entry at or after 10:00.
6. For each building in a row, we must find the first shorter building on its right.
7. A hotel has check-in and check-out days for one room. We must check whether any two bookings overlap.
8. A food delivery app has 2 lakh order ids. For each new complaint, we must check whether its order id exists.
9. Software packages need other packages. We must give an order to install them.
10. Scores keep arriving in a game. At any time, we must show the top 10.
11. Web pages redirect to other pages. We must check whether a chain of redirects loops, without extra memory.
12. We have 10 sorted lists of payments and need one sorted list.
13. We must find the shortest part of a log line that contains all of the given letters.
14. Network cables are added one at a time. After each one, we must say whether two computers are connected.
15. In a crate of mangoes, a rotten mango spoils its neighbours each day. We must find the days until all are spoiled.
16. In a grid, we move only right or down, and each cell has a cost. We must find the cheapest path to the last cell.
17. An unsorted list has every number from 0 to n except one. We must find it without extra memory.
18. For each day's share price, we must find how many days pass until the price is higher.
19. We must fill a Sudoku puzzle.
20. A sorted array has repeated values. We must remove the repeats in place.
21. We climb a staircase by 1 or 2 steps at a time. We must count the ways to reach the top.
22. In a social network, we must find the fewest friend links between two people.
23. In a list of page visits, we must find the longest run that has at most 3 different pages.
24. We have as many notes of ₹500, ₹200, ₹100, ₹50 and ₹10 as we need. We must give change with the fewest notes.
25. Bus ticket prices are sorted. We must find two tickets that cost exactly ₹1,000 together.
26. We have the daily sales of a Jaipur shop for one year. We answer thousands of questions such as the total from day 40 to day 95.
27. We have daily rainfall values. We must count the runs of days whose total divides by 5.
28. A folder has files and other folders. We must find its total size.
29. Train coaches are in a linked list. We must find the middle coach in one pass, without counting first.
30. In a linked list, we must reverse every group of 3 nodes.

</div>

<div style="break-before: page"></div>

## Practice answers

<div style="font-size: 13px; line-height: 1.2">

| No. | Pattern | Words that point to it |
| --- | --- | --- |
| 1 | Binary search on the answer | Lowest speed that is enough |
| 2 | Stack | Latest one first |
| 3 | Trie | First letters, suggestions |
| 4 | Intervals | Join ranges that overlap |
| 5 | Binary search | Sorted, first at or after |
| 6 | Monotonic stack | First shorter item on the right |
| 7 | Intervals | Start, end and overlap |
| 8 | Hash map (a hash set) | Check whether it exists, many times |
| 9 | Topological sort | Needs other packages, give an order |
| 10 | Heap | Top 10 while data arrives |
| 11 | Fast and slow pointers | Loop, without extra memory |
| 12 | Heap | Merge many sorted lists |
| 13 | Sliding window | Shortest part that contains all letters |
| 14 | Union find | Connected, while links are added |
| 15 | BFS from all rotten mangoes | Spreads to neighbours each day |
| 16 | Dynamic programming | Cheapest path with only right and down moves |
| 17 | Bit manipulation | One missing number, no extra memory |
| 18 | Monotonic stack | How long until a higher value |
| 19 | Backtracking | Fill so that rules are not broken |
| 20 | Two pointers | Sorted, in place |
| 21 | Dynamic programming | Count the ways |
| 22 | BFS | Fewest links, each with the same cost |
| 23 | Sliding window | Longest run with at most 3 |
| 24 | Greedy | Fewest notes; the largest first is correct for these notes |
| 25 | Two pointers | Sorted, find two |
| 26 | Prefix sum | Totals of many ranges |
| 27 | Prefix sum with a hash map | Count runs whose total divides by 5 |
| 28 | DFS (BFS also works) | A tree inside a tree |
| 29 | Fast and slow pointers | Middle of a linked list |
| 30 | Linked list reversal | Reverse in groups |

</div>

## The pieces together

| Kind of problem | Patterns we think of first |
| --- | --- |
| Arrays and strings | Hash map, prefix sum, two pointers, sliding window |
| Linked lists | Fast and slow pointers, linked list reversal |
| Order of items | Stack, monotonic stack, heap, intervals |
| Searching a sorted range | Binary search |
| Trees, grids and graphs | BFS, DFS, topological sort, union find |
| Words | Trie, hash map |
| Choices | Backtracking, greedy, dynamic programming |
| Single bits | Bit manipulation |

<div class="question">

**Interview question: Shortest busy stretch**

Given an array `orders` with the number of orders in each hour, and a number `target`, return the length of the shortest stretch of hours in a row with at least `target` orders.

**Input:** `orders = [120, 300, 90, 250, 200]`, `target = 500`

**Output:** `3`

**Constraints:** Up to 1,00,000 hours. An order count is never negative, and at least one stretch reaches the target.

</div>

The data is an array, and the question asks for the shortest continuous part. Order counts are not negative, so we choose a sliding window.

If the interviewer then says that returns can make an hour negative, we say that the simple sliding window no longer works, and we start from prefix sums. Explaining this change is as useful as writing the code.

Before the next problem we solve, we write one line with the pattern and the words that pointed to it, and only then write the code.
