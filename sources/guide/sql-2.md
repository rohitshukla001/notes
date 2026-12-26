# SQL 2

Here we cover the parts of SQL (Structured Query Language) that involve more than one table, and the structures that keep queries fast and data correct.

The reading order of these notes is this:

```text
The tables → Data constraints → JOIN queries → Sub queries
    → Indexes → Transactions
```

<div style="break-inside: avoid">

## 1. The tables we will use

A **relational database** keeps each kind of thing in its own table, and the tables refer to each other by id.

For example, an employee row stores only the id of the department, and the department table stores the name and budget of that department.

**Why we need it.** To join tables, we need at least two of them.

</div>

<div style="break-inside: avoid">

A foreign key is a column whose value must exist as a key in another table.

```sql
CREATE TABLE departments (
    id      INT PRIMARY KEY,
    name    VARCHAR(30) NOT NULL,
    budget  DECIMAL(12, 2)
);

CREATE TABLE employees (
    id             INT PRIMARY KEY,
    name           VARCHAR(50) NOT NULL,
    salary         DECIMAL(10, 2),
    department_id  INT,
    manager_id     INT,
    FOREIGN KEY (department_id) REFERENCES departments(id)
);
```

</div>

<div style="break-inside: avoid">

The table `departments` holds these rows.

```text
 id | name        | budget
----+-------------+-----------
  1 | Engineering | 500000.00
  2 | Sales       | 300000.00
  3 | Marketing   | 150000.00
  4 | Legal       |  80000.00
```

</div>

<div style="break-inside: avoid">

The table `employees` holds these rows. The column `manager_id` holds the id of another employee.

```text
 id | name  | salary   | department_id | manager_id
----+-------+----------+---------------+------------
  1 | Ravi  | 75000.00 |             1 |       NULL
  2 | Amit  | 68000.00 |             1 |          1
  3 | Priya | 59000.00 |             2 |       NULL
  4 | Neha  | 62000.00 |             2 |          3
  5 | Arjun | 54000.00 |             3 |          3
  6 | Kiran | 48000.00 |          NULL |          1
```

</div>

