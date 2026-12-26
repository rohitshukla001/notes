# Docker 3

These notes are about the Docker command line. They show what each command does, which flags are worth remembering and how to read the output.

<div style="break-inside: avoid">

## 1. The shape of a Docker command

A **Docker command** is a line that we type in a terminal to ask Docker to do some work. Every command names an object and an action. An object is a thing that Docker manages, such as a container or an image.

For example, `docker container ls` lists containers, so we can guess that `docker image ls` lists images.

**Why we need it.** Once we know the shape, we can guess many commands.

```text
docker <object> <action> [options] [target]
docker container ls
docker image rm payroll:1.3
```

</div>

**Many commands also have a short form.** The short forms came first and are what people usually type. Both forms work, and the documentation also shows the long ones.

<div style="break-inside: avoid">

| Short | Long | Acts on |
| --- | --- | --- |
| `docker ps` | `docker container ls` | Containers |
| `docker rm` | `docker container rm` | Containers |
| `docker images` | `docker image ls` | Images |
| `docker rmi` | `docker image rm` | Images |
| `docker build` | `docker image build` | Images |
| `docker run` | `docker container run` | Both |

</div>

<div style="break-inside: avoid">

<figure>
<svg viewBox="0 0 700 200" width="92%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle" font-size="12">
  <defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#5b6067"/></marker></defs>
  <rect x="40" y="40" width="150" height="40" rx="3" fill="#6b7280"/>
  <rect x="275" y="40" width="150" height="40" rx="3" fill="#4a7db5"/>
  <rect x="510" y="40" width="150" height="40" rx="3" fill="#2f7d4f"/>
  <rect x="275" y="150" width="150" height="34" rx="3" fill="#1f3f5f"/>
  <g fill="#ffffff"><text x="115" y="64">Dockerfile</text><text x="350" y="64">Image</text><text x="585" y="64">Container</text><text x="350" y="171">Registry</text></g>
  <g stroke="#5b6067" fill="none" marker-end="url(#a)"><path d="M190 60H273"/><path d="M425 60H508"/><path d="M325 80V148"/><path d="M375 150V82"/></g>
  <g fill="#14181c" font-size="11"><text x="232" y="53">docker build</text><text x="467" y="53">docker run</text><text x="350" y="30">docker images · docker rmi</text><text x="315" y="118" text-anchor="end">docker push</text><text x="385" y="118" text-anchor="start">docker pull</text><text x="585" y="100">docker ps</text><text x="585" y="115">docker exec</text><text x="585" y="130">docker logs</text><text x="585" y="145">docker stop · docker rm</text></g>
</svg>
<figcaption>Most of the command set is one of these arrows. The rest inspects what is already there, or cleans it up.</figcaption>
</figure>

</div>

**The built-in help is the fastest reference.** `docker <command> --help` lists the flags of a command, and it works offline. A flag, also called an option, is a setting such as `-t` or `--rm` that changes what a command does.

<div style="break-inside: avoid">

## 2. docker build

**`docker build`** creates an image from a Dockerfile and a context. The context is the folder whose files the build can read, and it is the `.` at the end of the command.

For example, we build the payroll image once and give it the tag `payroll:1.4`.

**Why we need it.** Other people and servers need the image, not our source folder.

```bash
docker build -t payroll:1.4 .
```

</div>

<div style="break-inside: avoid">

| Flag | What it does |
| --- | --- |
| `-t name:tag` | Names the result. Repeat it for several tags |
| `-f path` | Uses a Dockerfile that is not `./Dockerfile` |
| `--build-arg K=V` | Sets an `ARG` for this build |
| `--no-cache` | Rebuilds every layer, ignoring the cache |
| `--target stage` | Stops at a named stage in a multi-stage file |
| `--platform` | Builds for another architecture, such as `linux/amd64` |
| `--progress=plain` | Prints full build output instead of collapsing it |

</div>

The cache is the saved result of earlier builds. A stage is one `FROM` block in a Dockerfile, and a multi-stage file has several of them.

<div style="break-inside: avoid">

**`--target` is the flag that surprises people.** It stops the build at a named stage. This is how a pipeline runs a test stage without producing the image that we ship.

