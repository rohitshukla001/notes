# Spring Boot

**Spring** is a Java framework that creates and connects the objects of an application. **Spring Boot** is Spring with the configuration already written. The part that writes it is called auto-configuration.

Auto-configuration looks at the classpath, which is the set of libraries and classes that Java can load. It then guesses what we want and creates those objects for us.

The rule that makes this safe is that **auto-configuration creates nothing that we have already configured ourselves.**

## Contents

1. [Inversion of Control and Dependency Injection](#1-inversion-of-control-and-dependency-injection)
2. [Declaring beans](#2-declaring-beans)
3. [The bean lifecycle](#3-the-bean-lifecycle)
4. [The problem it solves](#4-the-problem-it-solves)
5. [@SpringBootApplication](#5-springbootapplication)
6. [How it works](#6-how-it-works)
7. [The conditions](#7-the-conditions)
8. [Starters](#8-starters)
9. [Overriding it](#9-overriding-it)
10. [Seeing what happened](#10-seeing-what-happened)
11. [Writing our own](#11-writing-our-own)

<div style="break-inside: avoid">

## 1. Inversion of Control and Dependency Injection

**IoC (Inversion of Control)** means that the framework creates our objects and connects them, so our classes do not do it with `new`. **DI (Dependency Injection)** is how that happens. A class declares what it needs, and the framework supplies it. A dependency is an object that a class needs for its work.

For example, an order service needs a payment client. It does not create the client with `new`. Spring creates the client and passes it to the service.

</div>

<div style="break-inside: avoid">

**Why we need it.** A class that creates its own dependency is hard to change and hard to test. The class below does this.

```java
public class OrderService {

    private final PaymentClient paymentClient =
            new PaymentClient("https://pay.example.com");
}
```

</div>

**This class is tied to one implementation and one URL (Uniform Resource Locator).** A test cannot replace the payment client, because nothing outside the class can reach it.

<div style="break-inside: avoid">

With injection, the class only states what it needs, and receives it through its constructor.

```java
@Service
public class OrderService {

    private final PaymentClient paymentClient;

    public OrderService(PaymentClient paymentClient) {
        this.paymentClient = paymentClient;
    }
}
```

</div>

<div style="break-inside: avoid">

**The choice of `PaymentClient` has moved out of the class,** and that move is the inversion. A test can now supply any object that fits, such as a fake one.

```java
OrderService service = new OrderService(new FakePaymentClient());
```

</div>

**The container is called `ApplicationContext`.** It is the part of Spring that reads the descriptions of the objects, creates them, works out what each one needs and supplies it. A [bean](#2-declaring-beans) is an object that the container creates and manages.

<div style="break-inside: avoid">

**There are three ways to inject a dependency.** `@Autowired` is an annotation, which is a label starting with `@`, and it tells Spring to supply the value.

| Way | Written as | Use it |
| --- | --- | --- |
| Constructor | A constructor parameter | Almost always |
| Setter | A `setX` method with `@Autowired` | For a dependency that is really optional |
| Field | `@Autowired` on the field itself | Avoid |

</div>

<div style="break-inside: avoid">

```java
// Constructor: the dependency is required and the field can be final
public OrderService(PaymentClient paymentClient) {
    this.paymentClient = paymentClient;
}

// Setter: the bean works without it
@Autowired(required = false)
public void setAuditClient(AuditClient auditClient) {
    this.auditClient = auditClient;
}

// Field: shortest to write, and the weakest
@Autowired
private PaymentClient paymentClient;
```

</div>

**Field injection looks tidy, but it has three costs.** The field cannot be `final`, the dependencies cannot be seen from outside the class and a plain unit test has to use reflection to set them. Reflection is a Java feature that reads and changes the parts of a class while the program runs.

Since Spring 4.3, a class with only one constructor does not need `@Autowired` on it.

<div style="break-inside: avoid">

## 2. Declaring beans

**Declaring a bean** means telling the container about an object that it should create. There are two ways to do it.

For example, we put `@Service` on our own `OrderService`, but for a `PaymentClient` that comes from a library we write a method that creates it.

**Why we need two ways.** We can put an annotation on our own classes, but we cannot edit a class from a library.

**The first way is to annotate the class,** and component scanning then finds it. Component scanning means that Spring searches our packages for these annotations.

```java
@Component   // anything
@Service     // business logic
@Repository  // data access, and it translates database exceptions
@Controller  // web endpoints
```

</div>

**All four are `@Component` underneath.** The names show what a class is for, and two of them add behavior on top. `@Repository` translates database exceptions into Spring exceptions, and `@Controller` handles web requests.

<div style="break-inside: avoid">

**The second way is a `@Bean` method in a `@Configuration` class.** It is the only choice for a class that we did not write and cannot annotate. Here the URL comes from a properties object.

```java
@Configuration
public class ClientConfig {

    @Bean
    public PaymentClient paymentClient(PaymentProperties properties) {
        return new PaymentClient(properties.getUrl());
    }
}
```

</div>

<div style="break-inside: avoid">

**A bean has a scope, which decides how many instances exist.** An instance is one object of a class.

| Scope | How many |
| --- | --- |
| `singleton` | One for the whole container. The default |
| `prototype` | A new one every time it is asked for |
| `request` | One per HTTP (HyperText Transfer Protocol) request |
| `session` | One per HTTP session |

</div>

<div style="break-inside: avoid">

The `@Scope` annotation changes the scope of a bean.

```java
@Bean
@Scope("prototype")
public ReportBuilder reportBuilder() {
    return new ReportBuilder();
}
```

</div>

**Because singleton is the default, one instance is shared** by every caller and every thread. A thread is one path of execution in a program. So a singleton bean must not keep the data of one request in a field, because another request could read or change it.

<div style="break-inside: avoid">

**When two beans have the same type, the container must be told which one to use.** `@Primary` marks the default one.

```java
@Bean
@Primary
public PaymentClient cardClient() { return new CardClient(); }

@Bean
public PaymentClient upiClient() { return new UpiClient(); }
```

</div>

<div style="break-inside: avoid">

**`@Qualifier` chooses a different bean at one injection point.** The name `upiClient` is the name of the method that creates the bean.

```java
public OrderService(@Qualifier("upiClient") PaymentClient paymentClient) {
    this.paymentClient = paymentClient;
}
```

</div>

<div style="break-inside: avoid">

## 3. The bean lifecycle

The **bean lifecycle** is the list of steps from the creation of a bean to its removal. Every bean goes through the same steps, except that a prototype bean has no removal step.

For example, a cache that is filled from the database needs the repository before it can start.

**Why we need to know it.** Some work can only run after the dependencies are in place.

<figure>
<svg viewBox="0 0 800 300" width="85%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle">
  <defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8a9099"/></marker></defs>
  <g stroke="#8a9099" marker-end="url(#a)"><line x1="400" y1="30" x2="400" y2="40"/><line x1="400" y1="68" x2="400" y2="78"/><line x1="400" y1="106" x2="400" y2="116"/><line x1="400" y1="144" x2="400" y2="154"/><line x1="400" y1="182" x2="400" y2="192"/><line x1="400" y1="220" x2="400" y2="260"/></g>
  <line x1="120" y1="236" x2="680" y2="236" stroke="#8a9099" stroke-dasharray="4 4"/>
  <g fill="#2f5d8a"><rect x="230" y="2" width="340" height="28" rx="4"/><rect x="230" y="40" width="340" height="28" rx="4"/><rect x="230" y="78" width="340" height="28" rx="4"/><rect x="230" y="116" width="340" height="28" rx="4"/><rect x="230" y="154" width="340" height="28" rx="4"/></g>
  <rect x="230" y="192" width="340" height="28" rx="4" fill="#2e7d4f"/>
  <rect x="230" y="262" width="340" height="28" rx="4" fill="#b3392f"/>
  <g fill="#ffffff" font-size="14"><text x="400" y="21">The constructor runs</text><text x="400" y="59">Dependencies are injected</text><text x="400" y="97">Aware callbacks</text><text x="400" y="135">BeanPostProcessor, before initialization</text><text x="400" y="173">@PostConstruct, then afterPropertiesSet</text><text x="400" y="211">BeanPostProcessor, after initialization</text><text x="400" y="281">@PreDestroy, then destroy</text></g>
  <g fill="#5b6067" font-size="13"><text x="630" y="211">the bean is ready</text><text x="300" y="253">the application runs</text><text x="620" y="281">on shutdown</text></g>
</svg>
<figcaption>Constructor injection is the only kind that is finished at the first step. Setter and field injection are finished at the second step.</figcaption>
</figure>

</div>

**Spring also runs some code of its own between these steps.** Aware callbacks are methods through which Spring gives a bean information, such as its own name. A `BeanPostProcessor` is a class that Spring calls for every bean, before and after it is initialized.

<div style="break-inside: avoid">

**The two common hooks are `@PostConstruct` and `@PreDestroy`.** A hook is a method that the framework calls at a fixed moment.

```java
@Component
public class CacheWarmer {

    private final ProductRepository repository;

    public CacheWarmer(ProductRepository repository) {
        this.repository = repository;
        System.out.println("1. constructor");
    }

    @PostConstruct
    public void warmUp() {
        System.out.println("2. post construct, repository is ready");
    }

    @PreDestroy
    public void flush() {
        System.out.println("3. pre destroy");
    }
}
```

</div>

<div style="break-inside: avoid">

Output, with the last line printed when the application stops:

```text
1. constructor
2. post construct, repository is ready
3. pre destroy
```

</div>

<div style="break-inside: avoid">

| Hook | When it runs | Use it |
| --- | --- | --- |
| Constructor | First | For required dependencies |
| `@PostConstruct` | After injection, before the bean is used | For startup work |
| `afterPropertiesSet` | The same moment | No, it ties the class to Spring |
| `@Bean(initMethod = )` | The same moment | For a class we cannot annotate |
| `@PreDestroy` | On a graceful shutdown | For releasing something |
| `destroy` | The same moment | No, it ties the class to Spring |

</div>

A graceful shutdown is one where the application is asked to stop and gets time to finish its work.

**A field-injected dependency is `null` inside the constructor,** and interviews often ask about this. The constructor runs before injection, so anything needed there has to be a constructor parameter. This is one more reason why constructor injection is the default choice.

**`@PreDestroy` never runs on a prototype bean,** which is another common question. The container creates the bean, hands it over and stops tracking it. So the container has nothing to call when the application stops.

<div style="break-inside: avoid">

## 4. The problem it solves

**Plain Spring**, which means Spring without Spring Boot, needs every bean to be declared.

For example, to use only a database, we must declare a data source, a `JdbcTemplate` and a transaction manager ourselves.

**Why we need Spring Boot.** Most applications need the same setup, so writing it again in each one is wasted work. The class below is that setup in plain Spring.

```java
@Configuration
public class DataConfig {

    @Bean
    public DataSource dataSource() {
        HikariDataSource ds = new HikariDataSource();
        ds.setJdbcUrl("jdbc:postgresql://localhost:5432/payroll");
        ds.setUsername("app");
        ds.setPassword("secret");
        return ds;
    }

    @Bean
    public JdbcTemplate jdbcTemplate(DataSource dataSource) {
        return new JdbcTemplate(dataSource);
    }

    @Bean
    public PlatformTransactionManager transactionManager(DataSource dataSource) {
        return new DataSourceTransactionManager(dataSource);
    }
}
```

</div>

**These three beans have different jobs.** A `DataSource` gives connections to the database, and `JdbcTemplate` runs SQL (Structured Query Language) on them. A transaction manager commits or cancels a group of changes together.

<div style="break-inside: avoid">

Spring Boot replaces all of this with three properties, which are settings written as a name and a value. The project also needs the JDBC (Java Database Connectivity) starter and the PostgreSQL driver.

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/payroll
spring.datasource.username=app
spring.datasource.password=secret
```

</div>

<div style="break-inside: avoid">

The application then needs only one class.

```java
@SpringBootApplication
public class PayrollApplication {

    public static void main(String[] args) {
        SpringApplication.run(PayrollApplication.class, args);
    }
}
```

</div>

The beans are the same, but now [auto-configuration](#6-how-it-works) creates them.

<div style="break-inside: avoid">

## 5. @SpringBootApplication

**`@SpringBootApplication`** is one annotation that stands for three annotations.

For example, the main class of a payroll application needs only this one annotation.

**Why we need it.** Almost every application needs all three, so Spring Boot puts them together.

<figure>
<svg viewBox="0 0 800 130" width="100%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle">
  <path d="M400 34V54M140 76V54H660V76M400 54V76" stroke="#8a9099" fill="none"/>
  <g fill="#2f5d8a"><rect x="270" y="2" width="260" height="32" rx="4"/><rect x="30" y="76" width="220" height="30" rx="4"/><rect x="290" y="76" width="220" height="30" rx="4"/><rect x="550" y="76" width="220" height="30" rx="4"/></g>
  <g fill="#ffffff" font-size="14"><text x="400" y="23" font-weight="bold">@SpringBootApplication</text><text x="140" y="96">@SpringBootConfiguration</text><text x="400" y="96">@EnableAutoConfiguration</text><text x="660" y="96">@ComponentScan</text></g>
  <g fill="#5b6067" font-size="13"><text x="140" y="125">a source of beans</text><text x="400" y="125">turns auto-configuration on</text><text x="660" y="125">finds our own classes</text></g>
</svg>
<figcaption>Only the middle one turns auto-configuration on. The other two do the usual Spring work of declaring beans and finding classes.</figcaption>
</figure>

```java
@SpringBootApplication
public class PayrollApplication { }

// means the same as

@SpringBootConfiguration
@EnableAutoConfiguration
@ComponentScan
public class PayrollApplication { }
```

</div>

**`@ComponentScan` starts from the package of this class and searches downwards.** So the main class belongs at the root of the package tree. By default, a class in a sibling package, which is a package beside this one, is never found.

<div style="break-inside: avoid">

## 6. How it works

**Auto-configuration** happens while the application starts, in a fixed order.

For example, if we declare a `DataSource`, it is already registered when Spring Boot checks whether it should create one.

**Why we need to know the order.** It explains why our own bean wins over the one from Spring Boot.

<figure>
<svg viewBox="0 0 800 224" width="85%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle">
  <defs><marker id="b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8a9099"/></marker></defs>
  <g stroke="#8a9099" marker-end="url(#b)"><line x1="400" y1="30" x2="400" y2="40"/><line x1="400" y1="68" x2="400" y2="78"/><line x1="400" y1="106" x2="400" y2="116"/><line x1="400" y1="144" x2="400" y2="154"/><line x1="400" y1="182" x2="400" y2="192"/></g>
  <g fill="#2f5d8a"><rect x="220" y="2" width="360" height="28" rx="4"/><rect x="220" y="40" width="360" height="28" rx="4"/><rect x="220" y="78" width="360" height="28" rx="4"/><rect x="220" y="116" width="360" height="28" rx="4"/><rect x="220" y="154" width="360" height="28" rx="4"/><rect x="220" y="192" width="360" height="28" rx="4"/></g>
  <g fill="#ffffff" font-size="14"><text x="400" y="21">SpringApplication.run starts</text><text x="400" y="59">@ComponentScan registers our own beans</text><text x="400" y="97">Auto-configuration classes are loaded</text><text x="400" y="135">Each one is checked against its conditions</text><text x="400" y="173">Beans are added only where none exists yet</text><text x="400" y="211">The context is ready</text></g>
</svg>
<figcaption>Our beans are registered before auto-configuration is checked, and that order is why it can skip what we have already defined.</figcaption>
</figure>

</div>

<div style="break-inside: avoid">

**The list of auto-configuration classes is not found by scanning.** Every JAR (Java Archive) file that supplies one has a plain text file with this name. A JAR is a single file that holds compiled Java classes.

```text
META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports
```

</div>

<div style="break-inside: avoid">

Each line of the file names one class. These are the names in Spring Boot 3.

```text
org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration
org.springframework.boot.autoconfigure.web.servlet.WebMvcAutoConfiguration
org.springframework.boot.autoconfigure.jackson.JacksonAutoConfiguration
```

</div>

**Before Spring Boot 2.7, the same list was in `META-INF/spring.factories`,** under an `EnableAutoConfiguration` key. A lot of material still shows that form, so it is worth recognizing.

<div style="break-inside: avoid">

## 7. The conditions

Every auto-configuration class has **conditions**, which are checks that must pass before its beans are created.

For example, the database setup applies only when the database classes are on the classpath.

**Why we need them.** There are many auto-configuration classes, and an application needs only a few of them.

| Annotation | The bean applies when |
| --- | --- |
| `@ConditionalOnClass` | A class is on the classpath |
| `@ConditionalOnMissingClass` | A class is not on the classpath |
| `@ConditionalOnBean` | A bean of that type already exists |
| `@ConditionalOnMissingBean` | No bean of that type exists |
| `@ConditionalOnProperty` | A property is set, or set to a given value |
| `@ConditionalOnResource` | A file is present |
| `@ConditionalOnWebApplication` | The application is a web application |
| `@ConditionalOnExpression` | An expression evaluates to true |

</div>

<div style="break-inside: avoid">

This is a simplified version of the class that creates a `DataSource`.

```java
@AutoConfiguration
@ConditionalOnClass(DataSource.class)
@ConditionalOnProperty(prefix = "spring.datasource", name = "url")
public class DataSourceAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean
    public DataSource dataSource(DataSourceProperties properties) {
        return properties.initializeDataSourceBuilder().build();
    }
}
```

</div>

**We can read it as one sentence.** If `DataSource` is on the classpath, `spring.datasource.url` is set and no `DataSource` bean exists, then create one. The real class is longer. For example, it can also create an in-memory database when no URL is set.

**`@ConditionalOnMissingBean` is the most important condition.** It is how Spring Boot avoids creating what we already have. Most beans that Spring Boot creates for us carry it, so we only need to declare our own bean to replace one.

<div style="break-inside: avoid">

## 8. Starters

A **starter** is a dependency in the build file that brings a set of libraries. With them comes the auto-configuration that knows how to set those libraries up.

For example, this one entry in the Maven build file adds everything for database work with JPA (Jakarta Persistence API), the Java standard for saving objects in a database.

**Why we need them.** Without a starter, we would have to pick each library and a matching version ourselves.

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-jpa</artifactId>
</dependency>
```

</div>

<div style="break-inside: avoid">

| Starter | What appears |
| --- | --- |
| `spring-boot-starter-web` | Embedded Tomcat, Spring MVC (Model View Controller), Jackson |
| `spring-boot-starter-data-jpa` | Hibernate, a `DataSource`, repository support |
| `spring-boot-starter-security` | A filter chain, a default user, a login page |
| `spring-boot-starter-actuator` | Health, metrics and info endpoints |
| `spring-boot-starter-test` | JUnit 5, Mockito, AssertJ, Spring Test |

</div>

Tomcat is a web server, and Jackson is a library that converts Java objects to and from JSON (JavaScript Object Notation). Hibernate is the library that does the JPA work.

<div style="break-inside: avoid">

**A starter does not create any bean by itself.** It only puts libraries on the classpath, and the [conditions](#7-the-conditions) read the classpath.

```text
Starter    → puts classes on the classpath
Classpath  → decides which conditions pass
Conditions → decide which beans exist
```

</div>

**This chain is the whole idea of Spring Boot.** Removing a starter removes its beans for the same reason.

<div style="break-inside: avoid">

## 9. Overriding it

To **override auto-configuration** means to replace what Spring Boot would do with our own choice. There are three ways to do it.

For example, our application needs a connection pool of 40 connections, where a connection pool is a set of open database connections that are reused.

**Why we need it.** The default values cannot suit every application.

**The first way is to define the bean ourselves.** `@ConditionalOnMissingBean` sees our bean, so Spring Boot does not create its own.

```java
@Configuration
public class DataConfig {

    @Bean
    public DataSource dataSource() {
        HikariDataSource ds = new HikariDataSource();
        ds.setJdbcUrl("jdbc:postgresql://localhost:5432/payroll");
        ds.setUsername("app");
        ds.setPassword("secret");
        ds.setMaximumPoolSize(40);
        return ds;
    }
}
```

</div>

Our own bean does not read the `spring.datasource` properties, so it has to set the URL, the user name and the password itself.

<div style="break-inside: avoid">

**The second way is to set a property.** Most of the values that we would want to change are already available as properties.

```properties
server.port=9090
spring.datasource.hikari.maximum-pool-size=40
spring.jpa.hibernate.ddl-auto=validate
```

</div>

<div style="break-inside: avoid">

**The third way is to exclude an auto-configuration class.** This is useful when a starter arrives through another dependency and brings something that we do not want.

```java
@SpringBootApplication(exclude = DataSourceAutoConfiguration.class)
public class PayrollApplication { }
```

</div>

<div style="break-inside: avoid">

The same exclusion can be written as a property.

```properties
spring.autoconfigure.exclude=\
  org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration
```

</div>

<div style="break-inside: avoid">

## 10. Seeing what happened

The **condition evaluation report** is a report from Spring Boot that lists which [conditions](#7-the-conditions) passed and which failed.

For example, we start the payroll application with the `--debug` option to print it.

**Why we need it.** "Why is this bean not there" is a common question, and this report answers it directly.

```bash
java -jar payroll.jar --debug
```

</div>

<div style="break-inside: avoid">

The report has a part for the classes that matched and a part for the classes that did not.

```text
Positive matches:
-----------------
   DataSourceAutoConfiguration matched:
      - @ConditionalOnClass found required class 'javax.sql.DataSource'

Negative matches:
-----------------
   RabbitAutoConfiguration:
      Did not match:
         - @ConditionalOnClass did not find required class
           'com.rabbitmq.client.Channel'
```

</div>

**The negative matches are the most useful part.** They name the exact condition that failed, and the cause is usually a missing dependency or a property that is not set.

<div style="break-inside: avoid">

**Actuator shows the same report while the application runs.** Actuator is the Spring Boot module for checking a running application. By default it shows only `health` over HTTP, so we first set `management.endpoints.web.exposure.include=conditions`.

```text
GET /actuator/conditions
```

</div>

<div style="break-inside: avoid">

## 11. Writing our own

We can write **our own auto-configuration** class, in the same way that Spring Boot writes its classes.

For example, many services in a company send audit records, so one library sets up the audit client for all of them.

**Why we need it.** The usual reason is a shared library inside a company.

```java
@AutoConfiguration
@ConditionalOnClass(AuditClient.class)
@EnableConfigurationProperties(AuditProperties.class)
public class AuditAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean
    @ConditionalOnProperty(prefix = "audit", name = "enabled", havingValue = "true")
    public AuditClient auditClient(AuditProperties properties) {
        return new AuditClient(properties.getUrl(), properties.getTimeout());
    }
}
```

</div>

**This client is off until it is switched on.** Because of `@ConditionalOnProperty`, an application gets the bean only when it sets `audit.enabled=true`.

<div style="break-inside: avoid">

The properties class turns the `audit.*` settings into a typed object, which is an object with a proper Java type for each setting.

```java
@ConfigurationProperties(prefix = "audit")
public class AuditProperties {

    private String url;
    private Duration timeout = Duration.ofSeconds(2);

    // getters and setters
}
```

</div>

<div style="break-inside: avoid">

The last step is to register the class. The library's own JAR needs this file.

```text
src/main/resources/META-INF/spring/
    org.springframework.boot.autoconfigure.AutoConfiguration.imports
```

The file holds the full name of the class.

```text
com.example.audit.AuditAutoConfiguration
```

</div>

<div style="break-inside: avoid">

**We follow three rules in such a library.** A module is a part of a project that is built into its own JAR.

| Rule | Reason |
| --- | --- |
| Put `@ConditionalOnMissingBean` on every bean | An application can then replace it |
| Never use `@ComponentScan` in it | It would add beans that the application did not ask for |
| Keep it in its own module | The application depends on the module, and the module does not depend on the application |

</div>

<div style="break-inside: avoid">

## The pieces together

| Piece | What it does |
| --- | --- |
| `ApplicationContext` | The container that creates and holds the beans |
| Constructor injection | The class states what it needs, the container supplies it |
| `@Component`, `@Bean` | The two ways to declare a bean |
| `@PostConstruct` | Startup work, after the dependencies are in place |
| `@SpringBootApplication` | Configuration, auto-configuration and component scan together |
| `AutoConfiguration.imports` | The list of candidate auto-configuration classes |
| `@ConditionalOnClass` | Applies when a library is present |
| `@ConditionalOnMissingBean` | Applies when we have not defined it ourselves |
| `@ConfigurationProperties` | Turns properties into a typed object |
| `--debug` | Prints which conditions passed and which failed |

</div>

For example, in a payroll application, we add `spring-boot-starter-data-jpa` and the database driver, and we set three properties that point to the real database. The starter puts Hibernate and a connection pool on the classpath.

So `DataSourceAutoConfiguration` and the JPA auto-configuration both apply. The application gets a `DataSource`, an `EntityManagerFactory`, which JPA uses to work with the database, and a transaction manager. We write no Java configuration for any of them.

Later we need to tune the pool, which takes one more property. Later still, the application needs two databases, so we declare both `DataSource` beans ourselves and mark one as `@Primary`. Auto-configuration then stops creating a `DataSource`.

As practice, we can start an application with `--debug`, find one class in the positive matches and follow the condition that it names back to the dependency that put it there.
