# Spring Boot 3

Here we build a REST (Representational State Transfer) API (Application Programming Interface) from start to finish, in the way that a working team would write it. An API is the set of operations that one program offers to other programs, and a REST API offers them over HTTP (HyperText Transfer Protocol).

We use one example throughout, an employee API with five endpoints. An endpoint is one path and method that a client can call, such as `GET /api/v1/employees`.

## Contents

1. [The layers](#1-the-layers)
2. [The entity and the DTOs](#2-the-entity-and-the-dtos)
3. [The repository](#3-the-repository)
4. [The service](#4-the-service)
5. [The controller](#5-the-controller)
6. [Validation](#6-validation)
7. [Error handling](#7-error-handling)
8. [Testing](#8-testing)
9. [Making it production ready](#9-making-it-production-ready)
10. [Where Spring Security sits](#10-where-spring-security-sits)
11. [Configuring it](#11-configuring-it)
12. [Running as a resource server](#12-running-as-a-resource-server)
13. [Users and passwords](#13-users-and-passwords)
14. [Method security](#14-method-security)
15. [Testing it](#15-testing-it)

## 1. The layers

A **layer** is a group of classes that has one kind of work. A REST service has three layers, and each one has a single job.

For example, a request to create an employee enters the [controller](#5-the-controller), the [service](#4-the-service) checks it and the [repository](#3-the-repository) saves it.

**Why we need them.** If one class reads the request, applies the rules and runs the queries, a change in one part can break the others.

<figure>
<svg viewBox="0 0 800 250" width="80%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle">
  <defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8a9099"/></marker></defs>
  <g stroke="#8a9099" marker-end="url(#a)"><line x1="300" y1="42" x2="300" y2="68"/><line x1="300" y1="110" x2="300" y2="136"/><line x1="300" y1="178" x2="300" y2="204"/></g>
  <g fill="#2f5d8a"><rect x="140" y="2" width="320" height="40" rx="4"/><rect x="140" y="70" width="320" height="40" rx="4"/><rect x="140" y="138" width="320" height="40" rx="4"/><rect x="140" y="206" width="320" height="40" rx="4"/></g>
  <g fill="#ffffff" font-size="15"><text x="300" y="27">Controller</text><text x="300" y="95">Service</text><text x="300" y="163">Repository</text><text x="300" y="231">Database</text></g>
  <g fill="#2f5d8a" font-size="13" font-weight="bold" text-anchor="start"><text x="314" y="61">DTO</text><text x="314" y="129">Entity</text></g>
  <g fill="#5b6067" font-size="14" text-anchor="start"><text x="480" y="27">paths, status codes, validation</text><text x="480" y="95">business rules, transactions</text><text x="480" y="163">data access</text></g>
</svg>
<figcaption>The controller never sees an entity, and the repository never sees a DTO. The service is where the two meet.</figcaption>
</figure>

<div style="break-inside: avoid">

| Layer | Its job | What it handles |
| --- | --- | --- |
| Controller | Speaks HTTP | Paths, status codes, request validation |
| Service | Holds the rules | Business logic, transaction boundaries |
| Repository | Reaches the database | Entities and queries |

</div>

An entity is a class that is mapped to a database table. A DTO (Data Transfer Object) is a plain object that carries the data of a request or a response. A transaction boundary is the place where a group of database changes starts and ends.

**We should not return the entity directly from the controller.** It ties the public API to the database schema, which is the structure of the tables, so renaming a column breaks every client. It also turns any related objects that happen to be loaded into JSON (JavaScript Object Notation), and these differ from one code path to another.

<div style="break-inside: avoid">

## 2. The entity and the DTOs

The **entity** has the shape of the database table, and the **DTOs** have the shape of the API.

For example, the `employees` table is mapped by an `Employee` entity, but clients send an `EmployeeRequest` and receive an `EmployeeResponse`.

**Why we need both.** The database and the clients change for different reasons, so each needs its own class. The `employees` table is mapped by this entity.

```java
@Entity
@Table(name = "employees")
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 50)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(precision = 10, scale = 2)
    private BigDecimal salary;

    @ManyToOne(fetch = FetchType.LAZY)
    private Department department;

    protected Employee() { }

    // constructor, getters and setters
}
```

</div>

<div style="break-inside: avoid">

The DTOs are written as records. A record is a short form of a Java class that only holds data.

```java
public record EmployeeRequest(
        @NotBlank @Size(max = 50) String name,
        @NotBlank @Email String email,
        @NotNull @Positive BigDecimal salary) { }

public record EmployeeResponse(
        Long id,
        String name,
        String email,
        BigDecimal salary) { }
```

</div>

**We use two DTOs, not one.** The request has no `id`, because the client does not choose it. The response has no validation annotations, because nothing validates a response. One shared class would make fields optional in one direction and required in the other.

<div style="break-inside: avoid">

A **mapper** is a class that converts between the DTOs and the entity.

```java
@Component
public class EmployeeMapper {

    public Employee toEntity(EmployeeRequest request) {
        return new Employee(request.name(), request.email(), request.salary());
    }

    public EmployeeResponse toResponse(Employee employee) {
        return new EmployeeResponse(
                employee.getId(),
                employee.getName(),
                employee.getEmail(),
                employee.getSalary());
    }
}
```

</div>

**Writing it by hand is simple and clear, and that is what we want here.** When there are twenty mappers, we can use MapStruct. It is a library that writes the same code while the project is compiled.

<div style="break-inside: avoid">

## 3. The repository

A **repository** is an interface that reads and writes entities. Spring Data writes the implementation when the application starts.

For example, the employee repository can check an email address and can list the employees of one department one page at a time.

**Why we need it.** We do not want to write the same database code for every entity.

```java
public interface EmployeeRepository extends JpaRepository<Employee, Long> {

    boolean existsByEmail(String email);

    Page<Employee> findByDepartmentId(Long departmentId, Pageable pageable);
}
```

</div>

**Nothing else goes into the repository.** Code that makes a decision belongs in the service. A method name such as `findByDepartmentId` works only if the entity has a matching `department` property, otherwise the application fails at startup.

<div style="break-inside: avoid">

## 4. The service

The **service** is the class that holds the business rules. A business rule is a decision that the company cares about, such as "two employees cannot share an email address".

For example, when we create a new employee, the service first checks whether another employee already has that email address.

**Why we need it.** The rules should be in one place and should work no matter who calls them. These are the methods that only read.

```java
@Service
@Transactional(readOnly = true)
public class EmployeeService {

    private final EmployeeRepository repository;
    private final EmployeeMapper mapper;

    public EmployeeService(EmployeeRepository repository, EmployeeMapper mapper) {
        this.repository = repository;
        this.mapper = mapper;
    }

    public Page<EmployeeResponse> findAll(Pageable pageable) {
        return repository.findAll(pageable).map(mapper::toResponse);
    }

    public EmployeeResponse findById(Long id) {
        return repository.findById(id)
                .map(mapper::toResponse)
                .orElseThrow(() -> new EmployeeNotFoundException(id));
    }
}
```

</div>

<div style="break-inside: avoid">

The three methods that write are in the same class.

```java
    @Transactional
    public EmployeeResponse create(EmployeeRequest request) {
        if (repository.existsByEmail(request.email())) {
            throw new DuplicateEmailException(request.email());
        }
        return mapper.toResponse(repository.save(mapper.toEntity(request)));
    }

    @Transactional
    public EmployeeResponse update(Long id, EmployeeRequest request) {
        Employee employee = repository.findById(id)
                .orElseThrow(() -> new EmployeeNotFoundException(id));

        employee.setName(request.name());
        employee.setEmail(request.email());
        employee.setSalary(request.salary());

        return mapper.toResponse(employee);   // dirty checking writes it
    }

    @Transactional
    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new EmployeeNotFoundException(id);
        }
        repository.deleteById(id);
    }
```

</div>

**Three habits in this class are worth copying.** `@Transactional(readOnly = true)` is on the class, and the three writing methods override it. So reads skip dirty checking by default. Dirty checking means that Hibernate writes a changed entity on its own, so a method that writes has to say so.

**The service throws `EmployeeNotFoundException`, not `ResponseStatusException`.** `ResponseStatusException` carries an HTTP status. A service that knows about HTTP is awkward to use from a scheduled job or a message listener, where there is no HTTP request.

**`update` changes the managed entity and never calls `save`.** A managed entity is one that Hibernate is tracking, so dirty checking writes the change when the transaction commits.

<div style="break-inside: avoid">

## 5. The controller

The **controller** is the class that receives HTTP requests and returns HTTP responses.

For example, a `GET` request for one employee reaches the controller, which takes the id from the path and asks the service for that employee.

**Why we need it.** It keeps everything about HTTP out of the service. These are the two methods that read. `@PathVariable` takes a value from the path, and `Pageable` says which page of results we want.

```java
@RestController
@RequestMapping("/api/v1/employees")
public class EmployeeController {

    private final EmployeeService service;

    public EmployeeController(EmployeeService service) {
        this.service = service;
    }

    @GetMapping
    public Page<EmployeeResponse> list(
            @PageableDefault(size = 20) Pageable pageable) {
        return service.findAll(pageable);
    }

    @GetMapping("/{id}")
    public EmployeeResponse get(@PathVariable Long id) {
        return service.findById(id);
    }
}
```

</div>

<div style="break-inside: avoid">

The three methods that change something are these.

```java
    @PostMapping
    public ResponseEntity<EmployeeResponse> create(
            @Valid @RequestBody EmployeeRequest request) {

        EmployeeResponse created = service.create(request);
        return ResponseEntity
                .created(URI.create("/api/v1/employees/" + created.id()))
                .body(created);
    }

    @PutMapping("/{id}")
    public EmployeeResponse update(@PathVariable Long id,
                                   @Valid @RequestBody EmployeeRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
```

</div>

**The controller has no business logic and no `try` or `catch`.** Keeping it that way is the goal.

<div style="break-inside: avoid">

Creating an employee looks like this. JSON is the text format that carries the data.

```http
POST /api/v1/employees HTTP/1.1
Content-Type: application/json

{ "name": "Ravi", "email": "ravi@example.com", "salary": 75000.00 }
```

```http
HTTP/1.1 201 Created
Location: /api/v1/employees/1
Content-Type: application/json

{ "id": 1, "name": "Ravi", "email": "ravi@example.com", "salary": 75000.00 }
```

</div>

<div style="break-inside: avoid">

**Four details in this API are chosen for a reason.** A resource is the thing that a path names, such as an employee.

| Detail | Why |
| --- | --- |
| `/api/v1/` | The version is in the path from the first release, not added later |
| `201` with `Location` | The client learns where the new resource is |
| `204` on delete | Success with nothing to return |
| Plural nouns, no verbs | `/employees/1`, not `/getEmployee?id=1` |

</div>

<div style="break-inside: avoid">

## 6. Validation

**Validation** means checking that the data in a request is acceptable before we use it.

For example, a request with the email address "nope" fails the `@Email` rule, and the client gets a 400 status.

**Why we need it.** Bad data should be rejected early with a clear message. The rules are written as annotations on the request record, and `@Valid` on the parameter turns them on. A failure is raised before the controller method runs.

| Annotation | Checks |
| --- | --- |
| `@NotNull` | Not null |
| `@NotBlank` | Not null, and not only whitespace |
| `@NotEmpty` | Not null and not empty, for strings and collections |
| `@Size(max = 50)` | Length or size |
| `@Email` | The shape of an email address |
| `@Positive`, `@Min`, `@Max` | Numeric range |
| `@Past`, `@Future` | Dates |

</div>

<div style="break-inside: avoid">

Validation needs its own starter, because the web starter has not included it since Spring Boot 2.3.

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-validation</artifactId>
</dependency>
```

</div>

<div style="break-inside: avoid">

### @Valid and @Validated

**`@Valid`** and **`@Validated`** are two annotations that turn validation on.

For example, a rule on a request body and a rule on a service argument can fail with different exceptions.

**Why we need to know the difference.** Interviews often ask about it, and the two annotations raise errors in different places.

|  | `@Valid` | `@Validated` |
| --- | --- | --- |
| Comes from | Jakarta Bean Validation | Spring |
| Supports groups | No | Yes |
| On a method parameter | Yes | Yes |
| On a class, to validate its method arguments | No | Yes |

</div>

**The exception depends on where the check runs, not only on the annotation.** A request body that fails in a controller usually raises `MethodArgumentNotValidException`. An argument that fails on a `@Validated` class raises `ConstraintViolationException`. So an [error handler](#7-error-handling) has to expect both.

<div style="break-inside: avoid">

### Nested objects and collections

A **nested object** is an object that is a field of another object.

For example, an `EmployeeRequest` has an `address` field and a list of `skills`, and both hold objects with rules of their own.

**Why we need to know this.** Validation does not go into a nested object on its own.

```java
public record EmployeeRequest(
        @NotBlank String name,
        @NotNull @Valid AddressRequest address,
        @NotEmpty List<@Valid SkillRequest> skills) { }
```

</div>

Without `@Valid` on `address`, the rules inside `AddressRequest` are never checked. The `@Valid` inside `List<...>` is what checks each item of the list.

<div style="break-inside: avoid">

### Validation groups

A **group** is a label that says when a rule applies.

For example, a new employee must have no `id`, but an update must have one.

**Why we need them.** One record is often used for two operations that have different rules.

```java
public interface OnCreate { }
public interface OnUpdate { }

public record EmployeeRequest(
        @Null(groups = OnCreate.class)
        @NotNull(groups = OnUpdate.class)
        Long id,

        @NotBlank(groups = {OnCreate.class, OnUpdate.class})
        String name) { }
```

</div>

<div style="break-inside: avoid">

Groups need `@Validated`, because `@Valid` cannot name a group.

```java
@PostMapping
public EmployeeResponse create(
        @Validated(OnCreate.class) @RequestBody EmployeeRequest request) { ... }
```

</div>

<div style="break-inside: avoid">

### A custom constraint

A **constraint** is one validation rule. We can write our own.

For example, we may need every employee email address to belong to our company.

**Why we need it.** The built-in annotations cannot express every rule. We write an annotation and the class that checks it.

```java
@Target({ElementType.FIELD, ElementType.RECORD_COMPONENT})
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = WorkEmailValidator.class)
public @interface WorkEmail {
    String message() default "must be a company address";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}
```

```java
public class WorkEmailValidator implements ConstraintValidator<WorkEmail, String> {

    @Override
    public boolean isValid(String value, ConstraintValidatorContext context) {
        return value == null || value.endsWith("@example.com");
    }
}
```

```java
public record EmployeeRequest(@NotBlank @Email @WorkEmail String email) { }
```

</div>

**Returning `true` for `null` is on purpose.** A constraint checks one thing, and whether the value may be missing is the job of `@NotNull`. If we mix them, every rule needs its own handling for `null`.

<div style="break-inside: avoid">

A rule that compares two fields goes on the class, because one field cannot see the other. We write this annotation and its checking class in the same way.

```java
@ValidDateRange   // a class-level constraint on the record itself
public record LeaveRequest(LocalDate from, LocalDate to) { }
```

</div>

<div style="break-inside: avoid">

### Validating service methods

**Validating a service method** means checking its arguments when it is called. `@Validated` on a class turns this on, so validation is not only for controllers.

For example, a scheduled job looks up an employee by email, and no controller has checked that email address.

**Why we need it.** A service can be called without a controller.

```java
@Service
@Validated
public class EmployeeService {

    public EmployeeResponse findByEmail(@NotBlank @Email String email) { ... }
}
```

</div>

This also protects the service when a message listener calls it. It throws `ConstraintViolationException`, and our error handler has to handle that too.

<div style="break-inside: avoid">

## 7. Error handling

**Error handling** turns a failure into a response that the client can understand. A class with `@RestControllerAdvice` handles the exceptions of all the controllers in one place.

For example, when the service throws `EmployeeNotFoundException`, the client gets a 404 status with the title "Employee not found".

**Why we need it.** Every expected failure should become a clear status code, and controllers should not need `try` and `catch`. This is the handler for the employee API.

```java
@RestControllerAdvice
public class ApiExceptionHandler {

    @ExceptionHandler(EmployeeNotFoundException.class)
    public ProblemDetail handleNotFound(EmployeeNotFoundException e) {
        ProblemDetail problem =
                ProblemDetail.forStatusAndDetail(
                        HttpStatus.NOT_FOUND, e.getMessage());
        problem.setTitle("Employee not found");
        return problem;
    }

    @ExceptionHandler(DuplicateEmailException.class)
    public ProblemDetail handleDuplicate(DuplicateEmailException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.getMessage());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail handleValidation(MethodArgumentNotValidException e) {
        ProblemDetail problem = ProblemDetail.forStatus(HttpStatus.BAD_REQUEST);
        problem.setTitle("Validation failed");
        problem.setProperty("errors", e.getBindingResult().getFieldErrors().stream()
                .collect(toMap(FieldError::getField,
                        FieldError::getDefaultMessage,
                        (first, second) -> first)));
        return problem;
    }

    @ExceptionHandler(ConstraintViolationException.class)
    public ProblemDetail handleViolation(ConstraintViolationException e) {
        return ProblemDetail.forStatusAndDetail(
                HttpStatus.BAD_REQUEST, e.getMessage());
    }
}
```

</div>

`ProblemDetail` arrived in Spring 6. It follows RFC (Request for Comments) 9457, a published standard for the shape of an API error, which replaced RFC 7807. The `toMap` call keeps the first message when one field breaks two rules, because without that it fails on the repeated key.

<div style="break-inside: avoid">

A client gets the same structure from each of these handlers.

```http
HTTP/1.1 400 Bad Request
Content-Type: application/problem+json

{
  "type": "about:blank",
  "title": "Validation failed",
  "status": 400,
  "instance": "/api/v1/employees",
  "errors": {
    "email": "must be a well-formed email address",
    "salary": "must be greater than 0"
  }
}
```

</div>

**A stack trace must never reach a client.** A stack trace is the list of method calls that led to an error. An unexpected error should become a plain 500 with an identifier, and the details should go to the log, where the identifier can find them.

### Spring's own exceptions

**Spring's own exceptions** are the ones that Spring raises itself, often before any application code runs.

For example, a broken rule on a `@Validated` service argument returns 500 without a handler.

**Why we need to know them.** Most have a sensible status already, but `ConstraintViolationException` and `DataIntegrityViolationException` become 500 unless we handle them. Each is worth a handler when the message matters.

<div style="break-inside: avoid">

| Exception | Raised when | Status |
| --- | --- | --- |
| `MethodArgumentNotValidException` | `@Valid` fails on a body | 400 |
| `HttpMessageNotReadableException` | The JSON is malformed or a type will not parse | 400 |
| `MethodArgumentTypeMismatchException` | A path or query value will not convert | 400 |
| `MissingServletRequestParameterException` | A required parameter is absent | 400 |
| `HttpRequestMethodNotSupportedException` | Right path, wrong method | 405 |
| `HttpMediaTypeNotSupportedException` | Wrong `Content-Type` | 415 |
| `NoResourceFoundException` | No handler for the path | 404 |
| `ConstraintViolationException` | `@Validated` fails on a parameter | 500, so we return 400 |
| `DataIntegrityViolationException` | A database constraint rejected the write | 500, and 409 is the more useful status |

</div>

<div style="break-inside: avoid">

**`DataIntegrityViolationException` needs its own handler.** Without one, the client is told that the server broke, when in fact the request was wrong.

```java
@ExceptionHandler(DataIntegrityViolationException.class)
public ProblemDetail handleConflict(DataIntegrityViolationException e) {
    return ProblemDetail.forStatusAndDetail(
            HttpStatus.CONFLICT, "The request breaks a database rule");
}
```

</div>

The message says nothing about columns or constraint names on purpose. Database error text in a response would show an attacker how the tables are built.

<div style="break-inside: avoid">

### The simple case

**`@ResponseStatus`** on an exception class sets the status for that exception. So a custom exception that only needs a status does not need a handler.

For example, the exception for a missing employee has `@ResponseStatus(HttpStatus.NOT_FOUND)`, so it becomes a 404.

**Why we need it.** It is the shortest way to choose a status.

```java
@ResponseStatus(HttpStatus.NOT_FOUND)
public class EmployeeNotFoundException extends RuntimeException {

    public EmployeeNotFoundException(Long id) {
        super("No employee " + id);
    }
}
```

</div>

This is enough when the status is the whole answer and no handler for `Exception` exists. We use a handler method when we also want to shape the body.

<div style="break-inside: avoid">

### Shaping the response

**`ProblemDetail`** can hold more than a status and a message. Its `type` is a URI (Uniform Resource Identifier), a web-style address that names the kind of problem, and extra properties describe this failure.

For example, a leave request asks for more days than the employee has left, and the response says how many days were requested and how many remain.

**Why we need it.** A client may have to act differently for different failures.

```java
@ExceptionHandler(InsufficientLeaveException.class)
public ProblemDetail handle(InsufficientLeaveException e) {
    ProblemDetail problem = ProblemDetail.forStatusAndDetail(
            HttpStatus.UNPROCESSABLE_ENTITY, e.getMessage());

    problem.setType(URI.create("https://errors.example.com/insufficient-leave"));
    problem.setTitle("Not enough leave");
    problem.setProperty("requested", e.getRequested());
    problem.setProperty("remaining", e.getRemaining());
    return problem;
}
```

</div>

A client can then decide what to do by reading `type`, which stays the same, and not the message, which may change.

<div style="break-inside: avoid">

### Scoping and ordering

A `@RestControllerAdvice` applies to every controller by default, but its **scope** can be limited.

For example, one advice can apply only to the payroll API package, or only to `EmployeeController`.

**Why we need it.** Different parts of an application may need different error responses. These two lines show two separate ways to limit an advice.

```java
@RestControllerAdvice(basePackages = "com.example.payroll.api")
@RestControllerAdvice(assignableTypes = EmployeeController.class)
```

</div>

<div style="break-inside: avoid">

**When two handlers in one class could both apply, the most specific exception type wins,** not the one declared first. So a handler for `Exception` does not take over from the others, and it is the place for everything else.

```java
@ExceptionHandler(Exception.class)
public ProblemDetail handleUnexpected(Exception e) {
    String id = UUID.randomUUID().toString();
    log.error("unexpected failure {}", id, e);

    ProblemDetail problem = ProblemDetail.forStatusAndDetail(
            HttpStatus.INTERNAL_SERVER_ERROR, "Unexpected error");
    problem.setProperty("errorId", id);
    return problem;
}
```

</div>

The client gets only an identifier, and the log gets everything.

**A handler for `Exception` also catches errors that already had a good status.** A wrong method becomes 500 instead of 405. An `AccessDeniedException` from `@PreAuthorize` becomes 500 instead of 403, and `@ResponseStatus` on an exception is ignored.

**To avoid this, the advice can extend `ResponseEntityExceptionHandler`,** which keeps the status of Spring MVC (Model View Controller) errors. We then override `handleMethodArgumentNotValid` in place of our own method. We also add handlers for `AccessDeniedException` and for our own exceptions.

<div style="break-inside: avoid">

### What the advice cannot catch

The **dispatcher** is the Spring MVC object that receives each request and calls the controller. `@RestControllerAdvice` works inside Spring MVC.

For example, a servlet filter is code that runs before the dispatcher, so the advice never sees its errors.

**Why we need to know the limits.** Some failures happen before the dispatcher or outside any request.

| Where it fails | Handled by the advice |
| --- | --- |
| A controller or service | Yes |
| A `@Validated` service method called during a request | Yes |
| A servlet filter, including the security chain | No |
| An `@Async` method, after the response was sent | No |
| A `@Scheduled` task | No |

</div>

**The [security filter chain](#10-where-spring-security-sits) surprises people.** A missing token gets its 401 from `ExceptionTranslationFilter`, and an invalid token gets it from the bearer token filter. To give these the same error shape, we supply an `AuthenticationEntryPoint`, the object that writes the 401 response.

**An `@Async` method runs on another thread, so it cannot write to the response.** Its failures belong in a log and a metric. For a `void` method, an `AsyncUncaughtExceptionHandler` makes sure that they are not lost without a trace.

<div style="break-inside: avoid">

## 8. Testing

**Testing** here has two main levels, and they answer different questions. `@WebMvcTest` starts only the web layer and replaces the service with a mock, which is a fake object that we control.

For example, one test checks that a request for a missing employee gets 404, and another checks that an invalid email address gets 400.

**Why we need the first level.** `@WebMvcTest` is fast, and it checks the HTTP contract, meaning the paths, statuses and JSON that clients rely on.

```java
@WebMvcTest(EmployeeController.class)
class EmployeeControllerTest {

    @Autowired MockMvc mockMvc;
    @MockitoBean EmployeeService service;

    @Test
    void returnsNotFoundWhenMissing() throws Exception {
        when(service.findById(99L)).thenThrow(new EmployeeNotFoundException(99L));

        mockMvc.perform(get("/api/v1/employees/99"))
                .andExpect(status().isNotFound());
    }

    @Test
    void rejectsAnInvalidEmail() throws Exception {
        mockMvc.perform(post("/api/v1/employees")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            { "name": "Ravi", "email": "nope", "salary": 75000 }
                            """))
                .andExpect(status().isBadRequest());
    }
}
```

</div>

`@MockitoBean` replaced `@MockBean` in Spring Boot 3.4.

<div style="break-inside: avoid">

**The second level starts the whole application against a real database.** Testcontainers is a library that starts that database in a Docker container for the test.

```java
@SpringBootTest
@AutoConfigureMockMvc
@Testcontainers
class EmployeeApiIT {

    @Container
    static PostgreSQLContainer<?> postgres = 
            new PostgreSQLContainer<>("postgres:16");

    @DynamicPropertySource
    static void datasource(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", postgres::getJdbcUrl);
        registry.add("spring.datasource.username", postgres::getUsername);
        registry.add("spring.datasource.password", postgres::getPassword);
    }
}
```

</div>

<div style="break-inside: avoid">

| Test | Starts | Answers |
| --- | --- | --- |
| Plain unit test | Nothing | Does this method's logic work |
| `@WebMvcTest` | The web layer | Right status, right JSON, validation applied |
| `@DataJpaTest` | JPA (Jakarta Persistence API) and a database | Do the queries and mappings work |
| `@SpringBootTest` with Testcontainers | Everything | Does the whole path work |

</div>

**We test against the real database, not H2.** H2 is a small database that runs inside the Java process. It accepts some SQL (Structured Query Language) that PostgreSQL rejects, so the tests can pass and the deployment can still fail. A container costs a few seconds and removes that risk.

<div style="break-inside: avoid">

## 9. Making it production ready

**Production ready** means that a team can run the service, watch it and fix it.

For example, when the service is slow at night, the team needs health checks and logs to find out why.

**Why we need it.** A working endpoint is not enough for real users.

| Piece | What to do |
| --- | --- |
| Schema | Flyway or Liquibase. Never `ddl-auto=update` in a shared environment |
| Documentation | springdoc-openapi generates OpenAPI and a UI (User Interface) from the controllers |
| Health | The liveness and readiness groups under `/actuator/health`, for the probes |
| Configuration | One file per profile, and secrets from the environment |
| Logging | Structured JSON with a correlation id on every line |
| Pagination | Every list endpoint, from the first version |

</div>

Flyway and Liquibase apply database changes from versioned files. A probe is a check that the platform calls to see if the service is alive or ready. A profile is a named set of settings, and a correlation id is one value that links the log lines of one request.

<div style="break-inside: avoid">

OpenAPI is a standard format that describes an API. One dependency adds it, but Spring Boot does not manage its version, so we add a `<version>` element.

```xml
<dependency>
    <groupId>org.springdoc</groupId>
    <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
</dependency>
```

</div>

This library reads the controllers and the DTOs, publishes the description at `/v3/api-docs` and shows a page to browse it at `/swagger-ui.html`. It is generated from the code, so it follows the code when the code changes.

<div style="break-inside: avoid">

## 10. Where Spring Security sits

**Spring Security** is a chain of servlet filters in front of the application. A request passes through the chain before any controller method runs.

For example, a request with no valid token is rejected inside the chain and never reaches the controller.

**Why we need it.** Without it, anyone who can reach the server can call every endpoint.

<figure>
<svg viewBox="0 0 800 290" width="80%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle">
  <defs><marker id="b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8a9099"/></marker></defs>
  <rect x="160" y="52" width="420" height="180" rx="4" fill="#eef4fb" stroke="#2f5d8a"/>
  <g stroke="#8a9099" marker-end="url(#b)"><line x1="370" y1="34" x2="370" y2="50"/><line x1="370" y1="232" x2="370" y2="248"/><line x1="580" y1="130" x2="718" y2="130"/></g>
  <g fill="#2f5d8a"><rect x="210" y="2" width="320" height="32" rx="4"/><rect x="185" y="82" width="370" height="28" rx="4"/><rect x="185" y="118" width="370" height="28" rx="4"/><rect x="185" y="154" width="370" height="28" rx="4"/><rect x="185" y="190" width="370" height="28" rx="4"/><rect x="210" y="250" width="320" height="34" rx="4"/></g>
  <text x="370" y="72" fill="#2f5d8a" font-size="14" font-weight="bold">Security filter chain</text>
  <g fill="#ffffff" font-size="14"><text x="370" y="23">HTTP request</text><text x="370" y="101">CorsFilter</text><text x="370" y="137">CsrfFilter</text><text x="370" y="173">BearerTokenAuthenticationFilter</text><text x="370" y="209">AuthorizationFilter</text><text x="370" y="272">Controller</text></g>
  <text x="648" y="122" fill="#5b6067" font-size="14">401 or 403</text>
</svg>
<figcaption>Both authentication and authorization finish before the controller is reached. A rejected request never arrives.</figcaption>
</figure>

</div>

**Authentication finds out who the caller is, and authorization decides what the caller may do.** By the time a controller method runs, both checks have passed. So none of the controller code here mentions security.

**`AuthorizationFilter` is the last of these filters,** so a request that an earlier filter rejects never reaches the access rules. A CORS (Cross-Origin Resource Sharing) filter controls which web pages may call the API, and a CSRF (Cross-Site Request Forgery) filter blocks forged requests from other websites.

<div style="break-inside: avoid">

## 11. Configuring it

A **`SecurityFilterChain`** bean holds the security rules, and we configure security by publishing it.

For example, in the employee API the health check is open, reading needs a read scope and writing needs a write scope.

**Why we need it.** We decide which paths are open and which need a permission. `WebSecurityConfigurerAdapter` was removed in Spring Security 6, so an example that extends it is out of date.

```java
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        return http
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session -> session
                        .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/actuator/health/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/v1/employees/**")
                                .hasAuthority("SCOPE_employees.read")
                        .requestMatchers("/api/v1/employees/**")
                                .hasAuthority("SCOPE_employees.write")
                        .anyRequest().authenticated())
                .oauth2ResourceServer(oauth2 -> oauth2
                        .jwt(Customizer.withDefaults()))
                .build();
    }
}
```

</div>

<div style="break-inside: avoid">

**Every line in this chain is a decision.**

| Line | What it decides |
| --- | --- |
| `csrf.disable()` | Correct for a token API, wrong for anything that uses cookies |
| `STATELESS` | No session is created, and none is looked for |
| `permitAll()` on health | The probe has to work before anyone signs in |
| Two `requestMatchers` | Reading and writing need different scopes |
| `anyRequest().authenticated()` | Anything not listed needs a signed-in caller |

</div>

A session is data that the server keeps about one user between requests. A scope is a permission that is written inside a token, and an authority is how Spring Security stores a permission.

<div style="break-inside: avoid">

**The rules are checked in the order they are written, and the first match wins.** So a broad rule above a narrow one makes the narrow one useless.

```java
.requestMatchers("/api/**").permitAll()                 // matches everything
.requestMatchers("/api/v1/employees/**").authenticated() // never reached
```

</div>

**We end with `anyRequest().authenticated()`.** It states the rule for every other request. Without it, Spring Security 6 denies a request that matches no rule, so a new endpoint is refused until we add a rule for it.

<div style="break-inside: avoid">

## 12. Running as a resource server

A **resource server** is an API that accepts tokens that another system issued. A token is a piece of signed text that proves who the caller is, and JWT (JSON Web Token) is a common format for it.

For example, a sign-in server at `auth.example.com` issues the token, and our employee API only checks it.

**Why we need it.** Our API does not have to store passwords or run a sign-in page. One property points to the server that issues the tokens, which is called the issuer.

```properties
spring.security.oauth2.resourceserver.jwt.issuer-uri=\
  https://auth.example.com/realms/payroll
```

</div>

**From this property, Spring builds a `JwtDecoder`.** It reads the issuer's details and finds its public keys, which check the signature of a token. Every request has its token checked for signature, expiry and issuer before the controller sees it. We write no code that reads tokens.

<div style="break-inside: avoid">

**By default, a `scope` claim becomes authorities that start with `SCOPE_`.** A claim is one named value inside a token. So our rules check `SCOPE_employees.read`. If the roles are in a different claim, we add a converter.

```java
@Bean
JwtAuthenticationConverter jwtAuthenticationConverter() {
    JwtGrantedAuthoritiesConverter authorities =
            new JwtGrantedAuthoritiesConverter();
    authorities.setAuthoritiesClaimName("roles");
    authorities.setAuthorityPrefix("ROLE_");

    JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
    converter.setJwtGrantedAuthoritiesConverter(authorities);
    return converter;
}
```

</div>

This converter replaces the default one, so no `SCOPE_` authorities are created any more. Rules that check for them then stop matching.

<div style="break-inside: avoid">

The token itself can be a method parameter when we need a claim.

```java
@GetMapping("/me")
public Map<String, Object> me(@AuthenticationPrincipal Jwt jwt) {
    return Map.of(
            "subject", jwt.getSubject(),
            "expiresAt", jwt.getExpiresAt());
}
```

</div>

<div style="break-inside: avoid">

## 13. Users and passwords

When there is no external authorization server, Spring needs two beans. A **`UserDetailsService`** finds a user, and a **`PasswordEncoder`** hashes passwords.

For example, a user signs in with an email address, and we load that user from our own table.

**Why we need them.** Our application must check the password itself.

```java
@Service
public class DatabaseUserDetailsService implements UserDetailsService {

    private final UserRepository repository;

    public DatabaseUserDetailsService(UserRepository repository) {
        this.repository = repository;
    }

    @Override
    public UserDetails loadUserByUsername(String email) {
        return repository.findByEmail(email)
                .map(user -> User.withUsername(user.getEmail())
                        .password(user.getPasswordHash())
                        .authorities(user.getRoles().toArray(new String[0]))
                        .build())
                .orElseThrow(() -> new UsernameNotFoundException(email));
    }
}
```

```java
@Bean
PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder();
}
```

</div>

The filter chain also needs `httpBasic` or `formLogin`, so that the user has a way to send the password. A hash is a fixed-length value that is computed from the password, and BCrypt is a slow hashing method that is made for passwords.

**`PasswordEncoder` works in one direction only.** Spring hashes the submitted password and compares it with the stored hash, and no method returns the original. So a column should hold a password hash, and a plain `password` column is usually a sign that something is wrong.

<div style="break-inside: avoid">

The signed-in user is held in a `ThreadLocal`, which is a value that belongs to one thread.

```java
Authentication authentication =
        SecurityContextHolder.getContext().getAuthentication();
```

</div>

This works on the request thread but not on a thread that is started from it. An `@Async` method sees an empty context unless we configure Spring to pass it on. Taking the principal, which is the signed-in user, as a parameter avoids the problem.

<div style="break-inside: avoid">

## 14. Method security

**Method security** puts an access rule on a method. URL (Uniform Resource Locator) rules only look at the path and the HTTP method, so a rule about one particular object belongs on the method that handles it.

For example, a user may read their own record, and an admin may read any record.

**Why we need it.** Some rules depend on the data of one call. First we turn method security on.

```java
@Configuration
@EnableMethodSecurity
public class MethodSecurityConfig { }
```

</div>

<div style="break-inside: avoid">

```java
@PreAuthorize("hasAuthority('SCOPE_employees.write')")
public EmployeeResponse create(EmployeeRequest request) { ... }

@PreAuthorize("hasRole('ADMIN') or #email == authentication.name")
public EmployeeResponse findByEmail(String email) { ... }
```

</div>

**The second rule cannot be written as a URL pattern,** because it compares an argument with the caller.

<div style="break-inside: avoid">

| Where | Good for |
| --- | --- |
| `authorizeHttpRequests` in the chain | Broad rules by path and method |
| `@PreAuthorize` on a service method | Rules that depend on the arguments or the data |

</div>

**`@PreAuthorize` is applied by a proxy, like `@Transactional`.** A proxy is an object that stands in front of the bean. So a call from another method in the same class skips the check.

<div style="break-inside: avoid">

## 15. Testing it

**`spring-security-test`** is a library that lets a test send a request as a chosen user.

For example, one test sends no token and expects 401, and another sends only a read scope to a write endpoint and expects 403.

**Why we need it.** An access rule that is not tested may be open without anyone noticing.

```java
@WebMvcTest(EmployeeController.class)
@Import(SecurityConfig.class)
class EmployeeSecurityTest {

    @Autowired MockMvc mockMvc;
    @MockitoBean EmployeeService service;

    @Test
    void rejectsAnUnauthenticatedRequest() throws Exception {
        mockMvc.perform(get("/api/v1/employees"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void allowsAReadScope() throws Exception {
        mockMvc.perform(get("/api/v1/employees")
                        .with(jwt().authorities(
                                new SimpleGrantedAuthority("SCOPE_employees.read"))))
                .andExpect(status().isOk());
    }

    @Test
    void refusesToWriteWithOnlyAReadScope() throws Exception {
        mockMvc.perform(post("/api/v1/employees")
                        .with(jwt().authorities(
                                new SimpleGrantedAuthority("SCOPE_employees.read")))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            { "name": "Ravi", "email": "ravi@example.com", 
                              "salary": 75000 }
                            """))
                .andExpect(status().isForbidden());
    }
}
```

</div>

**These three tests are worth writing for every protected endpoint,** one without a token, one with the wrong authority and one with the right one.

**`@Import(SecurityConfig.class)` is required.** `@WebMvcTest` does not load our security configuration on its own, so without it the tests run against default rules and prove nothing about ours. Once security is added, the earlier [controller test](#8-testing) also needs this import and a token.

**A missing or invalid token gives 401, and a valid token without the needed authority gives 403.** If a test gets the other one, the rule is usually in the wrong place.

<div style="break-inside: avoid">

## The pieces together

| Piece | Its job |
| --- | --- |
| `@RestController` | Maps HTTP to methods, and nothing else |
| Request and response records | The API shape, kept apart from the table |
| `@Valid` | Rejects a bad request before any logic runs |
| `@Service` with `@Transactional` | The rules, and the transaction boundary |
| `JpaRepository` | Data access |
| `@RestControllerAdvice` with `ProblemDetail` | One error shape for every endpoint |
| `@WebMvcTest`, Testcontainers | The contract, then the whole path |
| `SecurityFilterChain` | Which paths need which authority |
| `oauth2ResourceServer` | Token checking, from one property |
| `@PreAuthorize` | A rule that depends on the arguments |

</div>

For example, for a new set of endpoints for departments, we start with a record for the request and one for the response. Then we add a repository interface, a service that holds the rules and the transaction, and a controller that maps five methods onto them.

The exception handler already exists, so we add one method to it, and `DepartmentNotFoundException` becomes a 404 without any change to the controller. The OpenAPI page updates itself. We write one `@WebMvcTest` for the contract and one container test for the whole path.

As practice, we can take an endpoint that returns an entity directly, add the two records and the mapper, and see which fields were visible to clients although nobody meant to publish them.
