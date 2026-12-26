# Docker and Kubernetes

Docker runs a container on one machine. A container is a running copy of an image, and an image is a package of an application with everything it needs. A registry is a server that stores images. After our image reaches the registry, Kubernetes runs it and keeps many containers running across many machines.

<div style="break-inside: avoid">

## 1. Running Kubernetes locally

**Running Kubernetes locally** means having a Kubernetes cluster on our own computer. A cluster is a group of machines that Kubernetes manages, and each machine is called a node. `kubectl` is the command line tool that sends our requests to a cluster, so we need it too.

For example, we check on a laptop that the payroll service starts, before we change production.

**Why we need it.** We want to test how our application runs on Kubernetes before it reaches real servers.

</div>

<div style="break-inside: avoid">

| Cluster | Good for |
| --- | --- |
| Docker Desktop | Turned on in the settings of Docker Desktop. The quickest start |
| `kind` | Runs each node of the cluster as a container. Fast, and often used in CI (Continuous Integration) |
| `minikube` | Runs in a virtual machine or in a container. With a virtual machine it is more like a real node |

```bash
kind create cluster --name dev
kubectl cluster-info
kubectl get nodes
```

</div>

CI is the automated build and test that runs after each change. A virtual machine is a whole computer that runs inside another computer.

<div style="break-inside: avoid">

**Check the context before every destructive command.** A context is a saved choice of cluster, user and namespace, and a namespace is a named group of objects inside a cluster. `kubectl delete` does not ask for confirmation, so the selected context decides whether we delete from our local cluster or from production.

```bash
kubectl config get-contexts        # which clusters kubectl knows
kubectl config use-context kind-dev
```

</div>

<div style="break-inside: avoid">