**Two gaps are there on purpose.** Legal has no employees, and Kiran has no department. These two rows show what each [join type](#3-join-queries) does with a row that has no match.

<div style="break-inside: avoid">

## 2. Data constraints

A **constraint** is a rule that the database enforces on a column or a table. The database rejects any statement that breaks a constraint, so wrong data is never saved.

For example, a bug sends a salary of -100, and a `CHECK` constraint rejects it.

**Why we need it.** Many programs can write to one database, but the rule must hold for all of them.

</div>

<div style="break-inside: avoid">

| Constraint | What it does |
| --- | --- |
| `NOT NULL` | Rejects a row where the column has no value |
| `UNIQUE` | Rejects a value that is already in the column |
| `PRIMARY KEY` | Identifies each row. It is `NOT NULL` and `UNIQUE` together |
| `FOREIGN KEY` | Requires the value to exist in another table |
| `CHECK` | Rejects a row that fails a condition |
| `DEFAULT` | Supplies a value when the statement gives none |

</div>

<div style="break-inside: avoid">

This version of `employees` shows the constraints together. It is a separate example, and it has no `manager_id`.

```sql
CREATE TABLE employees (
    id             INT PRIMARY KEY,
    name           VARCHAR(50) NOT NULL,
    email          VARCHAR(100) UNIQUE,
    salary         DECIMAL(10, 2) CHECK (salary > 0),
    status         VARCHAR(10) DEFAULT 'active',
    department_id  INT,
    FOREIGN KEY (department_id) REFERENCES departments(id)
);
```

</div>

<div style="break-inside: avoid">

With the rows above already saved, each of these statements is rejected, and the error message points to the broken rule.

```sql
INSERT INTO employees (id, name) VALUES (7, NULL);
-- name cannot be null

INSERT INTO employees (id, name) VALUES (1, 'Sara');
-- duplicate value for the primary key

INSERT INTO employees (id, name, salary) VALUES (8, 'Sara', -100);
-- check constraint on salary failed

INSERT INTO employees (id, name, department_id) VALUES (9, 'Dev', 99);
-- no department with id 99
```

</div>

<div style="break-inside: avoid">

**`PRIMARY KEY` and `UNIQUE` both reject duplicates, but they differ.**

|  | `PRIMARY KEY` | `UNIQUE` |
| --- | --- | --- |
| How many per table | One | As many as needed |
| Accepts `NULL` | No | Yes |
| Creates an index | Yes | Yes |
| Meaning | This identifies the row | This value is not repeated |

</div>

PostgreSQL and MySQL allow many `NULL` values in a `UNIQUE` column, but SQL Server allows only one. An [index](#5-indexes) is a structure that helps the database find rows.

<div style="break-inside: avoid">

**A foreign key also decides what happens when the referenced row is deleted.** The referenced row is called the parent, and the rows that point to it are the children.

```sql
FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE
```

| Option | When the parent row is deleted |
| --- | --- |
| `RESTRICT` | The delete is refused |
| `CASCADE` | The child rows are deleted too |
| `SET NULL` | The child column becomes `NULL` |

</div>

If we write nothing, the usual default is `NO ACTION`, which also refuses the delete. `SET NULL` works only when the child column accepts `NULL`.

<div style="break-inside: avoid">

**A check in the database protects every path.** A check in one application protects only the requests that pass through that code.

```text
Constraint → the database refuses bad data
Application check → only refuses the paths we remembered to check
```

</div>

<div style="break-inside: avoid">

## 3. JOIN queries

A **join** reads from two tables in one query and matches their rows on related columns. The `ON` part says which columns must match.

For example, we list each employee next to the name of the department.

**Why we need it.** The data is split into several tables, but a screen often shows it together.

</div>

<figure>
<svg viewBox="0 0 700 150" width="92%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle" font-size="12">
  <g stroke="#2f5d8a" stroke-width="1.4">
    <g fill="#e6e9ee"><circle cx="70" cy="45" r="36"/><circle cx="108" cy="45" r="36"/></g>
    <path d="M89 14.4A36 36 0 0 1 89 75.6A36 36 0 0 1 89 14.4Z" fill="#2f5d8a"/>
    <circle cx="270" cy="45" r="36" fill="#e6e9ee"/><circle cx="232" cy="45" r="36" fill="#2f5d8a"/>
    <circle cx="418" cy="45" r="36" fill="#e6e9ee"/><circle cx="456" cy="45" r="36" fill="#2f5d8a"/>
    <g fill="#2f5d8a"><circle cx="592" cy="45" r="36"/><circle cx="630" cy="45" r="36"/></g>
  </g>
  <g fill="#14181c" font-weight="bold" font-size="11.5"><text x="89" y="108">INNER JOIN</text><text x="251" y="108">LEFT JOIN</text><text x="437" y="108">RIGHT JOIN</text><text x="611" y="108">FULL OUTER JOIN</text></g>
  <g fill="#5b6067" font-size="10.5"><text x="89" y="126">rows matching in both</text><text x="251" y="126">all left, matching right</text><text x="437" y="126">all right, matching left</text><text x="611" y="126">everything from both</text></g>
</svg>
<figcaption>The left circle is the table named in FROM. The right circle is the table named in JOIN.</figcaption>
</figure>

<div style="break-inside: avoid">

**`INNER JOIN` returns only the rows that match on both sides.** The letters `e` and `d` are aliases, which are short names for the tables.

```sql
SELECT e.name, d.name AS department
FROM employees e
INNER JOIN departments d ON e.department_id = d.id
ORDER BY e.id;
```

Output:

```text
 name  | department
-------+-------------
 Ravi  | Engineering
 Amit  | Engineering
 Priya | Sales
 Neha  | Sales
 Arjun | Marketing
```

</div>

Kiran is missing because the `department_id` in that row is `NULL`. Legal is missing because no employee points to it. `JOIN` written alone means `INNER JOIN`.

<div style="break-inside: avoid">

**`LEFT JOIN` keeps every row from the left table.** The columns from the right table are `NULL` where there is no match.

```sql
SELECT e.name, d.name AS department
FROM employees e
LEFT JOIN departments d ON e.department_id = d.id
ORDER BY e.id;
```

Output:

```text
 name  | department
-------+-------------
 Ravi  | Engineering
 Amit  | Engineering
 Priya | Sales
 Neha  | Sales
 Arjun | Marketing
 Kiran | NULL
```

</div>

<div style="break-inside: avoid">

**`RIGHT JOIN` keeps every row from the right table.**

```sql
SELECT e.name, d.name AS department
FROM employees e
RIGHT JOIN departments d ON e.department_id = d.id
ORDER BY d.id, e.id;
```

Output:

```text
 name  | department
-------+-------------
 Ravi  | Engineering
 Amit  | Engineering
 Priya | Sales
 Neha  | Sales
 Arjun | Marketing
 NULL  | Legal
```

</div>

Legal now appears with no employee. A `RIGHT JOIN` is the same as a `LEFT JOIN` with the tables swapped, so many teams write only `LEFT JOIN`.

<div style="break-inside: avoid">

**`FULL OUTER JOIN` keeps every row from both sides.**

```sql
SELECT e.name, d.name AS department
FROM employees e
FULL OUTER JOIN departments d ON e.department_id = d.id;
```

</div>

The result contains Kiran with no department, and Legal with no employee. MySQL does not support `FULL OUTER JOIN`. There we combine a `LEFT JOIN` and a `RIGHT JOIN`, using `UNION ALL` and keeping from the second one only the rows that have no employee.

<div style="break-inside: avoid">

**A self join joins a table to itself.** We use it to read a hierarchy, such as employees and their managers, that is stored in one table. Each side needs its own alias.

```sql
SELECT e.name AS employee, m.name AS manager
FROM employees e
LEFT JOIN employees m ON e.manager_id = m.id
ORDER BY e.id;
```

Output:

```text
 employee | manager
----------+---------
 Ravi     | NULL
 Amit     | Ravi
 Priya    | NULL
 Neha     | Priya
 Arjun    | Priya
 Kiran    | Ravi
```

</div>

**`CROSS JOIN` pairs every row with every row, and we give it no `ON`.** Six employees and four departments give twenty-four rows. We rarely want this. An accidental cross join usually comes from listing two tables with a comma and forgetting the condition.

<div style="break-inside: avoid">

| Join | Returns |
| --- | --- |
| `INNER JOIN` | Rows that match on both sides |
| `LEFT JOIN` | All left rows, plus matches from the right |
| `RIGHT JOIN` | All right rows, plus matches from the left |
| `FULL OUTER JOIN` | Everything from both sides |
| `SELF JOIN` | A table joined to itself, using two aliases |
| `CROSS JOIN` | Every combination of rows |

</div>

`SELF JOIN` is not a keyword. It is the name for this use of an ordinary join.

<div style="break-inside: avoid">

**A filter in `WHERE` and a filter in `ON` behave differently in an outer join.** An outer join is a `LEFT`, `RIGHT` or `FULL OUTER` join.

```text
Filter in WHERE   → after the join, drops unmatched rows too
Filter in ON      → while joining, keeps the outer rows
```

</div>

A common mistake is to put a condition on the right table into `WHERE`. A comparison with `NULL` is never true, so the unmatched rows disappear and the `LEFT JOIN` behaves like an `INNER JOIN`. The test `IS NULL` is the exception, because it keeps them.

<div style="break-inside: avoid">

## 4. Sub queries

A **subquery** is a `SELECT` inside another statement. The result of the inner query is used by the outer query.

For example, to find who earns more than average, we must first calculate the average.

**Why we need it.** Some questions need the answer to another question first.

</div>

<div style="break-inside: avoid">

**A scalar subquery returns one value.** For this reason, we can use it next to a comparison operator, such as `>`.

```sql
SELECT name, salary
FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees);
```

The average is 61000.00.

Output:

```text
 name | salary
------+----------
 Ravi | 75000.00
 Amit | 68000.00
 Neha | 62000.00
```

</div>

<div style="break-inside: avoid">

**A multi-row subquery returns a column of values.** We use it with `IN`.

```sql
SELECT name
FROM employees
WHERE department_id IN (
    SELECT id FROM departments WHERE name IN ('Sales', 'Marketing')
);
```

Output:

```text
 name
-------
 Priya
 Neha
 Arjun
```

</div>

<div style="break-inside: avoid">

**A correlated subquery reads a column from the outer query.** We can think of it as running once for each outer row, although the database may find a faster way.

```sql
SELECT e.name, e.salary
FROM employees e
WHERE e.salary > (
    SELECT AVG(s.salary)
    FROM employees s
    WHERE s.department_id = e.department_id
);
```

Output:

```text
 name | salary
------+----------
 Ravi | 75000.00
 Neha | 62000.00
```

</div>

Each employee is compared with the average of the employee's own department, and not of the whole company. Kiran is not listed. The department in that row is `NULL`, so the inner query matches no rows and returns `NULL`, and a comparison with `NULL` is never true.

<div style="break-inside: avoid">

**`EXISTS` asks whether the subquery returns any row at all.** The database can stop at the first row that it finds.

```sql
SELECT d.name
FROM departments d
WHERE EXISTS (SELECT 1 FROM employees e WHERE e.department_id = d.id);
```

Output:

```text
 name
-------------
 Engineering
 Sales
 Marketing
```

</div>

Legal is not listed, because no employee belongs to it. `SELECT 1` is the usual form here, because `EXISTS` only checks whether a row came back.

<div style="break-inside: avoid">

**A subquery in `FROM` is called a derived table.** We give it a name with `AS`. MySQL requires the name, and so does PostgreSQL before version 16.

```sql
SELECT department_id, headcount
FROM (
    SELECT department_id, COUNT(*) AS headcount
    FROM employees
    WHERE department_id IS NOT NULL
    GROUP BY department_id
) AS counts
WHERE headcount > 1
ORDER BY department_id;
```

Output:

```text
 department_id | headcount
---------------+-----------
             1 |         2
             2 |         2
```

</div>

**Should we use a subquery or a join?** The database often builds the same plan for both, although a join is sometimes faster. A query plan is the list of steps that the database chooses. We write the clearer one first, and we check the plan if it is slow.

<div style="break-inside: avoid">

In short, the difference in meaning is this.

```text
Subquery → one question inside another
Join     → two tables read side by side
```

</div>

<div style="break-inside: avoid">

## 5. Indexes

An **index** is a separate structure that points to rows, so the database can find them without reading the whole table. It works like the index at the back of a book, where we look up a word and do not read every page.

For example, we search one million employees for one department, and an index leads to the matching rows.

**Why we need it.** Reading every row becomes slow as a table grows. This statement creates an index on the department column.

```sql
CREATE INDEX idx_employees_department ON employees(department_id);
```

</div>

Without an index, `WHERE department_id = 1` reads every row, which is a million rows in a large table. With the index, the database reads only the matching part. On six rows it may still read the whole table. MySQL already creates an index for a foreign key column.

<div style="break-inside: avoid">

**`EXPLAIN` shows the plan of a query.**

```sql
EXPLAIN SELECT * FROM employees WHERE department_id = 1;
```

</div>

We check whether the plan shows an index scan or a full table scan, which reads every row. PostgreSQL writes a full scan as `Seq Scan`, and MySQL writes `type: ALL`.

<div style="break-inside: avoid">

| Kind | What it is |
| --- | --- |
| Single column | One column, the common case |
| Composite | Several columns, in a fixed order |
| Unique | Also rejects duplicate values |
| Primary key | Created automatically for the primary key |

</div>

<div style="break-inside: avoid">

**A composite index is used from left to right.** This is called the leftmost prefix rule, and interviewers often ask about it.

```sql
CREATE INDEX idx_emp_dept_salary ON employees(department_id, salary);
```

| Query | Uses the index |
| --- | --- |
| `WHERE department_id = 1` | Yes |
| `WHERE department_id = 1 AND salary > 60000` | Yes |
| `WHERE salary > 60000` | Usually no, the first column is missing |

</div>

An index on `(a, b)` helps a query on `a`, and a query on `a` and `b` together. It usually does not help a query on `b` alone, although some databases can use it in a less efficient way.

**Indexes have a cost.** An `INSERT` or `DELETE` must update the indexes of the table, and an `UPDATE` must update those that it affects. Each index also uses disk space. An index that no query uses slows down writes and does not help any read.

<div style="break-inside: avoid">

**Sometimes an index exists but is not used.** Suppose that we have also created an index on `name`. These queries show two common reasons.

```sql
-- Not used: the column is wrapped in a function
SELECT * FROM employees WHERE UPPER(name) = 'RAVI';

-- Not used: the pattern starts with a wildcard
SELECT * FROM employees WHERE name LIKE '%vi';

-- Used
SELECT * FROM employees WHERE name = 'Ravi';
```

</div>

<div style="break-inside: avoid">

The first query changes the column with a function, and the second pattern starts with `%`, so a normal index cannot help. In short:

```text
Index → faster reads, slower writes
```

</div>

**We index the columns that queries use to find and sort rows.** These are the columns in `WHERE`, in `JOIN ... ON` and in `ORDER BY`. An index rarely helps on a small table, or on a column with only a few different values, because the database often reads the whole table anyway.

<div style="break-inside: avoid">

## 6. Transactions

A **transaction** is a group of statements that the database treats as one unit. Either every statement takes effect, or none of them does.

For example, we move 10000 of budget from Engineering to Sales, which takes two statements.

**Why we need it.** Some changes are correct only when they happen together. The transfer is written like this.

```sql
UPDATE departments SET budget = budget - 10000 WHERE id = 1;
UPDATE departments SET budget = budget + 10000 WHERE id = 2;
```

</div>

If the database stops between the two statements, Engineering has lost the money and Sales has not received it. Neither statement is wrong alone, but the total is now 10000 too small.

<div style="break-inside: avoid">

### ACID

**ACID (Atomicity, Consistency, Isolation, Durability)** is the name for the four guarantees that a transaction gives.

For example, when we move budget from Engineering to Sales, both rows change together and no constraint is broken. Other transfers do not see the half-finished work, and a power cut after the commit does not lose the change.

<figure>
<svg viewBox="0 0 700 110" width="92%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle" font-size="12">
  <g fill="#2f5d8a"><rect x="67" y="4" width="40" height="32" rx="3"/><rect x="242" y="4" width="40" height="32" rx="3"/><rect x="418" y="4" width="40" height="32" rx="3"/><rect x="593" y="4" width="40" height="32" rx="3"/></g>
  <g fill="#ffffff" font-size="15" font-weight="bold"><text x="87" y="25">A</text><text x="262" y="25">C</text><text x="438" y="25">I</text><text x="613" y="25">D</text></g>
  <g fill="#14181c" font-weight="bold"><text x="87" y="56">Atomicity</text><text x="262" y="56">Consistency</text><text x="438" y="56">Isolation</text><text x="613" y="56">Durability</text></g>
  <g fill="#5b6067" font-size="10.5"><text x="87" y="75">Every statement takes</text><text x="87" y="90">effect, or none does</text><text x="262" y="75">The data always obeys</text><text x="262" y="90">its rules</text><text x="438" y="75">Concurrent transactions</text><text x="438" y="90">do not see unfinished work</text><text x="613" y="75">Once committed, it</text><text x="613" y="90">survives a crash</text></g>
</svg>
<figcaption>Concurrent transactions are transactions that run at the same time. Isolation is the one guarantee that has levels.</figcaption>
</figure>

</div>

**Atomicity.** The transfer either moves the budget or leaves both rows as they were. It is never possible that one row changes and the other does not.

**Consistency.** Every constraint still holds when the transaction ends. For example, with `CHECK (budget >= 0)`, the database refuses a statement that would take a department below zero.

**After a refused statement, we roll back the transaction.** PostgreSQL then accepts nothing but a rollback. MySQL undoes only the failed statement and keeps the transaction open, so our code must run `ROLLBACK`. If our code commits instead, the other half of the transfer is saved.

**Isolation.** Two transfers that run at the same time should not see the half-finished work of each other. How strictly the database does this is a [setting](#isolation-levels).

**Durability.** When the database says that a transaction is committed, the change is stored on disk, and a power cut does not lose it. The database first records each change in a write-ahead log, which is a file, so it can restore the change after a restart.

<div style="break-inside: avoid">

The four guarantees in short are these.

```text
Atomicity   → all of it, or none of it
Consistency → the rules still hold afterwards
Isolation   → others do not see it until it is done
Durability  → once done, it stays done
```

</div>

<div style="break-inside: avoid">

### BEGIN, COMMIT and ROLLBACK

**`BEGIN`, `COMMIT` and `ROLLBACK`** are the three keywords that control a transaction.

For example, in the budget transfer we run `BEGIN`, then the two `UPDATE` statements, and then `COMMIT`.

| Keyword | What it does |
| --- | --- |
| `BEGIN` | Starts a transaction. Also written `START TRANSACTION` |
| `COMMIT` | Keeps everything done since the transaction started |
| `ROLLBACK` | Undoes everything done since the transaction started |

```text
        BEGIN
          ↓
   statements run
       ↙      ↘
  COMMIT      ROLLBACK
   kept        undone
```

</div>

<div style="break-inside: avoid">

This transfer works.

```sql
BEGIN;

UPDATE departments SET budget = budget - 10000 WHERE id = 1;
UPDATE departments SET budget = budget + 10000 WHERE id = 2;

COMMIT;
```

The rows look like this afterwards.

```text
 id | name        | budget
----+-------------+-----------
  1 | Engineering | 490000.00
  2 | Sales       | 310000.00
```

</div>

If we replace `COMMIT` with `ROLLBACK`, both rows stay exactly as they started.

**Without `BEGIN`, every statement is its own transaction.** This is called autocommit mode, and it is the usual default in PostgreSQL, MySQL and SQL Server. The first `UPDATE` of a transfer is then already permanent before the second one runs.

<div style="break-inside: avoid">

```text
Autocommit on → one statement, one transaction
BEGIN         → many statements, one transaction
```

</div>

<div style="break-inside: avoid">

### SAVEPOINT

A **savepoint** marks a point inside a transaction, so we can undo back to that point without undoing everything.

For example, we move the budget, set a savepoint and then charge a fee of 500. If the fee was wrong, we undo only the fee.

| Keyword | What it does |
| --- | --- |
| `SAVEPOINT name` | Marks a point to return to |
| `ROLLBACK TO SAVEPOINT name` | Undoes the work done after the mark |
| `RELEASE SAVEPOINT name` | Removes the mark and keeps the work |

</div>

<div style="break-inside: avoid">

```sql
BEGIN;

UPDATE departments SET budget = budget - 10000 WHERE id = 1;
UPDATE departments SET budget = budget + 10000 WHERE id = 2;

SAVEPOINT transfer_done;

UPDATE departments SET budget = budget - 500 WHERE id = 1;   -- a fee
-- the fee was wrong

ROLLBACK TO SAVEPOINT transfer_done;

COMMIT;
```

</div>

The transfer was kept, but the fee was not. A plain `ROLLBACK` would have undone both.

<div style="break-inside: avoid">

```text
ROLLBACK              → undo the whole transaction
ROLLBACK TO SAVEPOINT → undo part of it, transaction stays open
```

</div>

<div style="break-inside: avoid">

### Isolation levels

An **isolation level** says how much one transaction can see of the work of another. A stricter level prevents more problems, but it lets less work run at the same time.

For example, a report reads a salary while another transaction is changing it.

**Why we need it.** Transactions that run together can read values that change while they run.

</div>

<div style="break-inside: avoid">

**A dirty read is reading a change that was never committed.** In this timeline, Session B uses the level `READ UNCOMMITTED`. A session is one connection to the database.

```text
Time  Session A                        Session B
----  -------------------------------  -----------------------------
 1    BEGIN;
 2    UPDATE employees
      SET salary = 90000 WHERE id = 1;
 3                                     BEGIN;
 4                                     SELECT salary FROM employees
                                       WHERE id = 1;
                                       -- reads 90000
 5    ROLLBACK;
 6                                     -- B acted on a number that
                                       -- never existed
```

</div>

This can happen in MySQL. PostgreSQL never allows a dirty read, even when we ask for `READ UNCOMMITTED`.

<div style="break-inside: avoid">

**A non-repeatable read is when the same row gives two different answers in one transaction.** This timeline runs at `READ COMMITTED`.

```text
Time  Session A                        Session B
----  -------------------------------  -----------------------------
 1                                     BEGIN;
 2                                     SELECT salary FROM employees
                                       WHERE id = 1;
                                       -- reads 75000
 3    UPDATE employees
      SET salary = 80000 WHERE id = 1;
 4    COMMIT;
 5                                     SELECT salary FROM employees
                                       WHERE id = 1;
                                       -- reads 80000, same query
```

</div>

<div style="break-inside: avoid">

**A phantom read is when the same query returns a different set of rows.** This timeline also runs at `READ COMMITTED`.

```text
Time  Session A                        Session B
----  -------------------------------  -----------------------------
 1                                     BEGIN;
 2                                     SELECT COUNT(*) FROM employees
                                       WHERE salary > 60000;
                                       -- 3 rows
 3    INSERT INTO employees
      VALUES (7, 'Sara', 71000, 1, 1);
 4    COMMIT;
 5                                     SELECT COUNT(*) FROM employees
                                       WHERE salary > 60000;
                                       -- 4 rows
```

</div>

<div style="break-inside: avoid">

The four levels of the SQL standard allow these problems.

| Level | Dirty read | Non-repeatable read | Phantom read |
| --- | --- | --- | --- |
| `READ UNCOMMITTED` | Possible | Possible | Possible |
| `READ COMMITTED` | Prevented | Possible | Possible |
| `REPEATABLE READ` | Prevented | Prevented | Possible |
| `SERIALIZABLE` | Prevented | Prevented | Prevented |

We can set the level for a transaction with this statement.

```sql
SET TRANSACTION ISOLATION LEVEL REPEATABLE READ;
```

</div>

In PostgreSQL, we run it just after `BEGIN`. In MySQL, we run it before `START TRANSACTION`.

**The default level is not the same everywhere.** PostgreSQL, Oracle and SQL Server use `READ COMMITTED`. MySQL with InnoDB, its usual storage engine, uses `REPEATABLE READ`. A plain `SELECT` there, and in PostgreSQL at this level, does not see phantom rows, although the standard allows them.

**`SERIALIZABLE` makes transactions behave as if they ran one after another.** It is the safest level and the slowest. The database may cancel a transaction, so our code must be ready to run it again. It is worth using for moving money, but rarely for a report.

<div style="break-inside: avoid">

### Deadlocks

A **deadlock** happens when two transactions each hold a lock that the other one needs, so neither can continue. A lock stops other transactions from changing a row until the holder ends.

For example, two sessions update the same two employees in opposite order.

**Why we need it.** Deadlocks appear as errors in real systems, so we must understand them. The timeline below shows one.

```text
Time  Session A                        Session B
----  -------------------------------  -----------------------------
 1    BEGIN;                           BEGIN;
 2    UPDATE employees
      SET salary = 76000 WHERE id = 1;
 3                                     UPDATE employees
                                       SET salary = 69000 WHERE id = 2;
 4    UPDATE employees
      SET salary = 69000 WHERE id = 2;
      -- waits for B
 5                                     UPDATE employees
                                       SET salary = 76000 WHERE id = 1;
                                       -- waits for A
```

</div>

The database detects the deadlock, chooses one transaction and rolls it back with a deadlock error. The other transaction continues.

<div style="break-inside: avoid">

**Two habits reduce deadlocks.** We lock rows in the same order everywhere, so two transactions never take them in opposite order. We also keep transactions short, because a transaction holds its locks until it ends.

```text
Deadlock → both waiting, neither finishing
Fix      → same lock order, shorter transactions
```

</div>

<div style="break-inside: avoid">

## The pieces together

| Topic | What it gives us |
| --- | --- |
| `NOT NULL`, `CHECK` | The database refuses bad values |
| `PRIMARY KEY` | Every row can be identified |
| `FOREIGN KEY` | A reference always points to a row that exists |
| `INNER JOIN` | Rows that are present in both tables |
| `LEFT JOIN` | Every row of one table, matched where possible |
| Self join | A hierarchy stored in one table |
| Scalar subquery | One value calculated for the outer query |
| Correlated subquery | A value calculated for each outer row |
| `EXISTS` | Whether any matching row exists |
| Index | Finding rows without reading all of them |
| `BEGIN`, `COMMIT` | Several statements kept as one unit |
| `ROLLBACK` | Undoing everything since `BEGIN` |
| `SAVEPOINT` | Undoing a part of a transaction |
| Isolation level | How strictly transactions that run together are separated |

</div>

For example, in a payroll application, `employees.department_id` is a foreign key, so we cannot delete a department that still has employees. `CHECK (salary > 0)` stops a negative salary.

The monthly report is a `LEFT JOIN` from `departments` with `COUNT(e.id)`, so an empty department still appears with a zero. The reporting screen filters by department, so `department_id` has an index.

**Practice line.** Take a `LEFT JOIN` and move a condition on the right table from `ON` into `WHERE`, and watch the unmatched rows disappear. Then open two sessions in MySQL and run the dirty read timeline at `READ UNCOMMITTED` and again at `READ COMMITTED`.
