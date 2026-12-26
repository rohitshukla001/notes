# Docker

Docker packages an application together with everything that it needs to run. So the same package behaves the same way on a laptop, in a build pipeline and in production. A build pipeline is a set of automatic steps that build and test the code.

<div style="break-inside: avoid">

## 1. What Docker is

**Docker** is the platform that builds containers and runs them. A Docker container is a lightweight, isolated environment that runs an application along with its dependencies. Dependencies are the things that the application needs, such as a Java runtime and libraries.

For example, a laptop has Java 21, but the server has an older version, so the same jar does not start on the server. A container solves this, because the right Java version is inside it.

**Why we need it.** An application can work on a developer's laptop and fail on the server.

</div>

**Docker sends the environment together with the application.** The two machines may also differ in a library, a language setting or a file path. Docker removes these differences, because the application no longer depends on what is already installed on the machine.

<div style="break-inside: avoid">

Three words are the core of Docker.

```text
Image     → the package: the application plus its dependencies
Container → that package, running as an isolated process
Registry  → where images are stored and shared
```

</div>

<div style="break-inside: avoid">

An image reaches a server in these steps.

1. A build produces an image.
2. We push the image to a [registry](#7-registries-and-docker-hub), which means that we upload it there.
3. Any machine with Docker can then pull the image, which means download it.
4. That machine runs the image as a container.

The application's dependencies do not have to be installed on that machine.

</div>

**A container is a process, not a machine.** A process is a running program. Docker builds the isolation by restricting a normal Linux process. Namespaces decide what the process can see, and cgroups (control groups) decide how much processor and memory it can use. This is why a container is small and starts fast.

<div style="break-inside: avoid">

## 2. Docker against a virtual machine

A container virtualizes the application environment, but a **VM (Virtual Machine)** virtualizes an entire computer with its own OS (Operating System). To virtualize means to imitate something in software.

For example, ten services in ten virtual machines need ten operating systems, but ten containers can share one.

**Why we need it.** Both of them separate applications from each other, but they have very different costs.

</div>

<figure>
<svg viewBox="0 0 700 215" width="94%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle" font-size="12">
  <g fill="#14181c" font-weight="bold" font-size="13"><text x="163" y="14">Virtual machines</text><text x="537" y="14">Containers</text></g>
  <g fill="#2f7d4f"><rect x="20" y="30" width="141" height="28" rx="3"/><rect x="165" y="30" width="141" height="28" rx="3"/><rect x="394" y="64" width="141" height="28" rx="3"/><rect x="539" y="64" width="141" height="28" rx="3"/></g>
  <g fill="#4a7db5"><rect x="20" y="62" width="141" height="28" rx="3"/><rect x="165" y="62" width="141" height="28" rx="3"/><rect x="394" y="96" width="141" height="28" rx="3"/><rect x="539" y="96" width="141" height="28" rx="3"/></g>
  <g fill="#1e3f5f"><rect x="20" y="94" width="141" height="28" rx="3"/><rect x="165" y="94" width="141" height="28" rx="3"/><rect x="20" y="126" width="286" height="28" rx="3"/><rect x="394" y="128" width="286" height="28" rx="3"/></g>
  <g fill="#8a8f96"><rect x="20" y="158" width="286" height="26" rx="3"/><rect x="20" y="187" width="286" height="26" rx="3"/><rect x="394" y="158" width="286" height="26" rx="3"/><rect x="394" y="187" width="286" height="26" rx="3"/></g>
  <g fill="#ffffff"><text x="90" y="48">App A</text><text x="235" y="48">App B</text><text x="90" y="80">Bins and libs</text><text x="235" y="80">Bins and libs</text><text x="90" y="112">Guest OS</text><text x="235" y="112">Guest OS</text><text x="163" y="144">Hypervisor</text><text x="163" y="175">Host OS</text><text x="163" y="204">Infrastructure</text><text x="464" y="82">App A</text><text x="609" y="82">App B</text><text x="464" y="114">Bins and libs</text><text x="609" y="114">Bins and libs</text><text x="537" y="146">Docker Engine</text><text x="537" y="175">Host OS</text><text x="537" y="204">Infrastructure</text></g>
</svg>
<figcaption>Each virtual machine has its own operating system, but containers share the kernel of the host.</figcaption>
</figure>

The host is the real machine, and a guest is the operating system inside a virtual machine. The hypervisor is the software that creates and runs virtual machines. The kernel is the core of an operating system, which controls the processor, memory, files and network.

| Docker Container | Virtual Machine |
| --- | --- |
| Shares the host OS kernel | Has its own OS |
| Lightweight | Heavier |
| Starts in seconds or less | Usually takes longer to boot |
| Uses fewer resources | Uses more resources |
| Smaller size | Larger size |
| Good for microservices | Good for full OS isolation |

**A container is not a small virtual machine.** There is no guest operating system inside it, and there is no boot sequence to wait for.

**A Linux container needs a Linux kernel.** So on macOS and Windows, Docker runs a small Linux virtual machine and puts the containers inside it. This is why the first start on a laptop is slow, but the later starts are fast.

**Neither one replaces the other.** A virtual machine gives stronger isolation, because a program that escapes from a container reaches the shared kernel. For this reason, cloud providers run our containers inside their virtual machines.

<div style="break-inside: avoid">

## 3. Docker architecture

The **Docker architecture** is a client and server system. The `docker` command that we type is a small client, and a daemon on the host does the work. A daemon is a program that runs in the background and waits for requests.

For example, if the daemon is not running, `docker ps` cannot list anything, although the `docker` command is installed.

**Why we need it.** We must know which part does the work when something fails.

</div>

<figure>
<svg viewBox="0 0 700 190" width="96%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle" font-size="12">
  <defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#5b6067"/></marker></defs>
  <g fill="#14181c" font-weight="bold" font-size="13"><text x="75" y="14">Docker client</text><text x="345" y="14">Docker host</text><text x="630" y="14">Registry</text></g>
  <rect x="190" y="24" width="315" height="160" rx="5" fill="#f4f5f7" stroke="#8a8f96" stroke-dasharray="4 4"/>
  <g fill="#6b7280"><rect x="15" y="34" width="120" height="26" rx="3"/><rect x="15" y="72" width="120" height="26" rx="3"/><rect x="15" y="110" width="120" height="26" rx="3"/></g>
  <g stroke="#5b6067" fill="none"><path d="M135 47H165V123H135M135 85H165"/><path d="M165 53H203" marker-end="url(#a)"/><path d="M507 62H563" marker-end="url(#a)"/><path d="M563 102H507" marker-end="url(#a)"/></g>
  <rect x="205" y="40" width="285" height="28" rx="3" fill="#1e3f5f"/>
  <g fill="#2f7d4f"><rect x="205" y="102" width="88" height="28" rx="3"/><rect x="303" y="102" width="88" height="28" rx="3"/><rect x="401" y="102" width="89" height="28" rx="3"/></g>
  <g fill="#4a7db5"><rect x="205" y="150" width="88" height="28" rx="3"/><rect x="303" y="150" width="88" height="28" rx="3"/><rect x="401" y="150" width="89" height="28" rx="3"/><rect x="570" y="34" width="120" height="26" rx="3"/><rect x="570" y="72" width="120" height="26" rx="3"/><rect x="570" y="110" width="120" height="26" rx="3"/></g>
  <g fill="#ffffff"><text x="75" y="51">docker build</text><text x="75" y="89">docker pull</text><text x="75" y="127">docker run</text><text x="348" y="58">Docker daemon (dockerd)</text><text x="249" y="120">payroll</text><text x="347" y="120">db</text><text x="445" y="120">cache</text><text x="249" y="168">payroll:1.4</text><text x="347" y="168">postgres:16</text><text x="445" y="168">redis:7</text><text x="630" y="51">nginx:1.27</text><text x="630" y="89">postgres:16</text><text x="630" y="127">payroll:1.4</text></g>
  <g fill="#5b6067"><text x="232" y="95">Containers</text><text x="225" y="145">Images</text><text x="536" y="56">push</text><text x="536" y="96">pull</text></g>
</svg>
<figcaption>Every command goes to the daemon, and the daemon holds the images and the containers.</figcaption>
</figure>

| Piece | What it is |
| --- | --- |
| Docker client | The `docker` command. Sends requests, shows the answers |
| Docker daemon | `dockerd`. Builds images, runs containers, manages volumes and networks |
| Docker host | The machine the daemon runs on |
| Registry | The server that stores images. Docker Hub is the default |

**The daemon talks to the registry.** When we pull or push an image, it is the daemon that connects to the registry, and the client only shows the progress.

<div style="break-inside: avoid">

## 4. The Docker Engine

The **Docker Engine** is the software that creates, runs and manages Docker containers. When we say "we installed Docker", the engine is what got installed.

For example, a log line that mentions `containerd` comes from the part that starts and stops containers.

**Why we need it.** Docker is made of several programs, and error messages name them.

</div>

It mainly consists of three parts.

The **Docker Daemon** creates and manages containers, images, networks and volumes.

The **Docker CLI (Command Line Interface)** lets us use Docker with commands such as `docker run`.

The **Docker API (Application Programming Interface)** lets applications communicate with the Docker daemon. An API is a set of requests that a program accepts.

<div style="break-inside: avoid">

The daemon does not create containers by itself. It passes the work down to other programs.

```text
docker (CLI)
   └── dockerd      images, volumes, networks, the API
         └── containerd   container lifecycle: start, stop, pull
               └── runc         talks to the kernel, creates the process
```

</div>

**`runc` creates the container process.** It asks the Linux kernel for the namespaces and the cgroups. It creates the container and then exits.

**Kubernetes can run containers without Docker.** Kubernetes is a system that runs containers across many machines. It talks to `containerd` directly and skips `dockerd`. The images that we build still work, because every tool in this chain follows the same image format.

**Docker Desktop is not the engine.** It is the engine together with a user interface and a small Linux virtual machine. It needs that machine on macOS and Windows, and the Linux version of Docker Desktop also uses one.

<div style="break-inside: avoid">

## 5. The client and the daemon

The **Docker client** sends commands, and the **Docker daemon** carries them out and manages the results.

For example, we type a command on a Mac, but the daemon that runs it is a Linux program.

**Why we need it.** The two programs can be on different machines and can have different versions.

</div>

| Docker Client | Docker Daemon |
| --- | --- |
| Used to interact with Docker | Does the actual Docker work |
| Usually the `docker` CLI | Runs as a background service |
| Sends requests | Receives and processes requests |
| Example: `docker run nginx` | Creates and runs the container |

<div style="break-inside: avoid">

They are two separate programs, and `docker version` reports on both.

```bash
docker version
```

</div>

<div style="break-inside: avoid">

Output:

```text
Client:
 Version:   27.3.1
 OS/Arch:   darwin/arm64

Server: Docker Desktop
 Engine:
  Version:  27.3.1
  OS/Arch:  linux/arm64
 containerd:
  Version:  1.7.21
 runc:
  Version:  1.1.13
```

</div>

**The two sides can run on different operating systems.** In this output the client is a macOS program (`darwin`). The server is a Linux program, because it runs inside the small virtual machine.

<div style="break-inside: avoid">

The client and the daemon talk over a socket, which is a channel between two programs. On Linux and macOS it is often the file `/var/run/docker.sock`. Every command is an HTTP (HyperText Transfer Protocol) request on this socket, so we can also call the API without the client.

```bash
curl --unix-socket /var/run/docker.sock http://localhost/containers/json
```

</div>

Three facts about this design are useful in an interview.

**The daemon receives the build context.** The [build context](#9-building-the-image) is the folder that we give to `docker build .`, and a Dockerfile cannot copy a file from outside it. The current builder receives only the files that the Dockerfile copies.

<div style="break-inside: avoid">

**The daemon can be on another machine.** The `DOCKER_HOST` variable or the `-H` option points the client at that machine, and the work then happens there.

```bash
docker -H ssh://deploy@build-server ps
```

</div>

**Access to the socket gives control of the host.** A container that receives `-v /var/run/docker.sock:/var/run/docker.sock` can start another container that mounts all the files of the host. In a normal installation that means full administrator (`root`) access, so we mount the socket only when a tool really needs it.

<div style="break-inside: avoid">

## 6. Image against container

A **Docker image** is the blueprint, and a **Docker container** is a running copy that is created from that blueprint.

For example, we build the `payroll` image once, and then we start three containers from it to handle more traffic.

**Why we need it.** People often use one word for the other, and interviews often ask for the difference.

</div>

| Docker Image | Docker Container |
| --- | --- |
| Read-only template | Running or created instance |
| Contains application + dependencies | Runs the application |
| Used to create containers | Created from an image |
| Doesn't run by itself | Can be started, stopped, and deleted |
| Example: `nginx:latest` | Example: a running Nginx container |

<div style="break-inside: avoid">

One image can give many containers, just as one class can give many objects.

```bash
docker run --name first  -d nginx:1.27
docker run --name second -d nginx:1.27
```

</div>

**The two containers cannot change the image.** Each one gets its own thin writable layer on top of the image. A layer is a set of file changes.

**The two words have different commands.** `docker build` makes an image and `docker run` makes a container. `docker image ls` lists images and `docker ps` lists containers. `docker rmi` deletes an image and `docker rm` deletes a container.

**Files written inside a container are not permanent.** Files in the writable layer disappear when the container is removed. A [volume](#12-keeping-data) keeps data outside the container, so the data stays.

<div style="break-inside: avoid">

## 7. Registries and Docker Hub

A **Docker registry** is a storage system where Docker images are stored and shared. It does for images what a Maven repository does for jars.

For example, the pipeline builds the `payroll` image and pushes it, and the server then pulls it from the registry.

**Why we need it.** The machine that builds an image is usually not the machine that runs it.

</div>

<div style="break-inside: avoid">

The full name of an image has three parts.

```text
docker.io/library/nginx:1.27
└── registry ──┘└─ repo ─┘└tag┘
```

| Part | Meaning | Default |
| --- | --- | --- |
| Registry | The host that stores the image | `docker.io` |
| Repository | A name holding all versions of one image | — |
| Tag | The version inside that repository | `latest` |

</div>

**Docker fills in the missing parts.** So `nginx` alone means `docker.io/library/nginx:latest`. This is convenient, but it can also surprise us.

**Docker Hub is a public registry in the cloud.** It is used to store, share and download images, and it is also the default registry. Official images, such as `nginx`, `postgres` and `eclipse-temurin`, have no user name in front, and they are reviewed. An image such as `bitnami/postgresql` belongs to that account and does not go through the same review.

<div style="break-inside: avoid">

These commands move an image between a registry and our machine.

```bash
docker pull postgres:16              # from Docker Hub
docker login registry.company.com    # sign in to a private registry
docker tag payroll:1.4 registry.company.com/team/payroll:1.4
docker push registry.company.com/team/payroll:1.4
```

</div>

**`docker tag` does not copy anything.** It adds a second name to the same image, and the name decides where a push goes.

**Most companies run a private registry.** Examples are Amazon ECR (Elastic Container Registry), Google Artifact Registry and Azure Container Registry, or Harbor and Nexus when the company hosts it. The reasons are access control, images that must stay private and faster pulls inside the company network.

**Docker Hub also limits anonymous pulls.** Its documentation states a limit of 100 pulls in 6 hours for each IPv4 (Internet Protocol version 4) address, for users who are not logged in. A busy pipeline can reach this limit quickly.

**We should never rely on `:latest`.** It is a tag like any other, and it moves to newer images. So a build that worked yesterday can pull a different image today. We pin a real version, which means that we write it exactly, and we pin the base image in the Dockerfile too.

<div style="break-inside: avoid">

## 8. The Dockerfile

A **Dockerfile** is a text file with the instructions that build an image. The image that we start from, on the `FROM` line, is called the base image.

For example, with one Dockerfile, every developer and every pipeline builds the `payroll` image in the same way.

**Why we need it.** Building an image by hand cannot be repeated reliably.

</div>

<div style="break-inside: avoid">

```dockerfile
FROM eclipse-temurin:21-jre-alpine

WORKDIR /app

COPY target/payroll.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
```

</div>

The jar has the name `payroll.jar` only when `pom.xml` sets `<finalName>payroll</finalName>`. Without that setting, Maven adds the version to the file name.

**Each instruction is a step of the build.** Instructions that change files, such as `RUN` and `COPY`, add a [layer](#10-layers-and-the-build-cache) to the image. Instructions such as `EXPOSE` and `ENTRYPOINT` only record a setting.

**`ENTRYPOINT` and `CMD` work together.** `ENTRYPOINT` is the program, and `CMD` holds its default arguments. So `docker run image --debug` replaces the arguments and keeps the program.

<div style="break-inside: avoid">

There are two ways to write `ENTRYPOINT`, and we use the first one, which is called the exec form.

```dockerfile
ENTRYPOINT ["java", "-jar", "app.jar"]     # the JVM is process 1
ENTRYPOINT java -jar app.jar               # a shell is process 1
```

</div>

**The exec form makes the JVM (Java Virtual Machine) process 1.** Process 1 is the first process in the container. `docker stop` sends its stop signal only to this process. A signal is a short message that the operating system sends to a process.

**The shell form starts a shell first.** It runs the command through `/bin/sh -c`, and in many images the shell stays as process 1. The JVM then never receives the stop signal, so every deploy waits ten seconds until Docker kills the container.

**The shell form also ignores extra arguments.** The `--debug` argument from `docker run` does not reach the application. Some shells, such as the one in Alpine images, replace themselves with a single command, but we should not depend on that.

<div style="break-inside: avoid">

A **multi-stage build** uses one stage to compile the code and another stage for the result. So the build tools do not end up in the final image.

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

**Only the final stage becomes the image.** Maven, the source code and the downloaded dependencies of the first stage are left behind. This takes the result from around 700 MB to around 200 MB.

<div style="break-inside: avoid">

## 9. Building the image

**Building an image** means running the `docker build` command, which reads the Dockerfile and produces an image.

For example, after a code change, we build version 1.4 of `payroll` and then run that version.

**Why we need it.** A Dockerfile is only a description, and Docker can run only an image.

</div>

<div style="break-inside: avoid">

```bash
docker build -t payroll:1.4 .
```

</div>

The `.` is the build context, which is the folder that the build may read. A `.dockerignore` file lists what the build must not see.

<div style="break-inside: avoid">

```text
target/*
!target/payroll.jar
.git/
node_modules/
*.log
```

</div>

**The first two lines keep only the jar from `target/`.** The single-stage Dockerfile copies that jar. If we excluded the whole folder with `target/`, its build would fail with a "not found" error.

**The file matters most for `COPY . .`.** That instruction copies the whole context, so without `.dockerignore` it would also copy `.git/`, `node_modules/` and log files into the image, and the build would be slower.

`-t` gives the result a name. Without it, the image has only an id, so it is hard to find later.

<div style="break-inside: avoid">

```bash
docker image ls
```

</div>

<div style="break-inside: avoid">

Output:

```text
REPOSITORY   TAG     IMAGE ID       CREATED          SIZE
payroll      1.4     7c9e2a1f5b3d   12 seconds ago   214MB
postgres     16      d84b1f2a7c60   2 weeks ago      438MB
```

</div>

Docker 29 and later show different columns by default, including the disk usage and the content size.

<div style="break-inside: avoid">

## 10. Layers and the build cache

The **build cache** is the store of layers from earlier builds. On a rebuild, Docker reuses each layer until it reaches a step whose input changed. It then runs that step and every step after it again.

For example, we change one line of Java code, and the build should not download the Maven libraries once more.

**Why we need it.** Without the cache, every build would download every dependency again.

</div>

<div style="break-inside: avoid">

The order of the instructions decides how much of the cache we can reuse.

```dockerfile
# slow: any source change re-downloads every dependency
COPY . .
RUN mvn package

# fast: dependencies are cached until pom.xml changes
COPY pom.xml .
RUN mvn dependency:go-offline
COPY src ./src
RUN mvn package
```

</div>

**We put the things that change least at the top.** Dependencies change perhaps once a month, but source code changes every hour. So the dependency step comes first and is reused.

<div style="break-inside: avoid">

Images also share layers. Ten images that are built from the same base image store that base only once.

```text
REPOSITORY   TAG     IMAGE ID       CREATED         SIZE
payroll      1.4     7c9e2a1f5b3d   2 minutes ago   214MB
payroll      1.3     2b8d41c7e9a0   3 days ago      214MB
```

</div>

**These two images do not use 428 MB on disk.** They share every layer except the one that holds the jar.

**A deleted file still takes up space.** If a later instruction removes a file, the file is only hidden. The earlier layer still holds it. So a password that is copied in and deleted later is still inside the image.

<div style="break-inside: avoid">

## 11. The container lifecycle

The **container lifecycle** is the set of states that a container goes through, from creation to removal.

For example, a running container must be stopped before `docker rm` can delete it, unless we add `-f` to force the removal.

**Why we need it.** A command works only in some states.

</div>

<figure>
<svg viewBox="0 0 700 165" width="96%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle" font-size="12">
  <defs><marker id="b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#5b6067"/></marker></defs>
  <g stroke="#5b6067" fill="none"><g marker-end="url(#b)"><path d="M120 58H188"/><path d="M308 58H376"/><path d="M496 58H564"/><path d="M416 72V128"/><path d="M456 130V74"/><path d="M620 72V128"/><path d="M625 44V16H436V42"/></g></g>
  <rect x="10" y="44" width="110" height="28" rx="3" fill="#4a7db5"/>
  <g fill="#1e3f5f"><rect x="198" y="44" width="110" height="28" rx="3"/><rect x="574" y="44" width="110" height="28" rx="3"/><rect x="386" y="130" width="110" height="28" rx="3"/></g>
  <rect x="386" y="44" width="110" height="28" rx="3" fill="#2f7d4f"/>
  <rect x="574" y="130" width="110" height="28" rx="3" fill="#8a8f96"/>
  <g fill="#ffffff"><text x="65" y="62">Image</text><text x="253" y="62">Created</text><text x="441" y="62">Running</text><text x="629" y="62">Stopped</text><text x="441" y="148">Paused</text><text x="629" y="148">Removed</text></g>
  <g fill="#5b6067"><text x="155" y="51">docker create</text><text x="343" y="51">docker start</text><text x="531" y="51">docker stop</text><text x="530" y="11">docker start</text><text x="374" y="105">docker pause</text><text x="504" y="105">docker unpause</text><text x="650" y="105">docker rm</text></g>
</svg>
<figcaption>A stopped container still exists. It keeps its writable layer, its name and its logs until it is removed.</figcaption>
</figure>

<div style="break-inside: avoid">

**1. Created.** The container is created but it is not running.

```bash
docker create nginx
```

</div>

<div style="break-inside: avoid">

**2. Running.** The container is running.

```bash
docker start <container>
```

</div>

<div style="break-inside: avoid">

We can also create and start it with one command. This command keeps the terminal attached to the container until it stops.

```bash
docker run nginx
```

</div>

<div style="break-inside: avoid">

**3. Paused.** The processes of the container are temporarily frozen.

```bash
docker pause <container>      # freeze
docker unpause <container>    # resume
```

</div>

<div style="break-inside: avoid">

**4. Stopped.** The container exists, but its main process is not running. It can be started again.

```bash
docker stop <container>
docker start <container>
```

</div>

<div style="break-inside: avoid">

**5. Removed.** The container is permanently deleted.

```bash
docker rm <container>
```

</div>

<div style="break-inside: avoid">

In practice we usually type `docker run` with flags that shape the container. A flag is an option that starts with a dash.

```bash
docker run -d --name payroll -p 8080:8080 payroll:1.4
```

</div>

| Flag | What it does |
| --- | --- |
| `-d` | Runs in the background |
| `--name` | Names the container, instead of a random one |
| `-p 8080:8080` | Maps host port to container port |
| `-e KEY=value` | Sets an environment variable |
| `-v data:/var/lib/data` | Mounts a volume |
| `--rm` | Deletes the container when it stops |
| `--restart unless-stopped` | Starts it again after a crash or a reboot |

<div style="break-inside: avoid">

`docker ps` shows the running containers, and `-a` adds the stopped ones.

```bash
docker ps -a
```

</div>

<div style="break-inside: avoid">

Output:

```text
CONTAINER ID  IMAGE        COMMAND              STATUS                    NAMES
a3f1c82b9e04  payroll:1.4  "java -jar app.jar"  Up 2 minutes              payroll
7d20e4b6c115  payroll:1.3  "java -jar app.jar"  Exited (137) 4 hours ago  payroll-old
```

</div>

**The exit code in brackets helps to find most problems.** Code 0 is a clean exit, and code 1 usually means that the application failed. 137 means that the process was killed with the `SIGKILL` signal, which no program can handle.

**137 has more than one cause.** The container may have run out of memory, and then `docker inspect` shows `OOMKilled` as true. It also happens when `docker stop` has to force the process. A Java application that shuts down properly after `SIGTERM` exits with 143.

**A container lives only as long as its main process.** When that process exits, the container stops. So a container that will not stay running usually has a process that finished or crashed, and `docker logs` shows which one.

**`docker stop` gives time to finish, but `docker kill` does not.** `stop` sends the stop signal, waits ten seconds and then sends `SIGKILL`. The application can use that time to finish its requests and close its connections. `kill` sends `SIGKILL` at once.

**The stop signal is usually `SIGTERM`.** An image can set another one, and the official PostgreSQL image uses `SIGINT`. Linux also ignores the stop signal for process 1 unless the program has code that handles it. The JVM handles `SIGTERM`, so it shuts down properly.

<div style="break-inside: avoid">

## 12. Keeping data

**Keeping data** means storing it outside the writable layer of a container. That layer is deleted with the container, so anything that must survive is stored outside it.

For example, we remove the old PostgreSQL container to update it, and the customer data must still be there afterwards.

**Why we need it.** We replace containers on every deploy.

</div>

<div style="break-inside: avoid">

| Kind | Written as | Use it for |
| --- | --- | --- |
| Volume | `-v pgdata:/var/lib/postgresql/data` | Data that Docker manages. The normal choice |
| Bind mount | `-v $(pwd)/src:/app/src` | A host folder, for development |
| tmpfs | `--tmpfs /tmp` | Temporary data that is held in memory |

To mount means to make a folder or a volume appear at a path inside the container. A `tmpfs` mount disappears when the container stops. However, the host can still write it to its swap area on disk when memory is low.

</div>

<div style="break-inside: avoid">

This example creates a volume and gives it to a database.

```bash
docker volume create pgdata

docker run -d --name db \
  -e POSTGRES_PASSWORD=secret \
  -v pgdata:/var/lib/postgresql/data \
  postgres:16
```

</div>

We can now delete the container and create a new one with the same volume, and the database is still there.

**The path depends on the PostgreSQL version.** The path `/var/lib/postgresql/data` is correct for PostgreSQL 16. From PostgreSQL 18, the official image expects the volume at `/var/lib/postgresql`.

**We prefer a volume to a bind mount for real data.** A bind mount depends on a path on one machine, and file ownership behaves differently on macOS and Linux.

<div style="break-inside: avoid">

## 13. Networking and ports

**Publishing a port** means connecting a port of the host to a port of the container. A container has its own network, so the outside cannot reach its ports until we publish them.

For example, in `-p 8080:9090`, the first number is the host port and the second is the container port, so a browser uses 8080.

**Why we need it.** An application is useful only when something can call it.

</div>

<div style="break-inside: avoid">

```bash
docker run -p 8080:8080 payroll:1.4     # reachable at localhost:8080
```

</div>

**`EXPOSE` only documents the port.** It does not publish it. Publishing happens with `-p`, or with `-P`, which publishes every exposed port on a random host port.

**A published port is open to the network by default.** `-p 8080:8080` listens on all network interfaces of the host, so other machines may reach it. We write `-p 127.0.0.1:8080:8080` when only the same machine should reach it.

<div style="break-inside: avoid">

Containers on the same user-defined network can reach each other by container name, so we do not need fixed IP (Internet Protocol) addresses. A user-defined network is one that we create ourselves. If a container named `db` still exists from the volume example, we remove it first with `docker rm -f db`.

```bash
docker network create payroll-net

docker run -d --name db      --network payroll-net \
  -e POSTGRES_PASSWORD=secret postgres:16
docker run -d --name payroll --network payroll-net \
  -e DB_URL=jdbc:postgresql://db:5432/payroll payroll:1.4
```

</div>

**The name `db` is found through Docker's own DNS (Domain Name System).** DNS is the service that turns a name into an address. The default `bridge` network does not do this, which is why we create our own network. The PostgreSQL image also refuses to start without `POSTGRES_PASSWORD`.

**Inside a container, `localhost` means the container itself.** So an application cannot reach a database on the host through `localhost`. On macOS and Windows we use the name `host.docker.internal`. On Linux we first add `--add-host=host.docker.internal:host-gateway`.

<div style="break-inside: avoid">

## 14. Docker Compose

**Docker Compose** starts several containers with one command, and it reads their settings from a file.

For example, a new developer starts the application and its database with one command.

**Why we need it.** Long `docker run` commands are easy to type wrongly and hard to remember.

</div>

<div style="break-inside: avoid">

The file is usually named `compose.yaml`. It starts with the database.

```yaml
services:
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: secret
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -h 127.0.0.1 -U postgres"]
      interval: 5s
      retries: 5
```

</div>

<div style="break-inside: avoid">

The application goes in the same file, after the database.

```yaml
  payroll:
    build: .
    ports:
      - "8080:8080"
    environment:
      DB_URL: jdbc:postgresql://db:5432/payroll
    depends_on:
      db:
        condition: service_healthy

volumes:
  pgdata:
```

</div>

<div style="break-inside: avoid">

```bash
docker compose up -d      # start everything
docker compose logs -f    # follow the logs
docker compose down       # stop and remove
docker compose down -v    # and delete the volumes
```

</div>

Compose creates a network for the project, so the name `db` works with no extra settings.

**A short `depends_on` waits only for the container to start.** It does not wait until the database accepts connections. A healthcheck is a command that tests whether a container is ready. With `condition: service_healthy`, Compose waits until that test passes.

**The healthcheck connects to `127.0.0.1`.** While the image sets up a new database, it runs a temporary server that does not listen on the network. A check without `-h` can reach that server and report success too early.

<div style="break-inside: avoid">

## 15. The commands worth knowing

These are the **Docker commands** that we use in daily work.

For example, the `payroll` container stops right after it starts, so we read its output with `docker logs`.

**Why we need it.** Most Docker problems are found by looking at a container and its logs.

</div>

| Command | What it does |
| --- | --- |
| `docker build -t name:tag .` | Builds an image from the Dockerfile here |
| `docker run -d -p 8080:8080 name:tag` | Starts a container in the background |
| `docker ps` / `docker ps -a` | Running containers, or all of them |
| `docker logs -f name` | Follows a container's output |
| `docker exec -it name sh` | Opens a shell inside a running container |
| `docker stop name` / `docker rm name` | Stops it, then deletes it |
| `docker restart name` | Stops it and starts it again |
| `docker image ls` / `docker rmi id` | Lists images, deletes one |
| `docker pull name:tag` / `docker push name:tag` | Moves an image from or to a registry |
| `docker inspect name` | Everything the daemon knows about it, as JSON (JavaScript Object Notation) |
| `docker stats` | Live CPU (Central Processing Unit) and memory use, per container |
| `docker cp name:/app/log.txt .` | Copies a file out of a container, or into one |
| `docker system df` | Shows what is using disk |
| `docker system prune -a` | Deletes stopped containers, unused networks, unused images and build cache |

`docker system prune -a` keeps volumes, so database data is not removed by it.

<div style="break-inside: avoid">

`docker exec -it name sh` helps with most problems. It opens a shell inside the running container, where the files, the environment variables and the network are the same ones that the application sees.

```bash
docker exec -it payroll sh
/app # ls
app.jar
/app # env | grep DB_URL
DB_URL=jdbc:postgresql://db:5432/payroll
```

</div>

<div style="break-inside: avoid">

## The pieces together

| Piece | What it answers |
| --- | --- |
| Client and daemon | Who does the work, and where |
| Engine | What builds and runs containers |
| Image | What is packaged |
| Container | What is running |
| Registry | Where images are stored and shared |
| Dockerfile | How the image is built |
| Layer cache | Why a rebuild is fast or slow |
| Lifecycle | How a container starts, stops and is deleted |
| Volume | What survives the container |
| `-p` | How the outside reaches in |
| User-defined network | How containers reach each other |
| Compose | How several start together |

</div>

For example, for the `payroll` service, a multi-stage Dockerfile builds the jar with Maven and copies only the jar into an image with a JRE (Java Runtime Environment), so the result is around 200 MB. `pom.xml` is copied before the source code, so a code change does not download the dependencies again.

The client sends the build to the daemon. The daemon pushes the image to the company registry, and the server pulls it from there. Compose starts it next to PostgreSQL on a project network, where the application reaches the database as `db`. The database writes to a named volume, so the data stays after `docker compose down` and a new start.

For practice, we take one application and write a Dockerfile for it. We then change the order of the `COPY` lines and watch how the rebuild time changes.