**The first deployment needs no YAML (YAML Ain't Markup Language).** YAML is the text format in which we normally describe Kubernetes objects. These commands create a [Deployment](#4-deployments), which keeps our pod running, and a [Service](#5-kubernetes-services), which gives it a stable address. A [pod](#2-kubernetes-pods) is the unit that holds our container.

```bash
kubectl create deployment payroll --image=ghcr.io/acme/payroll:1.4
kubectl expose deployment payroll --port=8080
kubectl get pods
```

</div>

<div style="break-inside: avoid">

**The cluster may not see an image that we built locally.** A `kind` node has its own store of images, so an image in the Docker of our laptop is not there. We copy it into the cluster with one command. Forgetting this step is a very common problem for beginners.

```bash
kind load docker-image payroll:1.4 --name dev
```

</div>

The name that we load must be the same name that the pod asks for, so for the Deployment above we would load `ghcr.io/acme/payroll:1.4`. For `minikube` the command is `minikube image load`. Docker Desktop with its `kubeadm` option shares the images of Docker, but its `kind` option does not.

<div style="break-inside: avoid">

## 2. Kubernetes Pods

A **pod** is the smallest unit that Kubernetes creates and places on a node. It wraps our container. A pod usually holds one container, but it can hold several containers that must run together.

For example, a log shipper, which is a program that sends log files to a central place, runs beside the payroll container in one pod.

**Why we need it.** Some helper programs must run on the same machine as the application and share its network.

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: payroll
spec:
  containers:
    - name: payroll
      image: ghcr.io/acme/payroll:1.4
      ports:
        - containerPort: 8080
```

</div>

**Containers in one pod share a network namespace.** A network namespace is a private set of network addresses and ports. The containers can also share volumes, which are folders for data. So they reach each other on `localhost`, and two of them cannot both use port 8080.

<div style="break-inside: avoid">

| Pattern | What it is for |
| --- | --- |
| Sidecar | A second container beside the application, such as a log shipper |
| Init container | Runs to completion first, for a database migration or a wait |

</div>

**We do not deploy a bare pod.** A bare pod is a pod that no other object manages, so nothing creates it again if its node fails. In real systems, a Deployment creates the pods for us.

**Pods are temporary and their addresses change.** Data that a container writes to its own filesystem is lost when the pod is replaced, and even when only the container is restarted. For the same reason, no program should store the IP (Internet Protocol) address of a pod.

<div style="break-inside: avoid">

## 3. Images in Kubernetes

The **`image` field** of a pod names the image that Kubernetes runs. It takes the same kind of reference that `docker pull` takes, which is a registry, a name, and then a tag or a digest.

For example, the payroll pod asks for version `1.4` from the registry `ghcr.io`.

**Why we need it.** Kubernetes must know which exact image to run. A tag is a readable version name, and a digest is a fingerprint of the image content.

```yaml
image: ghcr.io/acme/payroll:1.4
image: ghcr.io/acme/payroll@sha256:4a1c8f3b9e2d7c6a5b4f3e2d1c0b9a8f
```

</div>

The digest in this example is shortened. A real `sha256` digest has 64 characters, and Kubernetes rejects a shorter one.

<div style="break-inside: avoid">

**The node pulls the image, and we do not.** To pull an image is to download it from a registry. This has two results. A private registry needs a password that is stored in the cluster, and an image that exists only on our laptop cannot be pulled by a node. We store the password in a [Secret](#7-secrets).

```bash
kubectl create secret docker-registry ghcr \
  --docker-server=ghcr.io \
  --docker-username=acme-ci \
  --docker-password=$TOKEN
```

</div>

<div style="break-inside: avoid">

The pod then names this Secret under `imagePullSecrets`. The Secret must be in the same namespace as the pod.

```yaml
spec:
  imagePullSecrets:
    - name: ghcr
  containers:
    - name: payroll
      image: ghcr.io/acme/payroll@sha256:4a1c8f3b9e2d…
```

</div>

**Deploy the digest.** Each node turns a tag into an image separately, at the moment when that node pulls. So if somebody moves the tag to a new image, two pods of one Deployment can run different code. A digest always names the same image, so this cannot happen.

<div style="break-inside: avoid">

## 4. Deployments

A **Deployment** is an object that states what should be running, such as the image and the number of copies.

For example, we ask for 3 payroll pods, one of them dies, and a new one is created.

**Why we need it.** We want the application to stay up when a pod or a node fails. Kubernetes creates the copies and keeps them running. It does this through a second object called a ReplicaSet, which keeps the requested number of pods alive.

</div>

<figure>
<svg viewBox="0 0 700 215" width="86%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle" font-size="12">
  <defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#5b6067"/></marker></defs>
  <rect x="280" y="8" width="140" height="32" rx="3" fill="#1f3f5f"/>
  <rect x="280" y="62" width="140" height="32" rx="3" fill="#4a7db5"/>
  <g fill="#2f7d4f"><rect x="190" y="124" width="90" height="34" rx="3"/><rect x="305" y="124" width="90" height="34" rx="3"/><rect x="420" y="124" width="90" height="34" rx="3"/></g>
  <rect x="280" y="178" width="140" height="32" rx="3" fill="#6b7280"/>
  <g fill="#ffffff"><text x="350" y="28">Deployment</text><text x="350" y="82">ReplicaSet</text><text x="350" y="198">Service</text><text x="235" y="140">Pod</text><text x="350" y="140">Pod</text><text x="465" y="140">Pod</text><g font-size="10"><text x="235" y="153">payroll:1.4</text><text x="350" y="153">payroll:1.4</text><text x="465" y="153">payroll:1.4</text></g></g>
  <g stroke="#5b6067" fill="none" marker-end="url(#a)"><path d="M350 40V60"/><path d="M350 94V109H235V122"/><path d="M350 94V122"/><path d="M350 94V109H465V122"/><path d="M350 178V169H235V160"/><path d="M350 178V160"/><path d="M350 178V169H465V160"/></g>
  <g fill="#14181c" font-size="11" text-anchor="start"><text x="432" y="28">replicas: 3</text><text x="432" y="198">selector: app=payroll</text></g>
</svg>
<figcaption>The Deployment owns a ReplicaSet, and the ReplicaSet owns the pods. The Service finds the same pods by label, not by address.</figcaption>
</figure>

<div style="break-inside: avoid">

A label is a name and value pair that we attach to an object, such as `app: payroll`. A selector is a rule that picks objects by their labels. The first part of the file sets the number of pods and the selector.

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: payroll
spec:
  replicas: 3
  selector:
    matchLabels:
      app: payroll
```

</div>

<div style="break-inside: avoid">

The rest of the file is the pod template, which is the description of each pod that the Deployment creates. It is the same pod as before, with labels added.

```yaml
  template:
    metadata:
      labels:
        app: payroll
    spec:
      containers:
        - name: payroll
          image: ghcr.io/acme/payroll:1.4
          ports:
            - containerPort: 8080
```

</div>

**The `selector` and the template labels must match.** They connect the Deployment to its pods. If they do not match, Kubernetes rejects the Deployment.

<div style="break-inside: avoid">

**A new image starts a rolling update.** A rolling update replaces the old pods with new pods in small steps, so the Service keeps serving requests. We can watch the update, and we can undo it.

```bash
kubectl set image deployment/payroll payroll=ghcr.io/acme/payroll:1.5
kubectl rollout status deployment/payroll
kubectl rollout undo deployment/payroll
```

</div>

**Two settings control the speed of an update.** `maxSurge` is how many extra pods are allowed, and `maxUnavailable` is how many pods may be missing. Both are 25% by default. For 3 pods, that allows 1 extra pod and no missing pod, because `maxSurge` is rounded up and `maxUnavailable` is rounded down.

<div style="break-inside: avoid">

## 5. Kubernetes Services

A **Service** is a stable name and address in front of a group of pods. It sends each request to one of the pods that is ready.

For example, the order service calls `payroll:8080` while the payroll pods are being replaced.

**Why we need it.** Pods are replaced often and their addresses change, so callers need one address that stays the same.

```yaml
apiVersion: v1
kind: Service
metadata:
  name: payroll
spec:
  selector:
    app: payroll
  ports:
    - port: 8080
      targetPort: 8080
```

</div>

A pod in the same namespace reaches this Service at `payroll:8080`. A pod in another namespace uses `payroll.default:8080`, or the full name `payroll.default.svc.cluster.local`. This is the same idea as a service name in Docker Compose, but for a whole cluster.

<div style="break-inside: avoid">

```bash
kubectl get svc payroll
```

Output:

```text
NAME      TYPE        CLUSTER-IP     EXTERNAL-IP   PORT(S)    AGE
payroll   ClusterIP   10.96.184.22   <none>        8080/TCP   3m
```

</div>

The `CLUSTER-IP` address belongs to the Service and does not change while the Service exists. This stable address is the reason to use a Service.

<div style="break-inside: avoid">

| Type | What it does |
| --- | --- |
| `ClusterIP` | Reachable only inside the cluster. This is the default |
| `NodePort` | Also opens a port on every node |
| `LoadBalancer` | Asks the cloud provider for a load balancer |

</div>

A load balancer is a server that receives traffic from outside and shares it between machines.

**`port` is the port of the Service, and `targetPort` is the port of the container.** They often have the same number, so the difference is easy to miss until the two numbers are not equal.

<div style="break-inside: avoid">

**A Service finds pods by label, and not by Deployment.** Only the matching labels connect the two objects. So a spelling mistake in the selector gives us a Service with no endpoints and no error message. An endpoint is the address of a pod that the Service sends requests to.

```bash
kubectl get endpoints payroll     # empty: no ready pod matches the selector
```

</div>

Recent versions of Kubernetes, from 1.33, print a warning for this command because the Endpoints API (Application Programming Interface) is deprecated, which means that it should not be used in new work. The newer command is `kubectl get endpointslices -l kubernetes.io/service-name=payroll`.

<div style="break-inside: avoid">

## 6. ConfigMaps

A **ConfigMap** is an object that holds configuration that is not secret. It is a list of names and values that our pods can read.

For example, the payroll image runs with `LOG_LEVEL: INFO` in production.

**Why we need it.** We want to use the same image in every environment and change only the settings. Because the file holds no secret, it can be saved in Git with our other YAML files.

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: payroll-config
data:
  SPRING_PROFILES_ACTIVE: production
  LOG_LEVEL: INFO
```

</div>

<div style="break-inside: avoid">

There are two ways to give a ConfigMap to a pod, and they behave differently after a change. The first way creates environment variables, which are named values that a program reads from its surroundings.

```yaml
envFrom:
  - configMapRef:
      name: payroll-config
```

</div>

<div style="break-inside: avoid">

The second way mounts the ConfigMap as files, so each name becomes one file in a folder.

```yaml
spec:
  containers:
    - name: payroll
      volumeMounts:
        - name: config
          mountPath: /app/config
  volumes:
    - name: config
      configMap:
        name: payroll-config
```

</div>

**Environment variables do not change until the pods restart.** The values are read when the container starts. Mounted files are updated after a short delay, except for a file that is mounted with `subPath`. However, the application notices the change only if it reads the file again.

<div style="break-inside: avoid">

**We restart the pods to apply a changed ConfigMap.** This command replaces the pods of a Deployment one step at a time, so the new pods read the new values.

```bash
kubectl rollout restart deployment/payroll
```

</div>

<div style="break-inside: avoid">

## 7. Secrets

A **Secret** is an object that holds private values, such as passwords and tokens. It looks like a ConfigMap, but the cluster lets us protect it separately.

For example, the payroll pod reads the database password from the Secret `payroll-secrets`.

**Why we need it.** A password must not be written into the image or into normal configuration.

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: payroll-secrets
type: Opaque
stringData:
  SPRING_DATASOURCE_PASSWORD: s3cr3t
```

</div>

<div style="break-inside: avoid">

The pod can then load every value of the Secret as an environment variable.

```yaml
envFrom:
  - secretRef:
      name: payroll-secrets
```

</div>

**A Secret is only base64, and base64 is not encryption.** Base64 is a way to write bytes as text, and anyone can reverse it. So a person who can read the Secret can read the password with one command. Interviewers often ask about this.

<div style="break-inside: avoid">

```bash
kubectl get secret payroll-secrets -o jsonpath='{.data.SPRING_DATASOURCE_PASSWORD}' |
base64 -d
```

</div>

<div style="break-inside: avoid">

The safety of a Secret comes from the measures around it.

| Measure | What it gives |
| --- | --- |
| Encryption at rest | The value is stored encrypted in etcd. It must be turned on |
| RBAC (Role Based Access Control) | Only some accounts can read Secrets |
| External store | Vault or AWS (Amazon Web Services) Secrets Manager holds the real value. The Secrets Store CSI (Container Storage Interface) Driver can bring it into the pod |

</div>

etcd is the database where the cluster keeps its objects, and RBAC is the set of rules that says who may do what. A person who may create pods in a namespace can also read its Secrets, by starting a pod that uses them.

**Never commit a Secret file to Git.** The usual answers are to encrypt the file before we commit it, for example with Sealed Secrets, or to use an operator, which is a program inside the cluster that fetches the value from an external store.

<div style="break-inside: avoid">

## 8. Resource requests and limits

**Resource requests and limits** say how much CPU (Central Processing Unit) and memory a container gets. A request is the amount that Kubernetes reserves for a container. A limit is the most that the container is allowed to use.

For example, the payroll container asks for 512 MiB (mebibytes) of memory and may never use more than 1 GiB (gibibyte).

**Why we need it.** One container must not take all the CPU and memory of a node.

```yaml
resources:
  requests:
    cpu: "250m"
    memory: "512Mi"
  limits:
    cpu: "1"
    memory: "1Gi"
```

</div>

**Requests are for scheduling, and limits are for enforcement.** The scheduler, which is the part of Kubernetes that picks a node for each pod, uses the request. The Linux kernel stops the container from going over the limit. `250m` means a quarter of one CPU.

<div style="break-inside: avoid">

The two limits behave differently, and this is important to remember.

| Over the limit | What happens |
| --- | --- |
| CPU | The container is throttled, which means that it is slowed down |
| Memory | The container is killed with `OOMKilled`, exit code 137 |

</div>

OOM means out of memory. An exit code is the number that a process returns when it ends.

**For a JVM (Java Virtual Machine) service, set the memory request equal to the memory limit.** The example above uses two values to show both fields. A pod that reserves 512 MiB and then grows to 1 GiB can be killed when its node runs short of memory.

<div style="break-inside: avoid">

**Give the heap more of the memory.** The heap is the memory where Java keeps objects. A modern JVM sees the limit of the container and not the memory of the node, but by default it gives the heap only a quarter of it.

```yaml
env:
  - name: JAVA_TOOL_OPTIONS
    value: "-XX:MaxRAMPercentage=75"
```

</div>

With a 1 GiB limit, the default heap is 256 MiB, and this setting makes it 768 MiB. Without it, we can get an `OutOfMemoryError` even though most of the memory of the container is unused.

<div style="break-inside: avoid">

## 9. Liveness and readiness probes

A **probe** is a check that Kubernetes runs again and again against a container. A readiness probe asks whether the container can take requests, and a liveness probe asks whether it must be restarted.

For example, the payroll service is still starting, so it receives no requests yet.

**Why we need it.** A running process is not always a working one, so Kubernetes asks the application directly.

</div>

<div style="break-inside: avoid">

| Probe | Question | Failing means |
| --- | --- | --- |
| Readiness | Can it serve traffic now? | Taken out of the Service |
| Liveness | Is it still working at all? | The container is restarted |
| Startup | Has it finished starting? | The other probes wait |

If the startup probe fails too many times, the container is restarted. Mixing up readiness and liveness is one of the few configuration mistakes that can stop a whole service.

```yaml
readinessProbe:
  httpGet:
    path: /actuator/health/readiness
    port: 8080
  periodSeconds: 5

livenessProbe:
  httpGet:
    path: /actuator/health/liveness
    port: 8080
  periodSeconds: 10

startupProbe:
  httpGet:
    path: /actuator/health/liveness
    port: 8080
  failureThreshold: 30
  periodSeconds: 5
```

</div>

These paths come from Spring Boot Actuator, which is the part of Spring Boot that reports the health of an application.

**A liveness probe must not check other systems.** If it queries the database, a slow database makes every pod restart, and the whole service stops. Liveness should check only the process itself.

**Readiness may check other systems, but we must ask for it.** By default, the readiness group of Spring Boot does not check the database. We add it with `management.endpoint.health.group.readiness.include=readinessState,db`. We do this with care, because a database that is down then removes every pod from the Service.

**A slow start needs a `startupProbe`, and not a longer liveness period.** With the liveness values above, three failures are enough for a restart, so a service that takes 40 seconds to start is restarted again and again. The startup probe allows 30 tries, 5 seconds apart, which is 150 seconds.

<div style="break-inside: avoid">

## 10. Container restart behavior

The **restart policy** says what Kubernetes does when a container exits.

For example, the payroll process stops because of an error at night, and Kubernetes starts it again.

**Why we need it.** A crashed process should come back without help from a person. A pod that a Deployment created has `restartPolicy: Always`, so the container is started again on the same node, whatever the exit code.

</div>

**The delay before each restart grows.** It starts at 10 seconds and doubles up to a maximum of 5 minutes. It goes back to the start after the container has run without problems for 10 minutes.

<div style="break-inside: avoid">

```bash
kubectl get pods
```

Output:

```text
NAME                       READY   STATUS             RESTARTS      AGE
payroll-7d4b9c8f5d-x2plq   1/1     Running            0             4h
payroll-7d4b9c8f5d-m9kzt   0/1     CrashLoopBackOff   7 (2m ago)    22m
```

</div>

**Watch the `RESTARTS` number.** A pod can show `Running` while its restart count keeps going up. It is failing and recovering many times, and an alert that looks only at the pod status does not catch this.

**Restarting the container is not the same as moving the pod.** The pod stays on the same node with the same name, and only the process inside is started again. When we delete the pod, the Deployment creates a new one, which can be placed on another node.

<div style="break-inside: avoid">

## 11. ImagePullPolicy

**`imagePullPolicy`** is the field that says when the node asks the registry for the image.

For example, we push a new payroll image under the old tag `1.4`, and the node still runs its old copy.

**Why we need it.** A node keeps a copy of each image that it has pulled, so we must say whether that copy is good enough.

| Value | Behavior |
| --- | --- |
| `Always` | Asks the registry every time a container starts, and downloads only if the image changed |
| `IfNotPresent` | Uses the copy on the node if there is one |
| `Never` | Uses only a local image and never pulls |

</div>

<div style="break-inside: avoid">

**The default depends on the tag.** An image with the `:latest` tag, or with no tag, defaults to `Always`. Other tags and digests default to `IfNotPresent`. For this reason, a new image pushed under the same version tag may never appear on a node that already has that tag.

```yaml
image: ghcr.io/acme/payroll:1.4
imagePullPolicy: Always
```

</div>

**A digest removes this problem.** A digest names one exact image, so a copy on the node with that digest is always the correct one. `Never` is for local clusters where we copied the image in with <code style="white-space: nowrap">kind load docker-image</code>.

<div style="break-inside: avoid">

## 12. ImagePullBackOff

**`ImagePullBackOff`** is the status of a pod whose image the node could not pull. The first failure shows as `ErrImagePull`, and the status changes to `ImagePullBackOff` while the node waits longer between tries.

For example, we type the tag `1.44` instead of `1.4`.

**Why we need it.** This status tells us that the container never started, so we look at the image and the registry.

```bash
kubectl describe pod payroll-7d4b9c8f5d-m9kzt
```

</div>

<div style="break-inside: avoid">

The `Events` part at the bottom of the output names the cause. An event is a short record of something that happened to the object.

| Cause | What it looks like |
| --- | --- |
| Wrong name or tag | `manifest unknown`, or `not found` |
| Private registry, no credentials | `unauthorized`, `authentication required` |
| Missing `imagePullSecrets` | The same, although the image pulls fine on our laptop |
| Docker Hub rate limit | `toomanyrequests` |
| Local-only image | `not found`, or `pull access denied`, for an image that exists on the laptop |
| Wrong architecture | `no match for platform` |

</div>

A rate limit is a cap on the number of pulls in a period of time. The architecture is the kind of processor, such as `amd64` or `arm64`.

<div style="break-inside: avoid">

**Check in this order.**

1. We read the events.
2. We confirm that `docker pull` accepts the same image reference.
3. We confirm that the pull Secret exists in the same namespace as the pod.

</div>

<div style="break-inside: avoid">

## 13. CrashLoopBackOff

**`CrashLoopBackOff`** is the status of a pod whose container starts, exits, and is started again many times. The "backoff" in the name is the growing delay between the restarts.

For example, the payroll service starts with a wrong database password and exits.

**Why we need it.** This status tells us that the image was pulled, so the problem is in what happens after the start.

</div>

<div style="break-inside: avoid">

**The reason is usually in the output of the application.** Kubernetes is working correctly, but our process keeps exiting. So we read its logs.

```bash
kubectl logs payroll-7d4b9c8f5d-m9kzt --previous
```

</div>

**`--previous` is the important flag.** The current container may have only just started, so the logs that explain the failure belong to the container before it.

<div style="break-inside: avoid">

| Cause | How it shows |
| --- | --- |
| Missing configuration | An exception at startup in the logs |
| Wrong database URL (Uniform Resource Locator) or password | A connection failure, then exit |
| Out of memory | `OOMKilled` in `describe`, exit code 137 |
| Liveness probe too strict | Restarts at regular times, and the logs look healthy |
| The command exits normally | Exit code 0, and nothing wrong in the logs |

```bash
kubectl describe pod payroll-7d4b9c8f5d-m9kzt | grep -A5 'Last State'
```

</div>

**Exit code 0 usually means that the program finished normally.** Often the command does one task and stops, but a Deployment expects a process that keeps running. A task that should finish belongs in a Job, which is an object that runs a pod until the task is done.

<div style="break-inside: avoid">

**We can look inside the image when the container does not stay up.** We start a separate pod from the same image, with a command that only waits, and then we open a shell in it with `exec`.

```bash
kubectl run debug --image=ghcr.io/acme/payroll:1.4 \
  --command -- sleep 3600
kubectl exec -it debug -- sh
```

</div>

This pod does not get the environment variables, Secrets or `imagePullSecrets` of the Deployment, so for a private image we must add them. The image must also contain `sleep` and `sh`.

<div style="break-inside: avoid">

## The pieces together

| Object | What it answers |
| --- | --- |
| Pod | What actually runs |
| Deployment | How many pods, and which image |
| ReplicaSet | The set of pods for one version of the Deployment |
| Service | The stable name in front of the pods |
| ConfigMap | Configuration that is not secret |
| Secret | Configuration that is secret, with protection around it |
| Requests | What the scheduler reserves |
| Limits | What the kernel enforces |
| Readiness | Whether traffic is sent |
| Liveness | Whether the container is restarted |
| `imagePullPolicy` | Whether the node asks the registry again |

</div>

For example, in a release, the pipeline pushes `payroll@sha256:4a1c8f…`, and `kubectl set image` puts that digest on the Deployment. A new ReplicaSet is created, a new pod starts, and the Service sends it no requests until the readiness probe passes.

If the node cannot pull the image, the status reads `ImagePullBackOff` and `describe` gives the reason. If the container starts and exits, the status reads `CrashLoopBackOff` and `logs --previous` shows the error. If all goes well, the old pods are removed step by step and the rollout finishes.

**Which command to use.** For problems before the container starts, we use `kubectl describe pod`. For problems after it starts, we use `kubectl logs --previous`. Knowing which of the two to use solves most cases.
