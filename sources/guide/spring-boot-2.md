# Spring Boot 2

Here we look at how an application reaches a database. Spring Data JPA (Jakarta Persistence API) sits on top, and Hibernate does the work underneath.

## Contents

1. [The three layers](#1-the-three-layers)
2. [Entity mapping](#2-entity-mapping)
3. [Relationships](#3-relationships)
4. [Repositories](#4-repositories)
5. [Fetching and the N+1 problem](#5-fetching-and-the-n-1-problem)
6. [The persistence context](#6-the-persistence-context)
7. [@Transactional and transaction management](#7-transactional-and-transaction-management)

<div style="break-inside: avoid">

## 1. The three layers

The **three layers** of database access are Spring Data JPA, JPA and Hibernate. People often use these three names as if they mean one thing, but they are different.

For example, we save one employee object, Hibernate turns it into an `insert` statement, and JDBC (Java Database Connectivity) sends it to the database. JDBC is the standard Java way to talk to a database.

**Why we need them.** Java code works with objects, but a database works with rows and tables, so something has to translate between the two.

<figure>
<svg viewBox="0 0 800 270" width="88%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle">
  <defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8a9099"/></marker></defs>
  <g stroke="#8a9099" marker-end="url(#a)"><line x1="240" y1="42" x2="240" y2="56"/><line x1="240" y1="98" x2="240" y2="112"/><line x1="240" y1="154" x2="240" y2="168"/><line x1="240" y1="210" x2="240" y2="224"/></g>
  <g fill="#2f5d8a"><rect x="80" y="2" width="320" height="40" rx="4"/><rect x="80" y="58" width="320" height="40" rx="4"/><rect x="80" y="114" width="320" height="40" rx="4"/><rect x="80" y="170" width="320" height="40" rx="4"/><rect x="80" y="226" width="320" height="40" rx="4"/></g>
  <g fill="#ffffff" font-size="15"><text x="240" y="27">Spring Data JPA</text><text x="240" y="83">JPA, now Jakarta Persistence</text><text x="240" y="139">Hibernate</text><text x="240" y="195">JDBC</text><text x="240" y="251">Database</text></g>
  <g fill="#5b6067" font-size="14" text-anchor="start"><text x="420" y="27">writes the repository code for us</text><text x="420" y="83">the specification: annotations and EntityManager</text><text x="420" y="139">the implementation that does the work</text><text x="420" y="195">the driver</text></g>
</svg>
<figcaption>JPA has no behavior of its own. In the end, Hibernate runs every query through JDBC.</figcaption>
</figure>

</div>

<div style="break-inside: avoid">

| Name | What it is |
| --- | --- |
| JPA | A specification. Interfaces and annotations, and no implementation |
| Hibernate | An implementation of JPA. It generates and runs the SQL (Structured Query Language) |
| Spring Data JPA | A layer above JPA that writes repository implementations for us |

</div>

**A specification only says what must exist, and an implementation is the code that does it.** A driver is the library that connects Java to one kind of database. SQL is the language that a database understands.

<div style="break-inside: avoid">

In Spring Boot 3, the package changed from `javax.persistence` to `jakarta.persistence`. The annotations are otherwise the same, so older examples still read correctly. One starter in the build file brings all the layers.

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-jpa</artifactId>
</dependency>
```

</div>

## 2. Entity mapping

An **entity** is a class that is mapped to a table. Each object of the class is one row, and each field is usually one column.

For example, an `Employee` class is stored in the `employees` table, so each `Employee` object is one row in it.

**Why we need it.** Hibernate has to know which table and which columns belong to a class, so we tell it with annotations.

```java
@Entity
@Table(name = "employees")
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 50)
    private String name;

    private String email;

    @Column(precision = 10, scale = 2)
    private BigDecimal salary;

    @Enumerated(EnumType.STRING)
    private Status status;

    @Column(name = "hired_on")
    private LocalDate hiredOn;

    protected Employee() { }   // JPA needs a constructor with no arguments

    // getters and setters
}
```

<div style="break-inside: avoid">

| Annotation | What it does |
| --- | --- |
| `@Entity` | Marks the class as mapped to a table |
| `@Table` | Names the table when it differs from the class |
| `@Id` | The primary key |
| `@GeneratedValue` | How the key is produced |
| `@Column` | Names and constrains the column |
| `@Enumerated` | How an enum is stored |
| `@Transient` | A field that is not stored |

</div>

**A primary key is the column that identifies one row.** An enum is a Java type with a fixed list of values, such as `ACTIVE` and `LEFT`.

<div style="break-inside: avoid">

**The key generation strategy is more important than it looks.** It decides who produces the id of a new row.

| Strategy | How it works |
| --- | --- |
| `IDENTITY` | The database assigns it. Simple, but Hibernate cannot batch the inserts |
| `SEQUENCE` | A database sequence. The better choice on PostgreSQL and Oracle |
| `AUTO` | The provider decides |
| `TABLE` | A separate table used as a counter. Slow |

</div>

A sequence is a database object that hands out numbers. To batch inserts means to send many of them to the database together. The provider is the JPA implementation, which here is Hibernate.

**Store enums as `STRING`, never as `ORDINAL`.** `ORDINAL` saves the position of the value in the enum. So if we add a new value in the middle, every existing row changes its meaning, and no error is reported.

**An entity must not be `final`, and it needs a constructor with no arguments.** Hibernate creates the objects by reflection, which means building them while the program runs. It also creates a subclass of the entity for lazy loading, which means loading data only when it is read.

<div style="break-inside: avoid">

## 3. Relationships

A **relationship** connects one entity to another.

For example, one department has many employees, and each employee belongs to one department.

**Why we need it.** Tables are linked by foreign keys, but Java objects are linked by references, so we tell Hibernate how the two match. A foreign key is a column that holds the primary key of another row.

```java
@Entity
public class Department {

    @Id @GeneratedValue
    private Long id;

    private String name;

    @OneToMany(mappedBy = "department", cascade = CascadeType.ALL, 
               orphanRemoval = true)
    private List<Employee> employees = new ArrayList<>();
}
```

</div>

<div style="break-inside: avoid">

```java
@Entity
public class Employee {

    @Id @GeneratedValue
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id")
    private Department department;
}
```

</div>

<div style="break-inside: avoid">

| Annotation | Meaning |
| --- | --- |
| `@ManyToOne` | Many rows point at one. This side holds the foreign key |
| `@OneToMany` | The other side of that. It uses `mappedBy` |
| `@OneToOne` | One row to one row |
| `@ManyToMany` | Needs a join table |

</div>

A join table is an extra table that only links the rows of two other tables.

<div style="break-inside: avoid">

**The owning side is the one with the foreign key, and Hibernate saves the link only from that side.** `mappedBy` says "the other side owns this". So adding to the collection alone does not set the foreign key in the database.

```java
department.getEmployees().add(employee);   // does not set the department
employee.setDepartment(department);        // this is the one that is saved
```

</div>

<div style="break-inside: avoid">

The usual fix is a helper method that sets both sides, so the objects and the database agree.

```java
public void addEmployee(Employee employee) {
    employees.add(employee);
    employee.setDepartment(this);
}
```

</div>

**`cascade` decides which operations are passed on to the other side.** With `CascadeType.ALL`, saving or deleting a department also saves or deletes its employees. `orphanRemoval = true` deletes a child that is removed from the collection. An orphan is a child that no longer has a parent.

**It is usually better to replace `@ManyToMany`.** A join table often needs another column later, such as the date the link was made. A plain `@ManyToMany` has no place for it. So we make the join table its own entity with two `@ManyToOne` sides.

<div style="break-inside: avoid">

## 4. Repositories

A **repository** is an interface for reading and writing one entity. Spring Data writes the implementation when the application starts.

For example, the repository for employees can find them by department name, salary or email.

**Why we need it.** The code to save and find rows looks the same for every entity, so writing it by hand is wasted work.

```java
public interface EmployeeRepository extends JpaRepository<Employee, Long> {

    List<Employee> findByDepartmentName(String name);

    List<Employee> findBySalaryGreaterThanOrderBySalaryDesc(BigDecimal salary);

    Optional<Employee> findByEmail(String email);

    long countByStatus(Status status);

    @Query("select e from Employee e join fetch e.department where e.salary > :min")
    List<Employee> findWithDepartment(@Param("min") BigDecimal min);

    @Modifying
    @Query("update Employee e set e.status = :status where e.id = :id")
    int updateStatus(@Param("id") Long id, @Param("status") Status status);
}
```

</div>

**We write nothing else.** Spring Data reads each method name and turns it into a query, and this is called a derived query. Every property in the name must exist in the entity, otherwise the application fails at startup.

**`@Query` holds a query that we write ourselves, in JPQL (Jakarta Persistence Query Language).** JPQL looks like SQL, but it uses class and field names. `@Modifying` marks a query that changes data, and it must run inside a [transaction](#7-transactional-and-transaction-management). A transaction is a group of changes that succeed or fail together.

<div style="break-inside: avoid">

| Interface | What it adds |
| --- | --- |
| `CrudRepository` | `save`, `findById`, `delete`, `count` |
| `PagingAndSortingRepository` | Paging and sorting |
| `JpaRepository` | `flush`, batch operations, JPA specifics |

</div>

`JpaRepository` includes the methods of the other two, so most applications extend it. CRUD (Create, Read, Update, Delete) gives `CrudRepository` its name.

<div style="break-inside: avoid">

The words that a method name can be built from are these.

| Keyword | Produces |
| --- | --- |
| `findBy`, `readBy`, `getBy` | A select |
| `And`, `Or` | Combined conditions |
| `GreaterThan`, `LessThan`, `Between` | Comparisons |
| `Like`, `StartingWith`, `Containing` | Patterns |
| `OrderBy...Asc`, `OrderBy...Desc` | Sorting |
| `First`, `Top10` | A limit |
| `countBy`, `existsBy`, `deleteBy` | Other verbs |

</div>

<div style="break-inside: avoid">

**Paging is a parameter, not a keyword.** Paging means reading a large result in small parts. A `PageRequest` says which page we want, how many rows it has and how to sort them.

```java
// in the repository, a second method that takes a Pageable
Page<Employee> findByDepartmentName(String name, Pageable pageable);

// the call
Page<Employee> page = repository.findByDepartmentName(
        "Engineering",
        PageRequest.of(0, 20, Sort.by("salary").descending()));
```

</div>

**A derived name stops being helpful at about three conditions.** After that, `@Query` is easier to read than a name such as `findByDepartmentNameAndStatusAndSalaryGreaterThanOrderByHiredOnDesc`.

<div style="break-inside: avoid">

## 5. Fetching and the N+1 problem

**Fetching** means loading the related entities of an entity, such as the department of an employee. Every association, which is a relationship field, has a fetch type. `EAGER` loads it at once, and `LAZY` loads it only when it is read.

For example, a screen that lists only employee names does not need the departments, but an eager association loads them anyway.

**Why we need to control it.** Loading too much or in the wrong way makes an application slow. The default fetch types are these, and most applications do not want all of them.

| Association | Default |
| --- | --- |
| `@ManyToOne`, `@OneToOne` | `EAGER` |
| `@OneToMany`, `@ManyToMany` | `LAZY` |

</div>

**The usual approach is to set everything to `LAZY` and fetch what each query needs.** An eager association is loaded on every query, whether we use it or not.

<div style="break-inside: avoid">

**N+1 is the problem this topic is known for.** One query loads the list, and then another query runs for each related row. This loop runs inside a transaction.

```java
List<Employee> employees = repository.findAll();      // one query

for (Employee employee : employees) {
    System.out.println(employee.getDepartment().getName());   // one query each
}
```

</div>

<div style="break-inside: avoid">

For example, with a hundred employees in a hundred different departments, that is a hundred and one queries. Employees in the same department share one query.

```sql
select * from employees;                 -- 1
select * from departments where id = 1;  -- 2
select * from departments where id = 2;  -- 3
...
```

</div>

<div style="break-inside: avoid">

**There are three ways to fix it.** A `join fetch` and an entity graph load both tables in one query. An entity graph is an annotation that lists what to load with the entity.

```java
// 1. join fetch, in the query itself
@Query("select e from Employee e join fetch e.department")
List<Employee> findAllWithDepartment();

// 2. an entity graph, which keeps the derived method name
@EntityGraph(attributePaths = "department")
List<Employee> findAll();
```

</div>

<div style="break-inside: avoid">

**A batch size loads many rows in one query.** For a `@ManyToOne` association, `@BatchSize` goes on the target class. Hibernate ignores it on the field.

```java
// 3. a batch size, which turns 100 queries into 4
@Entity
@BatchSize(size = 25)
public class Department { ... }
```

</div>

<div style="break-inside: avoid">

**`LazyInitializationException` is a related problem.** It means that something read a lazy association after the [persistence context](#6-the-persistence-context) had closed. The persistence context is the set of objects that Hibernate is tracking.

```text
org.hibernate.LazyInitializationException:
    could not initialize proxy - no Session
```

</div>

The fix is to load the association inside the transaction, with a `join fetch` or an entity graph. We can also build a DTO (Data Transfer Object) while the transaction is still open. A DTO is a plain object that carries only the data we want to send.

**Spring Boot sets `spring.jpa.open-in-view=true` by default.** This keeps the persistence context open for the whole web request, so the exception disappears. But it also holds a database connection for the whole request, and it moves queries into the view layer, which builds the response. So the usual advice is to switch it off and fix the queries.

<div style="break-inside: avoid">

## 6. The persistence context

The **persistence context** holds the entities that the current transaction is managing. The `EntityManager`, which is the main JPA object for working with entities, owns it. Every entity is in one of four states.

For example, we change the salary of a new object and of a loaded object, and only the loaded one is tracked.

**Why we need to know the states.** The state decides whether a change to an object is written to the database.

<figure>
<svg viewBox="0 0 800 190" width="100%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle">
  <defs><marker id="b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8a9099"/></marker></defs>
  <g stroke="#8a9099" marker-end="url(#b)"><line x1="180" y1="24" x2="313" y2="24"/><line x1="485" y1="24" x2="618" y2="24"/><line x1="380" y1="44" x2="380" y2="138"/><line x1="420" y1="140" x2="420" y2="46"/></g>
  <g fill="#2f5d8a"><rect x="10" y="4" width="170" height="40" rx="4"/><rect x="315" y="4" width="170" height="40" rx="4"/><rect x="620" y="4" width="170" height="40" rx="4"/><rect x="315" y="140" width="170" height="40" rx="4"/></g>
  <g fill="#ffffff" font-size="14"><text x="95" y="29">TRANSIENT</text><text x="400" y="29">MANAGED</text><text x="705" y="29">REMOVED</text><text x="400" y="165">DETACHED</text></g>
  <g fill="#5b6067" font-size="13"><text x="247" y="16">persist()</text><text x="552" y="16">remove()</text><text x="325" y="96">transaction ends</text><text x="457" y="96">merge()</text></g>
</svg>
<figcaption>Only a managed entity is watched for changes. A detached one can be changed freely, and nothing is written.</figcaption>
</figure>

</div>

<div style="break-inside: avoid">

| State | Meaning |
| --- | --- |
| Transient | A new object. The context knows nothing about it |
| Managed | Tracked. Changes to it will be written |
| Detached | It was managed, and the context has closed |
| Removed | Marked for deletion at the next flush |

</div>

`persist()` makes a new object managed, and `remove()` marks it for deletion. `merge()` copies the values of a detached object into a managed one and returns that managed copy.

<div style="break-inside: avoid">

**Dirty checking** means that a managed entity that has changed is written without anyone calling `save`. This often surprises people. For example, the method below changes a salary and never calls `save`.

```java
@Transactional
public void giveRaise(Long id) {
    Employee employee = repository.findById(id).orElseThrow();
    employee.setSalary(new BigDecimal("80000"));
    // no save() call, and the update still happens
}
```

</div>

At the end of the transaction, Hibernate compares each managed entity with its snapshot. A snapshot is the copy of the values that Hibernate kept when it loaded the entity. Hibernate writes an `update` if something is different.

**The context is also a cache for the length of the transaction.** A cache keeps data so that we do not load it again. For example, if we call `findById` twice with the same id, only one query runs, and the second call returns the same object.

**`flush` and `commit` are not the same.** `flush` sends the SQL to the database, but the change can still be undone. `commit` ends the transaction and makes the change permanent.

<div style="break-inside: avoid">

## 7. @Transactional and transaction management

A **transaction** groups several writes, so that all of them are kept or none of them are. To roll back means to undo them.

For example, a raise changes the salary and also writes an audit row, which is a record of what was done.

**Why we need it.** Without a transaction, a failure in the middle leaves half of the work in the database.

```java
@Service
public class PayrollService {

    @Transactional
    public void applyRaise(Long id, BigDecimal amount) {
        Employee employee = repository.findById(id).orElseThrow();
        employee.setSalary(employee.getSalary().add(amount));
        auditRepository.save(new AuditEntry(id, amount));
    }
}
```

</div>

If saving the audit row fails, the raise is undone too.

<div style="break-inside: avoid">

### How Spring applies it

Spring wraps the bean in a **proxy**, and the proxy does the work around the call. A proxy is an object that stands in front of another object.

For example, when a caller calls `applyRaise` on `PayrollService`, the call goes to the proxy first. The proxy begins the transaction, calls the method, and then commits or rolls back.

So no code inside the method has to open a transaction.

<figure>
<svg viewBox="0 0 800 185" width="100%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle">
  <defs><marker id="c" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8a9099"/></marker></defs>
  <g stroke="#8a9099" marker-end="url(#c)"><line x1="180" y1="56" x2="313" y2="56"/><line x1="485" y1="56" x2="618" y2="56"/></g>
  <path d="M672 76C650 150 760 150 738 78" fill="none" stroke="#8a9099" marker-end="url(#c)"/>
  <g fill="#2f5d8a"><rect x="10" y="36" width="170" height="40" rx="4"/><rect x="315" y="36" width="170" height="40" rx="4"/><rect x="620" y="36" width="170" height="40" rx="4"/></g>
  <g fill="#ffffff" font-size="14"><text x="95" y="61">Caller</text><text x="400" y="61">Proxy</text><text x="705" y="61">PayrollService</text></g>
  <g fill="#5b6067" font-size="13"><text x="400" y="24">begin the transaction</text><text x="400" y="99">commit, or roll back</text><text x="690" y="166">a call from inside skips the proxy</text></g>
</svg>
<figcaption>Everything that @Transactional does happens in the proxy, so a call that never leaves the bean does not go through it.</figcaption>
</figure>

</div>

This one fact explains most of the [surprises](#the-traps) with `@Transactional`.

<div style="break-inside: avoid">

### Propagation

The **`propagation` setting** says what to do when a transaction is already running.

For example, a raise should share one transaction with its audit row, but a record of a failed attempt should not.

**Why we need it.** One transactional method often calls another, so Spring has to know whether they share a transaction.

| Value | Behavior |
| --- | --- |
| `REQUIRED` | Join the running one, or start one. The default |
| `REQUIRES_NEW` | Always start a new one, suspending any running transaction |
| `SUPPORTS` | Join one if it exists, otherwise run with none |
| `NOT_SUPPORTED` | Suspend any transaction and run without one |
| `MANDATORY` | Join one, and fail if there is none |
| `NEVER` | Fail if a transaction is running |
| `NESTED` | A savepoint inside the running transaction |

</div>

<div style="break-inside: avoid">

**Two of these values are used most.** With `REQUIRED`, a method that is called from another transactional method joins its transaction. So a failure anywhere undoes everything. For example, in the code below the two methods belong to other beans.

```java
@Transactional
public void applyRaise(Long id, BigDecimal amount) {
    salaryService.updateSalary(id, amount);   // joins this transaction
    auditService.writeAudit(id, amount);      // joins it too
}
```

</div>

<div style="break-inside: avoid">

**With `REQUIRES_NEW`, a record stays saved even when the main work is rolled back.** The method must be in another bean, so that the call goes through a proxy.

```java
@Transactional(propagation = Propagation.REQUIRES_NEW)
public void recordAttempt(Long id, String outcome) {
    attemptRepository.save(new Attempt(id, outcome));
}
```

</div>

The outer transaction is suspended, which means paused, while this one runs and commits on its own. Two transactions are open at once, so two database connections are held. So we use it only when we need it.

**`NESTED` uses a savepoint, not a second transaction.** A savepoint is a mark that we can roll back to, so the inner part can be undone while the outer part continues. With JPA and Hibernate, this usually fails with `NestedTransactionNotSupportedException`.

<div style="break-inside: avoid">

### Isolation

The **`isolation` setting** chooses the database isolation level for this transaction. The levels belong to the database, not to Spring.

For example, one transaction reads a salary that another one has changed but not committed, and this is called a dirty read.

**Why we need it.** Transactions that run at the same time can see each other's work.

| Value | Prevents |
| --- | --- |
| `DEFAULT` | Whatever the database is configured for |
| `READ_UNCOMMITTED` | Nothing |
| `READ_COMMITTED` | Dirty reads |
| `REPEATABLE_READ` | Dirty and non-repeatable reads |
| `SERIALIZABLE` | All three, including phantom reads |

</div>

A non-repeatable read means that the same row gives a different value the second time. A phantom read means that the same query returns extra rows the second time.

**`DEFAULT` is almost always right.** We raise the level for one method when it reads a value and then writes a decision that is based on it.

<div style="break-inside: avoid">

### Rollback rules

The **rollback rules** say which exceptions undo the transaction.

For example, `IOException` is checked, so the save in the method below is kept when the file write fails, and this is rarely what we want.

**Why we need to know them.** By default, Spring rolls back only on unchecked exceptions and errors. An unchecked exception is one that Java does not force us to handle.

```java
@Transactional
public void applyRaise(Long id) throws IOException {
    repository.save(...);
    writeToFile();        // throws IOException, and the save is kept
}
```

</div>

<div style="break-inside: avoid">

Two attributes change this behavior.

```java
@Transactional(rollbackFor = Exception.class)      // roll back on anything
@Transactional(noRollbackFor = NotFoundException.class)
```

</div>

<div style="break-inside: avoid">

**If we catch the exception, the proxy never sees it,** so the transaction commits.

```java
@Transactional
public void applyRaise(Long id) {
    try {
        repository.save(...);
        riskyStep();
    } catch (Exception e) {
        log.error("failed", e);   // the transaction commits
    }
}
```

</div>

There is one case where this is different. If the error came out of another transactional method, such as `save`, the transaction is already marked for rollback. The commit then fails with `UnexpectedRollbackException`.

<div style="break-inside: avoid">

If the work should be undone, we let the exception leave the method, or we mark the transaction ourselves.

```java
TransactionAspectSupport.currentTransactionStatus().setRollbackOnly();
```

</div>

<div style="break-inside: avoid">

### readOnly

The **`readOnly` setting** says that a transaction only reads data.

For example, a method that returns every employee only reads data, so we mark it `readOnly = true`.

**Why we need it.** It lets Spring and Hibernate skip work that only a write needs.

```java
@Transactional(readOnly = true)
public List<Employee> findAll() { ... }
```

</div>

**It does two useful things.** Hibernate keeps no snapshots and skips dirty checking, which saves real work when a query returns many rows. The application can also send the call to a read replica, if one is set up. A read replica is a copy of the database that serves reads.

**It is a hint, not a guarantee.** Some databases reject a write inside a read-only transaction, but others allow it.

<div style="break-inside: avoid">

### The traps

These are the common mistakes with `@Transactional`.

For example, self-invocation, which means a method calling another method of the same object, gets no transaction.

**Why we need to know them.** The code compiles and often runs, but it does not do what we expect.

```java
public void outer() {
    inner();          // the call never leaves the object
}

@Transactional
public void inner() { }
```

</div>

**The proxy wraps the bean from outside,** so a call from `outer` to `inner` goes straight to the method. Moving `inner` into another bean fixes it. Injecting the bean into itself with `@Lazy` also works, but it is harder to read.

**`private` and `final` methods get no transaction either,** because a proxy cannot override them. A `final` method that is called on the proxy can also fail with `NullPointerException`, because the fields of the proxy are empty.

<div style="break-inside: avoid">

**A transaction is not the place for a remote call.** A remote call is a request to another service over the network.

```java
@Transactional
public void placeOrder(Order order) {
    orderRepository.save(order);
    paymentClient.charge(order);   // holds the connection for the whole call
}
```

</div>

**The database connection is held while the method runs.** So a slow payment provider holds one connection for each order. The connection pool, which is the set of reusable connections, is usually smaller than the number of threads. So we save and commit first, and we make the remote call after that.

<div style="break-inside: avoid">

### When the annotation does not fit

**`TransactionTemplate`** does the same job in code.

For example, the rate is read from a remote service first, and only the database work runs inside the transaction.

**Why we need it.** It suits a transaction that covers only part of a method.

```java
@Service
public class PayrollService {

    private final TransactionTemplate transactionTemplate;

    public void applyRaise(Long id, BigDecimal amount) {
        BigDecimal rate = rateClient.currentRate();      // outside

        transactionTemplate.execute(status -> {
            Employee employee = repository.findById(id).orElseThrow();
            employee.setSalary(employee.getSalary().add(amount.multiply(rate)));
            return null;
        });
    }
}
```

</div>

<div style="break-inside: avoid">

The remote call is outside the transaction, so no connection is held while we wait for it.

```text
@Transactional  → the whole method, applied by a proxy
TransactionTemplate → an exact block, applied by us
```

</div>

<div style="break-inside: avoid">

## The pieces together

| Piece | What it does |
| --- | --- |
| `@Entity` | Maps a class to a table |
| `@ManyToOne` with `@JoinColumn` | The owning side of a relationship |
| `JpaRepository` | A repository written for us from the interface |
| `join fetch`, `@EntityGraph` | Loading an association in the same query |
| Persistence context | Tracks managed entities and writes their changes |
| `@Transactional` | Several writes kept as one unit, applied by a proxy |
| `REQUIRES_NEW` | A transaction that commits even if the caller rolls back |
| `readOnly = true` | No dirty checking, and a read replica where there is one |

</div>

For example, in a payroll application, `Employee` and `Department` are entities, and `Employee` holds the foreign key. The repository is an interface with four derived methods and one `@Query` that uses `join fetch`. A report reads both entities, so without the fetch it could run an extra query for each department.

Giving a raise is a `@Transactional` method. It loads the employee, changes the salary and writes an audit row. It does not call `save` for the employee, because dirty checking does that. `open-in-view` is off, so a test can catch a missed fetch before production does.

As practice, we can switch on `spring.jpa.show-sql`, open one screen of a real application and count the queries.
