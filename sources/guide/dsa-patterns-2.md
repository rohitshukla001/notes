# DSA (Data Structures and Algorithms) Patterns: Part 2

## Words in the problem

This table is the quickest way to start. The words only suggest a pattern, so we still check the conditions given in that pattern's section.

| The problem says | Pattern to try |
| --- | --- |
| "hierarchy", "parent and children", "height of a tree" | [Trees and recursion](#12-trees-and-recursion) |
| "fewest steps", "nearest", "level by level" | [BFS](#13-breadth-first-search) |
| "shortest path" or "cheapest route" | [BFS or Dijkstra](#13-breadth-first-search) |
| "all connected cells", "every path", "is there a path" | [DFS](#14-depth-first-search) |
| "must be done before", "depends on", "valid order" | [Topological sort](#15-topological-sort) |
| "are these two connected", "number of groups", "links are added" | [Union find](#16-union-find) |
| "prefix", "starts with", "suggest words" | [Trie](#17-trie) |
| "all possible", "every combination", "place so that no two" | [Backtracking](#18-backtracking) |
| "most meetings", "can we reach", "take the best one now" | [Greedy](#19-greedy) |
| "how many ways", "minimum cost", "each choice affects the next" | [Dynamic programming](#20-dynamic-programming) |
| "every number appears twice except one" | [Bit manipulation](#21-bit-manipulation) |

<div style="break-inside: avoid">

## 12. Trees and recursion

A **tree** holds data in levels, where each item can have children, and **recursion** means a function calls itself on a smaller part.

<div class="question">

**Interview question: Levels in a company**

In a company in Chennai, each manager has a list of the people who report to them. Given these lists and the `head` of the company, return the number of levels in the company.

**Input:** `reports = {"Asha": ["Ravi", "Meena"], "Ravi": ["Kiran"]}`, `head = "Asha"`

**Output:** `3`

**Constraints:**

- <code>1 &lt;= people &lt;= 10<sup>4</sup></code>
- <code>1 &lt;= levels &lt;= 100</code>
- Every person except the head has exactly one manager.

</div>

Asha is one level. Below Asha, Ravi has one more level under him, so the answer is 3.

**Signals.** The data is a hierarchy: a company chart, folders, categories, a menu or a binary tree. The problem asks for the height, a total for one part, the path to an item, or whether two trees are the same. In a binary tree, the children are the left and right nodes.

**Why we need it.** Every child is the head of a smaller tree. So we solve the same problem for each child and combine the answers. We visit each person once, so the time is O(n).

```java
static int levels(Map<String, List<String>> reports, String head) {
    int deepest = 0;
    for (String person : reports.getOrDefault(head, List.of())) {
        deepest = Math.max(deepest, levels(reports, person));
    }
    return 1 + deepest;  // one more level for this person
}
```

```go
func levels(reports map[string][]string, head string) int {
	deepest := 0
	for _, person := range reports[head] {
		deepest = max(deepest, levels(reports, person))
	}
	return 1 + deepest // one more level for this person
}
```

```python
def levels(reports, head):
    deepest = 0
    for person in reports.get(head, []):
        deepest = max(deepest, levels(reports, person))
    return 1 + deepest  # one more level for this person
```

**It does not fit** when the links can form a loop, or an item has two parents. That is a graph, so we use DFS and remember what we have visited. For a level by level answer, we use BFS.

</div>

<div style="break-inside: avoid">

## 13. Breadth-first search

**BFS (Breadth-First Search)** visits all places one step away, then all places two steps away, and so on.

<div class="question">

**Interview question: Fewest stops**

Given a metro map that lists the stations we can reach from each station in one stop, a `start` station and a `target` station, return the fewest stops needed. Return `-1` if we cannot reach the target.

**Input:** `metro = {"A": ["B", "C"], "B": ["D"], "C": ["D"], "D": ["E"]}`, `start = "A"`, `target = "E"`

**Output:** `3`

**Constraints:**

- <code>1 &lt;= stations &lt;= 10<sup>4</sup></code>
- `start` and `target` are stations in `metro`.
- Every stop takes the same time.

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

**It does not fit** when the steps have different costs, such as different travel times. We use a heap then, as shown below.

<div style="break-inside: avoid">

**Shortest path with different costs.** When every step costs the same, BFS is enough. When the costs differ, we always continue from the cheapest place found so far, and a heap gives us that place. This method is called Dijkstra's algorithm. It does not work when a cost can be negative.

<div class="question">

**Interview question: Shortest travel time**

A city has `places` places, numbered from 0. Each road is given as `[from, to, minutes]` and goes one way. Return the shortest time from `start` to `target`, or `-1` if we cannot reach it.

**Input:** `places = 4`, `roads = [[0, 1, 4], [0, 2, 1], [2, 1, 2], [1, 3, 1]]`, `start = 0`, `target = 3`

**Output:** `4`

**Constraints:**

- <code>1 &lt;= places &lt;= 10<sup>4</sup></code>
- <code>0 &lt;= roads.length &lt;= 5 * 10<sup>4</sup></code>
- <code>0 &lt;= from, to &lt; places</code>
- <code>0 &lt;= start, target &lt; places</code>
- <code>1 &lt;= minutes &lt;= 1000</code>

</div>

The road from 0 to 1 takes 4 minutes, but going through 2 takes only 3. So the path with more roads is faster.

```java
static int shortestTime(int places, int[][] roads, int start, int target) {
    List<List<int[]>> from = new ArrayList<>();
    for (int i = 0; i < places; i++) {
        from.add(new ArrayList<>());
    }
    for (int[] road : roads) {
        from.get(road[0]).add(new int[] {road[1], road[2]});  // to, minutes
    }
    boolean[] done = new boolean[places];
    PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> a[0] - b[0]);
    heap.add(new int[] {0, start});  // time so far, place
    while (!heap.isEmpty()) {
        int[] top = heap.poll();
        int time = top[0], place = top[1];
        if (place == target) {
            return time;
        }
        if (done[place]) {
            continue;  // a faster way came first
        }
        done[place] = true;
        for (int[] road : from.get(place)) {
            heap.add(new int[] {time + road[1], road[0]});
        }
    }
    return -1;
}
```

```go
import "container/heap"

type visit struct{ time, place int }
type visits []visit

func (v visits) Len() int           { return len(v) }
func (v visits) Less(i, j int) bool { return v[i].time < v[j].time }
func (v visits) Swap(i, j int)      { v[i], v[j] = v[j], v[i] }
func (v *visits) Push(x any)        { *v = append(*v, x.(visit)) }
func (v *visits) Pop() any {
	last := (*v)[len(*v)-1]
	*v = (*v)[:len(*v)-1]
	return last
}

func shortestTime(places int, roads [][]int, start, target int) int {
	from := make([][]visit, places)
	for _, r := range roads {
		from[r[0]] = append(from[r[0]], visit{r[2], r[1]}) // minutes, to
	}
	done := make([]bool, places)
	queue := &visits{{0, start}}
	for queue.Len() > 0 {
		now := heap.Pop(queue).(visit)
		if now.place == target {
			return now.time
		}
		if done[now.place] {
			continue // a faster way came first
		}
		done[now.place] = true
		for _, road := range from[now.place] {
			heap.Push(queue, visit{now.time + road.time, road.place})
		}
	}
	return -1
}
```

```python
import heapq

def shortest_time(places, roads, start, target):
    roads_from = [[] for _ in range(places)]
    for a, b, minutes in roads:
        roads_from[a].append((b, minutes))
    done = set()
    heap = [(0, start)]  # time so far, place
    while heap:
        time, place = heapq.heappop(heap)
        if place == target:
            return time
        if place in done:
            continue  # a faster way came first
        done.add(place)
        for to, minutes in roads_from[place]:
            heapq.heappush(heap, (time + minutes, to))
    return -1
```

</div>

</div>

<div style="break-inside: avoid">

## 14. Depth-first search

**DFS (Depth-First Search)** follows one path as far as it can, then comes back and tries the next path.

<div class="question">

**Interview question: Number of islands**

Given a grid in which `"1"` is land and `"0"` is water, return the number of islands. Land cells that touch up, down, left or right belong to the same island.

**Input:** `grid = [["1", "1", "0"], ["0", "1", "0"], ["0", "0", "1"]]`

**Output:** `2`

**Constraints:**

- <code>1 &lt;= grid.length &lt;= 300</code>
- <code>1 &lt;= grid[i].length &lt;= 300</code>
- `grid[i][j]` is `"0"` or `"1"`.

</div>

**Signals.** The problem asks about connected areas, whether a path exists, all paths, or the height, depth or path sum of a tree.

**Why we need it.** One DFS from any land cell visits its whole island. So the number of times we start a new DFS is the number of islands. We keep the cells to visit in our own stack, because deep recursion can crash on a large grid.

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

static void sink(char[][] grid, int row, int column) {
    Deque<int[]> stack = new ArrayDeque<>();  // our own stack
    stack.push(new int[] {row, column});
    while (!stack.isEmpty()) {
        int[] cell = stack.pop();
        int r = cell[0], c = cell[1];
        if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length) {
            continue;
        }
        if (grid[r][c] != '1') {
            continue;
        }
        grid[r][c] = '0';  // mark as visited
        stack.push(new int[] {r + 1, c});
        stack.push(new int[] {r - 1, c});
        stack.push(new int[] {r, c + 1});
        stack.push(new int[] {r, c - 1});
    }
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

func sink(grid [][]byte, row, column int) {
	stack := [][2]int{{row, column}} // our own stack
	for len(stack) > 0 {
		r, c := stack[len(stack)-1][0], stack[len(stack)-1][1]
		stack = stack[:len(stack)-1]
		if r < 0 || c < 0 || r >= len(grid) || c >= len(grid[0]) {
			continue
		}
		if grid[r][c] != '1' {
			continue
		}
		grid[r][c] = '0' // mark as visited
		stack = append(stack, [2]int{r + 1, c}, [2]int{r - 1, c})
		stack = append(stack, [2]int{r, c + 1}, [2]int{r, c - 1})
	}
}
```

```python
def count_islands(grid):
    def sink(row, column):
        stack = [(row, column)]  # our own stack
        while stack:
            r, c = stack.pop()
            if r < 0 or c < 0 or r >= len(grid) or c >= len(grid[0]):
                continue
            if grid[r][c] != "1":
                continue
            grid[r][c] = "0"  # mark as visited
            stack += [(r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)]

    islands = 0
    for r in range(len(grid)):
        for c in range(len(grid[0])):
            if grid[r][c] == "1":
                islands += 1
                sink(r, c)
    return islands
```

**It does not fit** when we need the fewest steps, because the first path that DFS finds can be long. We use BFS then.

</div>

<div style="break-inside: avoid; line-height: 1.3">

## 15. Topological sort

A **topological sort** puts tasks in an order where every task comes after the tasks that it needs.

<div class="question">

**Interview question: Course order**

A college has `courses` courses, numbered from 0. A pair `[a, b]` means `a` comes before `b`. Return an order to do all courses, or an empty array if there is none.

**Input:** `courses = 3`, `before = [[0, 1], [1, 2]]`

**Output:** `[0, 1, 2]`

**Constraints:**

- <code>1 &lt;= courses &lt;= 2000</code>
- <code>0 &lt;= before.length &lt;= 5000</code>
- <code>0 &lt;= a, b &lt; courses</code>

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

## 16. Union find

**Union find** keeps track of groups, so we can join two groups and ask whether two items are in the same group.

<div class="question">

**Interview question: Friend groups**

There are `people` people, numbered from 0. Friendships arrive one at a time, and friends of friends are in the same group. Return the number of friend groups after each new friendship.

**Input:** `people = 5`, `friendships = [[0, 1], [1, 2], [3, 4]]`

**Output:** `[4, 3, 2]`

**Constraints:**

- <code>1 &lt;= people &lt;= 10<sup>5</sup></code>
- <code>0 &lt;= friendships.length &lt;= 10<sup>5</sup></code>
- <code>0 &lt;= friendships[i][j] &lt; people</code>

</div>

**Signals.** The problem asks for the number of connected groups, or whether two items are connected while new links keep arriving. It also finds the link that creates a cycle in a graph without directions.

**Why we need it.** A new DFS after every new link repeats the same work. Union find joins two groups much faster, in about O(log n) time.

```java
static int[] countGroups(int people, int[][] friendships) {
    int[] parent = new int[people];
    for (int i = 0; i < people; i++) {
        parent[i] = i;
    }
    int groups = people;
    int[] answer = new int[friendships.length];
    for (int i = 0; i < friendships.length; i++) {
        int a = find(parent, friendships[i][0]);
        int b = find(parent, friendships[i][1]);
        if (a != b) {
            parent[a] = b;  // join the two groups
            groups--;
        }
        answer[i] = groups;  // after this friendship
    }
    return answer;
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
func countGroups(people int, friendships [][]int) []int {
	parent := make([]int, people)
	for i := range parent {
		parent[i] = i
	}
	groups := people
	answer := []int{}
	for _, f := range friendships {
		a, b := find(parent, f[0]), find(parent, f[1])
		if a != b {
			parent[a] = b // join the two groups
			groups--
		}
		answer = append(answer, groups) // after this friendship
	}
	return answer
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
    answer = []
    for a, b in friendships:
        root_a, root_b = find(a), find(b)
        if root_a != root_b:
            parent[root_a] = root_b  # join the two groups
            groups -= 1
        answer.append(groups)  # after this friendship
    return answer
```

**It does not fit** when links are removed, or when we need the path itself.

</div>

<div style="break-inside: avoid">

## 17. Trie

A **trie** is a tree of letters, where words with the same beginning share the same path.

<div class="question">

**Interview question: City name search**

Design a data structure that stores city names and returns how many of them start with a given prefix.

**Input:** `names = ["chennai", "chandigarh", "kanpur"]`, `prefix = "ch"`

**Output:** `2`

**Constraints:**

- <code>1 &lt;= names.length &lt;= 10<sup>5</sup></code>
- <code>1 &lt;= names[i].length, prefix.length &lt;= 20</code>
- `names[i]` and `prefix` contain only lowercase English letters.
- There are many prefix requests.

</div>

**Signals.** The problem has many words and asks about prefixes, search suggestions, or finding many words in a grid of letters.

**Why we need it.** Checking every word for every prefix is slow. In a trie, the time depends on the length of the prefix, and not on the number of words.

```java
static class Trie {
    private final Map<Character, Trie> children = new HashMap<>();
    private int words;  // words through here

    void add(String word) {
        Trie node = this;
        node.words++;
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
	node.words++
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
        node.words += 1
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

## 18. Backtracking

**Backtracking** builds an answer one choice at a time, and removes the last choice to try another one.

<div class="question">

**Interview question: Groups that add up to a total**

Given an array `values` of different positive numbers and a number `target`, return every group of values that adds up to `target`. Each value can be used only once in a group.

**Input:** `values = [2, 3, 5, 7]`, `target = 10`

**Output:** `[[2, 3, 5], [3, 7]]`

**Constraints:**

- <code>1 &lt;= values.length &lt;= 20</code>
- <code>1 &lt;= values[i] &lt;= 100</code>
- <code>1 &lt;= target &lt;= 200</code>
- All numbers in `values` are different.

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

## 19. Greedy

A **greedy** solution takes the best choice available now and never changes it.

<div class="question">

**Interview question: Can we reach the end**

Given an array `jumps`, where each number is the longest jump we can make from that position, start at the first position and return `true` if we can reach the last one.

**Input:** `jumps = [2, 3, 1, 1, 4]`

**Output:** `true`

**Constraints:**

- <code>1 &lt;= jumps.length &lt;= 10<sup>4</sup></code>
- <code>0 &lt;= jumps[i] &lt;= 10<sup>4</sup></code>

</div>

**Signals.** The problem asks for the most or fewest of something, and there is a clear best choice at each step, often after sorting. In the question “attend the most meetings”, we always take the meeting that ends first and does not clash with the meetings already taken.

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

## 20. Dynamic programming

**Dynamic programming** solves a problem by solving smaller problems once and saving their answers.

<div class="question">

**Interview question: Fewest coins**

Given coin values `coins` and an `amount`, return the fewest coins that make the amount. We can use each coin any number of times. Return `-1` if it is not possible.

**Input:** `coins = [1, 3, 4]`, `amount = 6`

**Output:** `2`

**Constraints:**

- <code>1 &lt;= coins.length &lt;= 12</code>
- <code>1 &lt;= coins[i] &lt;= 10<sup>4</sup></code>
- <code>0 &lt;= amount &lt;= 10<sup>4</sup></code>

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

## 21. Bit manipulation

**Bit manipulation** means working directly with the bits of a number.

<div class="question">

**Interview question: The number without a pair**

Given an array `numbers` in which every number appears twice except one, return the number that appears only once.

**Input:** `numbers = [4, 7, 9, 4, 9]`

**Output:** `7`

**Constraints:**

- <code>1 &lt;= numbers.length &lt;= 3 * 10<sup>4</sup></code>
- <code>-3 * 10<sup>4</sup> &lt;= numbers[i] &lt;= 3 * 10<sup>4</sup></code>
- Every number appears twice, except one number that appears once.
- Use <code>O(1)</code> extra memory.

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
| Fewest moves, every move costs the same: **BFS** | Moves have different costs: **heap** (Dijkstra) | More moves can cost less |
| Fewest notes of ₹500, ₹200, ₹100: **greedy** | Coins of 1, 3 and 4: **dynamic programming** | The largest coin first can be wrong |
| Count the ways: **dynamic programming** | List every way: **backtracking** | We need the answers, not only a number |
| One connection question on a fixed graph: **DFS or BFS** | Questions while links are added: **union find** | We should not search again each time |
| Join overlapping meetings: **intervals** | Count the rooms needed: **intervals with a heap** | We must know which meeting ends next |

<div style="break-before: page"></div>

## Practice: name the pattern

<div style="font-size: 14px; line-height: 1.35">

For each problem, we name the pattern and the words that pointed to it. We do not write code. The answers are after the questions.

1. A printer has up to 8 jobs, each with its own number of pages. It works on only one job in each hour, even if that job finishes early, and a big job can take many hours. We must find the lowest speed, in pages per hour, that finishes all jobs in 8 hours.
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
17. An unsorted list has every number from 0 to n once, except one that is missing. We must find it without extra memory.
18. For each day's share price, we must find how many days pass until the price is higher.
19. We must fill a Sudoku puzzle.
20. A sorted array has repeated values. We must remove the repeats in place.
21. We climb a staircase by 1 or 2 steps at a time. We must count the ways to reach the top.
22. In a social network, we must find the fewest friend links between two people.
23. In a list of page visits, we must find the longest run that has at most 3 different pages.
24. We have as many notes of ₹500, ₹200, ₹100, ₹50 and ₹10 as we need. We must give change with the fewest notes.
25. Bus ticket prices are sorted. We must find two tickets that cost exactly ₹1,000 together.
26. We have the daily sales of a Jaipur shop for one year. We answer thousands of questions such as the total from day 40 to day 95.
27. We have the daily ticket sales of a theatre. We must count the runs of days whose total divides by 5.
28. A folder has files and other folders. We must find its total size.
29. Train coaches are in a linked list. We must find the middle coach in one pass, without counting first.
30. In a linked list, we must reverse every group of 3 nodes.

</div>

<div style="break-before: page"></div>

## Practice answers

<div style="font-size: 13px; line-height: 1.2">

| No. | Pattern | Words that point to it |
| --- | --- | --- |
| 1 | Binary search on the answer | Lowest speed that finishes all jobs |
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
| 17 | Bit manipulation (a sum also works) | One missing number, no extra memory |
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
| 28 | Tree recursion (DFS) | A tree inside a tree |
| 29 | Fast and slow pointers | Middle of a linked list |
| 30 | Linked list reversal | Reverse in groups |

</div>

## The pieces together

| Kind of problem | Patterns we think of first |
| --- | --- |
| Arrays and strings | Hash map, prefix sum, two pointers, sliding window |
| Linked lists | Fast and slow pointers, linked list reversal |
| Order of items | Stack, monotonic stack, heap, intervals |
| Searching a sorted range, or the smallest value that works | Binary search |
| Trees, grids and graphs | Tree recursion, BFS, DFS, topological sort, union find |
| Words | Trie, hash map |
| Choices | Backtracking, greedy, dynamic programming |
| Single bits | Bit manipulation |

<div class="question">

**Interview question: Shortest busy stretch**

Given an array `orders` with the number of orders in each hour, and a number `target`, return the length of the shortest stretch of hours in a row with at least `target` orders.

**Input:** `orders = [120, 300, 90, 250, 200]`, `target = 500`

**Output:** `3`

**Constraints:**

- <code>1 &lt;= orders.length &lt;= 10<sup>5</sup></code>
- <code>0 &lt;= orders[i] &lt;= 10<sup>4</sup></code>
- <code>1 &lt;= target &lt;= 10<sup>9</sup></code>
- At least one stretch reaches the target.

</div>

The data is an array, and the question asks for the shortest continuous part. Order counts are not negative, so we choose a sliding window.

If the interviewer then says that returns can make an hour negative, we say that the simple sliding window no longer works. A prefix sum with a hash map only finds an exact total, so for "at least" we use prefix sums with a monotonic queue. Explaining this change is as useful as writing the code.

For our next problem, we first write one line with the pattern and the words that pointed to it. Only then do we write the code.
