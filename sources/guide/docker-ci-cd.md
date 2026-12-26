# Docker in CI/CD

A **pipeline** is the automated list of steps that runs after a commit, which is one saved change in Git. We use it for CI/CD (Continuous Integration and Continuous Delivery or Deployment). Our pipeline turns a commit into a Docker image, checks that the image is good, and puts it in a place from which a server can pull it. The result must be repeatable, and we must be able to undo it.

<div style="break-inside: avoid">

## 1. Setting it up

**Setting up a pipeline** means giving it three things. A **runner** is the machine that runs the job, and it must be able to build images. A **registry** is a server that stores images. **Credentials**, such as a token or a password, let the pipeline log in to the registry.

For example, the payroll pipeline must log in to the registry before it can push an image.

**Why we need it.** A hosted runner is a fresh machine, so it cannot push anywhere until we set it up.

</div>

<div style="break-inside: avoid">

For the runner, we have a choice to make.

| Approach | How it works | Cost |
| --- | --- | --- |
| Mounted socket | The host's `/var/run/docker.sock` is given to the job | Fast. The job is root on the host |
| Docker-in-Docker | A privileged `dind` service beside the job | Isolated. Slower, and needs privileged mode |
| Managed builder | The platform runs BuildKit for us | Simplest. The usual choice on hosted CI |

</div>

The socket is the file through which programs talk to the Docker service on the machine. A job that can use it can control the whole host. Privileged mode gives a container almost full access to the host. BuildKit is the engine that Docker uses to build images.

<div style="break-inside: avoid">

**On GitHub Actions the setup is three steps.** The hosted runner already has Docker, so we do not need to mount a socket or run `dind`.

1. Start BuildKit on the runner.
2. Log in to the registry.
3. Build and push the image.

```yaml
- uses: docker/setup-buildx-action@v3

- uses: docker/login-action@v3
  with:
    registry: ghcr.io
    username: ${{ github.actor }}
    password: ${{ secrets.GITHUB_TOKEN }}

- uses: docker/build-push-action@v6
  with:
    push: true
    tags: ghcr.io/acme/payroll:${{ github.sha }}
```

</div>

**Prefer short-lived credentials.** The problem with a registry password that is stored as a secret is that it keeps working until somebody changes it. OIDC (OpenID Connect) lets the pipeline exchange its own identity for a token that lasts minutes, and cloud providers accept it.

<div style="break-inside: avoid">

The permission `id-token: write` allows the job to ask for that identity token. The `GITHUB_TOKEN` that we use for `ghcr.io`, the GitHub registry, already expires when the job ends, so it does not need OIDC.

```yaml
permissions:
  contents: read
  packages: write
  id-token: write
```

</div>

<div style="break-inside: avoid">

<figure>
<svg viewBox="0 0 700 190" width="94%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle" font-size="12">
  <defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#5b6067"/></marker></defs>
  <g fill="#2f7d4f"><rect x="20" y="30" width="110" height="44" rx="3"/><rect x="160" y="30" width="110" height="44" rx="3"/><rect x="300" y="30" width="110" height="44" rx="3"/><rect x="440" y="30" width="110" height="44" rx="3"/></g>
  <rect x="580" y="30" width="110" height="44" rx="3" fill="#1f3f5f"/>
  <rect x="300" y="135" width="390" height="38" rx="3" fill="#4a7db5"/>
  <g fill="#ffffff"><text x="75" y="49">Build</text><text x="215" y="49">Test</text><text x="355" y="49">Push</text><text x="495" y="49">Scan</text><text x="635" y="49">Deploy</text><text x="495" y="159">Registry</text><g font-size="10"><text x="75" y="65">buildx build</text><text x="215" y="65">--target test</text><text x="355" y="65">docker push</text><text x="495" y="65">trivy image</text><text x="635" y="65">by digest</text></g></g>
  <g stroke="#5b6067" fill="none" marker-end="url(#a)"><path d="M130 52H158"/><path d="M270 52H298"/><path d="M410 52H438"/><path d="M550 52H578"/><path d="M355 74V133"/><path d="M495 135V76"/><path d="M635 135V76"/></g>
  <g fill="#14181c" font-size="11"><text x="75" y="20">on push to main</text><text x="368" y="108" text-anchor="start">push</text><text x="508" y="108" text-anchor="start">pull</text><text x="648" y="108" text-anchor="start">pull</text></g>
</svg>
<figcaption>Rollback uses the same pull arrow to fetch an older digest. This is why the registry sits between the pipeline and the servers.</figcaption>
</figure>

</div>

<div style="break-inside: avoid">

## 2. Building images in CI

