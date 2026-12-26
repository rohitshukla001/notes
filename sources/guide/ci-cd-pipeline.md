# CI/CD Pipeline

People often use one of the terms Continuous Integration (CI), Continuous Delivery (CD) and Continuous Deployment when they mean another. These notes explain all three, the pipeline that connects them, and the build file that a Java project needs for any of it.

<div style="break-inside: avoid">

## 1. What is Continuous Integration (CI)?

**CI** is the practice of merging code changes into a shared codebase frequently, and building and testing them automatically to find problems early. To merge is to combine our changes with everyone else's.

For example, two developers change the same payroll class for three weeks, and combining the work takes a whole day.

**Why we need it.** Developers who work apart for a long time find conflicts and broken tests only at the end.

```text
Without CI   →  merge once every few weeks, and spend a day on it
With CI      →  merge several times a day, and find out in ten minutes
```

</div>

**Integrating often is the practice, and the server is only a tool.** A Jenkins server that runs every night on a branch that nobody merges into is not doing CI. A team that merges to `main` four times a day and runs the tests each time is doing it, whatever tool it uses.

A branch is a separate line of work in Git. Jenkins is a popular server that runs builds.

<div style="break-inside: avoid">

Four things have to be true.

| Requirement | Why |
| --- | --- |
| One shared branch | Long-lived branches are the thing being avoided |
| Every push triggers a build | An untested commit is an unknown |
| Tests run automatically | A test suite that nobody runs proves nothing |
| A broken build is fixed first | Everything after it is built on an unknown |

</div>

**The measure is the time from pushing to knowing the result.** Under ten minutes, people wait for it. Over thirty minutes, they stop looking, and then the pipeline no longer helps.

<div style="break-inside: avoid">

## 2. What is Continuous Delivery?

**Continuous Delivery** is the practice of keeping every code change ready to be deployed to production at any time. To deploy is to install a new version, and production is the live system that real users use.

For example, a tax rule changes on Monday, and the payroll team releases the fix the same day.

**Why we need it.** A release should be a normal event and not a project.

