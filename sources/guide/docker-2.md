# Docker 2

These notes cover the two things that we work with every day. They are the image, and the [Compose file](#9-what-docker-compose-is) that runs several containers.

<div style="break-inside: avoid">

## 1. What a Docker image is

A **Docker image** is a read-only template that contains an application, its dependencies and the instructions needed to run it.

For example, the payroll image runs on a laptop and on a server with the same Java version.

**Why we need it.** The same application must run the same way on every machine.

An image is not one file. It is two things that are kept together.

```text
Layers   → the filesystem, stacked in order
Config   → the JSON that says how to start it
```

</div>

A container is one running copy of an image.

**The config is the part that people forget.** It holds the entrypoint, the default command, the working directory, the environment variables and the exposed ports. So `docker run nginx` needs no arguments. The entrypoint is the program that starts when the container starts.

<div style="break-inside: avoid">

```bash
docker inspect --format '{{json .Config}}' payroll:1.4
```

Output:

```json
{"Env":["PATH=/usr/local/bin:/usr/bin","JAVA_HOME=/opt/java/openjdk"],
 "Cmd":null,"WorkingDir":"/app",
 "Entrypoint":["java","-jar","app.jar"],
 "ExposedPorts":{"8080/tcp":{}}}
```

</div>

<div style="break-inside: avoid">

**An image is identified by a digest, and not by its name.** The digest is a SHA-256 (Secure Hash Algorithm 256-bit) value that is calculated from the image content. Two images with the same digest are the same bytes, whatever we call them.

```text
payroll:1.4  →  sha256:7c9e2a1f5b3d...
```

</div>

The format is a standard and was not made only for Docker. The OCI (Open Container Initiative) image specification is an open rule for images, so Kubernetes, Podman and every registry can read the same image. A registry is a server that stores images.

<div style="break-inside: avoid">

## 2. Image layers

A **layer** is the set of file changes that one Dockerfile [instruction](#5-dockerfile-instructions) makes. A Dockerfile is the text file with the steps that build an image.

For example, after a code change, Docker builds only the small jar (Java Archive) layer again, and the Java layer is reused.

**Why we need it.** Layers make builds fast and save disk space.

The layers are stacked into one view by a union filesystem. On Linux this is `overlay2`, and new installs of Docker Engine 29 use the containerd image store with `overlayfs`.

<figure>
<svg viewBox="0 0 700 170" width="92%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle" font-size="12">
  <text x="350" y="13" font-weight="bold" fill="#14181c">Containers</text>
  <g fill="#2f7d4f"><rect x="150" y="22" width="170" height="30" rx="3"/><rect x="380" y="22" width="170" height="30" rx="3"/></g>
  <g fill="#ffffff"><text x="235" y="41">writable layer</text><text x="465" y="41">writable layer</text></g>
  <g stroke="#5b6067" fill="none"><path d="M235 52L285 72"/><path d="M465 52L415 72"/></g>
  <g fill="#4a7db5"><rect x="210" y="72" width="280" height="28" rx="3"/><rect x="210" y="104" width="280" height="28" rx="3"/><rect x="210" y="136" width="280" height="28" rx="3"/></g>
  <g fill="#ffffff" text-anchor="start"><text x="222" y="90">COPY target/payroll.jar app.jar</text><text x="222" y="122">WORKDIR /app</text><text x="222" y="154">FROM eclipse&#8209;temurin:21&#8209;jre&#8209;alpine</text></g>
  <g fill="#ffffff" text-anchor="end"><text x="478" y="90">62 MB</text><text x="478" y="122">0 B</text><text x="478" y="154">178 MB</text></g>
  <g fill="#5b6067" text-anchor="end"><text x="196" y="116">Image</text><text x="196" y="132">(read only)</text></g>
</svg>
<figcaption>Both containers read the same 240 MB of image layers. Only the two thin writable layers belong to them.</figcaption>
</figure>

</div>

<div style="break-inside: avoid">

```bash
docker history payroll:1.4
```

Output:

```text
IMAGE          CREATED         CREATED BY                          SIZE
7c9e2a1f5b3d   2 minutes ago   ENTRYPOINT ["java" "-jar" "app.j…]   0B
<missing>      2 minutes ago   COPY target/payroll.jar app.jar      62MB
<missing>      2 minutes ago   WORKDIR /app                         0B
<missing>      3 weeks ago     /bin/sh -c #(nop) ADD file:a3f1c8…   178MB
```

</div>

**Only `RUN`, `COPY` and `ADD` add a layer with real size.** `ENV`, `EXPOSE`, `LABEL`, `CMD` and `ENTRYPOINT` change the config only. `WORKDIR` adds a very small layer when it has to create the directory. So merging these lines to "save layers" saves almost nothing.

**Writing to a file from a lower layer copies it up first.** This is called copy-on-write. The first write to a large file is slow, and the writable layer grows by the whole file even if one byte changed. A database that writes into its writable layer is a common way for a host to run out of disk.

Layers are shared on disk. Ten images built on the same base store that base once, and ten containers from one image store the image once.

<div style="break-inside: avoid">

## 3. Image immutability

**Immutability** means that an image never changes after it is built. There is no command that edits one.

For example, if version 1.4.2 is broken, version 1.4.1 is still there unchanged.

**Why we need it.** We must know exactly what runs in production.

Every change produces a new image with a new digest. `docker build` on a changed Dockerfile does not update the old image. It makes another one, and if we reuse the tag, the tag moves. A [tag](#6-image-tagging) is a readable name for an image.

Four results follow from this, and all four come up in interviews.

</div>

**Rollback means pointing a tag back, and not building again.** The older image is still in the registry, so we deploy the older tag.

<div style="break-inside: avoid">

**Configuration belongs at run time.** A database URL (Uniform Resource Locator) that is fixed at build time means one image for each environment. An environment variable lets one image run everywhere.

```bash
docker run -e SPRING_DATASOURCE_URL=jdbc:postgresql://db:5432/payroll payroll:1.4
```

</div>

**A secret added at build time stays in the image.** Deleting it in a later layer hides it from the final view, but it stays in the earlier layer. Anyone who has the image can read it from there with `docker save`. So we use a build secret, which is not stored in a layer, or we pass it at run time.

<div style="break-inside: avoid">

**A tag can move, but a digest cannot.** When a build must give the same result again, we pin the digest.

```dockerfile
FROM eclipse-temurin:21-jre-alpine@sha256:4a1c8f3b9e2d7c6a5b4f3e2d1c0b9a8f
```

</div>

The digest in this example is shortened, and a real one has 64 characters.

**We avoid `docker commit`.** It turns a running container into an image, but the result has no Dockerfile. So nobody can say how it was made or build it again.

<div style="break-inside: avoid">

## 4. Writing a Dockerfile for Spring Boot

A **Dockerfile for Spring Boot** starts from a Java base image, copies the jar into it and says how to run it.

For example, we build the payroll jar into an image, and the server runs it without installing Java.

**Why we need it.** The server should need only Docker.

```dockerfile
# syntax=docker/dockerfile:1

FROM eclipse-temurin:21-jre-alpine

WORKDIR /app
COPY target/payroll.jar app.jar

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
```

</div>

The first line is a parser directive. It selects the Dockerfile syntax, here the latest 1.x version, so that newer features such as build secrets and cache mounts work on every machine.

**The build context is the folder that the build can read.** It is the `.` at the end of <code style="white-space: nowrap">docker build -t payroll:1.4 .</code>, and BuildKit, the current builder, sends only the files that the build needs.

<div style="break-inside: avoid">

```text
target/
.git/
node_modules/
*.log
!target/payroll.jar
```

</div>

**A `.dockerignore` file lists what the build must not read.** It is a cheap way to speed up builds, and it can keep a `.env` file out of the image. The last line keeps the jar, because without it the `COPY` of the jar fails.

<div style="break-inside: avoid">

**A multi-stage build is several `FROM` lines in one file.** Only the last stage becomes the image, so the compiler and the source stay behind.

```dockerfile
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /src
COPY pom.xml .
RUN mvn dependency:go-offline
COPY src ./src
RUN mvn package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /src/target/payroll.jar app.jar
ENTRYPOINT ["java", "-jar", "app.jar"]
```

</div>

<div style="break-inside: avoid">

## 5. Dockerfile instructions

An **instruction** is one line of a Dockerfile that starts with a keyword such as `FROM` or `RUN`.

For example, `EXPOSE 8080` only documents a port, so we still publish it when we run the container.

**Why we need it.** Each instruction has its own job.

| Instruction | What it does |
| --- | --- |
| `FROM` | The base image, and the start of a stage |
| `WORKDIR` | Sets the directory for what follows. Creates it if needed |
| `COPY` | Copies files from the context into the image |
| `ADD` | Like `COPY`, and also unpacks archives and fetches URLs |
| `RUN` | Runs a command at build time and keeps the result |
| `ENV` | Sets an environment variable in the image and at run time |
| `ARG` | Sets a variable available at build time only |
| `EXPOSE` | Documents a port. It publishes nothing |
| `ENTRYPOINT` | The program the container runs |
| `CMD` | Default arguments, or the command when there is no entrypoint |
| `USER` | The user the following instructions and the container run as |
| `VOLUME` | Marks a path so its data is kept outside the writable layer |
| `HEALTHCHECK` | The command Docker runs to decide if the container is healthy |
| `LABEL` | Adds metadata, such as the version or the owner |

</div>

Publishing a port means making it reachable from the host machine. Metadata is information about the image. Four points about these instructions cause most of the confusion.

**`COPY` against `ADD`.** `COPY` only copies. `ADD` also unpacks a local tar file and downloads a URL, which is easy to miss in such a short line. We use `COPY` unless we want the unpacking.

<div style="break-inside: avoid">

**`ARG` against `ENV`.** `ARG` exists during the build and is gone afterwards. `ENV` is written into the image config and is there at run time.

```dockerfile
# build only
ARG JAR_FILE=target/payroll.jar
# visible to the running application
ENV TZ=UTC
COPY ${JAR_FILE} app.jar
```

</div>

A comment must be on its own line, because a `#` after an instruction is read as part of it.

**An `ARG` is not a secret.** Its value is recorded in the image history.

<div style="break-inside: avoid">

**`RUN` belongs in one layer, together with its cleanup.** Each `RUN` is a layer, so a cleanup in a later one does not free any space.

```dockerfile
# wrong: three layers, and the package lists stay in layer one
RUN apt-get update
RUN apt-get install -y curl
RUN rm -rf /var/lib/apt/lists/*

# right: one layer, nothing left behind
RUN apt-get update \
 && apt-get install -y --no-install-recommends curl \
 && rm -rf /var/lib/apt/lists/*
```

</div>

This example uses `apt-get`, so it is for Debian or Ubuntu base images. Alpine images use `apk`.

<div style="break-inside: avoid">

**`USER` should not stay root.** A container runs as root by default. By default, root inside the container is also root on a mounted host directory.

```dockerfile
RUN addgroup -S app && adduser -S app -G app
USER app
```

</div>

<div style="break-inside: avoid">

## 6. Image tagging

A **tag** is a readable label that points at an image digest. It is a pointer and not a copy.

For example, we deploy `payroll:1.4.2` by name, and Docker finds the exact image behind it.

**Why we need it.** People cannot remember digests.

```text
registry.company.com/team/payroll:1.4.2
└──── registry ────┘└─ repo ─┘└─ tag ─┘
```

| Part | Missing means |
| --- | --- |
| Registry | `docker.io` |
| Namespace | `library`, which is where the official images live |
| Tag | `latest` |

</div>

So `postgres` and <code style="white-space: nowrap">docker.io/library/postgres:latest</code> are the same request. A namespace is the group or team part of the name.

<div style="break-inside: avoid">

```bash
docker build -t payroll:1.4.2 .
docker tag payroll:1.4.2 payroll:1.4
docker tag payroll:1.4.2 registry.company.com/team/payroll:1.4.2
docker push registry.company.com/team/payroll:1.4.2
```

</div>

One image now has three names. `docker tag` copies nothing and takes no time, because all the names point at the same digest.

**`latest` does not mean "the newest".** It is the tag that is used when we give none, and it moves only when somebody builds or pushes it. An image tagged `latest` a year ago keeps that tag until then.

<div style="break-inside: avoid">

## 7. Image versioning

**Versioning** is our rule for choosing tags. Tagging is the tool, and versioning is the policy.

For example, when a bug appears, the commit tag leads us to the code that caused it.

**Why we need it.** A deploy must say exactly which build it runs.

A workable policy uses three kinds of tag at the same time.

| Tag | Example | Moves? | Use for |
| --- | --- | --- | --- |
| Immutable build | `payroll:1.4.2` | Never | Deploys and rollbacks |
| Traceable | `payroll:sha-9f2c1ab` | Never | Finding the commit that made it |
| Moving | `payroll:1.4`, `payroll:latest` | Yes | Convenience for people |

</div>

"Never" is our agreement, because a registry allows a tag to move unless we turn that off.

<div style="break-inside: avoid">

**A deploy must name an immutable tag or a digest.** If production says `payroll:latest`, two servers started an hour apart can run different code, and nothing records which one.

```bash
docker build -t payroll:1.4.2 -t payroll:sha-9f2c1ab -t payroll:latest .
```

</div>

<div style="break-inside: avoid">

This is one build with three tags and one digest. We take the same care with the base image.

| Base image written as | Reproducible? |
| --- | --- |
| `eclipse-temurin:latest` | No. Anything at all |
| `eclipse-temurin:21` | No. Moves with every patch release |
| `eclipse-temurin:21.0.5_11-jre-alpine` | Mostly. The tag can still be rebuilt |
| `eclipse-temurin@sha256:4a1c8f3b…` | Yes, and exactly |

</div>

Reproducible means that the same input gives the same result later. The usual middle way is a specific tag with a digest in the Dockerfile, and a tool that keeps the digest up to date.

<div style="break-inside: avoid">

## 8. Image size optimization

**Size optimization** means making the image smaller without losing what the application needs.

For example, a smaller base image makes each new server start sooner.

**Why we need it.** A large image takes longer to pull on every deploy and takes storage in every registry, and extra files can be attacked.

The steps below are listed by how much they usually save.

**Choose the smaller base.** For a Java service this matters most.

| Base image | Approximate size |
| --- | --- |
| `eclipse-temurin:21` | 450 MB |
| `eclipse-temurin:21-jre` | 280 MB |
| `eclipse-temurin:21-jre-alpine` | 180 MB |
| <code style="white-space: nowrap">gcr.io/distroless/java21-debian12</code> | 190 MB, with no shell |

</div>

The JRE (Java Runtime Environment) is the Java runtime without the developer tools. Alpine is a very small Linux.

**Distroless images have no package manager and no shell.** This is good for security, but it is awkward the first time a container needs debugging.

**Use a multi-stage build.** Then Maven, the source and the `~/.m2` cache never reach the result. This is usually a 500 MB saving on its own.

**Write a `.dockerignore`.** Without one, unwanted files can be copied into the image when a `COPY` takes a whole folder.

**Combine `RUN` steps and clean up inside the same one.** A file that is deleted in a later layer still takes space in the earlier one.

<div style="break-inside: avoid">

**Find the large layer and do not guess.**

```bash
docker history --no-trunc --format '{{.Size}}\t{{.CreatedBy}}' payroll:1.4
```

</div>

Sorting that output shows the instruction that is responsible in a few seconds.

<div style="break-inside: avoid">

**Build a custom runtime with `jlink` when the last 100 MB matters.** It includes only the Java modules that we name, and a module is one part of the Java platform.

```dockerfile
RUN jlink --add-modules java.base,java.logging,java.sql \
    --strip-debug --no-man-pages --compress=zip-6 \
    --output /javaruntime
```

</div>

A real Spring Boot application needs more modules than these three, and the `jdeps` tool lists them. A trimmed runtime for a typical service is near 60 MB, against about 180 MB for the JRE image. The runtime still needs a small base image with a matching system library.

<div style="break-inside: avoid">

## 9. What Docker Compose is

**Docker Compose** is a tool that defines and runs an application with several containers from one YAML (YAML Ain't Markup Language) file. YAML is a plain text format for settings.

For example, a [service](#11-services) with a database and a cache needs three `docker run` commands in the right order. Each command also needs the right [network](#12-networks) and the right volumes, typed correctly every time.

**Why we need it.** Without Compose we repeat long commands. Compose puts all of this in a file that is kept in the repository.

<figure>
<svg viewBox="0 0 700 185" width="92%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle" font-size="12">
  <defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#5b6067"/></marker></defs>
  <rect x="80" y="36" width="520" height="84" rx="6" fill="#f4f5f7" stroke="#9aa0a6" stroke-dasharray="5 4"/>
  <g fill="#2f7d4f"><rect x="110" y="58" width="180" height="40" rx="3"/><rect x="390" y="58" width="180" height="40" rx="3"/></g>
  <rect x="390" y="150" width="180" height="30" rx="3" fill="#4a7db5"/>
  <g fill="#ffffff"><text x="200" y="76">payroll</text><text x="200" y="91" font-size="10">build: .</text><text x="480" y="76">db</text><text x="480" y="91" font-size="10">image: postgres:16</text><text x="480" y="169">volume: pgdata</text></g>
  <g stroke="#5b6067" fill="none" marker-end="url(#a)"><path d="M200 14V56"/><path d="M290 78H388"/><path d="M480 98V148"/></g>
  <g fill="#5b6067"><text x="200" y="10">host :8080</text><text x="340" y="72">db:5432</text><text x="515" y="28">network: payroll_default</text></g>
</svg>
<figcaption>One file describes the two services, the network they share, the volume that stays after them and the one port that the host can reach.</figcaption>
</figure>

</div>

A [volume](#13-volumes) is storage that is kept outside the container.

<div style="break-inside: avoid">

```bash
docker compose up -d      # build missing images, then start everything
docker compose ps         # what is running
docker compose logs -f    # every service's output, interleaved
docker compose down       # stop and remove containers and the network
docker compose down -v    # and delete the named volumes
```

</div>

**Compose is for one machine.** It is a tool for development and testing. Running containers on several machines is the job of Kubernetes, and an interviewer usually expects us to say so.

<div style="break-inside: avoid">

## 10. compose.yaml and docker-compose.yml

**compose.yaml** and **docker-compose.yml** are both names for the Compose file, and both work. The difference comes from history.

For example, we open a project with `docker-compose.yml`, and the new command still runs it.

**Why we need it.** Old projects use the old name and the old command.

| | Compose V1 | Compose V2 |
| --- | --- | --- |
| Command | `docker-compose` with a hyphen | `docker compose`, a subcommand |
| Written in | Python, installed separately | Go, part of Docker |
| Preferred file | `docker-compose.yml` | `compose.yaml` |
| Status | Retired | Current |

</div>

Newer releases are numbered v5, and we use them with the same `docker compose` command.

V2 reads either name. It looks for `compose.yaml`, then `compose.yml`, then <code style="white-space: nowrap">docker-compose.yaml</code>, then <code style="white-space: nowrap">docker-compose.yml</code>, and it uses the first one that it finds.

**The `version:` key is obsolete.** Compose ignores it and prints a warning. A file that starts with `version: "3.8"` was written for V1, and removing that line is the whole migration for most projects.

<div style="break-inside: avoid">

Two more files matter.

```text
compose.yaml            the base definition
compose.override.yaml   applied on top automatically, for local development
.env                    variable values, read automatically
```

</div>

The values in `.env` fill the `${...}` placeholders in the Compose file.

<div style="break-inside: avoid">

```bash
docker compose -f compose.yaml -f compose.prod.yaml up -d
```

</div>

**Naming the files with `-f` turns the automatic override off.** This is how one repository serves both local and production settings.

<div style="break-inside: avoid">

## 11. Services

A **service** is the definition of one kind of container. Compose starts a container from it and names it after the project and the service. It can also start more than one.

For example, the payroll service holds its image, its port, its variables and its health check.

**Why we need it.** All settings of one part are kept in one place.

```yaml
services:
  payroll:
    build:
      context: .
      dockerfile: Dockerfile
    image: payroll:1.4.2
    ports:
      - "8080:8080"
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/payroll
    env_file:
      - .env
    depends_on:
      db:
        condition: service_healthy
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://localhost:8080/actuator/health"]
      interval: 10s
      timeout: 3s
      retries: 5
      start_period: 40s
```

</div>

A healthcheck is a command that Docker runs again and again to see whether the application answers.

<div style="break-inside: avoid">

| Key | What it does |
| --- | --- |
| `image` | The image to run, or the name to give the built one |
| `build` | Build from a Dockerfile instead of pulling |
| `ports` | Publish to the host, host first |
| `environment` | Variables for this service |
| `env_file` | The same, read from a file |
| `depends_on` | Start order, and with `condition` a readiness wait |
| `healthcheck` | How Compose decides the service is up |
| `restart` | What to do when it exits |
| `command` | Override the image's default command |

</div>

**People often miss `start_period`.** Failed checks in this period do not count toward `retries`. Without it, a Spring Boot service that needs more than about 50 seconds with these values is marked unhealthy while it is still starting.

<div style="break-inside: avoid">

**`service_healthy` needs a healthcheck on the database too.** Without one, Compose stops with an error, and the `postgres` image does not include one.

```yaml
services:
  db:
    image: postgres:16
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      retries: 5
```

</div>

<div style="break-inside: avoid">

```bash
docker compose up -d --scale payroll=3
```

</div>

This runs three containers from one service definition. We first have to remove the fixed host port `8080`, because three containers cannot share it.

<div style="break-inside: avoid">

## 12. Networks

A **network** lets containers talk to each other. Compose creates one network for the project and connects every service to it.

For example, the application finds the database by the name `db`, and no address is written anywhere.

**Why we need it.** Container addresses change.

```yaml
services:
  payroll:
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/payroll
  db:
    image: postgres:16
```

</div>

With no network settings at all, services reach each other by service name. Docker has its own DNS (Domain Name System), which is a service that turns a name into the address that the container has now.

<div style="break-inside: avoid">

**The host port in `ports` is only for the host.** Services use the container port among themselves. Using the host port between services is the most common Compose mistake.

```yaml
ports:
  - "5433:5432"     # the host reaches the database on 5433
```

</div>

The application still connects to `db:5432`, because nothing is changed inside the network. Only the host sees 5433.

<div style="break-inside: avoid">

We use separate networks when some parts must not reach each other.

```yaml
services:
  web:
    networks: [frontend]
  payroll:
    networks: [frontend, backend]
  db:
    networks: [backend]

networks:
  frontend:
  backend:
```

</div>

`web` can now reach `payroll`, but it cannot reach `db` at all. So the database stays out of reach even if somebody takes over the web container.

**A service with no `ports` is still reachable inside the network.** Publishing is only about the host, so a database usually needs no `ports` entry.

<div style="break-inside: avoid">

## 13. Volumes

A **named volume** is declared at the top level and mounted into a service. It stays after the container is removed.

For example, when the database container is replaced, the rows are still in `pgdata`.

**Why we need it.** A removed container loses its writable layer.

```yaml
services:
  db:
    image: postgres:16
    volumes:
      - pgdata:/var/lib/postgresql/data
      - ./init.sql:/docker-entrypoint-initdb.d/init.sql:ro

volumes:
  pgdata:
```

</div>

To mount means to make storage appear at a path inside the container.

<div style="break-inside: avoid">

| Written as | Kind | Managed by |
| --- | --- | --- |
| `pgdata:/var/lib/...` | Named volume | Docker |
| `./init.sql:/docker-...` | Bind mount, host path | Us |

</div>

**Anything that starts with `.` or `/` is a bind mount.** A bind mount shows a file or folder of the host inside the container. Anything else is a named volume, and it must appear under the top-level `volumes:` key, or Compose refuses to start.

`:ro` mounts read-only. Configuration, certificates and seed data should all have it. Seed data is the first data that fills a new database, and PostgreSQL runs `init.sql` only when its data directory is empty.

<div style="break-inside: avoid">

**`docker compose down` keeps named volumes, but `down -v` deletes them.** This one flag decides whether we restart the stack or lose the database, so we check it before we run it.

```bash
docker compose down          # containers and network gone, data kept
docker compose down -v       # data gone as well
docker volume ls             # what still exists
```

</div>

<div style="break-inside: avoid">

## 14. How to dockerize a Spring Boot application

To **dockerize** an application means to package it as an image and run it in a container. We start from the plain version, because an interview expects it first.

For example, for the payroll application we begin with five lines and then improve build speed and safety.

**Why we need it.** Interviewers ask us to build this step by step.

```dockerfile
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY target/payroll.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
```

</div>

It works, but it has two problems. The jar must be built first, and every code change replaces one 62 MB layer.

<div style="break-inside: avoid">

**The multi-stage version builds inside Docker and caches the dependencies.**

```dockerfile
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /src
COPY pom.xml .
RUN mvn -B dependency:go-offline
COPY src ./src
RUN mvn -B package -DskipTests
```

</div>

**We copy `pom.xml` alone and resolve the dependencies before the source arrives.** A dependency is a library that the application uses. A code change then runs only the last two lines again.

<div style="break-inside: avoid">

```dockerfile
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN addgroup -S app && adduser -S app -G app
COPY --from=build /src/target/payroll.jar app.jar
USER app
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
```

</div>

**A layered jar is what a production build uses.** Spring Boot can split its own jar into parts that change at different speeds. So a code change sends a few hundred kilobytes instead of the whole jar.

<div style="break-inside: avoid">

```dockerfile
FROM eclipse-temurin:21-jre-alpine AS layers
WORKDIR /app
COPY --from=build /src/target/payroll.jar app.jar
RUN java -Djarmode=layertools -jar app.jar extract
```

```dockerfile
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=layers /app/dependencies/ ./
COPY --from=layers /app/spring-boot-loader/ ./
COPY --from=layers /app/snapshot-dependencies/ ./
COPY --from=layers /app/application/ ./
ENTRYPOINT ["java", "org.springframework.boot.loader.launch.JarLauncher"]
```

</div>

We copy the dependencies first because they change least, and the application classes last because they change with every commit.

**From Spring Boot 3.3 the `tools` mode replaces `layertools`.** The command becomes <code style="white-space: nowrap">java -Djarmode=tools</code> <code style="white-space: nowrap">-jar app.jar extract</code> <code style="white-space: nowrap">--layers --destination extracted</code>. We then copy the four folders from `/app/extracted/`, and the entrypoint becomes `java -jar app.jar`.

<div style="break-inside: avoid">

**We pass configuration in and never build it in.**

```yaml
services:
  payroll:
    build: .
    ports: ["8080:8080"]
    environment:
      SPRING_PROFILES_ACTIVE: docker
      SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/payroll
      JAVA_TOOL_OPTIONS: "-XX:MaxRAMPercentage=75"
    depends_on:
      db:
        condition: service_healthy
```

</div>

Spring maps `SPRING_DATASOURCE_URL` to `spring.datasource.url` by itself, so we need no code change and no extra file.

<div style="break-inside: avoid">

The whole stack then starts with one command, and `--build` builds the image again when the source has changed.

```bash
docker compose up --build -d
docker compose logs -f payroll
```

</div>

**`MaxRAMPercentage` is the one JVM (Java Virtual Machine) setting to remember.** A modern JVM reads the memory limit of the container and not of the host, but its heap stops at a quarter of it. So a 2 GB container gets a 512 MB heap and can throw `OutOfMemoryError`. Setting 75 percent avoids this.

<div style="break-inside: avoid">

## 15. JAR against WAR deployment in Docker

In a Spring Boot application, a **JAR** holds the application together with its own web server. A **WAR (Web Application Archive)** holds only the application and runs inside a separate server such as Tomcat.

For example, a Spring Boot JAR starts with `java -jar`, but a WAR needs a Tomcat image.

**Why we need it.** This choice changes the base image.

| JAR | WAR |
| --- | --- |
| Server is embedded inside it | Needs a server already running |
| `java -jar app.jar` | Dropped into the server's deploy directory |
| One process, container starts it | Two things to keep matched |
| Base image is a JRE | Base image is Tomcat or similar |
| Around 180 MB | Around 400 MB |
| The default for Spring Boot | For an existing application server |

</div>

**The JAR is the right choice for a container, and the reason is not size.** A container should run one process that starts, writes logs to standard output and stops on a signal. A runnable JAR does exactly that. A WAR adds a server with its own lifecycle, settings and log files.

<div style="break-inside: avoid">

```dockerfile
# JAR: the server is in the application
FROM eclipse-temurin:21-jre-alpine
COPY target/payroll.jar /app/app.jar
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
```

```dockerfile
# WAR: the application is in the server
FROM tomcat:10.1-jre21
COPY target/payroll.war /usr/local/tomcat/webapps/ROOT.war
```

</div>

The WAR is still useful in some cases. Some companies have one standard application server, and some applications must run next to others in one Tomcat. Spring Boot can also build a WAR that runs by itself, which helps while a company moves away from the server.

<div style="break-inside: avoid">

## 16. JDK against JRE in Docker

The **JDK (Java Development Kit)** has the compiler and tools. The **JRE** only runs programs.

For example, Maven compiles with a JDK, and the final container only needs a JRE.

**Why we need it.** The build and the run need different things.

| JDK | JRE |
| --- | --- |
| Compiler, tools and runtime | Runtime only |
| `javac`, `jar`, `jlink`, `jcmd` | None of those |
| Around 450 MB | Around 180 MB |
| The build stage | The final stage |

</div>

<div style="break-inside: avoid">

**We compile with the JDK and run with the JRE.** In a multi-stage build this costs nothing, because the JDK stage is thrown away.

```dockerfile
# JDK, for compiling
FROM maven:3.9-eclipse-temurin-21 AS build
...
# JRE, for running
FROM eclipse-temurin:21-jre-alpine
```

</div>

Shipping the JDK adds around 270 MB and a compiler to every running container, and the application uses neither. Two limits are worth knowing.

**Not every vendor still ships a JRE.** Oracle stopped publishing a separate JRE with Java 11. Eclipse Temurin still publishes `-jre` images, which is one reason why it is a common base image.

**Diagnostic tools are in the JDK.** `jcmd`, `jstack` and `jmap` are not in a JRE image. So to take a heap dump with these tools, which is a copy of the memory of the JVM, we need a JDK image or a sidecar with one. A sidecar is a helper container. Some teams accept the extra size for this reason.

**`jlink` helps when size matters a lot.** It uses the JDK at build time to make a runtime with only the needed modules, and we ship only that runtime.

<div style="break-inside: avoid">

## The pieces together

| Piece | What it answers |
| --- | --- |
| Layers | Why a rebuild is fast, and where the size went |
| Immutability | Why rollback is a tag change |
| Digest | How to name an exact image |
| `ARG` and `ENV` | Build time against run time |
| Tagging | What an image is called |
| Versioning | Which tag a deploy is allowed to name |
| Multi-stage | How the compiler stays out of the result |
| Compose file | What the whole stack looks like |
| Service | One container definition |
| Network | How services find each other |
| Volume | What survives `down` |

</div>

For example, in the payroll service, a multi-stage Dockerfile compiles with the Maven JDK image and copies the Spring Boot layers into a JRE image. So a commit sends only a small layer.

The build tags the result `1.4.2`, `sha-9f2c1ab` and `latest` in one command, and the deploy names `1.4.2`. Compose runs it next to PostgreSQL on the project network, where it connects to `db:5432`. The database writes to the `pgdata` volume, which `docker compose down` keeps.

**Measuring makes these ideas clear.** For practice, we build one Spring Boot application in three ways and run `docker image ls` after each. We use the plain jar on a full JDK, the same jar on a JRE and the layered build.