```bash
docker build --target test -t payroll:test .
docker build --target runtime -t payroll:1.4 .
```

</div>

<div style="break-inside: avoid">

**`--platform` matters on an Apple laptop.** A build on an M-series Mac produces an `arm64` image. An `amd64` server cannot run it without emulation, so we name the server's platform.

```bash
docker build --platform linux/amd64 -t payroll:1.4 .
```

</div>

<div style="break-inside: avoid">

## 3. docker run

**`docker run`** creates a container from an image and starts it. It does a `pull` if the image is missing, then `create`, then `start`.

For example, we start the payroll service with one command that names it and opens its port.

**Why we need it.** An image does nothing until a container runs it.

```bash
docker run -d --name payroll -p 8080:8080 --restart unless-stopped payroll:1.4
```

</div>

<div style="break-inside: avoid">

| Flag | What it does |
| --- | --- |
| `-d` | Detached. Runs in the background |
| `-it` | Interactive with a terminal. For a shell |
| `--rm` | Deletes the container when it stops |
| `--name` | A fixed name instead of a random one |
| `-p host:container` | Publishes a port to the host |
| `-e K=V` | One environment variable |
| `-v name:/path` | Mounts a volume or a host directory |

</div>

A host is the machine that Docker runs on. A [volume](#12-volume-commands) is storage that is kept outside the container.

<div style="break-inside: avoid">

The other flags are used less often, and each one answers one specific need.

| Flag | What it does |
| --- | --- |
| `--env-file .env` | A file of variables instead of many `-e` flags |
| `--network name` | Joins a user-defined [network](#11-network-commands) |
| `-u 1000:1000` | Runs as a different user |
| `-w /app` | Sets the working directory |
| `--memory 512m` | A hard memory limit |
| `--cpus 1.5` | A CPU (Central Processing Unit) limit |
| `--entrypoint sh` | Replaces the image's entrypoint |

</div>

The entrypoint is the program that starts when the container starts. Four flags appear in almost every real command, so we look at each of them.

<div style="break-inside: avoid">

**`docker run -d` runs the container in the background.** The command returns at once and prints the container id. Without `-d`, the terminal shows the container's output and stays busy until the container stops.

```bash
docker run -d payroll:1.4
```

</div>

<div style="break-inside: avoid">

**`docker run -p` publishes a port.** Publishing means making a container port reachable from the host. The host port comes first and the container port second. With no `-p`, other containers on its network can reach it, but the laptop cannot.

```bash
docker run -d -p 8080:8080 payroll:1.4     # localhost:8080 reaches it
docker run -d -p 9090:8080 payroll:1.4     # localhost:9090 reaches the same 8080
```

</div>

<div style="break-inside: avoid">

**`docker run -e` sets an environment variable.** This is how one image serves every environment, because the settings arrive when the container starts and are not built into the image.

```bash
docker run -d -e SPRING_PROFILES_ACTIVE=prod \
              -e SPRING_DATASOURCE_URL=jdbc:postgresql://db:5432/payroll \
              payroll:1.4
```

</div>

<div style="break-inside: avoid">

**`docker run -v` mounts storage that stays after the container is gone.** A volume name or a host directory goes on the left, and the path inside the container goes on the right. The `postgres` image also needs a password, so we pass one with `-e`.

```bash
# a named volume
docker run -d -e POSTGRES_PASSWORD=secret \
  -v pgdata:/var/lib/postgresql/data postgres:16
# a host directory
docker run -d -v $(pwd)/config:/app/config:ro payroll:1.4
```

</div>

<div style="break-inside: avoid">

Put together, three forms of the command cover most use.

```bash
# a throwaway shell in an image, gone when it exits
docker run --rm -it eclipse-temurin:21-jre-alpine sh

# one command, then out
docker run --rm postgres:16 psql --version

# a long-running service, with all four
docker run -d --name payroll -p 8080:8080 \
  -e SPRING_PROFILES_ACTIVE=prod \
  -v payroll-logs:/app/logs \
  payroll:1.4
```

</div>

**`--rm` with `-it` is a good habit.** Without `--rm`, every experiment leaves a stopped container behind, and [`docker ps -a`](#4-docker-ps) fills with them.

<div style="break-inside: avoid">

**Words after the image name replace the default command, not the entrypoint.** When the entrypoint is <code style="white-space: nowrap">java -jar app.jar</code>, the word `--debug` is passed to the application. To get a shell instead, we replace the entrypoint and add `-it`, because a shell without it exits at once.

```bash
docker run --rm payroll:1.4 --debug       # arguments to java -jar app.jar
docker run --rm -it --entrypoint sh payroll:1.4   # a shell instead
```

</div>

<div style="break-inside: avoid">

## 4. docker ps

**`docker ps`** lists containers. It shows only the running ones unless we ask for more.

For example, if the payroll site is down, `docker ps -a` shows whether its containers are running or have exited.

**Why we need it.** It is the first check when something does not work.

```bash
docker ps -a
```

Output, with the `CREATED` column left out:

<div style="zoom: 0.79">

```text
CONTAINER ID  IMAGE        COMMAND               STATUS                    PORTS                   NAMES
a3f1c82b9e04  payroll:1.4  "java -jar app.jar"   Up 2 minutes (healthy)    0.0.0.0:8080->8080/tcp  payroll
7d20e4b6c115  postgres:16  "docker-entrypoint…"  Exited (137) 4 hours ago                          db
```

</div>

</div>

**Three columns have most of the information.** `STATUS` reads `Up` with the running time, or `Exited` with the exit code. An exit code is the number that a program returns when it ends. `PORTS` shows the port mappings, and `NAMES` is what we use in other commands.

**`PORTS` with an arrow means that a port is published.** A port that the image only declares appears without an arrow, such as `8080/tcp`, and the laptop cannot reach it. `COMMAND` shows the start command cut short, which is a quick way to notice that the wrong image is running.

<div style="break-inside: avoid">

| Flag | What it does |
| --- | --- |
| `-a` | All containers, including stopped ones |
| `-q` | Ids only. To pass into another command |
| `-n 5` | The five created most recently, whatever their state |
| `-s` | Adds the writable layer size |
| `--filter` | `status=exited`, `name=payroll`, `ancestor=payroll:1.4` |
| `--format` | A Go template, for a narrower table |

```bash
docker ps --filter status=exited -q | xargs docker rm
docker ps --format '{{.Names}}\t{{.Status}}'
```

</div>

The writable layer holds the files that a container changes. A Go template is a pattern with fields such as `{{.Names}}` that Docker fills in.

**`(healthy)` in `STATUS` comes from a healthcheck.** A healthcheck is a command that Docker runs again and again to see whether the application answers. With no healthcheck, the word is missing, and `Up` only proves that the process has not exited.

<div style="break-inside: avoid">

## 5. docker start, stop and restart

**`docker start`, `stop` and `restart`** move a container between states, such as running and stopped, without creating a new container.

For example, we stop the payroll container for the night and start it again with the same settings.

**Why we need it.** We often want the same container back.

| Command | What it does |
| --- | --- |
| `docker start name` | Starts a created or stopped container again |
| `docker stop name` | `SIGTERM`, then `SIGKILL` after ten seconds |
| `docker restart name` | A stop followed by a start |
| `docker kill name` | `SIGKILL` at once, no shutdown |
| `docker pause name` | Freezes every process, keeps memory |
| `docker unpause name` | Resumes it |
| `docker rm name` | Deletes a stopped container |

</div>

`SIGTERM` is a signal that asks a program to stop. `SIGKILL` ends it at once, and the program cannot react.

<div style="break-inside: avoid">

```bash
docker stop -t 30 payroll     # wait 30 seconds before the kill
docker rm -f payroll          # kill and delete in one step
```

</div>

**The ten seconds are the time that the application gets to shut down.** A Spring Boot service uses them to finish the requests that are still running and to close its database connections. So `-t 30` on a slow service is a proper fix.

<div style="break-inside: avoid">

**`docker start` keeps everything.** The same writable layer, name, ports and volumes come back, because nothing was deleted. This is different from `docker run`, which creates a new container every time.

```bash
docker stop $(docker ps -q)      # stop everything running
docker restart payroll           # the usual first thing to try
```

</div>

<div style="break-inside: avoid">

## 6. docker exec

**`docker exec`** runs a new process inside a container that is already running. A process is a running program.

For example, the payroll service cannot reach the database, so we print its variables from inside.

**Why we need it.** We need to see what the application sees.

`docker exec -it` is the form to remember.

```bash
docker exec -it payroll sh
```

</div>

**A shell needs both `-i` and `-t`.** The `-i` flag keeps standard input open, which is the channel that carries what we type. The `-t` flag gives a terminal. With neither flag, the shell starts, finds nothing to read and exits at once.

<div style="break-inside: avoid">

| Flag | What it does |
| --- | --- |
| `-it` | Interactive with a terminal. Needed for a shell |
| `-u root` | Runs as another user, useful when the image drops privileges |
| `-w /app` | Starts in a different directory |
| `-e K=V` | Adds a variable for this process only |

</div>

An image drops privileges when it runs the application as a user with fewer rights than `root`.

<div style="break-inside: avoid">

`exec` answers four common questions, listed here from the most frequent one.

```bash
docker exec payroll env                       # what configuration arrived
docker exec payroll ls -la /app               # what files are really there
docker exec payroll ps -ef                    # what is running inside
docker exec -it payroll sh                    # everything else
```

</div>

**We use `sh`, not `bash`.** Small Alpine-based images often have no `bash`. The error message `exec: "bash": executable file not found` looks serious, but it only means that this shell is not installed.

**A change made with `exec` stays in that one container.** A package installed this way is missing from the next container that `docker run` creates. So we fix the Dockerfile instead.

**`exec` is not `attach`.** `attach` connects our terminal to the main process, so pressing `Ctrl+C` there usually stops the container. `exec` starts a separate process, and leaving it does not stop the container.

<div style="break-inside: avoid">

## 7. docker logs

**`docker logs`** prints what the container wrote to standard output and standard error. These are the two channels that a program prints to on the console.

For example, the payroll container exits, and its last log lines show a wrong database password.

**Why we need it.** The log usually says why something failed.

`docker logs -f` prints the existing lines and then follows new ones.

```bash
docker logs -f payroll              # all lines so far, then follow
docker logs -f --tail 100 payroll   # the last 100 lines, then follow
```

</div>

**`-f` is useful while we reproduce a problem.** We pair it with `--tail`, so that a week-old container does not first print a week of lines.

<div style="break-inside: avoid">

| Flag | What it does |
| --- | --- |
| `-f` | Follows new output |
| `--tail N` | The last N lines only |
| `--since 10m` | Anything newer than that, also `--since 2026-09-15T10:00` |
| `--until` | The other end of a time window |
| `-t` | Adds timestamps |

</div>

**Logs only work if the application writes to the console.** An application that writes to `/var/log/app.log` inside the container gives an empty `docker logs` and a file that nobody reads. In Spring Boot, we keep the default console appender, which is the part that prints the log to the console.

<div style="break-inside: avoid">

**The logs survive a stop, but `docker rm` deletes them.** With the default `json-file` log driver, they are kept on the host as a JSON (JavaScript Object Notation) file until then. The `2>&1` in this command sends standard error through the search too.

```bash
docker logs payroll 2>&1 | grep -i error
```

</div>

<div style="break-inside: avoid">

## 8. Image commands

**Image commands** list, move, name and delete the images on a machine.

For example, we pull `payroll:1.4` on a server and delete the version before it.

**Why we need it.** The number of images grows over time, and images must be moved between machines.

| Command | What it does |
| --- | --- |
| `docker images` | Lists local images |
| `docker pull name:tag` | Downloads an image |
| `docker push name:tag` | Uploads it to a registry |
| `docker tag src target` | Adds another name to the same image |
| `docker rmi name:tag` | Deletes an image |
| `docker history name:tag` | The layers and what made them |

</div>

A registry is a server that stores images.

<div style="break-inside: avoid">

```bash
docker images
```

Output:

```text
REPOSITORY   TAG     IMAGE ID       CREATED          SIZE
payroll      1.4     7c9e2a1f5b3d   12 seconds ago   214MB
payroll      <none>  2b8d41c7e9a0   3 days ago       214MB
```

</div>

**Docker 29 shows different columns.** Its default list has `IMAGE`, `ID`, `DISK USAGE`, `CONTENT SIZE` and `EXTRA`. The command `docker images --format table` gives the columns shown here.

**A `<none>` tag means that the image has lost its tag.** An image with no tag is called dangling. It is usually the old image that is left when a tag moves to a new build, and `docker image prune` removes dangling images.

With the containerd image store, which new installs of Docker 29 use, an old image that no container uses may be removed as soon as the tag moves.

**`docker rmi` refuses to delete an image that a container uses.** This is true even for a stopped container, so we remove the container first. When the image has another tag, `rmi` only removes the name that we gave.

**We can move an image without a registry.** `docker save -o f.tar name` writes the image to a file, and `docker load -i f.tar` reads it back. This is how an image reaches a machine with no network.

<div style="break-inside: avoid">

## 9. docker inspect

**`docker inspect`** prints everything that Docker knows about an object, as JSON. The answer comes from the daemon, which is the Docker program that runs in the background.

For example, a container has exited, and `inspect` tells us whether it ran out of memory.

**Why we need it.** Other commands show only a summary.

The full output is very long, so we almost always add `--format` to pick one field.

```bash
docker inspect --format '{{.State.Status}}' payroll
docker inspect --format '{{.State.Health.Status}}' payroll
docker inspect --format '{{.RestartCount}}' payroll
docker inspect --format \
  '{{.NetworkSettings.Networks.payroll_default.IPAddress}}' payroll
docker inspect --format \
  '{{range .Mounts}}{{.Source}} -> {{.Destination}}{{"\n"}}{{end}}' db
```

</div>

<div style="break-inside: avoid">

| Question | Field |
| --- | --- |
| Is it healthy? | `.State.Health.Status` |
| Why did it exit? | `.State.ExitCode`, `.State.OOMKilled` |
| Has it been crash-looping? | `.RestartCount` |
| What is mounted where? | `.Mounts` |
| What environment did it get? | `.Config.Env` |

</div>

Crash-looping means that a container keeps failing and restarting. The health field exists only when the container has a healthcheck.

**`.State.OOMKilled` is the field to check after an exit code of 137.** It is `true` when the kernel, the core of the operating system, killed the container for using too much memory. With `false`, something else sent `SIGKILL`, such as `docker kill`, or `docker stop` after its ten seconds.

<div style="break-inside: avoid">

## 10. Files, stats and processes

The **file, stats and process commands** show what a container consumes and which processes it runs, and they copy files in or out of it.

For example, the payroll service is slow, and `docker stats` shows its memory at the limit.

**Why we need them.** We use these commands during an incident, which is a bad time to read the manual.

| Command | What it does |
| --- | --- |
| `docker cp` | Copies files in or out of a container |
| `docker stats` | Live CPU, memory and network use |
| `docker top name` | The processes inside, as the host sees them |
| `docker port name` | The published port mapping |
| `docker diff name` | What changed in the writable layer |

</div>

<div style="break-inside: avoid">

```bash
docker cp payroll:/app/logs/app.log ./app.log     # out of the container
docker cp ./application.yml payroll:/app/         # into the container
```

</div>

**The side with the `name:` prefix is the container.** The other side is a path on our machine, and we need no image rebuild to move the file.

<div style="break-inside: avoid">

```bash
docker stats --no-stream
```

Output, with the `BLOCK I/O` and `PIDS` columns left out:

```text
CONTAINER ID   NAME      CPU %   MEM USAGE / LIMIT   MEM %   NET I/O
a3f1c82b9e04   payroll   2.14%   612MiB / 2GiB       29.9%   1.2MB / 800kB
7d20e4b6c115   db        0.30%   118MiB / 2GiB       5.77%   800kB / 1.2MB
```

</div>

**`MEM USAGE / LIMIT` is where a memory problem shows first.** A Java process that stays at the limit and a restart count that keeps rising are two signs of the same problem.

<div style="break-inside: avoid">

## 11. Network commands

A **Docker network** is a private network that lets containers talk to each other. These commands list, create and change networks.

For example, the payroll service connects to the host name `db`, which works only when both share a network that we created.

**Why we need it.** Containers must find each other by name.

| Command | What it does |
| --- | --- |
| `docker network ls` | Lists networks |
| `docker network create name` | Creates a user-defined bridge network |
| `docker network inspect name` | Shows which containers are attached |
| `docker network connect net name` | Attaches a running container |
| `docker network disconnect net name` | Detaches it |
| `docker network rm name` | Deletes it |

</div>

A user-defined network is one that we create. A bridge is the usual network type for containers on one machine.

<div style="break-inside: avoid">

```bash
docker network ls
```

Output:

```text
NETWORK ID     NAME              DRIVER    SCOPE
b2c8f1a04e73   bridge            bridge    local
4f1a9c82b0de   host              host      local
9e0b3d71f5a2   none              null      local
c7d2e8a10b94   payroll_default   bridge    local
```

</div>

The first three networks come with Docker and cannot be removed. Compose made `payroll_default` for its project.

**Name resolution works on user-defined networks only.** Name resolution means turning a container name into its address. On the default `bridge` network, containers reach each other by address and not by name, so we create our own network.

<div style="break-inside: avoid">

## 12. Volume commands

A **volume** is storage that Docker manages outside the container. These commands list, create, inspect and delete volumes.

For example, we replace the database container, and the `pgdata` volume keeps the rows.

**Why we need it.** Data must stay when a container is deleted.

| Command | What it does |
| --- | --- |
| `docker volume ls` | Lists volumes |
| `docker volume create name` | Creates one |
| `docker volume inspect name` | Shows where it is on the host |
| `docker volume rm name` | Deletes it and its data |
| `docker volume prune` | Deletes unused anonymous volumes. `-a` adds the named ones |

</div>

An anonymous volume is one that was created without a name. To prune means to delete what is not in use.

<div style="break-inside: avoid">

**Docker has no backup command for a volume.** We start a temporary container that mounts both the volume and a host directory, and it puts the files into one archive. We stop the database first, because files copied while it writes can give a broken backup.

```bash
docker run --rm \
  -v pgdata:/data \
  -v $(pwd):/backup \
  alpine tar czf /backup/pgdata.tar.gz -C /data .
```

</div>

**`docker volume prune -a` deletes data permanently.** A volume that no container uses may still hold the database of a stack that we removed with `docker compose down` an hour ago. Without `-a`, only anonymous volumes are deleted, but those can hold data too.

<div style="break-inside: avoid">

## 13. Cleaning up

**Cleaning up** means deleting Docker objects that we no longer need, so that the disk space is free again.

For example, a laptop runs out of disk space after many weeks of builds.

**Why we need it.** Docker does not remove stopped containers, unused images or volumes on its own.

The builder can trim old build cache by itself, but the rest stays until we remove it.

```bash
docker system df
```

Output:

```text
TYPE            TOTAL   ACTIVE   SIZE      RECLAIMABLE
Images          24      3        8.1GB     6.4GB (79%)
Containers      11      2        142MB     138MB (97%)
Local Volumes   7       2        3.2GB     2.1GB (65%)
Build Cache     186     0        4.7GB     4.7GB
```

</div>

`RECLAIMABLE` is the space that a cleanup can free.

<div style="break-inside: avoid">

| Command | What it removes |
| --- | --- |
| `docker container prune` | Stopped containers |
| `docker image prune` | Dangling images, the `<none>` ones |
| `docker image prune -a` | Every image no container uses |
| `docker volume prune` | Unused anonymous volumes |
| `docker builder prune` | The build cache |
| `docker system prune` | Stopped containers, unused networks, dangling images and unused build cache |
| <code style="white-space: nowrap">docker system prune -a --volumes</code> | Also every unused image and unused anonymous volumes |

</div>

**The `-a` flag makes a prune much wider.** For images, it removes everything that no container uses, including base images that our builds need. For volumes, `docker volume prune -a` also removes named ones, such as the one with local test data. `docker system prune` never removes named volumes.

<div style="break-inside: avoid">

## 14. Compose commands

**Docker Compose** is the Docker tool that runs several containers from one file. Its commands act on the whole project and not on one container.

For example, one command starts the payroll service and its database together, and another removes both.

**Why we need it.** An application often has several parts.

| Command | What it does |
| --- | --- |
| `docker compose up -d` | Creates and starts everything. `--build` rebuilds first |
| `docker compose down` | Removes the containers and the network. `-v` the volumes too |
| `docker compose ps` | The project's containers |
| `docker compose logs -f payroll` | One service's output |
| `docker compose exec payroll sh` | A shell in a running service |
| `docker compose restart payroll` | Restarts one service |
| `docker compose config` | Prints the file with variables resolved |

</div>

A service is the definition of one kind of container in the Compose file.

**`docker compose config` answers most questions about settings.** It shows the merged result of the base file, the override file and the `.env` values, which is the file that Compose really runs. An override file holds local changes to the base file.

<div style="break-inside: avoid">

**`exec` needs a running service, but `run` does not.** `docker compose run` starts a temporary container from a service definition. This is how a database migration, which changes the table structure, or a test suite is run.

```bash
docker compose run --rm payroll ./mvnw flyway:migrate
```

</div>

**This command needs the right image.** The image must hold the source and the Maven wrapper `mvnw`, and have no fixed entrypoint. In a runtime image that starts with `java -jar app.jar`, the words after the service name only become arguments to the application.

<div style="break-inside: avoid">

## 15. Commands that get confused

Some pairs of **Docker commands** look alike but do different things. Interviewers often ask about these pairs.

For example, we want to restart yesterday's container, so we use `start` and not `run`.

**Why we need to know this.** The wrong command can delete data or create a second container.

| These two | Differ by |
| --- | --- |
| `docker stop` / `docker kill` | `stop` allows ten seconds, `kill` allows none |
| `docker rm` / `docker rmi` | Container against image |
| `docker run` / `docker start` | `run` makes a new container, `start` reuses one |
| `docker exec` / `docker attach` | A new process against the main one |
| `docker pull` / `docker build` | Fetches an image against making one |
| `docker ps` / `docker ps -a` | Running only against all |
| `docker system prune` / `docker system prune -a` | Dangling images only against every unused image |
| `docker images` / `docker ps` | Images against containers |

</div>

<div style="break-inside: avoid">

**The pair that wastes the most time is `run` and `start`.** A second `docker run` with the same `--name` fails because the name is already in use. Without a name, it makes a second container, and the first one still uses the port. So the error is about the port, but the cause is the command.

```bash
docker run -d --name payroll -p 8080:8080 payroll:1.4   # the first time
docker start payroll                                     # every time after
```

</div>

<div style="break-inside: avoid">

## The pieces together

| To do this | Use |
| --- | --- |
| Make an image | `docker build -t name:tag .` |
| Start a container | `docker run -d --name n -p 8080:8080 name:tag` |
| See what is running | `docker ps` |
| See what failed | `docker ps -a`, then `docker logs` |
| Look inside | `docker exec -it n sh` |
| Restart it | `docker restart n` |
| Stop and delete it | `docker stop n` then `docker rm n` |
| Move an image | `docker pull` and `docker push` |
| Answer a detail | `docker inspect --format` |
| Free disk space | `docker system df`, then a prune |
| Run the whole stack | `docker compose up -d` |

</div>

For example, when a service will not start, `docker ps -a` shows that it exited with 137. <code style="white-space: nowrap">docker inspect --format '{{.State.OOMKilled}}' payroll</code> says `true`, so it ran out of memory and did not crash for another reason.

`docker stats` shows that the database, which is still running, is at its memory limit too. So the fix is the memory limit in the Compose file, and not a change in the application.

**Four commands answer most questions.** They are `ps -a`, `logs`, `exec` and `inspect`, and they turn "it does not work" into a specific cause. For practice, we start a container that fails on purpose and find the reason with these four. The other commands can be looked up with `--help`.
