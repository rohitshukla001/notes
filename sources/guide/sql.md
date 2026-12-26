# SQL

**SQL (Structured Query Language)** is the language for working with data in a relational database. A relational database stores data in tables, which are made of rows and columns. We describe what we want, and the database decides how to fetch it.

The reading order of these notes is this:

```text
The table → Keyword groups → Datatypes → Operators → Aggregate queries
```

<div style="break-inside: avoid">

## 1. The table we will use

A **table** holds one kind of thing. Each row is one item, and each column is one fact about that item.

For example, our table `employees` keeps the name, department, salary and hiring date of each person.

**Why we need it.** The examples are easier to follow when they all use the same data.

</div>

<div style="break-inside: avoid">

Every example below starts from this one table, as it is shown here. `CREATE TABLE` defines the columns and the [type](#3-datatypes) of each one. A primary key is a column whose value is different in every row, and `NOT NULL` means that a value is required.

```sql
CREATE TABLE employees (
    id          INT PRIMARY KEY,
    name        VARCHAR(50) NOT NULL,
    department  VARCHAR(30),
    salary      DECIMAL(10, 2),
    hired_on    DATE
);
```

</div>

<div style="break-inside: avoid">

These are the rows that it holds.

```text
 id | name  | department  | salary   | hired_on
----+-------+-------------+----------+------------
  1 | Ravi  | Engineering | 75000.00 | 2020-06-15
  2 | Amit  | Engineering | 68000.00 | 2021-03-01
  3 | Priya | Sales       | 59000.00 | 2019-11-20
  4 | Neha  | Sales       | 62000.00 | 2022-08-05
  5 | Arjun | Marketing   | 54000.00 | 2023-01-10
  6 | Kiran | NULL        | 48000.00 | 2024-02-14
```

</div>

Kiran has no department. SQL writes a missing value as `NULL`, and we use this row to show [how SQL treats it](#4-operators).

<div style="break-inside: avoid">

## 2. Keyword groups

**Keyword groups** are the five groups that SQL statements are divided into by what they do. SQL keywords are words that have a fixed meaning for the database.

For example, `SELECT` only reads, but `DROP` removes a whole table, so the two are in different groups.

**Why we need it.** The group tells us what a statement can change and how careful we must be with it. Naming the group of a statement is also a common interview question.

</div>

<figure>
<svg viewBox="0 0 700 195" width="92%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle" font-size="12">
  <rect x="315" y="6" width="70" height="28" rx="3" fill="#2f5d8a"/>
  <path d="M350 34V55M80 55H620M80 55V74M215 55V74M350 55V74M485 55V74M620 55V74" stroke="#5b6067" fill="none"/>
  <g fill="#2f5d8a"><rect x="24" y="74" width="112" height="28" rx="3"/><rect x="159" y="74" width="112" height="28" rx="3"/><rect x="294" y="74" width="112" height="28" rx="3"/><rect x="429" y="74" width="112" height="28" rx="3"/><rect x="564" y="74" width="112" height="28" rx="3"/></g>
  <g fill="#ffffff"><text x="350" y="24">SQL</text><text x="80" y="92">DDL</text><text x="215" y="92">DML</text><text x="350" y="92">DQL</text><text x="485" y="92">DCL</text><text x="620" y="92">TCL</text></g>
  <g fill="#5b6067" font-size="10.5"><text x="80" y="118">Data Definition</text><text x="215" y="118">Data Manipulation</text><text x="350" y="118">Data Query</text><text x="485" y="118">Data Control</text><text x="620" y="118">Transaction Control</text></g>
  <g fill="#1f3f5f" font-size="11"><text x="80" y="138">CREATE</text><text x="80" y="153">ALTER</text><text x="80" y="168">DROP</text><text x="80" y="183">TRUNCATE</text><text x="215" y="138">INSERT</text><text x="215" y="153">UPDATE</text><text x="215" y="168">DELETE</text><text x="350" y="138">SELECT</text><text x="485" y="138">GRANT</text><text x="485" y="153">REVOKE</text><text x="620" y="138">COMMIT</text><text x="620" y="153">ROLLBACK</text><text x="620" y="168">SAVEPOINT</text></g>
</svg>
<figcaption>DDL changes the structure of the data. DML changes the data itself. DQL only reads it.</figcaption>
</figure>

<div style="break-inside: avoid">

A [transaction](#tcl-transaction-control-language) is a group of statements that the database treats as one unit. To commit is to keep its changes, and to roll back is to undo them.

| Group | Changes | Can it be rolled back |
| --- | --- | --- |
| DDL (Data Definition Language) | The structure: tables and columns | Depends on the database |
| DML (Data Manipulation Language) | The rows inside a table | Yes, before we commit |
| DQL (Data Query Language) | Nothing. It only reads | Nothing to roll back |
| DCL (Data Control Language) | Who is allowed to do what | Depends on the database |
| TCL (Transaction Control Language) | Whether recent changes are kept or undone | It does the rolling back |

</div>

**The answer for DDL and DCL depends on the database.** In PostgreSQL, we can roll back `CREATE`, `DROP`, `TRUNCATE` and `GRANT` inside a transaction. MySQL commits them automatically as soon as they run, so they cannot be undone there.

<div style="break-inside: avoid">

### DDL, Data Definition Language

**DDL** is the group of statements that changes the structure of the database, and not the values in its rows.

For example, we add an `email` column to `employees`.

**Why we need it.** Tables must be created before we can store data, and they change as the application grows.

| Keyword | What it does |
| --- | --- |
| `CREATE` | Makes a new table |
| `ALTER` | Changes a table that already exists |
| `TRUNCATE` | Removes every row and keeps the table |
| `DROP` | Removes the table itself |

</div>

<div style="break-inside: avoid">

```sql
-- CREATE: a new table
CREATE TABLE departments (
    id    INT PRIMARY KEY,
    name  VARCHAR(30) NOT NULL
);

-- ALTER: add a column
ALTER TABLE employees ADD COLUMN email VARCHAR(100);

-- ALTER: remove a column
ALTER TABLE employees DROP COLUMN email;

-- ALTER: rename the table
ALTER TABLE departments RENAME TO teams;

-- TRUNCATE: every row goes, the table stays
TRUNCATE TABLE teams;

-- DROP: remove the table itself
DROP TABLE teams;
```

</div>

**`TRUNCATE` keeps the table, but `DROP` removes it.** After `TRUNCATE`, the table still exists and `SELECT` returns no rows. After `DROP`, the same `SELECT` fails, because the table no longer exists.

**Changing the type of a column is written differently in different databases.** MySQL uses `MODIFY COLUMN`, and PostgreSQL uses `ALTER COLUMN ... TYPE`.

<div style="break-inside: avoid">

### DML, Data Manipulation Language

**DML** is the group of statements that changes the rows of a table.

For example, we add a new employee, raise a salary, and remove a person who has left.

**Why we need it.** The data of an application changes every day.

| Keyword | What it does |
| --- | --- |
| `INSERT` | Adds new rows |
| `UPDATE` | Changes rows that exist |
| `DELETE` | Removes rows |

</div>

<div style="break-inside: avoid">

**`INSERT` adds rows.** We can add several rows in one statement.

```sql
INSERT INTO employees (id, name, department, salary, hired_on)
VALUES
    (7, 'Sara', 'Engineering', 71000.00, '2024-05-02'),
    (8, 'Dev',  'Sales',       57000.00, '2024-06-11');
```

Output:

```text
2 rows inserted
```

</div>

**We name the columns, although it is longer to type.** Without the list, the values must follow the column order of the table. When somebody adds a column later, MySQL rejects such an insert, and PostgreSQL gives the new column its default value without any error.

<div style="break-inside: avoid">

**`UPDATE` changes rows that already exist.** `SET` says which columns change, and `WHERE` says which rows change.

```sql
UPDATE employees
SET salary = salary * 1.10
WHERE department = 'Sales';
```

Output:

```text
2 rows updated
```

</div>

<div style="break-inside: avoid">

The two changed rows now look like this.

```text
 id | name  | department | salary
----+-------+------------+----------
  3 | Priya | Sales      | 64900.00
  4 | Neha  | Sales      | 68200.00
```

</div>

<div style="break-inside: avoid">

**An `UPDATE` without `WHERE` changes every row in the table.** We can undo it only if it runs inside a transaction that is not yet committed. By default, many tools commit each statement at once.

```sql
UPDATE employees SET salary = 0;   -- every employee, not one
```

</div>

**A safe habit is to write a `SELECT` first.**

1. We write the same filter as a `SELECT`.
2. We check the rows that come back.
3. We change the statement into an `UPDATE`.

<div style="break-inside: avoid">

**`DELETE` removes rows.** Like `UPDATE`, it takes a `WHERE`, and without one it removes every row.

```sql
DELETE FROM employees
WHERE id = 6;
```

Output:

```text
1 row deleted
```

</div>

<div style="break-inside: avoid">

Three statements remove data, and interviews often ask for the difference.

|  | `DELETE` | `TRUNCATE` | `DROP` |
| --- | --- | --- | --- |
| Removes | Chosen rows | All rows | The whole table |
| Takes a `WHERE` | Yes | No | No |
| Table still exists | Yes | Yes | No |
| Group | DML | DDL | DDL |
| Can be rolled back | Yes, before commit | PostgreSQL yes, MySQL no | PostgreSQL yes, MySQL no |
| Speed on a large table | Slow, row by row | Fast | Fast |

```text
DELETE   → some rows, undoable
TRUNCATE → all rows, table stays
DROP     → table and rows both gone
```

</div>

<div style="break-inside: avoid">

### DQL, Data Query Language

**DQL** is the group that has one keyword, `SELECT`. It reads data and changes nothing.

For example, a screen shows the names and salaries of the engineers.

**Why we need it.** Most of the time, an application needs to read data.

| Keyword | What it does |
| --- | --- |
| `SELECT` | Reads rows |

</div>

<div style="break-inside: avoid">

```sql
SELECT name, salary
FROM employees
WHERE department = 'Engineering';
```

Output:

```text
 name | salary
------+----------
 Ravi | 75000.00
 Amit | 68000.00
```

</div>

**`SELECT *` returns every column.** It is useful when we explore data, but it is a poor choice in application code, because the result changes when somebody adds a column.

<div style="break-inside: avoid">

**`ORDER BY` sorts the rows, and `LIMIT` sets the largest number of rows that come back.** Without `ORDER BY`, the database may return rows in any order.

```sql
SELECT name, salary
FROM employees
WHERE salary > 60000
ORDER BY salary DESC
LIMIT 2;
```

Output:

```text
 name | salary
------+----------
 Ravi | 75000.00
 Amit | 68000.00
```

</div>

`DESC` puts the highest value first, and `ASC` puts the lowest value first. `ASC` is the default, so we usually leave it out.

<div style="break-inside: avoid">

**`DISTINCT` removes repeated rows from the result.**

```sql
SELECT DISTINCT department FROM employees
WHERE department IS NOT NULL
ORDER BY department;
```

Output:

```text
 department
-------------
 Engineering
 Marketing
 Sales
```

</div>

<div style="break-inside: avoid">

### DCL, Data Control Language

**DCL** is the group of statements that decides who is allowed to do what in the database. An administrator usually runs these statements, and not the application.

For example, a reporting tool may read the employees, but it must not add new ones.

**Why we need it.** Each user should get only the access that the work needs.

| Keyword | What it does |
| --- | --- |
| `GRANT` | Gives a user a permission |
| `REVOKE` | Takes a permission away |

</div>

<div style="break-inside: avoid">

```sql
-- GRANT: let a user read and add rows
GRANT SELECT, INSERT ON employees TO reporting_user;

-- REVOKE: take one of those back
REVOKE INSERT ON employees FROM reporting_user;
```

</div>

After these two statements, `reporting_user` can still read `employees`, but can no longer insert into it.

<div style="break-inside: avoid">

### TCL, Transaction Control Language

**TCL** is the fifth group, and it controls transactions.

For example, we start a transaction, raise a salary, see that the number is wrong, and run `ROLLBACK`.

**Why we need it.** Some changes must succeed together or not happen at all.

| Keyword | What it does |
| --- | --- |
| `COMMIT` | Keeps the changes of the transaction |
| `ROLLBACK` | Undoes the changes of the transaction |
| `SAVEPOINT` | Marks a point that we can roll back to |

</div>

<div style="break-inside: avoid">

## 3. Datatypes

A **datatype** is the type of a column. It decides what can be stored in the column and how much space a value takes. Every column has one.

For example, the column `hired_on` has the type `DATE`, so the database rejects the text `'tomorrow morning'`.

**Why we need it.** The right type stops wrong data from being saved.

</div>

<div style="break-inside: avoid">

| Type | Holds | Example |
| --- | --- | --- |
| `INT` | A whole number | `42` |
| `BIGINT` | A larger whole number | `9876543210` |
| `DECIMAL(p, s)` | An exact decimal, `p` digits with `s` after the point | `75000.00` |
| `FLOAT`, `DOUBLE` | An approximate decimal | `3.14159` |
| `VARCHAR(n)` | Text up to `n` characters | `'Ravi'` |
| `CHAR(n)` | Text of exactly `n` characters, padded | `'IN'` |
| `TEXT` | Long text | A description |
| `BOOLEAN` | `TRUE` or `FALSE` | `TRUE` |
| `DATE` | A date | `'2020-06-15'` |
| `TIME` | A time | `'09:30:00'` |
| `TIMESTAMP` | A date and a time | `'2020-06-15 09:30:00'` |

```text
Money     → DECIMAL, never FLOAT
Short text → VARCHAR(n)
Long text  → TEXT
```

</div>

PostgreSQL writes `DOUBLE` as `DOUBLE PRECISION`. In MySQL, `TEXT` holds up to 65,535 bytes, and `BOOLEAN` is stored as a small number.

**We never use `FLOAT` for money.** `FLOAT` stores an approximate value, so adding the stored values `0.1` and `0.2` does not give exactly `0.3`. This is acceptable for a measurement but wrong for a salary, so `salary` is `DECIMAL(10, 2)`.

**`VARCHAR(50)` and `CHAR(50)` use space differently.** `VARCHAR(50)` uses only the space that the text needs. `CHAR(50)` always uses fifty characters and fills the rest with spaces.

<div style="break-inside: avoid">

## 4. Operators

An **operator** is a symbol or a keyword that compares or combines values. We use operators mostly inside `WHERE`, which is the part of a statement that filters rows.

For example, we want only the employees who earn between 55,000 and 65,000.

**Why we need it.** We rarely want every row.

</div>

<div style="break-inside: avoid">

| Kind | Operators |
| --- | --- |
| Comparison | `=`, `<>`, `>`, `<`, `>=`, `<=` |
| Logical | `AND`, `OR`, `NOT` |
| Range | `BETWEEN a AND b` |
| Set | `IN (...)`, `NOT IN (...)` |
| Pattern | `LIKE`, with `%` for any text and `_` for one character |
| Missing value | `IS NULL`, `IS NOT NULL` |
| Arithmetic | `+`, `-`, `*`, `/`, `%` |

</div>

<div style="break-inside: avoid">

`<>` means not equal, and most databases also accept `!=`. `BETWEEN` includes both of its limits.

```sql
SELECT name, salary FROM employees
WHERE salary BETWEEN 55000 AND 65000;
```

Output:

```text
 name  | salary
-------+----------
 Priya | 59000.00
 Neha  | 62000.00
```

</div>

<div style="break-inside: avoid">

**`LIKE` matches a pattern and not an exact value.** The pattern `'A%'` means any name that starts with A.

```sql
SELECT name FROM employees WHERE name LIKE 'A%';
```

Output:

```text
 name
-------
 Amit
 Arjun
```

</div>

<div style="break-inside: avoid">

**`NULL` is not a value, so `=` never matches it.** `WHERE department = NULL` returns no rows, not even the row of Kiran. We must use `IS NULL` to find a missing value.

```sql
SELECT name FROM employees WHERE department IS NULL;
```

Output:

```text
 name
-------
 Kiran
```

</div>

<div style="break-inside: avoid">

## 5. Aggregate queries

An **aggregate function** reads many rows and returns one value.

For example, a manager asks for the total salary of the company.

**Why we need it.** Reports need totals and averages, and not every row.

| Function | What it does |
| --- | --- |
| `COUNT` | Counts rows |
| `SUM` | Adds the values together |
| `AVG` | Returns the average |
| `MIN` | Returns the smallest value |
| `MAX` | Returns the largest value |

</div>

<div style="break-inside: avoid">

This query runs the functions over the whole table. `AS` gives a column of the result a name. The number of decimal places in an average differs between databases.

```sql
SELECT COUNT(*)    AS employees,
       SUM(salary) AS total_salary,
       AVG(salary) AS average_salary,
       MIN(salary) AS lowest,
       MAX(salary) AS highest
FROM employees;
```

Output:

```text
 employees | total_salary | average_salary | lowest   | highest
-----------+--------------+----------------+----------+----------
         6 |    366000.00 |       61000.00 | 48000.00 | 75000.00
```

</div>

<div style="break-inside: avoid">

**Aggregates skip `NULL`, but `COUNT(*)` counts every row.** Interviews often ask about this difference.

```sql
SELECT COUNT(*)          AS all_rows,
       COUNT(department) AS with_department
FROM employees;
```

Output:

```text
 all_rows | with_department
----------+-----------------
        6 |               5
```

</div>

`COUNT(department)` counts only the rows where `department` has a value, so it leaves out Kiran.

<div style="break-inside: avoid">

**`GROUP BY` splits the rows into groups and runs the aggregate on each group.**

```sql
SELECT department,
       COUNT(*)    AS headcount,
       AVG(salary) AS average_salary
FROM employees
WHERE department IS NOT NULL
GROUP BY department
ORDER BY department;
```

Output:

```text
 department  | headcount | average_salary
-------------+-----------+----------------
 Engineering |         2 |    71500.00
 Marketing   |         1 |    54000.00
 Sales       |         2 |    60500.00
```

</div>

<div style="break-inside: avoid">

**`HAVING` filters the groups.** `WHERE` cannot do this, because it runs before the groups exist.

```sql
SELECT department, COUNT(*) AS headcount
FROM employees
WHERE department IS NOT NULL
GROUP BY department
HAVING COUNT(*) > 1
ORDER BY department;
```

Output:

```text
 department  | headcount
-------------+-----------
 Engineering |         2
 Sales       |         2
```

</div>

<div style="break-inside: avoid">

Marketing has one employee, so `HAVING` removes its group.

```text
WHERE  → filters rows, before grouping
HAVING → filters groups, after grouping
```

</div>

<div style="break-inside: avoid">

The database applies the parts of a query in an order that differs from the order in which we write them.

```text
FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT
```

</div>

<div style="break-inside: avoid">

This order explains two rules. `HAVING` can use an aggregate, but `WHERE` cannot. Also, each column in `SELECT` must appear in `GROUP BY` or be inside an aggregate, because a group has no single value for any other column. The exception is a column that depends on a grouped primary key.

```sql
-- Error: name is neither grouped nor aggregated
SELECT department, name, COUNT(*)
FROM employees
GROUP BY department;
```

</div>

<div style="break-inside: avoid">

**`COUNT(DISTINCT ...)` counts the different values and not the rows.**

```sql
SELECT COUNT(DISTINCT department) AS departments FROM employees;
```

Output:

```text
 departments
-------------
           3
```

</div>

<div style="break-before: page">

## The statements together

| Statement | Group | What it does | Needs a `WHERE` |
| --- | --- | --- | --- |
| `SELECT` | DQL | Reads rows | No, but usually has one |
| `INSERT` | DML | Adds new rows | No |
| `UPDATE` | DML | Changes existing rows | Almost always |
| `DELETE` | DML | Removes rows | Almost always |
| `CREATE` | DDL | Makes a table | No |
| `ALTER` | DDL | Changes a table | No |
| `TRUNCATE` | DDL | Empties a table | Cannot take one |
| `DROP` | DDL | Removes a table | Cannot take one |
| `GRANT` | DCL | Gives a permission | No |
| `REVOKE` | DCL | Takes a permission away | No |
| `COMMIT` | TCL | Keeps the work of the transaction | No |
| `ROLLBACK` | TCL | Undoes the work of the transaction | No |
| `SAVEPOINT` | TCL | Marks a point to roll back to | No |

</div>

For example, a payroll application defines `employees` once with `CREATE TABLE`. Each new hire is an `INSERT`. The yearly raise is an `UPDATE` with a `WHERE` on the department, inside a transaction so that we can roll back a mistake.

The monthly report is a `SELECT` with `GROUP BY department` and `AVG(salary)`. When somebody asks for a record to be removed, we run a `DELETE` for one `id`.

**Practice line.** Write a `SELECT` against a real table, and then rewrite it as the `UPDATE` that changes exactly the rows that the `SELECT` returned.
