# Testing

Three tools do most of the testing work in a Java project. [JUnit](#2-junit-5) runs the tests, [Mockito](#5-mockito) replaces the parts that we are not testing and [MockMvc](#7-mockmvc) sends requests to a web class without starting a server.

A reading order:

```text
The shape of a test → JUnit 5 → Assertions → Parameterized tests
    → Mockito → Verifying → MockMvc → What to mock
```

<div style="break-inside: avoid">

## 1. The shape of a test

A **test** is a small method that runs a piece of our code and checks the result. Every test has three parts, which are called arrange, act and assert.

For example, an account holds 100 and we try to withdraw 500, so the test expects the account to reject it.

**Why we need it.** When every test has the same shape, a reader can quickly find the setup, the action and the check.

```java
@Test
void withdrawingMoreThanTheBalanceIsRejected() {
    // given
    Account account = new Account(new BigDecimal("100"));

    // when, then
    assertThatThrownBy(() -> account.withdraw(new BigDecimal("500")))
            .isInstanceOf(InsufficientFundsException.class);
}
```

</div>

**`@Test` marks the method as a test.** It is an annotation, which is a label that starts with `@` and tells a tool how to treat the code. `BigDecimal` is the Java type for exact decimal numbers. An exception is the way that Java reports an error, and `assertThatThrownBy` checks that the expected one is thrown.

<div style="break-inside: avoid">

| Part | Also called | What it does |
| --- | --- | --- |
| Arrange | Given | Builds the situation |
| Act | When | Runs the one thing being tested |
| Assert | Then | Checks the result |

</div>

**The name of a test should say what it proves.** A build is the automated run that compiles the code and runs the tests. If it reports that `withdrawingMoreThanTheBalanceIsRejected` failed, we already know what is wrong. A name such as `testWithdraw2` tells us nothing.

**Each test should check one behavior.** A test stops at its first failed check. If one test checks four unrelated things, we see one failure and the other three checks stay hidden.

<div style="break-inside: avoid">

## 2. JUnit 5

**JUnit** is a widely used testing library for Java. JUnit 5 has three parts: the Platform runs the tests, Jupiter provides the annotations that we write and Vintage runs old JUnit 4 tests. All the annotations here come from Jupiter.

For example, a test class creates fresh data before each test, so one test cannot change what the next test sees.

**Why we need it.** Tests often need some preparation before they run and some cleanup afterwards.

| Annotation | When it runs |
| --- | --- |
| `@Test` | The test itself |
| `@BeforeEach`, `@AfterEach` | Around every test |
| `@BeforeAll`, `@AfterAll` | Once for the class, and must be `static` by default |
| `@DisplayName` | Names the test in the report |
| `@Nested` | Groups related tests in an inner class |
| `@Disabled` | Skips it, and should carry a reason |
| `@Tag` | Selects groups of tests at run time |

</div>

<div style="break-inside: avoid">

This class prints a line from each method, so we can see the order in which JUnit calls them.

```java
class LifecycleTest {

    @BeforeAll
    static void beforeAll()  { System.out.println("beforeAll"); }

    @BeforeEach
    void beforeEach()        { System.out.println("  beforeEach"); }

    @Test void first()       { System.out.println("    first"); }
    @Test void second()      { System.out.println("    second"); }

    @AfterEach
    void afterEach()         { System.out.println("  afterEach"); }

    @AfterAll
    static void afterAll()   { System.out.println("afterAll"); }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
beforeAll
  beforeEach
    second
  afterEach
  beforeEach
    first
  afterEach
afterAll
```

</div>

**`@BeforeEach` runs again for the second test,** so each test starts from a clean state.

**JUnit chooses the order of the two tests.** The order stays the same from run to run, but it is deliberately hard to guess, and here `second` runs before `first`. A test that depends on another test running first is already broken.

**The `static` rule has one exception.** If the class is marked with `@TestInstance(Lifecycle.PER_CLASS)`, JUnit creates one object for all the tests, so these methods do not need to be `static`.

<div style="break-inside: avoid">

**`@Nested` groups the tests that share a setup.** A nested class is a class written inside another class. `@DisplayName` gives the group a readable name in the report.

```java
class AccountTest {

    @Nested
    @DisplayName("when the balance is 100")
    class WithBalance {

        Account account = new Account(new BigDecimal("100"));

        @Test void allowsASmallerWithdrawal() { }
        @Test void rejectsALargerWithdrawal() { }
    }
}
```

</div>

<div style="break-inside: avoid">

## 3. Assertions

An **assertion** is a line that checks a result, and the test fails if the check fails. JUnit supplies assertions. However, many projects use AssertJ, another library, because its assertions read in one direction and its failure messages say more.

For example, a test checks that the name of an employee is `"Ravi"`, and it fails if the name is anything else.

**Why we need it.** Without an assertion, a test only shows that the code did not throw an exception. Below are the same three checks, written first with JUnit and then with AssertJ.

```java
// JUnit
assertEquals("Ravi", employee.getName());
assertTrue(employees.isEmpty());
assertThrows(InsufficientFundsException.class,
        () -> account.withdraw(new BigDecimal("500")));

// AssertJ
assertThat(employee.getName()).isEqualTo("Ravi");
assertThat(employees).isEmpty();
assertThatThrownBy(() -> account.withdraw(new BigDecimal("500")))
        .isInstanceOf(InsufficientFundsException.class)
        .hasMessageContaining("balance");
```

</div>

<div style="break-inside: avoid">

**AssertJ checks can be chained,** which means that we write one check after another on the same value. This removes most loops from tests. Here `extracting` takes the name out of each employee, and `containsExactly` checks the names and their order.

```java
assertThat(employees)
        .hasSize(3)
        .extracting(Employee::getName)
        .containsExactly("Ravi", "Amit", "Priya");
```

</div>

**`assertEquals` takes the expected value first.** If we swap the two arguments, every failure message says the opposite of what happened, and nothing warns us about it. AssertJ has no such order to remember.

<div style="break-inside: avoid">

**`assertAll` reports every failure.** A test normally stops at the first failed assertion, but `assertAll` runs all of them and reports each one that failed. `isEqualByComparingTo` compares two numbers by their value.

```java
assertAll(
        () -> assertThat(response.name()).isEqualTo("Ravi"),
        () -> assertThat(response.email()).isEqualTo("ravi@example.com"),
        () -> assertThat(response.salary()).isEqualByComparingTo("75000"));
```

</div>

<div style="break-inside: avoid">

## 4. Parameterized tests

A **parameterized test** is one test method that runs several times, with different values each time.

For example, a blank name must be rejected, and there are several kinds of blank name. Here they are empty text, three spaces and a tab.

**Why we need it.** Five almost identical tests should usually be one test with five cases.

```java
@ParameterizedTest
@ValueSource(strings = {"", "   ", "\t"})
void blankNamesAreRejected(String name) {
    assertThatThrownBy(() -> new Employee(name))
            .isInstanceOf(IllegalArgumentException.class);
}
```

</div>

<div style="break-inside: avoid">

**`@CsvSource` passes several values to each run** in CSV (Comma Separated Values) form. Each line holds the starting balance, the amount to withdraw and the expected balance, and JUnit turns each value into a `BigDecimal`.

```java
@ParameterizedTest
@CsvSource({
        "100, 50,  50",
        "100, 100,  0",
        "100,  0, 100"
})
void withdrawLeavesTheRightBalance(BigDecimal start, BigDecimal amount,
                                  BigDecimal expected) {
    Account account = new Account(start);

    account.withdraw(amount);

    assertThat(account.balance()).isEqualByComparingTo(expected);
}
```

</div>

<div style="break-inside: avoid">

| Source | Supplies |
| --- | --- |
| `@ValueSource` | One simple value per run |
| `@CsvSource` | Several values per run, written inline |
| `@CsvFileSource` | The same, from a file |
| `@EnumSource` | Every constant of an enum |
| `@MethodSource` | Anything, from a static method returning a `Stream` |
| `@NullAndEmptySource` | `null` and the empty value |

</div>

<div style="break-inside: avoid">

**`@MethodSource` is the source to use for objects.** The values come from a method that returns a `Stream`, which is a sequence of values. The test body is empty here, because the point is how the values reach the method.

```java
@ParameterizedTest
@MethodSource("invalidRequests")
void invalidRequestsAreRejected(EmployeeRequest request) { }

static Stream<EmployeeRequest> invalidRequests() {
    return Stream.of(
            new EmployeeRequest(null, "ravi@example.com", TEN),
            new EmployeeRequest("Ravi", "not-an-email", TEN));
}
```

</div>

**JUnit reports each case separately,** so a failure shows the value that broke the test.

<div style="break-inside: avoid">

## 5. Mockito

**Mockito** is a library that creates stand-ins for the other classes, so a service can be tested without a database. A service is a class that holds business rules. A unit test checks one class on its own.

For example, `EmployeeService` reads employees through a repository, which is the class that talks to the database. The test replaces the repository with a stand-in that returns a prepared employee.

**Why we need it.** The real classes may be slow or need a running system.

</div>

<div style="break-inside: avoid">

**A stand-in is called a test double.** The kinds of test double have precise meanings, and interviews ask for them.

| Double | What it is |
| --- | --- |
| Dummy | Passed to satisfy a signature, never used |
| Stub | Returns prepared answers |
| Spy | A real object that records how it was called |
| Mock | A stub that also has expectations about the calls |
| Fake | A working but simplified implementation, such as an in-memory repository |

</div>

<div style="break-inside: avoid">

This test class mocks the repository and the mapper. A mapper is a class that turns one kind of object into another.

```java
@ExtendWith(MockitoExtension.class)
class EmployeeServiceTest {

    @Mock EmployeeRepository repository;
    @Mock EmployeeMapper mapper;

    @InjectMocks EmployeeService service;

    @Test
    void returnsTheEmployeeWhenItExists() {
        Employee employee = new Employee("Ravi", "ravi@example.com", TEN);
        when(repository.findById(1L)).thenReturn(Optional.of(employee));
        when(mapper.toResponse(employee))
                .thenReturn(new EmployeeResponse(1L, "Ravi", "ravi@example.com",
                        TEN));

        EmployeeResponse response = service.findById(1L);

        assertThat(response.name()).isEqualTo("Ravi");
    }

    @Test
    void throwsWhenTheEmployeeIsMissing() {
        when(repository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.findById(99L))
                .isInstanceOf(EmployeeNotFoundException.class);
    }
}
```

</div>

**`@Mock` creates the stand-ins, and `@InjectMocks` creates the real service** and passes the mocks to its constructor. `@ExtendWith(MockitoExtension.class)` connects Mockito to JUnit.

<div style="break-inside: avoid">

**Telling a mock what to return is called stubbing.** There are several ways to write it.

| Stubbing | Use it for |
| --- | --- |
| `when(x).thenReturn(v)` | A fixed answer |
| `when(x).thenThrow(e)` | A failure |
| `when(x).thenAnswer(a)` | An answer computed from the arguments |
| `doThrow(e).when(mock).method()` | A method returning `void` |

</div>

**An unused stub fails the test.** If something is stubbed and never called, `MockitoExtension` raises `UnnecessaryStubbingException`. This is deliberate, because an unused stub is either old code or a sign that the test does not do what its name says.

<div style="break-inside: avoid">

## 6. Verifying and capturing

**Verifying** means checking how a mock was called. Stubbing decides what a mock returns, but verifying checks what our code did with the mock.

For example, saving an employee is a side effect, which is a change made outside the method, so we check that `save` was called.

**Why we need it.** For some methods, the call itself is the result that matters.

```java
verify(repository).save(any(Employee.class));
verify(repository, times(2)).findById(1L);
verify(repository, never()).deleteById(anyLong());
verifyNoInteractions(auditClient);
```

</div>

**The second argument of `verify` counts the calls.** `times(2)` expects exactly two calls and `never()` expects none. `verifyNoInteractions` expects that the mock was not used at all. `any` and `anyLong` are matchers, which accept any value of that type.

<div style="break-inside: avoid">

**`ArgumentCaptor` keeps the value that was passed to a mock,** so that we can check it. This is how we check an object that the method built inside itself and never returned.

```java
ArgumentCaptor<Employee> saved = ArgumentCaptor.forClass(Employee.class);

service.create(new EmployeeRequest("Ravi", "ravi@example.com", TEN));

verify(repository).save(saved.capture());
assertThat(saved.getValue().getEmail()).isEqualTo("ravi@example.com");
```

</div>

<div style="break-inside: avoid">

**Matchers cannot be mixed with plain values.** If one argument uses a matcher, then all of the arguments must use matchers. `eq` is a matcher that accepts only the given value.

```java
verify(repository).transfer(eq(1L), 2L);       // InvalidUseOfMatchersException
verify(repository).transfer(eq(1L), eq(2L));   // correct
```

</div>

<div style="break-inside: avoid">

## 7. MockMvc

**MockMvc** is a Spring testing tool that sends a request through Spring MVC (Model View Controller) without a server, a port or a socket. Spring MVC is the part of Spring that handles web requests, and a controller is the class that receives them.

For example, a test asks for the employee with id 1 and expects the status 200, which means success.

**Why we need it.** We want to check the address, the status code and the response of our web API (Application Programming Interface) without starting a server.

<figure>
<svg viewBox="0 0 800 150" width="100%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle">
  <defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8a9099"/></marker></defs>
  <g stroke="#8a9099" marker-end="url(#a)"><line x1="100" y1="36" x2="100" y2="74"/><line x1="500" y1="36" x2="500" y2="74"/><line x1="180" y1="92" x2="218" y2="92"/><line x1="380" y1="92" x2="418" y2="92"/><line x1="580" y1="92" x2="618" y2="92"/></g>
  <g fill="#2f5d8a"><rect x="20" y="4" width="160" height="32" rx="4"/><rect x="420" y="4" width="160" height="32" rx="4"/><rect x="420" y="76" width="160" height="32" rx="4"/><rect x="620" y="76" width="160" height="32" rx="4"/></g>
  <g fill="#eef1f4" stroke="#2f5d8a"><rect x="20" y="76" width="160" height="32" rx="4"/><rect x="220" y="76" width="160" height="32" rx="4"/></g>
  <g fill="#ffffff" font-size="14"><text x="100" y="25">A real request</text><text x="500" y="25">MockMvc</text><text x="500" y="97">DispatcherServlet</text><text x="700" y="97">Controller</text></g>
  <g fill="#1a1d21" font-size="14"><text x="100" y="97">Network</text><text x="300" y="97">Servlet container</text></g>
  <text x="200" y="134" fill="#5b6067" font-size="13">MockMvc never touches these</text>
</svg>
<figcaption>Skipping the network is what makes MockMvc fast, but it is also why there are things that it cannot prove.</figcaption>
</figure>

</div>

**MockMvc goes straight to the `DispatcherServlet`,** which is the Spring class that passes each request to the correct controller. It does not use the network or a real servlet container, which is the server that runs Java web code.

<div style="break-inside: avoid">

**There are three ways to get a `MockMvc`,** and they differ in how much they start. The Spring context is the set of objects that Spring creates and connects.

| How | Starts | Use it |
| --- | --- | --- |
| `standaloneSetup(controller)` | Nothing. No Spring context | A controller with no Spring wiring to check |
| `@WebMvcTest` | The web layer only | The usual choice |
| `@SpringBootTest` with `@AutoConfigureMockMvc` | Everything | When the whole context matters |

</div>

<div style="break-inside: avoid">

This test uses `@WebMvcTest`. `@MockitoBean` puts a mock into the Spring context in place of the real service.

```java
@WebMvcTest(EmployeeController.class)
class EmployeeControllerTest {

    @Autowired MockMvc mockMvc;
    @MockitoBean EmployeeService service;

    @Test
    void returnsTheEmployeeAsJson() throws Exception {
        when(service.findById(1L)).thenReturn(
                new EmployeeResponse(1L, "Ravi", "ravi@example.com", TEN));

        mockMvc.perform(get("/api/v1/employees/1"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.name").value("Ravi"))
                .andExpect(jsonPath("$.email").value("ravi@example.com"));
    }
}
```

</div>

<div style="break-inside: avoid">

**`jsonPath` reads a value from the response body.** The body is written in JSON (JavaScript Object Notation), which is a text format for data.

| Expression | Selects |
| --- | --- |
| `$.name` | A field at the top level |
| `$.address.city` | A nested field |
| `$[0].name` | A field of the first element |
| `$.length()` | The size of an array |
| `$..email` | Every `email` anywhere in the document |

</div>

**`andDo(print())` writes the whole request and response to the console,** which is the fastest way to find out why an expectation failed.

**MockMvc does not prove that the service runs.** There is no server, so it cannot show that the application starts or that anything works over a real connection. It also cannot show that a filter registered outside Spring is applied. A filter is code that runs before the request reaches the controller.

For those checks, `@SpringBootTest(webEnvironment = RANDOM_PORT)` starts a real server on a free port.

<div style="break-inside: avoid">

## 8. What to mock, and what not to

To **mock** an object is to replace it with a stand-in. A collaborator is another object that the class under test uses.

For example, a record that holds an employee's name costs nothing to create, but a database call is slow, so we mock only the database.

**Why we need to choose.** A mock that is not needed makes a test harder to read and easier to break.

| Mock it | Leave it real |
| --- | --- |
| A repository or an HTTP (Hypertext Transfer Protocol) client | Value objects and records |
| Anything slow, or with side effects | Simple collaborators with no dependencies |
| A collaborator we own | Anything from the language or a library |

</div>

A record is a short way to declare a class that holds data. A value object is a small object that is defined only by its values, such as an amount of money. An HTTP client is a class that calls another service over the web.

**We should not mock a type that we do not own.** A mock of a third-party client only states what we believe that client does. If the belief is wrong, the mock still agrees with us, so the test passes but production fails.

**It is better to wrap the library in a small interface of our own** and mock that interface. The belief then stays in one place, and an integration test, which uses the real library, can check it.

**Too much mocking turns a test into a copy of the code.** A test that stubs five collaborators and verifies four calls only proves that the code calls what it calls. It fails whenever anything is renamed, and it finds no defects.

<div style="break-inside: avoid">

**There are three signs of it:**

```text
the setup is longer than the assertion
a rename breaks twenty tests that found no bug
the test reads like the method it tests
```

</div>

**The usual fix is to use the real object.** A value object, a record, an in-memory list or a small pure function costs nothing to create. A pure function only calculates a result from its inputs. The test then describes behavior and not how the parts are connected.

<div style="break-inside: avoid">

## The pieces together

| Piece | What it does |
| --- | --- |
| `@Test`, `@BeforeEach` | Runs a test from a clean state |
| `@ParameterizedTest` | One test, many cases, reported separately |
| `assertThat` | An assertion that reads in one direction |
| `@Mock`, `@InjectMocks` | The class under test with stand-ins around it |
| `when(...).thenReturn(...)` | What a collaborator answers |
| `verify`, `ArgumentCaptor` | How the collaborator was called, and with what |
| `MockMvc` with `jsonPath` | The HTTP contract, with no server |

</div>

For example, testing an employee service and its controller takes two test classes. The service test uses `@Mock` for the repository and the mapper, stubs `findById` and checks that a missing employee raises the right exception.

The controller test uses `@WebMvcTest` with the service mocked, and it checks the status, the content type and two fields of the JSON. Neither test starts a database or a server. The controller test takes longer than the service test, because it starts the web part of the Spring context.

As practice, we can open one existing test and compare the number of setup lines with the number of assertion lines. This shows which of the two the test is really about.