The pipeline builds the application and creates a deployable [artifact](#15-what-is-an-artifact-and-how-does-artifact-management-work-in-ci), which is a packaged file such as a jar. It then deploys the artifact to a test environment and runs tests to make sure that it is ready for production.

</div>

**Releasing to production is still a manual step.** A person chooses when to start it. That choice is about business timing, and not about whether the software is ready.

<div style="break-inside: avoid">

Beyond CI, it needs the following.

| Requirement | Detail |
| --- | --- |
| An automated deployment | The same script runs for every environment |
| Environments that match | Staging that differs from production proves less |
| Externalized configuration | One artifact runs everywhere, configured at start |
| Migrations handled | Schema changes apply as part of the deploy |

</div>

Staging is a copy of production that is used for testing. A migration is a script that changes the database structure, which is called the schema.

**We can check it by how long a release takes.** If deciding to release still needs a plan, a change window and a checklist, it is not Continuous Delivery, however automated the build is. A change window is an agreed time when changes are allowed.

<div style="break-inside: avoid">

## 3. What is Continuous Deployment?

**Continuous Deployment** removes the last manual step. Every change that passes the pipeline goes to production automatically, and nobody approves it.

For example, a developer merges a fix at 11:00, and users have it a few minutes later.

**Why we need it.** Some teams want each small change to reach users at once.

It is one step past Continuous Delivery. The step is a small change in tooling and a large change in confidence.

| Requirement | Why it is not optional |
| --- | --- |
| Strong automated tests | Nothing else stands between a commit and users |
| [Monitoring](#18-observability-after-deployment) and alerting | Problems are found in production or not at all |
| Feature flags | Code can be released while the feature stays off |
| Fast, tested [rollback](#19-rollback-and-failure-recovery) | The first response to a bad release, every time |
| Progressive rollout | Canary, so a bad release reaches few users, or blue-green, so we can switch back at once |

</div>

A rollback is going back to the previous version. A canary release sends the new version to a few users first. Blue-green keeps two copies of production and switches the traffic from one to the other.

**Feature flags make it practical.** A feature flag is a setting that turns a feature on or off without a deploy. So unfinished work can be merged and deployed while it stays off, and this in turn allows frequent merging.

**Most teams stop at Continuous Delivery on purpose.** Regulated work, a customer who schedules upgrades, or a release that must match an announcement are good reasons to keep the manual step. In an interview, saying this is better than treating Continuous Deployment as the goal for everybody.

<div style="break-inside: avoid">

## 4. CI vs Continuous Delivery vs Continuous Deployment

**CI, Continuous Delivery and Continuous Deployment** describe how far the automation reaches along the path from a commit to production. A commit is one saved change in Git.

For example, a team says that it does CD, so we ask whether a person still presses a button.

**Why we need it.** Interviewers ask for the difference, and teams often mix the names.

<figure>
<svg viewBox="0 0 700 190" width="94%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle" font-size="12">
  <defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#5b6067"/></marker></defs>
  <g fill="#2f7d4f"><rect x="20" y="30" width="100" height="34" rx="3"/><rect x="145" y="30" width="100" height="34" rx="3"/><rect x="270" y="30" width="100" height="34" rx="3"/><rect x="395" y="30" width="100" height="34" rx="3"/></g>
  <rect x="560" y="30" width="110" height="34" rx="3" fill="#1f3f5f"/>
  <g fill="#ffffff"><text x="70" y="51">Commit</text><text x="195" y="51">Build</text><text x="320" y="51">Test</text><text x="445" y="51">Package</text><text x="615" y="51">Production</text></g>
  <g stroke="#5b6067" fill="none" marker-end="url(#a)"><path d="M120 47H143"/><path d="M245 47H268"/><path d="M370 47H393"/><path d="M495 47H558"/></g>
  <path d="M527 18V76" stroke="#5b6067" stroke-dasharray="4 3" fill="none"/><text x="527" y="12" fill="#5b6067">gate</text>
  <g stroke="#5b6067" fill="none"><path d="M20 92v8h350v-8"/><path d="M20 126v8h475v-8"/><path d="M20 160v8h650v-8"/></g>
  <g fill="#14181c" font-size="11"><text x="195" y="113">Continuous Integration</text><text x="257" y="147">Continuous Delivery</text><text x="345" y="181">Continuous Deployment</text></g>
</svg>
<figcaption>The dashed line is the human decision. Continuous Deployment is the same pipeline with that line removed.</figcaption>
</figure>

</div>

<div style="break-inside: avoid">

| | CI | Continuous Delivery | Continuous Deployment |
| --- | --- | --- | --- |
| Ends with | A verified build | A deployable artifact | Running in production |
| Production deploy | Not covered | Manual, one button | Automatic |
| Answers | Does it work? | Could we release it? | Have we released it? |
| Needs | Tests and a shared branch | Plus automated deploys | Plus flags and monitoring |
| Risk per release | — | Held until someone decides | Small, because releases are small |

</div>

**The short answer for an interview has three parts.** CI is about merging and proving. Continuous Delivery is about always being ready to release. Continuous Deployment is about releasing without asking. The short form CD can mean either of the last two, so we say which one we mean.

<div style="break-inside: avoid">

## 5. What is a CI/CD pipeline?

A **CI/CD pipeline** is an automated process that takes code from a commit, builds and tests it, and deploys it to the required environment. If any stage fails, the pipeline stops.

For example, a developer pushes a change with a compile error, and the pipeline stops before anything is deployed.

**Why we need it.** People forget steps and do them in different ways.

Three things make it a proper pipeline.

**It fails fast.** Cheap and common checks run first. A compile error should be caught before a 10-minute integration test runs.

**It builds once.** The artifact that was tested is the one deployed to each environment, so we never test one version and release another.

**It is triggered automatically.** A code push, a pull request, a tag or a schedule starts it, so nobody has to run it by hand.

</div>

<div style="break-inside: avoid">

## 6. Why should pipeline configuration live in Git?

**Pipeline configuration** is the settings that tell a CI tool how to run our pipeline. Each CI tool reads these settings from a file, and we keep that file in Git.

For example, the build starts to fail, and `git log` shows that the Java version was changed yesterday.

**Why we keep it in Git.** The pipeline is part of the software. So everything that is true of the code should also be true of the way the code is built, and we must know who changed the build and why.

| Tool | File |
| --- | --- |
| GitHub Actions | `.github/workflows/*.yml` |
| GitLab CI | `.gitlab-ci.yml` |
| Jenkins | `Jenkinsfile` |
| CircleCI | `.circleci/config.yml` |

</div>

<div style="break-inside: avoid">

Five things follow from the file being in the repository.

| Property | What it gives |
| --- | --- |
| Reviewed | A build change goes through the same pull request as the code |
| Versioned | `git log` says who changed the build, when, and why |
| Branch-aware | A branch can change its own pipeline and prove it before merging |
| Reproducible | An old commit checks out the pipeline that built it |
| Recoverable | Nothing is lost with the server it ran on |

</div>

**The other choice is a form in a web page.** Then the settings exist in one place and nobody has a copy. A change cannot be reviewed, the history is only what the tool keeps, and testing a change means changing it for everybody at once.

**A branch can change its own build.** This is what people notice first. A new stage is added in a normal pull request, the branch runs with it, and merging makes it the rule for everyone.

<div style="break-inside: avoid">

**Secrets are the exception.** The pipeline file belongs in Git, but the passwords and tokens that it uses do not. They live in the CI system's secret store or in a vault, which is a service that keeps secrets, and the file refers to them by name only.

```yaml
- run: ./deploy.sh
  env:
    REGISTRY_TOKEN: ${{ secrets.REGISTRY_TOKEN }}
```

</div>

Anything that is committed stays in the history of the repository. So a secret that was pushed once has to be rotated, which means replaced with a new one. Deleting it is not enough.

<div style="break-inside: avoid">

## 7. Pipeline stages

A **stage** is one step of the pipeline with one job. The names vary from project to project, but the order rarely does.

For example, the unit test stage turns red, so we know that the code compiled and the logic is wrong.

**Why we need it.** Separate stages show exactly what failed.

This is the full set, and a given project runs a part of it. The stages most often missing are the [security scan](#13-dependency-management-and-security) and the acceptance tests.

| Stage | What it does | Fails when |
| --- | --- | --- |
| Checkout | Fetches the commit | Rarely |
| Build | Compiles the code | A compile error |
| Unit test | Runs the fast tests | Logic is wrong |
| [Static analysis](#12-how-does-static-code-analysis-work-in-ci) | Lint, style, complexity, coverage | Rules are broken |
| Package | Produces the jar or image | Packaging is misconfigured |
| Integration test | Runs against real dependencies | Wiring is wrong |
| Security scan | Checks dependencies and images | A known vulnerability |
| Publish | Pushes the artifact to a registry | Credentials or permissions |
| Deploy to staging | Installs it somewhere real | Environment or config |
| Acceptance test | Proves it works deployed | Behavior is wrong |
| Deploy to production | Releases it | The last gate |

</div>

Lint checks look for style and simple mistakes. A registry is a server that stores built artifacts. A container image is scanned after it is published, because the scan should check the pushed image.

**The order follows cost.** The stage that is quickest to run and most likely to fail goes as early as possible. Then feedback arrives in seconds and not after the whole pipeline.

<div style="break-inside: avoid">

**Stages that do not depend on each other should run at the same time.** Unit tests, static analysis and a dependency scan need nothing from one another, and running them in parallel often halves the pipeline time.

```yaml
jobs:
  verify:
    steps:
      - run: ./mvnw -B verify
  analyze:
    steps:
      - run: ./mvnw -B verify sonar:sonar
```

</div>

This is a shortened GitHub Actions file. A real one also needs `runs-on` for each job, which names the machine, and a step that checks out the code.

<div style="break-inside: avoid">

## 8. Build automation

**Build automation** means turning source code into a tested and packaged artifact with one command, in the same way on every machine.

For example, a new developer runs one command on the first day and gets the same jar as the pipeline.

**Why we need it.** A build that only one person knows how to run cannot be repeated.

```bash
./mvnw -B verify
```

</div>

That one command fetches the dependencies, compiles the code, runs the tests and produces the jar. A dependency is a library that our code needs. The developer and the pipeline run exactly the same command, so we no longer hear "it works on my machine".

<div style="break-inside: avoid">

| What it removes | How |
| --- | --- |
| Manual steps in an order | The lifecycle defines the order |
| Different results per machine | Declared dependencies and a pinned tool version |
| Forgotten tests | Testing is a phase of the build, not a separate task |
| A build nobody else can run | The whole definition is in the repository |

</div>

The lifecycle is the fixed list of build steps in Maven, and each step is called a phase.

**Use the wrapper.** The `mvnw` and `gradlew` files are checked into the repository, and they download the exact build tool version that the project expects. So the pipeline does not depend on what is installed on the runner, which is the machine that runs the job.

**`-B` matters in CI.** Batch mode turns off questions to the user and coloured, animated output, which otherwise fills the log with strange characters.

<div style="break-inside: avoid">

## 9. Why do we use pom.xml in Java?

**`pom.xml`** is the file that tells Maven what the project is, what it depends on and how to build it. It holds the Project Object Model (POM). Maven is the common build tool for Java.

For example, a runner that has never seen the payroll project checks it out and builds it with this file.

**Why we need it.** The build knowledge must travel with the code.

```xml
<project>
  <modelVersion>4.0.0</modelVersion>

  <groupId>net.rohitshukla</groupId>
  <artifactId>payroll</artifactId>
  <version>1.4.2</version>
  <packaging>jar</packaging>

  <parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>3.3.4</version>
  </parent>
</project>
```

</div>

<div style="break-inside: avoid">

The dependencies are listed in the same file.

```xml
  <dependencies>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    <dependency>
      <groupId>org.postgresql</groupId>
      <artifactId>postgresql</artifactId>
      <scope>runtime</scope>
    </dependency>
  </dependencies>
```

</div>

The file answers four questions that a build would otherwise answer by hand.

**What is this project?** The `groupId`, `artifactId` and `version` name it uniquely. This is also how anything else depends on it.

**What does it need?** Dependencies are declared, and not downloaded and committed. Maven fetches them together with their own dependencies, so `spring-boot-starter-web` brings Tomcat, Jackson and the rest without naming them.

<div style="break-inside: avoid">

**How is it built?** The lifecycle is fixed, so every Maven project is built in the same way.

| Phase | Does |
| --- | --- |
| `validate` | Checks the project is correct |
| `compile` | Compiles the source |
| `test` | Runs unit tests |
| `package` | Produces the jar |
| `verify` | Runs integration tests and checks |
| `install` | Copies it to the local repository |
| `deploy` | Publishes it to a remote repository |

</div>

Each phase runs every phase before it, which is why `verify` alone is enough in a pipeline.

**Which version of everything?** The parent, or the `dependencyManagement` block, sets versions in one place. So the dependency above needs no version, because the Spring Boot parent already picked one that works with the rest.

<div style="break-inside: avoid">

Dependencies also have a scope, which says when each one is needed. With a wrong scope, a test library can end up inside the jar.

| Scope | Available at |
| --- | --- |
| `compile` | Everywhere. The default |
| `runtime` | Running, not compiling. A JDBC (Java Database Connectivity) driver |
| `provided` | Compiling, supplied by the container at run time |
| `test` | Tests only. JUnit, Mockito |

</div>

**For CI, this means that the pipeline needs no build knowledge at all.** It checks out the repository and runs one command, and the file says everything else. A build that is described only in the CI settings cannot be run on a laptop, which is where it should run first.

<div style="break-inside: avoid">

## 10. Pipeline caching

**Caching** means keeping downloaded files from one run so that the next run can reuse them. A CI runner is usually a fresh machine.

For example, a Spring Boot project needs several hundred jars. Without a cache, each commit waits several extra minutes while they download.

**Why we need it.** A fresh runner has none of the dependencies, so every run downloads all of them.

The fix is to keep the local dependency folder between runs.

```yaml
- uses: actions/cache@v4
  with:
    path: ~/.m2/repository
    key: maven-${{ hashFiles('**/pom.xml') }}
    restore-keys: maven-
```

</div>

**The key is the most important part.** It is a hash, a short fingerprint, of the files that decide what the dependencies are. So the same cache is reused while `pom.xml` is unchanged, and a new one is made when it changes.

**`restore-keys` makes this work well in practice.** Without it, a changed `pom.xml` means downloading everything again. With this prefix fallback, the newest older cache is restored anyway, and only the new dependencies are fetched.

<div style="break-inside: avoid">

| Tool | Cache this | Key on |
| --- | --- | --- |
| Maven | `~/.m2/repository` | `**/pom.xml` |
| Gradle | `~/.gradle/caches`, `~/.gradle/wrapper` | `**/*.gradle*`, `gradle-wrapper.properties` |
| npm | `~/.npm` | `package-lock.json` |

</div>

<div style="break-inside: avoid">

On GitHub Actions, the Java setup action can do the caching with one line.

```yaml
- uses: actions/setup-java@v4
  with:
    java-version: '21'
    distribution: 'temurin'
    cache: maven
```

</div>

It builds the key from the Maven files, but it has no `restore-keys` fallback. So a changed `pom.xml` downloads everything once. It is still the simplest version to start with.

Three rules stop a cache from causing new problems.

**Cache inputs, never outputs.** Dependencies are downloaded files that are the same everywhere. The `target/` folder is a build result, and restoring it means that a later build may reuse classes compiled from code that no longer exists.

**The build must work with an empty cache.** A cache only saves time. If a run without it fails, the pipeline depended on leftover files, and it will fail when the cache is removed.

**Key on the dependency file, not the branch.** On GitHub Actions a saved cache is never updated. With a key that never changes, the old set is restored forever, and new libraries are downloaded on every run. Old files can also cause failures that look like code problems.

Caching the layers of a container image is a different mechanism with different flags.

<div style="break-inside: avoid">

## 11. How does automated testing work in CI?

**Automated testing** in CI means that the pipeline runs the test suite on every commit and refuses to go further when it fails. A test suite is the whole set of tests.

For example, a change breaks the salary calculation, and the pipeline stops it before it is merged.

**Why we need it.** Nobody has to remember to run the tests, and nobody can skip them.

The tests are not all one kind. They come in layers with very different costs.

<figure>
<svg viewBox="0 0 700 140" width="92%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle" font-size="12">
  <rect x="270" y="8" width="160" height="36" rx="3" fill="#1f3f5f"/><rect x="220" y="50" width="260" height="36" rx="3" fill="#4a7db5"/><rect x="170" y="92" width="360" height="36" rx="3" fill="#2f7d4f"/>
  <g fill="#ffffff"><text x="350" y="30">End-to-end</text><text x="350" y="72">Integration</text><text x="350" y="114">Unit</text></g>
  <g fill="#5b6067" font-size="11" text-anchor="start"><text x="545" y="23">the whole system, through its API</text><text x="545" y="38">minutes</text><text x="545" y="65">real database, real queue</text><text x="545" y="80">seconds</text><text x="545" y="107">one class, nothing external</text><text x="545" y="122">milliseconds</text></g>
  <g fill="#5b6067" font-size="11"><text x="100" y="23">fewer</text><text x="100" y="38">slower</text><text x="100" y="107">more</text><text x="100" y="122">faster</text></g>
</svg>
<figcaption>Most of the confidence should come from the layer that is cheapest to run and easiest to diagnose.</figcaption>
</figure>

</div>

**A common shape is about seventy percent unit, twenty percent integration and ten percent end-to-end.** The exact numbers matter less than the direction. The mistake is the opposite shape, where most of the confidence comes from slow end-to-end tests.

<div style="break-inside: avoid">

| Layer | Covers | Runs | Fails when |
| --- | --- | --- | --- |
| Unit | One class, dependencies mocked | Every push, in the build | Logic is wrong |
| Integration | Several parts plus a real database or queue | After packaging | Wiring or SQL (Structured Query Language) is wrong |
| End-to-end | The deployed system through its API (Application Programming Interface) | After a staging deploy | The whole flow is wrong |

</div>

A mocked dependency is a fake object that stands in for the real one.

**We run the layers in that order and stop at the first failure.** An end-to-end run on a build whose unit tests already fail wastes time, and its error is harder to read than the one that we already have.

<div style="break-inside: avoid">

**In Maven the split is done by two plugins.** A plugin is an add-on that does one job in the build.

| Plugin | Runs | Phase | Naming |
| --- | --- | --- | --- |
| Surefire | Unit tests | `test` | `PayrollServiceTest` |
| Failsafe | Integration tests | `integration-test`, reported by `verify` | `PayrollControllerIT` |

</div>

That is why a pipeline runs `verify` and not `test`. The command `mvn test` stops after the unit tests, and only `verify` reaches the integration tests and reports their failures.

<div style="break-inside: avoid">

**Failsafe must be listed in the POM.** The Spring Boot parent configures it but does not turn it on. Without these lines under `build` and `plugins`, classes whose names end in `IT` are silently not run.

```xml
<plugin>
  <groupId>org.apache.maven.plugins</groupId>
  <artifactId>maven-failsafe-plugin</artifactId>
</plugin>
```

</div>

<div style="break-inside: avoid">

**Integration tests should use a real dependency and not a fake one.** Testcontainers is a Java library that starts the real database in a container for the test and removes it afterwards. So the test proves what production will really do. The runner needs Docker for this.

```java
@SpringBootTest
@Testcontainers
class PayrollRepositoryIT {

    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> db = new PostgreSQLContainer<>("postgres:16");

    @Autowired
    PayrollRepository repository;

    @Test
    void savesAndReadsBack() {
        repository.save(new Employee("Rohit", 250));
        assertThat(repository.findAll()).hasSize(1);
    }
}
```

</div>

**A flaky test is worse than a missing one.** A flaky test passes and fails at random. It teaches everybody to press retry, and then a real failure is retried too. We set the flaky test aside, open a ticket and fix the cause, and we do not just add an automatic retry.

**A green pipeline does not mean that the code is correct.** It means that nothing that was checked is broken. After a bug reaches production, we ask which layer should have caught it, and we write that test before the fix.

<div style="break-inside: avoid">

## 12. How does static code analysis work in CI?

**Static analysis** examines the code without running it and reports problems that the compiler accepts. In CI it runs as its own stage and can fail the build.

For example, the analyzer reports a password written into the code, although every test passes.

**Why we need it.** Tests check what the code does, but not whether it is safe or whether others can maintain it.

The findings use the words of SonarQube, a popular analysis server, and most tools now share them.

| Finding | Means | Example |
| --- | --- | --- |
| Bug | Code that will behave wrongly | A possible `NullPointerException` |
| Vulnerability | A security flaw in our code | SQL built by string concatenation |
| Security hotspot | Security-sensitive, needs a human decision | A hardcoded path, a weak random |
| Code smell | Works, but is hard to maintain | A 300-line method, a duplicated block |
| Technical debt | The estimated time to fix all the smells | "4 days" |
| Coverage | How much of the code the tests execute | 74% of lines |
| Duplication | Repeated blocks | 6% duplicated lines |

</div>

**Technical debt is an estimate and not a measurement.** Sonar gives each smell a fixed repair time and adds them up. It is useful for seeing a trend, but the single number means little, and a team that works only to improve it makes changes just to move the number.

<div style="break-inside: avoid">

**A quality gate is the pass or fail decision.** It is a set of conditions that are checked after the analysis.

| Condition | Typical value |
| --- | --- |
| Coverage on new code | At least 80% |
| Duplicated lines on new code | Below 3% |
| New bugs | Zero |
| New vulnerabilities | Zero |
| New security hotspots | All reviewed |
| Maintainability rating on new code | A |

</div>

**The gate should check new code and not the whole codebase.** A ten-year-old service will never reach 80% coverage overall, and such a gate is soon switched off. A rule for only the changed lines works from the first day, and Sonar calls this "Clean as You Code".

<div style="break-inside: avoid">

The analysis is one command.

```bash
./mvnw -B verify sonar:sonar \
  -Dsonar.projectKey=payroll \
  -Dsonar.host.url=https://sonar.company.com
```

</div>

The login token comes from the `SONAR_TOKEN` environment variable. By default this command does not wait for the gate, so a failed gate does not fail the build. We add `-Dsonar.qualitygate.wait=true` to make it fail.

<div style="break-inside: avoid">

**Coverage is measured while the tests run, and not by the analyzer.** JaCoCo is a Java coverage tool. It records which lines run, and its `report` goal writes the file that Sonar reads. Without the tests or the report, Sonar shows zero coverage.

```xml
<plugin>
  <groupId>org.jacoco</groupId>
  <artifactId>jacoco-maven-plugin</artifactId>
  <version>0.8.12</version>
  <executions>
    <execution>
      <goals><goal>prepare-agent</goal></goals>
    </execution>
    <execution>
      <id>report</id>
      <goals><goal>report</goal></goals>
    </execution>
  </executions>
</plugin>
```

</div>

**80% coverage does not mean that the code is tested.** Coverage says that a line ran, and not that anything was checked about it. A test with no assertions can give full coverage. Branch coverage is more honest, because it asks whether both sides of every `if` were taken.

<div style="break-inside: avoid">

| Tool | Finds |
| --- | --- |
| SonarQube | All of the above, with history and the quality gate |
| SpotBugs | Bug patterns in bytecode |
| PMD | Smells and questionable constructs in source |
| Checkstyle | Formatting and naming conventions |
| Error Prone | Bug patterns, at compile time |
| OWASP (Open Worldwide Application Security Project) Dependency-Check, Snyk | Known vulnerabilities in dependencies |

</div>

**These tools do not replace one another.** A normal setup uses Checkstyle in the editor, Error Prone in the compiler, SonarQube as the pipeline gate and a dependency scanner beside it, because each one catches what the others miss.

<div style="break-inside: avoid">

## 13. Dependency management and security

**Dependency management** is how we choose, update and check the libraries that our application uses. Most of the code that we release is code that we did not write.

For example, a logging library has a published flaw, and we must know whether our service contains it.

**Why we need it.** An attacker can use a flaw in any library that we release.

```bash
./mvnw dependency:tree
```

</div>

A Spring Boot service declares perhaps fifteen dependencies and includes several hundred, because each one brings its own. These indirect ones are called transitive dependencies. Nobody chose them and nobody watches them.

<div style="break-inside: avoid">

| Concern | The question |
| --- | --- |
| Known vulnerabilities | Does anything we release have a published CVE (Common Vulnerabilities and Exposures)? |
| Old versions | How far behind are we, and how hard is catching up? |
| Licensing | Is anything here incompatible with releasing a product? |
| Provenance | Did this come from the registry we think it did? |

</div>

A CVE is a public record of one security flaw, with its own number.

<div style="break-inside: avoid">

**Scanning is a pipeline stage that fails the build.** The OWASP plugin does not fail the build by default, so we set a limit. Here any flaw with a score of 7 or higher, out of 10, stops the pipeline.

```yaml
- run: ./mvnw -B org.owasp:dependency-check-maven:check -DfailBuildOnCVSS=7
```

</div>

The common choices are OWASP Dependency-Check, Snyk and the scanning that is built into GitHub and GitLab. All of them compare the resolved list of dependencies with a database of known flaws.

<div style="break-inside: avoid">

**We fix the version and keep the library.** When a transitive dependency has a flaw, we usually force a newer version of it, and we do not remove the library that brought it in.

```xml
<dependencyManagement>
  <dependencies>
    <dependency>
      <groupId>com.fasterxml.jackson.core</groupId>
      <artifactId>jackson-databind</artifactId>
      <version>2.17.2</version>
    </dependency>
  </dependencies>
</dependencyManagement>
```

</div>

The number here only shows the form. The forced version must be newer than the current one, and Spring Boot 3.3.4 already uses 2.17.2. For Jackson, setting the `jackson-bom.version` property is better, because it moves all Jackson parts together.

`dependency:tree` shows which library brought a dependency in. It is the first thing to look at when a scanner reports a name that nobody knows.

**Keeping libraries up to date is a security control and not just tidiness.** Dependabot and Renovate open pull requests for updates, and the pipeline tests each one, so merging is cheap. A project that updates weekly can take a critical fix in a day. A project two years behind needs a migration first, during an incident.

**A list of allowed flaws is necessary and dangerous.** A flaw with no fix yet cannot be fixed, so the build must be able to continue. Every suppressed entry should have a reason and an expiry date, or the file becomes a list that nobody reads again.

<div style="break-inside: avoid">

## 14. Container and application security

**Container and application security** means that each layer of the system is checked at the point where a problem is cheapest to fix. Security is not one stage.

For example, our code is clean, but the base image contains an old library with a known flaw.

**Why we need it.** One check cannot see every kind of problem.

| Layer | Checked by | Stage |
| --- | --- | --- |
| Our source | SAST (Static Application Security Testing), code review | Static analysis |
| Our dependencies | Dependency scanning | Security scan |
| The image | Image scanning | After publish |
| Secrets in the repository | Secret scanning | Every push |
| The running service | DAST (Dynamic Application Security Testing), penetration testing | Against staging |

</div>

SAST checks the source code without running it. DAST attacks the running application from outside, and penetration testing is the same kind of attack done by people.

**Secret scanning belongs on every push.** A committed password stays in the history, and a weekly scan finds it after others may have copied it. Tools such as gitleaks and the scanning built into GitHub run in seconds.

<div style="break-inside: avoid">

Four properties make a container image safer, and all four are decided in the Dockerfile.

| Property | How |
| --- | --- |
| A minimal base | Alpine or distroless. Less installed is less to patch |
| Pinned by digest | The scanned image and the deployed image are the same bytes |
| A non-root user | `USER app`, so a compromise does not start as root |
| No secrets in layers | Build secrets or run-time environment, never `ENV` |

</div>

A digest is a fingerprint of the image content. Image scanning is one layer of five and not the whole answer.

**Protection at run time is separate from the build.** A read-only file system, fewer system permissions and a security context are settings for how the container runs. So they belong in the deployment file.

**A passing scan expires.** The image does not change, but the list of known flaws does. So anything that runs for a long time needs a regular scan of what is deployed, and not only a scan at build time.

<div style="break-inside: avoid">

## 15. What is an artifact, and how does artifact management work in CI?

An **artifact** is the packaged output of a build. It is the single file that the pipeline produces and the deployment uses.

For example, the tests pass on `payroll-1.4.2.jar`, and a week later we install that same file again.

**Why we need it.** We must deploy exactly what we tested.

| Artifact | Produced by |
| --- | --- |
| `payroll-1.4.2.jar` | `mvn package` |
| `payroll-1.4.2.war` | The same, with `war` packaging |
| A container image | `docker build` |
| An npm package, a zip, a Helm chart | Their own tools |

</div>

<div style="break-inside: avoid">

Four properties define one, and all four matter to the pipeline.

| Property | Meaning |
| --- | --- |
| Built once | From one commit, by one build |
| Immutable | Never edited after it is published |
| Identifiable | A version or digest names exactly these bytes |
| Stored outside | It outlives the pipeline run that made it |

</div>

**The last property is the reason for artifact management.** A jar that stays on a runner disappears when the job ends. When we publish it to a repository, a deploy an hour later, or a rollback a week later, can use the exact file that was tested.

<div style="break-inside: avoid">

A repository here means a server that stores built files.

| Repository | Holds |
| --- | --- |
| Nexus, Artifactory | Anything. Usually self-hosted |
| GitHub Packages, GitLab Registry | Artifacts beside the code |
| ECR (Elastic Container Registry), Artifact Registry, ACR (Azure Container Registry) | Container images |
| Maven Central | Public Java libraries |

</div>

<div style="break-inside: avoid">

**A Java project uses a repository twice.** It pulls dependencies from one and pushes its own output to one. The command `mvn deploy` does the second part.

```xml
<distributionManagement>
  <repository>
    <id>releases</id>
    <url>https://nexus.company.com/repository/maven-releases/</url>
  </repository>
</distributionManagement>
```

</div>

<div style="break-inside: avoid">

**Snapshot against release is a common Maven question.** A snapshot is a version that is still changing.

| | `1.4.2-SNAPSHOT` | `1.4.2` |
| --- | --- | --- |
| Meaning | Work in progress toward 1.4.2 | The released 1.4.2 |
| Overwritten | Yes, on every build | Never |
| Resolved | Re-checked for a newer copy | Once, then cached forever |
| Deployed to production | No | Yes |

</div>

By default Maven looks for a newer snapshot once a day.

**A release must not depend on a snapshot.** The snapshot it was built with is later replaced, so nobody can build the same release again. The Maven release plugin refuses to make such a release.

The pipeline follows three rules.

**Publish once, after the tests pass.** We do not publish before that, and we do not publish again for each environment.

**Promote the same artifact.** Staging and production install the identical version, so what was tested is what runs.

**Keep what production has run.** A cleanup rule that deletes old artifacts can delete the one that a rollback needs. So we remove old snapshots and branch builds freely, but we keep releases.

<div style="break-inside: avoid">

## 16. Deployment approvals and gates

A **gate** is a condition that must be met before the pipeline goes further. There are two kinds, and the difference matters.

For example, the production job waits until a release manager approves it.

**Why we need it.** Some steps must not happen until a check passes.

| | Automated gate | Human approval |
| --- | --- | --- |
| Decided by | A rule, evaluated by the pipeline | A person pressing a button |
| Examples | Quality gate, scan result, smoke test | A release manager, a change board |
| Cost per run | None | Minutes to days |
| Scales | Yes | No |

</div>

A smoke test is a short check that the main functions work. A change board is a group that approves changes.

<div style="break-inside: avoid">

```yaml
jobs:
  deploy-production:
    environment: production      # protection rules apply here
    needs: [deploy-staging]
    steps:
      - run: ./deploy.sh --env=production
```

</div>

**Naming an environment attaches the rules.** They can require reviewers, add a wait time and limit which branches may deploy. The pipeline file stays in Git and the rules are kept with the environment. On GitHub Free, Pro and Team plans, reviewers and wait timers work only in public repositories.

**We prefer an automated gate when a rule can answer the question.** "Did the tests pass" and "is coverage above 80%" are rules. "Is the business ready for this" is not a rule.

**A gate that is always approved protects nothing.** If nobody has ever rejected it, it only adds delay and a record. So either it stands for a real check, which we automate, or we remove it.

**Separation of duties is a real need in regulated work.** The person who wrote the change is not the person who approves the release, and the pipeline records who did what. This is a good reason for a human gate, and it is the exception.

<div style="break-inside: avoid">

| Control | Use it for |
| --- | --- |
| Required reviewers | Production, when someone must accept the risk |
| Wait timer | A soak period between canary and full rollout |
| Branch restriction | Only `main` reaches production |
| Change freeze | A known high-traffic window |

</div>

A soak period is a waiting time in which we watch the new version.

**Every gate is also a delay, and delay makes releases bigger.** A bigger release is riskier, so a gate that was added to reduce risk can increase it. The honest question about any gate is what it has actually caught.

<div style="break-inside: avoid">

## 17. Deployment automation

**Deployment automation** means putting a built artifact into an environment with no manual steps.

For example, a written guide for a deploy has these steps.

1. Copy the jar.
2. Stop the service.
3. Swap the file.
4. Start the service.
5. Check the log.

**Why we need it.** Manual steps are done differently each time, especially under stress.

The written guide works, but it depends on somebody following it exactly. A script does the same steps in the same way every time.

| Approach | How it works | Used by |
| --- | --- | --- |
| Push | The pipeline connects to the target and installs | Ansible, a shell script |
| Pull | The target watches a repository and applies changes | Argo CD, Flux |
| Platform | The pipeline calls an API and the platform does it | `kubectl`, ECS (Elastic Container Service), Cloud Run |

</div>

Three properties make it trustworthy.

**It is idempotent.** This means that running it twice leaves the same result, so a retry after a network failure is safe.

**Configuration comes from outside.** The same artifact moves through every environment and is told where it is when it starts. This is why a staging test says something about production.

<div style="break-inside: avoid">

**Rollback uses the same mechanism.** We deploy the previous artifact again, and we do not build a fix under pressure. A separate rollback path is one more thing to maintain and one more thing that can be wrong.

```bash
./deploy.sh --env=production --version=1.4.2
```

</div>

<div style="break-inside: avoid">

## 18. Observability after deployment

**Observability** means being able to tell from outside what a running system is doing. A green pipeline only says that the change passed every check that was written.

For example, all tests pass, but after the release one request in ten returns an error.

**Why we need it.** Only production shows whether the change really works.

| Signal | Answers | Typical tool |
| --- | --- | --- |
| Logs | What happened in one service | Loki, ELK (Elasticsearch, Logstash and Kibana), Cloud Logging |
| Metrics | How much, how fast, how often | Prometheus, Datadog |
| Traces | Where the time went across services | Jaeger, Tempo |

</div>

**We mark each deployment on the dashboards.** A deployment marker is a line on the graph at the time of the release. It turns "the error rate rose at 14:32" into "the error rate rose when we deployed", and without it we can only guess.

<div style="break-inside: avoid">

We watch four numbers for the first ten minutes.

| Number | Why |
| --- | --- |
| Error rate | The fastest signal that the release is wrong |
| Latency at p99 | Averages hide the failure that matters |
| Saturation | Memory and CPU (Central Processing Unit) against their limits |
| Throughput | A drop can mean requests are not arriving at all |

</div>

Latency at p99 is the time within which 99 of 100 requests finish. Saturation is how full a resource is, and throughput is the number of requests handled in a given time.

**A health check is not monitoring.** A readiness probe, a check that asks whether the service can take requests, only says that the process answers. It says nothing about whether the answers are correct, so a healthy service can still return errors to every user.

**An SLO (Service Level Objective) turns these numbers into a decision.** An SLO is a target for availability or speed. The error budget is how much failure the target still allows, and it says whether we may keep releasing or should fix something first.

**Automated rollback needs exactly this.** Some release tools compare the canary's metrics with the old version and undo the release on their own. Without observability even a person cannot make that decision, so it is required for Continuous Deployment.

<div style="break-inside: avoid">

## 19. Rollback and failure recovery

A **rollback** is a deploy of the last artifact that was known to be good. It is not a special mode, and it should use the same path as any other deploy.

For example, version 1.4.2 raises errors, so we deploy 1.4.1 again.

**Why we need it.** Users need the service back before we understand the cause.

```bash
./deploy.sh --env=production --version=1.4.1
```

</div>

**We roll back first and find the cause afterwards.** Going back takes about a minute. A forward fix, which is a new version with the repair, takes a build, a test run and a deploy, done under pressure by someone who does not yet know the cause.

<div style="break-inside: avoid">

| Recovery | Use when | Time |
| --- | --- | --- |
| Feature flag off | The change is behind a flag | Seconds, no deploy |
| Rollback | The previous version was fine | Minutes |
| Forward fix | Rolling back is impossible, usually because of data | Longer |

</div>

**A feature flag is the fastest rollback, because nothing is deployed.** This is the strongest reason to put risky changes behind one.

<div style="break-inside: avoid">

**The database is what makes rollback hard.** We can go back to old code, but a migration that dropped a column cannot be undone that way. So we make schema changes that the old code can still work with, in three releases.

```text
Release 1   add the new column, write to both, read the old one
Release 2   read the new column
Release 3   stop writing the old one, then drop it
```

</div>

Between the first and second release we copy the old rows into the new column, which is called a backfill. We drop the old column only when we are sure that we will not go back to the second release. Then every step can be rolled back safely.

**A canary limits who sees a bad release.** It sends the new version a small share of traffic, so a failure affects only some users, and the decision is made on real data.

**We practise the rollback.** A path that was never used may fail on the day it is needed, because the old artifact was deleted, the script is out of date or nobody knows the previous version number. So we roll back on purpose on a normal day.

**The number to watch is the time to recover, not the time between failures.** Failures will happen, but how long they last depends on our design. This is what a good pipeline improves.

<div style="break-inside: avoid">

## 20. How would we design a CI/CD pipeline?

**Pipeline design** is an open question in interviews, and the answer is judged on its structure and not on the tools that it names.

For example, we are asked to design the pipeline for a Java payroll service.

**Why we need it.** Interviewers ask it to see how we think.

We ask before we design, because four questions change the whole shape.

| Question | Why it changes the design |
| --- | --- |
| What is being deployed? | A jar, a container and a mobile app are different pipelines |
| Where does it run? | Kubernetes, a VM (Virtual Machine) and a managed platform differ at the last step |
| How often does the team release? | Once a quarter and forty times a day need different controls |
| Is there a compliance requirement? | Approvals and audit records stop being optional |

</div>

<div style="break-inside: avoid">

Then we state the principles, because the design comes from them.

```text
Everything in Git      the pipeline, the manifests, the configuration
Build once             one artifact, promoted through every environment
Fail fast              cheapest and most likely failure first
No manual steps        including rollback
Config at run time     one artifact, told where it is at start
```

</div>

<div style="break-inside: avoid">

Then we walk through the pipeline in two lanes, because a pull request and a merge should not do the same work.

```text
On pull request        build → unit tests → static analysis          ~5 minutes
On merge to main       build → unit → analysis → package → publish
                             → scan → deploy staging → e2e
                             → [gate] → deploy production → watch
```

</div>

The e2e step is the end-to-end test run. A worked answer for a Java service looks like this.

<div style="break-inside: avoid">

| Stage | Does | Gate |
| --- | --- | --- |
| Build | `./mvnw -B verify`, cached `~/.m2` | Compile and unit tests pass |
| Analyze | Sonar, dependency scan, secret scan | Quality gate on new code |
| Package | Jar, then an image tagged with the commit sha | — |
| Publish | Push to the registry | — |
| Scan image | Trivy against the pushed digest | No new critical findings |
| Deploy staging | Same script as production | Deployment succeeds |
| Acceptance | End-to-end tests against staging | All pass |
| Approve | Environment protection rule | A person, if required |
| Deploy production | Canary, then full rollout | Metrics stay within the budget |

</div>

The commit sha is the id of the commit, and Trivy is an image scanner.

<div style="break-inside: avoid">

We finish with the parts beyond the successful path, because many answers stop before them and the next questions come from there.

| Concern | The answer to give |
| --- | --- |
| Secrets | In the CI secret store or a vault, referenced by name |
| Rollback | Redeploy the previous digest; migrations are backward compatible |
| Observability | Deployment markers, error rate and p99 watched after release |
| Flaky tests | Set aside, not retried |
| Speed | Dependency cache, parallel independent stages, a fast lane for pull requests |
| Artifact retention | Keep everything production has run |

</div>

Backward compatible means that the old version of the code still works with the change.

**We also say what we would leave out.** A team of three that releases an internal service does not need a change board, a canary or a separate performance environment. Saying why something is not worth its cost shows design skill and not just a list of good practices.

A good closing sentence is this one. The pipeline should make the safe way the easy way, so that the fastest way to get a change to production also runs every check.

<div style="break-inside: avoid; zoom: 0.93">

## The pieces together

| Piece | What it answers |
| --- | --- |
| CI | Does the merged code still work? |
| Continuous Delivery | Could we release this right now? |
| Continuous Deployment | Did it release itself? |
| Pipeline | The stages, in order, stopping at the first failure |
| Fail fast | Why the cheap stages come first |
| Build once | Why the tested artifact is the deployed artifact |
| Build automation | One command, the same on every machine |
| Pipeline in Git | Why the build is reviewed like the code |
| Caching | Why a fresh runner is not slow |
| Test layers | Which suite should have caught this bug |
| Quality gate | The pass or fail rule, applied to new code |
| Dependency scanning | The risk in code we did not write |
| Image hardening | Minimal base, pinned digest, non-root, no secrets |
| Artifact | The one built thing that every environment installs |
| Snapshot or release | Whether it can change under us |
| Gate | A rule, or a person, and which one it should be |
| Deployment automation | No manual steps, and rollback on the same path |
| Observability | Whether the release actually worked |
| Rollback | The previous artifact, on the same path, practised |
| `pom.xml` | What the project is, needs, and how it is built |

</div>

For example, a developer pushes a change to the payroll service. The push starts the pipeline, which runs <code style="white-space: nowrap">./mvnw -B verify</code> and finishes the unit tests in four minutes. Static analysis and the dependency scan run beside it.

The jar is packaged once, published with the commit sha in its name and deployed to staging, where the acceptance tests run. The team now has Continuous Delivery, because the same artifact is ready and a person decides when it goes further.

An automatic last step would make it Continuous Deployment. To be comfortable with that, the team needs feature flags, monitoring and a tested rollback.

**We should be able to say which of the three a team is really doing, and what the next step would cost.** For practice, we take a project that we know and name its missing piece, which is often the tests or the rollback. That is a better answer than listing tools.