**Building an image in CI** means running in the pipeline the same `docker build` that we run on our own machine. A Dockerfile is the text file that tells Docker how to create the image.

For example, one payroll unit test fails, so the pipeline stops and no image is pushed.

**Why we need it.** The image must be built the same way every time, and only from tested code. There are two differences from our own machine that matter, which are the cache and the tests.

</div>

**The cache starts empty.** The cache is the saved result of earlier builds. A hosted runner is a fresh machine, so nothing is reused unless the pipeline arranges it. For this reason, we keep the [build cache](#6-build-caching) outside the runner.

<div style="break-inside: avoid">

**Tests belong in the build, and not after it.** A stage is one `FROM` block in a Dockerfile, and a multi-stage file has several of them. We can put the tests in their own stage, so a failing test fails the build.

```dockerfile
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /src
COPY pom.xml .
RUN mvn -B dependency:go-offline
COPY src ./src
RUN mvn -B package -DskipTests

FROM build AS test
RUN mvn -B verify

FROM eclipse-temurin:21-jre-alpine AS runtime
WORKDIR /app
COPY --from=build /src/target/payroll.jar app.jar
ENTRYPOINT ["java", "-jar", "app.jar"]
```

</div>

<div style="break-inside: avoid">

**The pipeline must ask for the test stage.** BuildKit builds only the stages that the target needs. The `runtime` stage copies nothing from the `test` stage, so a build of `runtime` skips the tests. Therefore the pipeline builds `test` first, and builds `runtime` only if that step passes.

```yaml
- name: Test
  uses: docker/build-push-action@v6
  with:
    target: test
    push: false

- name: Build
  uses: docker/build-push-action@v6
  with:
    target: runtime
    push: true
```

</div>

<div style="break-inside: avoid">

**Build for the architecture that will run the image.** The architecture is the kind of processor. A runner is usually `amd64`, but a developer on an M-series Mac uses `arm64`, so we state the platform and do not accept the default.

```yaml
platforms: linux/amd64,linux/arm64
```

</div>

To build an `arm64` image on an `amd64` runner, we also add the `docker/setup-qemu-action` step. QEMU is a program that imitates another processor, so this build is slower.

<div style="break-inside: avoid">

## 3. Image tagging strategy

A **tagging strategy** is the rule that decides which tags each build gets. A tag is the readable name of an image version, such as `payroll:1.4.2`.

For example, the payroll service fails in production, and the tag `sha-9f2c1ab` points us to the exact commit.

**Why we need it.** We must know which code is inside an image.

</div>

<div style="break-inside: avoid">

The main requirement is that every build produces a name that we do not reuse for other code. The other tags are there for convenience.

| Tag | Example | When |
| --- | --- | --- |
| Commit SHA (Secure Hash Algorithm) | `payroll:sha-9f2c1ab` | Every build, always |
| Semantic version | `payroll:1.4.2` | On a release tag |
| Moving minor | `payroll:1.4` | On a release tag, moves |
| Branch | `payroll:pr-482` | Pull request previews |
| `latest` | `payroll:latest` | Only from the default branch |

</div>

The commit SHA is the id of a commit. A semantic version has three numbers, which are major, minor and patch. A release tag is a tag in Git, such as `v1.4.2`, that marks a release. The default branch is usually `main`.

<div style="break-inside: avoid">

The metadata action creates these tags for us from the Git event.

```yaml
- uses: docker/metadata-action@v5
  id: meta
  with:
    images: ghcr.io/acme/payroll
    tags: |
      type=sha,prefix=sha-
      type=semver,pattern={{version}}
      type=semver,pattern={{major}}.{{minor}}
      type=ref,event=pr
      type=raw,value=latest,enable={{is_default_branch}}
```

</div>

**The action also adds `latest` on a release tag.** This is its default behaviour, in addition to the line for the default branch. If `latest` must come only from the default branch, we add `flavor: latest=false` to the settings.

**The SHA tag is the one that matters.** It names exactly one commit, so we can always find the code. However, a second build of the same commit can produce a different image under the same tag. Only the digest names exactly one image, so a deployment records the digest.

<div style="break-inside: avoid">

## 4. Pushing images to a registry

**Pushing an image** means uploading it from the runner to a registry.

For example, the payroll server pulls the image from the registry after the runner has been deleted.

**Why we need it.** The servers cannot see the disk of the runner. The labels in the step below are extra details, such as the commit, that are stored inside the image.

```yaml
- uses: docker/build-push-action@v6
  with:
    push: true
    tags: ${{ steps.meta.outputs.tags }}
    labels: ${{ steps.meta.outputs.labels }}
```

</div>

A layer is one saved part of an image. A push uploads only the layers that the registry does not already have. So a rebuild that changed one application layer uploads a few megabytes, and not the whole image.

<div style="break-inside: avoid">

**Capture the digest.** A digest is a fingerprint of the image content. People use tags to talk about an image, but the deployment should use the digest. The last step here only prints it in the log.

```yaml
- id: build
  uses: docker/build-push-action@v6
  with:
    push: true
    tags: ${{ steps.meta.outputs.tags }}

- run: echo "Deployed digest ${{ steps.build.outputs.digest }}"
```

</div>

<div style="break-inside: avoid">

We pick the registry that is closest to where the code and the servers already are.

| Registry | Fits |
| --- | --- |
| GitHub Container Registry | Code already on GitHub, token already there |
| Amazon ECR (Elastic Container Registry) | Deploying to ECS (Elastic Container Service) or EKS (Elastic Kubernetes Service) |
| Google Artifact Registry | Deploying to GKE (Google Kubernetes Engine) or Cloud Run |
| Harbor, Nexus | Self hosted, air-gapped, or strict retention rules |

</div>

ECS and EKS are Amazon services that run containers, and GKE and Cloud Run are the Google ones. Air-gapped means that the network has no connection to the internet. A retention rule says how long images are kept.

**A pipeline must not pull anonymously from Docker Hub.** Docker Hub limits the number of pulls for each network address, and a shared CI address reaches the limit quickly. So we log in, or we keep a copy of the base images in our private registry.

<div style="break-inside: avoid">

## 5. Automated image scanning

**Image scanning** means comparing what is installed in an image with a list of known vulnerabilities, which are security weaknesses. A scanner checks both the operating system packages in the base image and the application libraries inside the jar.

For example, a library inside the payroll jar has a critical weakness, and the scan stops the deployment.

**Why we need it.** Our image contains much code that we did not write.

```yaml
- uses: aquasecurity/trivy-action@v0.36.0
  with:
    image-ref: ghcr.io/acme/payroll@${{ steps.build.outputs.digest }}
    severity: HIGH,CRITICAL
    exit-code: '1'
    ignore-unfixed: true
```

</div>

**`exit-code: '1'` turns the report into a gate.** A gate is a rule that stops the pipeline. Without this setting, the scan prints what it found and the pipeline continues.

**`ignore-unfixed` keeps the gate usable.** We cannot act on a vulnerability that has no released fix. If it blocks every build, people will start to skip the scan.

**Scan after the push, against the pushed image.** We scan the digest that was pushed, so the result is about the image that will be deployed. The image is already in the registry at this point, and its tags point to it. So a failed scan must stop the deployment.

**Pin the scanner action to a safe version.** In 2026, attackers moved most version tags of this action to code that stole secrets. We use a release that has the `v` prefix, such as `v0.36.0`. Pinning the full commit sha is safer still, because a commit sha cannot be moved.

<div style="break-inside: avoid">

**A passed scan is only true for that day.** The image does not change, but the list of known vulnerabilities does. So we also scan the registry on a schedule, and we rebuild when the base image publishes a fix.

An SBOM (Software Bill of Materials) is a list of everything inside the image. With it, we can find in minutes which images contain a weak library.

```yaml
- uses: anchore/sbom-action@v0
  with:
    image: ghcr.io/acme/payroll@${{ steps.build.outputs.digest }}
```

</div>

<div style="break-inside: avoid">

## 6. Build caching

**Build caching** means saving the layers of one build so that the next build can reuse them. A cache backend is the place where those layers are saved.

For example, only one payroll class changes, so the Maven download is reused from the cache.

**Why we need it.** With an empty cache, every build downloads every dependency again. A dependency is a library that our code needs.

```yaml
- uses: docker/build-push-action@v6
  with:
    push: true
    tags: ${{ steps.meta.outputs.tags }}
    cache-from: type=gha
    cache-to: type=gha,mode=max
```

</div>

<div style="break-inside: avoid">

| Cache type | Stored in | Use when |
| --- | --- | --- |
| `type=gha` | The Actions cache | On GitHub Actions |
| `type=registry` | A tag in the registry | Any CI, and shared across runners |
| `type=inline` | The image itself | Simple, but only caches the final stage |
| `type=local` | A directory | A self-hosted runner with a persistent disk |

</div>

<div style="break-inside: avoid">

The registry cache is set with two lines. `cache-from` says where to read the cache, and `cache-to` says where to write it.

```yaml
cache-from: type=registry,ref=ghcr.io/acme/payroll:buildcache
cache-to: type=registry,ref=ghcr.io/acme/payroll:buildcache,mode=max
```

</div>

**`mode=max` caches every stage, and not just the last.** Without it, the build stage of a multi-stage file is not cached. That is the stage which downloads the Maven dependencies and takes the time.

**Layer ordering still matters more than any cache backend.** A Dockerfile that copies the source before it downloads the dependencies has very little worth caching. No cache setting can fix this, so we copy `pom.xml` and download the dependencies first.

<div style="break-inside: avoid">

## 7. Deploying images

**Deployment** means telling a system to run a specific image.

For example, the payroll server pulls the new image and replaces the old container.

**Why we need it.** A pushed image does nothing until a server runs it. A target is the system that runs the image. The target changes the command, but the idea stays the same.

| Target | The deploy step |
| --- | --- |
| A single server | `docker compose pull && docker compose up -d` |
| Kubernetes | `kubectl set image` or a manifest change |
| Amazon ECS | Register a new task definition and update the service |
| Cloud Run | `gcloud run deploy --image` |

</div>

Kubernetes is a system that runs containers on many machines, and a manifest is the file that describes what it must run. A task definition is the ECS description of a container.

<div style="break-inside: avoid">

On a single server with Docker Compose, the deploy step is two commands.

```bash
docker compose pull
docker compose up -d --no-build
```

</div>

**We add `--no-build` on purpose.** The deploy step must never build. If it does, the image that was tested is not the image that is running, and the pipeline no longer proves anything.

<div style="break-inside: avoid">

**Deploy the digest, and not the tag.** The digest in this example is shortened. A real `sha256` digest has 64 characters.

```bash
IMAGE=ghcr.io/acme/payroll@sha256:4a1c8f3b9e2d7c6a5b4f3e2d1c0b9a8f
kubectl set image deployment/payroll payroll=$IMAGE
```

</div>

**A digest cannot be moved.** Somebody can move a tag between the moment the pipeline reads it and the moment the server pulls it. Two servers that deploy the same digest are running the same image, and we can prove it.

<div style="break-inside: avoid">

## 8. Immutable deployments

In an **immutable deployment**, we build the image once and promote that exact image through every environment. Immutable means that something is not changed after it is created. To promote is to move it to the next environment.

For example, staging and production run the same payroll digest, and nothing is rebuilt on the way.

**Why we need it.** We want to release exactly what we tested.

```text
build  →  image@sha256:4a1c8f…  →  dev  →  staging  →  production
                                    (the same digest at each step)
```

</div>

An environment is one full setup of the system, such as staging, which is a copy of production that is used for testing.

**A build for each environment breaks the guarantee.** The staging build and the production build happen at different times and download their dependencies separately. So they are not the same software, and testing one says little about the other.

<div style="break-inside: avoid">

**Configuration stays out of the image.** Configuration means the settings that differ between environments. If one image cannot run in two environments without a rebuild, then a setting was written into the image.

```dockerfile
# wrong: this image can only ever run against staging
ENV SPRING_DATASOURCE_URL=jdbc:postgresql://staging-db:5432/payroll
ENV API_KEY=sk_live_9f2c1ab
```

</div>

**The second line is worse than the first.** A value set with `ENV` is stored in the image, so anyone who can pull the image can read it with `docker inspect`. Setting a different value when the container runs does not remove it from the image or the registry.

<div style="break-inside: avoid">

| In the image | Injected at run time |
| --- | --- |
| The application and its dependencies | Database URLs (Uniform Resource Locators) and hostnames |
| The JVM (Java Virtual Machine) and the base packages | Credentials and API (Application Programming Interface) keys |
| The entrypoint | Feature flags, log levels, profiles |

</div>

<div style="break-inside: avoid">

The JVM is the program that runs Java. The entrypoint is the command that starts the container. A feature flag turns a feature on or off without a new build, and a Spring profile selects a group of settings. We give these settings to the container when it starts.

```yaml
environment:
  SPRING_PROFILES_ACTIVE: production
  SPRING_DATASOURCE_URL: jdbc:postgresql://db.internal:5432/payroll
```

</div>

**Nothing in a running container should be edited.** A fix applied with `docker exec` survives a restart, but it is lost when the container is replaced, for example by the next deployment. We change the source, build a new image and deploy it.

<div style="break-inside: avoid">

## 9. Rollback using previous image versions

A **rollback** means going back to the version that ran before. With images, it means deploying the previous digest. There is nothing to rebuild, because the previous image still exists.

For example, a new payroll version returns errors, so we deploy the previous one again.

**Why we need it.** A bad release must be undone quickly. A revision is a saved version of a Kubernetes Deployment.

```bash
kubectl rollout undo deployment/payroll              # the previous revision
kubectl rollout undo deployment/payroll --to-revision=4
```

</div>

<div style="break-inside: avoid">

With Docker Compose, we set the old digest and start again. The Compose file must use `image: ${IMAGE}`. We need `export`, because without it Docker Compose cannot see the variable.

```bash
export IMAGE=ghcr.io/acme/payroll@sha256:2b8d41c7e9a0f3e5d7c9a1b3e5f7a9c1
docker compose pull && docker compose up -d
```

</div>

Three things have to be true before a rollback, and all three are easy to get wrong.

**The old image must still be in the registry.** A retention policy that deletes images older than seven days also deletes the image that we want to roll back to. So we keep every image that production has run, and we delete only branch and preview tags.

**The deployed digest must be recorded.** A request such as "Roll back to what was running yesterday" needs an exact answer, and neither `latest` nor a Git commit message gives it. So we write the digest into the deployment record.

**The database must still work with the old version.** Rolling back the application does not roll back a migration, which is a script that changes the database structure. So we add columns before the code uses them, and we drop old columns one release later.

**A rollback is faster than a fix.** A rollback restores the service in a minute. A new fix takes as long as a build, a test run and a deployment. So we roll back first and find the cause afterwards.

<div style="break-inside: avoid">

## 10. The pipeline together

A **workflow** is the GitHub Actions file that describes the whole pipeline. It combines the earlier pieces in one job, which is a group of steps that run on one runner.

For example, a commit reaches `main`, and this file tests, builds, pushes and scans the payroll image.

**Why we need it.** The steps must always run in the same order. The first part checks out the code and logs in.

```yaml
name: build
on:
  push:
    branches: [main]
    tags: ['v*']

permissions:
  contents: read
  packages: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: docker/setup-buildx-action@v3
      - uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
```

</div>

<div style="break-inside: avoid">

The next step creates the tags.

```yaml
      - uses: docker/metadata-action@v5
        id: meta
        with:
          images: ghcr.io/acme/payroll
          tags: |
            type=sha,prefix=sha-
            type=semver,pattern={{version}}
            type=raw,value=latest,enable={{is_default_branch}}
```

</div>

<div style="break-inside: avoid">

Then we run the two builds. The first one checks that the tests pass and publishes nothing. The second one creates the image that we release. Both read the cache, so after the first run the test build does not start with an empty cache.

```yaml
      - uses: docker/build-push-action@v6
        with:
          target: test
          push: false
          cache-from: type=gha

      - uses: docker/build-push-action@v6
        id: build
        with:
          target: runtime
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          cache-from: type=gha
          cache-to: type=gha,mode=max
```

</div>

<div style="break-inside: avoid">

The last step is the gate, which uses the digest that the push returned and not a tag.

```yaml
      - uses: aquasecurity/trivy-action@v0.36.0
        with:
          image-ref: ghcr.io/acme/payroll@${{ steps.build.outputs.digest }}
          severity: HIGH,CRITICAL
          exit-code: '1'
          ignore-unfixed: true
```

</div>

<div style="break-inside: avoid">

| Step | Why it is there |
| --- | --- |
| `setup-buildx` | BuildKit, which the cache backends need |
| `login` | Credentials, scoped to this run |
| `metadata` | Tags made from the branch, commit SHA and release tag |
| `build --target test` | Tests fail the build before an image exists |
| `build --target runtime` | The image that we release, pushed with its tags |
| `cache-from` / `cache-to` | The fix for an empty cache |
| `trivy` | The gate, against the pushed digest |

</div>

<div style="break-inside: avoid">

## The pieces together

| Piece | What it answers |
| --- | --- |
| Runner | Where the job runs |
| Registry | Where the image waits for the servers |
| Credentials | Who may push |
| Test stage | Whether the code may become an image |
| Tag | What people call a build |
| Digest | Which exact image is running |
| Scan | Whether the image has known weaknesses |
| Build cache | Why a fresh runner is not slow |
| Configuration | What differs between environments |
| Rollback | How we return to the previous version |

</div>

For example, a commit reaches `main`. The pipeline builds the test stage and it passes. It then builds the runtime stage, pushes it as `sha-9f2c1ab` and `latest`, and scans the pushed digest.

A separate deploy step, which is not in the workflow above, sets the Kubernetes image to that digest. Two days later the error rate rises. `kubectl rollout undo` restores the service in under a minute while we still look for the cause, and the deployment record confirms which digest is running again.

**We should name the digest everywhere we can.** Tags are for people and digests are for machines, and hard deployment questions are usually about which image was running. For practice, we take one project and write down how we would find the digest that is in production, and how we would roll it back.
