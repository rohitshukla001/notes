# Kubernetes

Docker gets one container running on one machine. Kubernetes runs many containers across many machines and keeps them running.

<div style="break-inside: avoid">

## 1. What Kubernetes is

**Kubernetes** is a platform that automates the deployment, scaling, and management of containerized applications across multiple machines. A containerized application is one that runs inside containers.

For example, we ask for three copies of the payroll service, and Kubernetes keeps three copies running.

**Why we need it.** Nobody can watch every machine all day.

```text
Desired state  →  "three copies of payroll:1.4 should be running"
Actual state   →  what is running right now
Kubernetes     →  closes the gap, forever
```

</div>

**The important word is automates.** We do not tell Kubernetes to start a container. We tell it what should be true, and it works until reality matches. What should be true is called the desired state, and what is running now is called the actual state.

**A lost node is repaired without a person.** A node is one machine in Kubernetes. If a node dies and two copies are left, a [controller](#9-controller-manager), which is a part that watches and corrects, starts a third copy on another node. By default it waits about five minutes first. This kind of loop runs for every object, all the time.

**It is written K8s.** The eight letters between K and s are replaced by the number 8. Kubernetes is not a container runtime, because it does not build or run containers itself. It is also not a platform that we can use without learning it, and this is why managed services exist on top of it.

<div style="break-inside: avoid">

## 2. Why Kubernetes

We use Kubernetes to automatically deploy, scale, manage, and recover containerized applications across multiple machines.

For example, a machine fails at night, and the payroll containers on it must start somewhere else.

**Why we need it.** New problems appear as soon as one machine is not enough.

| Problem | What Kubernetes does |
| --- | --- |
| A machine dies | Reschedules its containers onto healthy machines |
| A process crashes | Restarts it, with a growing delay between attempts |
| Traffic doubles | Adds copies and removes them later, if an autoscaler is set up |
| A release goes out, or goes wrong | Replaces pods gradually, and rolls back when we ask |
| Containers must find each other | Gives each service a stable name and load balancing |
| Machines have different free space | Places containers on nodes by what they request |
| Configuration differs per environment | Injects it at start, from ConfigMaps and Secrets |

</div>

A [pod](#15-what-a-pod-is) is the unit that Kubernetes runs, and it holds one or more containers. An autoscaler is a part that changes the number of copies from measured load. Load balancing spreads requests over the copies. A ConfigMap holds settings, and a Secret holds passwords and keys.

**Kubernetes automates operations.** Every row in the table can also be done by a person, but Kubernetes does it without one.

**It is not always worth it.** One service on one machine is better served by Docker Compose. Kubernetes has a real cost, because we must run or pay for a [control plane](#4-kubernetes-architecture), maintain YAML (YAML Ain't Markup Language) files and learn a large system. It is worth the cost when there are several services, more than one machine, and a need to stay up without a person watching.

<div style="break-inside: avoid">

## 3. Kubernetes against Docker

**Docker** is used to build and run containers, while **Kubernetes** is used to orchestrate and manage containerized applications across a cluster. To orchestrate is to coordinate many containers, and a cluster is a group of machines.

For example, for a Java application, Docker builds an image, runs it as a container, and stops there.

**Why we need it.** Interviewers often ask how the two differ.

```text
Java Application
      ↓
Docker Image
      ↓
Docker Container
      ↓
Application runs
```

</div>

<div style="break-inside: avoid">

Docker answers the question "How do we package and run our application in a container?" Kubernetes starts where Docker stops.

```text
             Kubernetes
          /      |       \
       Node     Node     Node
        ↓        ↓        ↓
   Container  Container  Container
```

</div>

Kubernetes answers the question "How do we manage hundreds of containers across multiple machines?" The two are not competitors, and people often compare the wrong two things.

<div style="break-inside: avoid">

| Compared fairly | Docker | Kubernetes |
| --- | --- | --- |
| Builds and runs containers | Both | Runs them through a runtime, builds nothing |
| Scope | One machine | A group of machines |
| Restart | A policy on one container | Restart, replace, reschedule |
| Scaling | More containers on this host | More pods on any host with room |
| Multi-container app | Compose, on one host | Manifests, across the cluster |

</div>

A manifest is a file that describes what Kubernetes must run.

**Docker produces the image, and Kubernetes runs it.** They meet at the registry, which is the server that stores images. Both use the same image format, so nothing in a Dockerfile changes when a service moves to Kubernetes.

<div style="break-inside: avoid">

## 4. Kubernetes architecture

The **Kubernetes architecture** is a cluster with two kinds of machine. The control plane decides what should happen, and the worker nodes make it happen.

For example, a new pod stays in `Pending`, so we look at the control plane part that [places pods](#8-scheduler).

**Why we need it.** When something fails, we must know which part to check.

<figure>
<svg viewBox="0 0 700 240" width="94%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle" font-size="12">
  <defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#5b6067"/></marker></defs>
  <g fill="#f7f8f9" stroke="#9ca3af" stroke-dasharray="4 3"><rect x="160" y="22" width="220" height="196" rx="4"/><rect x="450" y="22" width="220" height="196" rx="4"/></g>
  <rect x="20" y="110" width="80" height="34" rx="3" fill="#6b7280"/>
  <rect x="175" y="36" width="190" height="34" rx="3" fill="#1f3f5f"/>
  <g fill="#4a7db5"><rect x="175" y="80" width="190" height="34" rx="3"/><rect x="175" y="124" width="190" height="34" rx="3"/><rect x="465" y="124" width="190" height="34" rx="3"/></g>
  <rect x="175" y="168" width="190" height="34" rx="3" fill="#6b7280"/>
  <g fill="#2f7d4f"><rect x="465" y="36" width="190" height="34" rx="3"/><rect x="465" y="80" width="190" height="34" rx="3"/><rect x="465" y="168" width="56" height="34" rx="3"/><rect x="532" y="168" width="56" height="34" rx="3"/><rect x="599" y="168" width="56" height="34" rx="3"/></g>
  <g fill="#ffffff"><text x="60" y="131">kubectl</text><text x="270" y="57">API server</text><text x="270" y="101">Scheduler</text><text x="270" y="145">Controller manager</text><text x="270" y="189">etcd</text><text x="560" y="57">kubelet</text><text x="560" y="101">kube-proxy</text><text x="560" y="145">Container runtime</text><text x="493" y="189">Pod</text><text x="560" y="189">Pod</text><text x="627" y="189">Pod</text></g>
  <g stroke="#5b6067" fill="none"><path d="M100 127H135V53H173" marker-end="url(#a)"/><path d="M367 53H463" marker-start="url(#a)" marker-end="url(#a)"/></g>
  <g fill="#14181c" font-size="11"><text x="270" y="14">Control plane</text><text x="560" y="14">Worker node</text><text x="560" y="234" fill="#5b6067">one of many worker nodes</text></g>
</svg>
<figcaption>The control plane parts share information only through the API server, and only the API server reads or writes etcd.</figcaption>
</figure>

</div>

`kubectl` is the command line tool that we use to talk to the cluster. The [kubelet](#11-kubelet) is the agent on each node, and [etcd](#10-etcd) is the database of the cluster.

**The API (Application Programming Interface) server is the only way in.** `kubectl`, the kubelet and every controller send their requests to it. The API server also calls the kubelet, for example to read logs. The other parts do not call each other, so any of them can restart without the others noticing.

<div style="break-inside: avoid">

## 5. Control plane against worker node

The **control plane** is the set of parts that manage the cluster. A **worker node** is a machine that runs our application pods.

For example, the control plane stops, but the payroll pods on the worker nodes keep serving requests.

**Why we need it.** The two fail in different ways, so we react differently.

| Control plane | Worker node |
| --- | --- |
| Decides what should run and where | Runs it |
| API server, scheduler, controllers, etcd | kubelet, kube-proxy, container runtime |
| Holds all cluster state | Holds no state worth keeping |
| Usually 3 machines, for quorum | As many as the workload needs |
| Managed for us on EKS (Elastic Kubernetes Service), GKE (Google Kubernetes Engine) and AKS (Azure Kubernetes Service) | Ours to size and pay for |

</div>

Quorum means a majority of the members, which must agree before a change is saved. The workload is everything that our applications run. EKS, GKE and AKS are the managed Kubernetes services of Amazon, Google and Microsoft.

**Losing the control plane does not stop the workload.** Pods that are already running keep running and keep serving traffic, and the kubelet still restarts a crashed container. What stops is change. There is no scheduling, no rollout and no replacement of a lost pod, and `kubectl` cannot connect.

**Control plane machines usually run no application workload.** On a managed cluster we cannot put anything there at all. On a cluster that we manage ourselves, a taint keeps application pods off. A taint is a mark on a node that pushes pods away, so a busy service cannot take resources from the scheduler.

<div style="break-inside: avoid">

## 6. The Kubernetes cluster

A **Kubernetes cluster** is a group of machines that Kubernetes manages together to run containerized applications. The machines are the control plane and its worker nodes.

For example, we apply one payroll file, and Kubernetes picks the machines for us.

**Why we need it.** We want to deploy to the whole group as if it were one machine.

</div>

**Control plane machines come in odd numbers.** etcd elects a leader by majority, so three machines can lose one and five can lose two. Two machines cannot lose any, because one failure leaves no majority. So a pair is worse for availability than a single machine.

<div style="break-inside: avoid">

The cluster that we use decides how much we have to operate.

| Cluster | What we operate |
| --- | --- |
| Managed (EKS, GKE, AKS) | Worker nodes only. The provider runs the control plane |
| Self-managed | Everything, including etcd backups and version upgrades |
| Local (kind, minikube) | A whole cluster in containers or a VM (virtual machine), for development |

</div>

A provider often charges a fee for a managed control plane.

<div style="break-inside: avoid">

We can list the machines of a cluster with one command.

```bash
kubectl get nodes
```

Output:

```text
NAME             STATUS   ROLES           AGE   VERSION
kind-dev-cp      Ready    control-plane   6d    v1.31.2
kind-dev-w1      Ready    <none>          6d    v1.31.2
kind-dev-w2      Ready    <none>          6d    v1.31.2
```

</div>

**The `ROLES` column shows which kind each machine is.** A control plane machine is an ordinary node that also runs the control plane parts. A managed service hides its control plane machines, so on EKS, GKE or AKS the list shows only worker nodes.

<div style="break-inside: avoid">

**Namespaces divide one cluster logically.** They separate names, quotas and access, so one cluster can serve several teams or environments. They are not a security boundary on their own. A security boundary also needs network policy and RBAC (Role-Based Access Control).

```bash
kubectl get pods -n payroll
kubectl config set-context --current --namespace=payroll
```

</div>

A quota is a limit on what a namespace may use, and a network policy is a rule about which pods may talk to each other.

<div style="break-inside: avoid">

## 7. Kubernetes API Server

The **API server** is a REST (Representational State Transfer) service over HTTPS (HyperText Transfer Protocol Secure), and it is the only part that reads or writes etcd.

For example, a developer tries to delete the payroll Deployment, and the API server refuses because the account has no permission.

**Why we need it.** All checks must happen in one place.

A request that changes something passes through four stages.

```text
Authentication  →  who is this?
Authorization   →  is this account allowed to do it? (RBAC)
Admission       →  should it be changed or rejected first?
Validation      →  is the object well formed?  →  written to etcd
```

</div>

A read request passes only the first two stages. Admission may first change the object. The API server then checks that the object is well formed, and a last admission step may reject it.

<div style="break-inside: avoid">

**Admission control is where the rules of a cluster live.** This stage can inject a [sidecar](#18-single-container-against-multi-container-pods), which is a helper container, set a default memory limit, or reject an image from an untrusted registry. All of this happens before anything is stored.

```bash
kubectl get --raw /healthz
kubectl auth can-i create deployments -n payroll
```

</div>

Newer clusters prefer the `/livez` and `/readyz` paths for health checks, and `/healthz` still works.

**Nothing bypasses the API server.** For this reason, every audit log entry, permission check and quota is enforced in one place. It also means that the API server is the part that must scale, and the part to watch when a cluster feels slow.

<div style="break-inside: avoid">

## 8. Scheduler

The **scheduler** is a Kubernetes control plane component that decides which worker node should run a Pod. It watches for pods that have no node, picks a node for each one, and writes the choice back.

For example, a payroll pod needs 512 MB of memory, so the scheduler picks a node that still has 512 MB free.

**Why we need it.** A person cannot place hundreds of pods by hand.

| Phase | What happens |
| --- | --- |
| Filtering | Remove every node that cannot take the pod at all |
| Scoring | Rank what is left, and take the best |

</div>

**Filtering checks hard facts.** Does the node have enough unreserved CPU (Central Processing Unit) and memory for the **requests** of the pod? Does the pod tolerate the taints of the node and match the node selector? Are the required ports free? A request is the amount of CPU or memory that a pod asks to reserve.

<div style="break-inside: avoid">

**Scoring spreads the work.** It prefers nodes with more room, spreads the copies of one Deployment across nodes and zones, and follows affinity rules, which say what a pod likes to be near. A node selector limits a pod to nodes with a label, and a toleration lets a pod run on a tainted node.

```yaml
spec:
  nodeSelector:
    disktype: ssd
  tolerations:
    - key: "gpu"
      operator: "Exists"
```

</div>

**The scheduler reads requests, and not limits or actual use.** A pod with no requests can be placed on a node that is already full. This is how one service ends up taking resources from another.

**The scheduler only writes a node name.** It starts nothing. The kubelet on that node notices that the pod is now its job, and it starts the containers.

<div style="break-inside: avoid">

## 9. Controller Manager

The **controller manager** continuously checks the cluster and takes action to make the actual state match the desired state. It does this with a set of control loops.

For example, one of three payroll pods is gone, so a controller creates a new one.

**Why we need it.** Things break at any time, so checking must never stop.

Each controller watches one kind of object and works to close the gap between `spec`, which is what we want, and `status`, which is what is true.

```text
observe  →  compare desired with actual  →  act  →  observe again
```

</div>

<div style="break-inside: avoid">

| Controller | What it reconciles |
| --- | --- |
| Deployment | Creates and updates ReplicaSets for a rollout |
| ReplicaSet | Keeps the right number of pods alive |
| Node | Notices unreachable nodes and evicts their pods |
| Job | Runs pods to completion, and retries failures |
| Endpoints | Keeps a Service's list of pod addresses current |

</div>

To reconcile is to make the actual state match the desired state. A ReplicaSet keeps a number of identical pods, a rollout is the move to a new version, and to evict is to remove a pod from a node. Newer versions store the Service addresses in EndpointSlice objects.

**The controllers ship in one program.** It is called `kube-controller-manager`, but the controllers behave as separate loops.

**This loop is the whole model.** If we delete a pod that belongs to a Deployment, it comes back. The ReplicaSet controller sees one pod fewer than it wants and creates another within seconds. Only a change to the [Deployment](#22-what-a-deployment-is) changes the result.

**The cloud controller manager does the same for provider parts.** It creates a load balancer for a `LoadBalancer` Service, sets up network routes, and removes a node that the cloud provider has deleted.

<div style="break-inside: avoid">

## 10. etcd

**etcd** is a distributed key-value store that Kubernetes uses to store the state and configuration of the cluster. That means every object, every spec and every status. Distributed means that it runs on several machines.

For example, all control plane machines restart, and etcd still says that payroll needs three copies.

**Why we need it.** The cluster must remember what we asked for, even after restarts.

**etcd is the only stateful part of the control plane.** Stateful means that it keeps data. Every other part can restart, and it reads what it needs again from the API server.

</div>

<div style="break-inside: avoid">

| Property | Detail |
| --- | --- |
| Consistency | Raft consensus. Writes need a majority |
| Members | An odd number, usually three or five |
| Access | Only the API server. Nothing else connects to it |
| Contents | Objects, and Secrets, which are not encrypted by default |

</div>

<div style="break-inside: avoid">

Raft is the method that the etcd members use to agree on each write. A snapshot is a copy of all the data at one moment, and we take one with this command. On a real cluster it also needs the address and the certificates.

```bash
ETCDCTL_API=3 etcdctl snapshot save /backup/etcd-$(date +%F).db
```

</div>

**Losing etcd is losing the cluster, but not the workload.** Running pods keep running, but nothing can be changed or recovered until a snapshot is restored. If we manage the cluster ourselves, a tested etcd backup is the most important operations task. On a managed cluster, the provider does it.

**Turn on encryption at rest.** This means encrypting data while it is stored. By default, etcd stores Secrets without encryption, and the base64 text that we see in YAML is only an encoding.

<div style="break-inside: avoid">

## 11. Kubelet

The **kubelet** is the agent on every node, including the control plane machines. An agent is a program that runs on a machine and acts for a central system.

For example, the scheduler assigns a payroll pod to one node, and the kubelet there starts it.

**Why we need it.** Somebody on each machine must start the containers.

The kubelet does these steps in order.

```text
watch the API server for pods assigned to this node
  → tell the container runtime to pull and start them
  → run their probes
  → report status back to the API server
```

</div>

<div style="break-inside: avoid">

| Responsibility | Detail |
| --- | --- |
| Starting containers | Through the CRI (Container Runtime Interface), never by itself |
| Probes | Readiness, liveness and startup, on a timer |
| Restarts | Applies the pod's `restartPolicy`, with a backoff |
| Mounting | Attaches volumes before the container starts |
| Reporting | Node conditions, capacity, and pod status |

</div>

A probe is a health check, a backoff is a delay that grows between attempts, and a volume is storage that a container can use.

**The kubelet manages only the pods that it has been given.** They come from the API server, or from files in a folder on the node, which are called static pods. A container that we start on the node with `docker run` is not visible to Kubernetes. A pod that the kubelet does not recognize is removed.

**A silent node is marked `NotReady`.** This happens when its kubelet stops reporting. After about five minutes by default, its pods are removed and replaced on other nodes. This is why a dead machine recovers without a person.

<div style="break-inside: avoid">

## 12. Kube-proxy

**kube-proxy** is the part on each node that makes Services work. A **Service** is a stable name and address for a group of pods.

For example, a pod connects to `payroll:8080`, and kube-proxy is the reason that this address reaches a real payroll pod.

**Why we need it.** Pod addresses change all the time.

kube-proxy watches Services and their pod addresses, and it sets up the network rules of the node to match.

</div>

<div style="break-inside: avoid">

| Mode | How |
| --- | --- |
| iptables | Rules that rewrite the destination to a random matching pod. The default |
| IPVS (Internet Protocol Virtual Server) | A kernel load balancer. Better with thousands of Services |
| eBPF (extended Berkeley Packet Filter) | Provided by a CNI (Container Network Interface) such as Cilium, replacing kube-proxy entirely |

</div>

The kernel is the core of the operating system. A CNI is a network plugin for Kubernetes. IPVS mode has been deprecated since version 1.35, and a newer `nftables` mode is the successor of `iptables`.

**In iptables mode, no traffic passes through kube-proxy.** It writes the rules, and the kernel does the work. So a restart of kube-proxy does not drop connections.

**This load balancing is random and not round robin.** Round robin means taking turns. The rules also do not know how busy a pod is. A service mesh, which is a layer of proxies beside the applications, can do smarter balancing.

<div style="break-inside: avoid">

## 13. Container runtime

The **container runtime** is the program that creates and runs containers on a node. Kubernetes runs no containers itself.

For example, a cluster moves from one runtime to another, and our payroll manifest stays the same.

**Why we need it.** Kubernetes should not depend on one runtime.

The kubelet asks a runtime through the CRI, which is a small API that any runtime can implement.

```text
kubelet  →  CRI  →  containerd  →  runc  →  the container
```

</div>

<div style="break-inside: avoid">

| Runtime | Note |
| --- | --- |
| containerd | The usual default, and what Docker uses underneath |
| CRI-O | Built only for Kubernetes |
| Docker Engine | Removed as a direct option in Kubernetes 1.24 |

</div>

`runc` is the small tool that containerd uses to start the container process.

**"Kubernetes deprecated Docker" is about the adapter, and not the images.** What was removed is `dockershim`, the piece that let the kubelet control Docker Engine. Kubernetes now talks to `containerd` directly. Images built with Docker still run everywhere, because the image format is an open standard called OCI (Open Container Initiative).

<div style="break-inside: avoid">

## 14. Kubernetes objects and resources

An **object** is a record of what we intend, stored in etcd. Most objects have the same four top-level fields besides `apiVersion`.

For example, we open a payroll manifest and find the name under `metadata` and our wishes under `spec`.

**Why we need it.** One shape lets us read any manifest.

```yaml
apiVersion: apps/v1     # which API group and version
kind: Deployment        # what sort of object
metadata:               # name, namespace, labels, annotations
  name: payroll
spec:                   # what we want
  replicas: 3
status:                 # what is actually true, written by Kubernetes
```

</div>

**`spec` is ours, and `status` belongs to the cluster.** We never write `status`, and the controllers work to remove the difference between the two. Some objects are different. A ConfigMap or a Secret has `data` and no `spec`.

<div style="break-inside: avoid">

| Category | Objects |
| --- | --- |
| Workloads | Pod, Deployment, ReplicaSet, StatefulSet, DaemonSet, Job, CronJob |
| Networking | Service, Ingress, NetworkPolicy |
| Configuration | ConfigMap, Secret |
| Storage | PersistentVolume, PersistentVolumeClaim, StorageClass |
| Cluster | Namespace, Node, ServiceAccount, Role, RoleBinding |

</div>

<div style="break-inside: avoid">

We can ask the cluster which objects it knows and what each field means.

```bash
kubectl api-resources
kubectl explain deployment.spec.strategy
```

</div>

**`kubectl explain` is the documentation for every field.** It reads the description from the cluster, so it matches the version of that cluster.

**A resource is the API endpoint, and an object is one instance of it.** People often use one word for the other, and the difference matters only when we talk about the API itself.

<div style="break-inside: avoid">

## 15. What a Pod is

A **Pod** is the smallest thing that Kubernetes creates and runs. It holds one or more containers that are always placed on the same node and share one address.

For example, the payroll application and its log helper need the same files.

**Why we need it.** Some containers must work closely together.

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

<div style="break-inside: avoid">

| Shared by every container in a Pod | Kept separate |
| --- | --- |
| One IP (Internet Protocol) address, and the port space | The filesystem, from each container's own image |
| `localhost` between them | Process names and ids |
| Volumes, when mounted into both | Resource requests and limits |
| The lifecycle: started together, stopped together | — |

</div>

A limit is the most CPU or memory that a container may use. The [lifecycle](#19-the-pod-lifecycle) is the path from start to stop.

**A Pod gets one IP address, and not one per container.** Two containers in a Pod reach each other on `localhost`, so they cannot both listen on port 8080.

**Nothing outside should keep the address of a Pod.** Pods are replaced often, and the new one has a different IP address. Services hide this change.

<div style="break-inside: avoid">

## 16. Why Kubernetes uses Pods

A **Pod** is a wrapper that Kubernetes puts around containers. The simplest design would schedule containers directly, but the wrapper gives four things.

For example, a proxy helper must run on the same node as the payroll container that it serves.

**Why we need it.** Helper containers are useless away from their application.

| The Pod gives | Which matters because |
| --- | --- |
| A unit of scheduling | Containers that must sit together always do |
| A unit of addressing | One IP for the group, so helpers share it |
| A unit of lifecycle | They start, stop and are replaced as one |
| A place for shared storage | A volume can be written by one and read by another |

</div>

**The Pod was designed for a helper beside the application.** Examples are a proxy, a log shipper that sends logs away, and a tool that renews credentials. They need the network and the files of the application.

**Scheduling them separately would not work.** Two containers on different nodes cannot share `localhost` or a volume, and nothing would keep them together. Making the Pod the smallest unit removes this problem once.

**It also keeps the runtime simple.** The runtime is only asked to create the shared space and start the containers, and the rules about them live in Kubernetes. So the runtime can be replaced without changing anything above it.

<div style="break-inside: avoid">

## 17. Pod against container

A **container** is one running process with its own filesystem. A **Pod** is the Kubernetes object that holds one or more containers.

For example, a Pod has two containers, so we name the one whose logs we want.

**Why we need it.** Commands and errors name one or the other.

| Pod | Container |
| --- | --- |
| A Kubernetes object, stored in etcd | A process the runtime creates |
| Has an IP, a name and a namespace | Has a name inside the Pod, and uses the Pod's IP |
| Scheduled onto a node | Started where its Pod already is |
| Holds one or more containers | Holds one image |
| Created by a Deployment, Job or us | Created by the kubelet, never directly |

</div>

<div style="break-inside: avoid">

**There is no container object in Kubernetes.** `kubectl` cannot create or delete a container on its own, because the API has no such resource. Every container command is a Pod command, and `-c` names one of the containers.

```bash
kubectl logs payroll -c log-shipper
kubectl exec -it payroll -c payroll -- sh
```

</div>

<div style="break-inside: avoid">

## 18. Single-container against multi-container Pods

A **single-container Pod** holds one container, and this is the normal case. A **multi-container Pod** is the right answer only when a second container really needs the network or the files of the first one.

For example, a log shipper belongs in the payroll Pod, but a second service does not.

**Why we need it.** Putting the wrong things together is a common design mistake.

| Pattern | The second container |
| --- | --- |
| Sidecar | Runs alongside: ships logs, refreshes certificates, serves metrics |
| Ambassador | Proxies the application's outbound connections |
| Adapter | Reshapes the application's output into a standard format |
| Init container | Runs to completion first, then exits |

</div>

Outbound connections are those that the application opens to other systems, and metrics are measured numbers. Kubernetes also has a built-in form of sidecar, which is an init container with `restartPolicy: Always`. It has been stable since version 1.33.

<div style="break-inside: avoid">

This init container waits until the database accepts connections.

```yaml
spec:
  initContainers:
    - name: wait-for-db
      image: busybox:1.36
      command: ['sh', '-c', 'until nc -z db 5432; do sleep 2; done']
```

</div>

<div style="break-inside: avoid">

The containers that stay running come next, in the same Pod spec. Both mount the same volume, so the shipper can read the log files.

```yaml
  containers:
    - name: payroll
      image: ghcr.io/acme/payroll:1.4
      volumeMounts:
        - name: logs
          mountPath: /var/log/app
    - name: log-shipper
      image: fluent/fluent-bit:3.1
      volumeMounts:
        - name: logs
          mountPath: /var/log/app
  volumes:
    - name: logs
      emptyDir: {}
```

</div>

An `emptyDir` volume is an empty folder that lives as long as the Pod.

**Init containers run in order, and each must succeed.** The application containers do not start until every init container has finished without an error. This is how we run a migration or wait for a dependency without putting it in the application.

**Two services do not belong in one Pod.** They would scale together, be released together and fail together. The test is whether the second container is useful without the first. If it is, it needs its own Deployment.

<div style="break-inside: avoid">

## 19. The Pod lifecycle

The **lifecycle of a Pod** is the sequence of steps from creation to deletion. Each step can fail, and the failure is visible.

For example, a payroll Pod is scheduled, but it stops at pulling the image.

**Why we need it.** Knowing the steps shows where a problem is.

```text
accepted by the API server
  → scheduled onto a node
  → images pulled
  → init containers, in order
  → application containers started
  → readiness probe passes  →  traffic
```

</div>

<div style="break-inside: avoid">

Stopping a Pod is also a sequence, and it is the part that is often set up wrong.

<figure>
<svg viewBox="0 0 700 150" width="96%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle" font-size="11">
  <defs><marker id="b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#5b6067"/></marker></defs>
  <rect x="15" y="58" width="110" height="34" rx="3" fill="#6b7280"/>
  <rect x="160" y="58" width="110" height="34" rx="3" fill="#1f3f5f"/>
  <rect x="330" y="15" width="240" height="34" rx="3" fill="#4a7db5"/>
  <g fill="#2f7d4f"><rect x="330" y="101" width="70" height="34" rx="3"/><rect x="425" y="101" width="70" height="34" rx="3"/><rect x="520" y="101" width="70" height="34" rx="3"/><rect x="615" y="101" width="70" height="34" rx="3"/></g>
  <g fill="#ffffff"><text x="70" y="79">kubectl delete</text><text x="215" y="79">Terminating</text><text x="450" y="36">removed from Service endpoints</text><text x="365" y="122">preStop</text><text x="460" y="122">SIGTERM</text><text x="555" y="122">wait</text><text x="650" y="122">SIGKILL</text></g>
  <g stroke="#5b6067" fill="none" marker-end="url(#b)"><path d="M125 75H158"/><path d="M270 75H300V32H328"/><path d="M270 75H300V118H328"/><path d="M400 118H423"/><path d="M495 118H518"/><path d="M590 118H613"/></g>
</svg>
<figcaption>The two branches run at the same time, and neither waits for the other. So a Pod can still receive requests after it has been told to stop.</figcaption>
</figure>

</div>

`SIGTERM` is the signal that asks a process to stop, and `SIGKILL` ends it at once. An endpoint is one pod address behind a Service. The wait is the grace period, which is 30 seconds by default.

**Endpoint removal is not guaranteed to happen before `SIGTERM`.** The kubelet stops the containers while the network rules on each node are still being updated. An application that exits as soon as it sees `SIGTERM` can therefore drop requests that are on the way.

<div style="break-inside: avoid">

The fix is a short `preStop` sleep. It keeps the container running while the endpoint removal reaches every node.

```yaml
spec:
  terminationGracePeriodSeconds: 45
  containers:
    - name: payroll
      lifecycle:
        preStop:
          exec:
            command: ["sh", "-c", "sleep 5"]
```

</div>

**The grace period covers the whole stop, including `preStop`.** A 5 second hook inside a 30 second grace period leaves the application 25 seconds, and not 30.

<div style="break-inside: avoid">

## 20. Pod states

The **state of a Pod** means two different things, and people often mix them up. The first is the **phase**, and the second is the `STATUS` column.

For example, a Pod shows `ImagePullBackOff`, so we check the image name and the registry login.

**Why we need it.** The right word tells us where to look.

**The phase is one of five values, and it gives only a rough picture.**

| Phase | Meaning |
| --- | --- |
| `Pending` | Accepted, but not yet running. Scheduling, or pulling images |
| `Running` | Bound to a node, and at least one container is running |
| `Succeeded` | Every container exited with 0 and will not restart |
| `Failed` | Every container stopped, and at least one failed |
| `Unknown` | The node cannot be reached |

</div>

<div style="break-inside: avoid">

**The `STATUS` column is not the phase.** `kubectl get pods` prints something more useful, such as the reason why a container is waiting, or that the Pod is shutting down.

```text
NAME                       READY   STATUS             RESTARTS   AGE
payroll-7d4b9c8f5d-x2plq   1/1     Running            0          4h
payroll-7d4b9c8f5d-m9kzt   0/1     CrashLoopBackOff   7          22m
payroll-7d4b9c8f5d-q4tns   0/1     ImagePullBackOff   0          3m
migrate-once-lp82x         0/1     Completed          0          1d
```

</div>

`CrashLoopBackOff` means that a container keeps crashing and Kubernetes waits before the next start. `ImagePullBackOff` means that the image cannot be pulled. Both are container reasons, and the phase is still `Pending` or `Running`. `Completed` is how `Succeeded` appears in this column.

<div style="break-inside: avoid">

**Conditions are the third answer.** A Service reads them. Unlike the phase, each condition is a separate yes or no that records whether one step has finished.

| Condition | True when |
| --- | --- |
| `PodScheduled` | A node has been chosen |
| `Initialized` | Every init container finished |
| `ContainersReady` | Every container is ready |
| `Ready` | The Pod should receive traffic |

</div>

**`READY 0/1` means that the one container is not ready.** If the `STATUS` is `Running`, the usual cause is a failing readiness probe, or an application that is still starting. Otherwise the `STATUS` column names the reason.

<div style="break-inside: avoid">

## 21. Pod restart behavior

**`restartPolicy`** is the setting that decides whether a stopped container is started again. We set it on the Pod, and it applies to its containers.

For example, the payroll service must always restart, but a finished report job must not.

**Why we need it.** A web service and a one-time task need different behaviour.

| Policy | Restarts a container that | Used by |
| --- | --- | --- |
| `Always` | Exits for any reason, including success | Deployments. The default |
| `OnFailure` | Exits with a non-zero code | Jobs and CronJobs |
| `Never` | Never | One-time diagnostic Pods |

</div>

**Restarting is not rescheduling.** The Pod keeps its name, its node and its IP address, and only the process inside starts again. Moving to another node means a new Pod, which only a controller creates.

**The delay doubles.** It is ten seconds, then twenty, forty and so on, up to five minutes. It goes back to the start after a container has run for ten minutes. This delay is the `BackOff` in `CrashLoopBackOff`.

<div style="break-inside: avoid">

The `RESTARTS` column counts how often the containers were restarted.

```text
RESTARTS
0          healthy
3 (2m ago) recovering, or failing slowly
47         has been failing for hours
```

</div>

**A growing `RESTARTS` count on a `Running` Pod is a hidden failure.** The Pod looks healthy at the moment we check it, but it keeps crashing and recovering. We should set an alert on this count.

<div style="break-inside: avoid">

## 22. What a Deployment is

A **Deployment** declares the desired state for a set of identical Pods and keeps it true.

For example, we ask for three payroll Pods and give the label that identifies them.

**Why we need it.** We want copies that replace themselves and can be updated safely.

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

The rest is the Pod template, which describes each Pod. Its labels must match the labels that the selector looks for. A label is a name and value pair on an object.

```yaml
  template:
    metadata:
      labels:
        app: payroll
    spec:
      containers:
        - name: payroll
          image: ghcr.io/acme/payroll:1.4
```

</div>

**A Deployment does not create Pods directly.** It creates a ReplicaSet, and the ReplicaSet creates the Pods. This makes a rollout possible, because a change creates a second ReplicaSet, and one grows while the other shrinks.

<div style="break-inside: avoid">

We follow and undo a [rollout](#24-deployment-strategies) with these commands.

```bash
kubectl rollout status deployment/payroll
kubectl rollout history deployment/payroll
kubectl rollout undo deployment/payroll
```

</div>

**Rollback works because the old ReplicaSet is kept.** It is scaled to zero and still has its own pod template. Undoing a rollout scales it up again. Nothing is rebuilt, and a node pulls the image only if it does not already have it.

<div style="break-inside: avoid">

## 23. Deployment against Pod

A **Pod** is one running instance. A **Deployment** manages a number of Pods for us.

For example, a node dies, and only the payroll Pod that belongs to a Deployment is created again.

**Why we need it.** A single Pod has nobody who brings it back.

| Pod | Deployment |
| --- | --- |
| One instance | A declared number of them |
| Lost if its node dies | Replaced on another node |
| A new image restarts the container in place | A new image starts a rollout |
| No history | Revision history, and `rollout undo` |
| No scaling | `kubectl scale`, or an autoscaler |

</div>

**Never deploy a bare Pod.** A bare Pod is one that no controller manages. If its node fails or the Pod is evicted, that workload simply ends. Bare Pods are only for debugging.

**Deleting the Pod of a Deployment shows the difference.** Within a second or two there is another one with a new name, because the ReplicaSet controller counted and found one missing.

<div style="break-inside: avoid">

## 24. Deployment strategies

A **deployment strategy** decides how Kubernetes moves from the old version to the new one.

For example, the payroll service has three Pods, and we replace them one at a time.

**Why we need it.** Users should not notice a release.

```yaml
spec:
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
```

| Strategy | What it does | Cost |
| --- | --- | --- |
| `RollingUpdate` | Replaces Pods gradually. The default | Both versions run at once |
| `Recreate` | Stops all old Pods, then starts new ones | Downtime |

</div>

`maxSurge` is how many extra Pods may exist, and `maxUnavailable` is how many may be missing.

**`maxUnavailable: 0` is the setting for no downtime.** With `maxSurge: 1`, Kubernetes adds one new Pod, waits until it is ready, removes one old Pod, and repeats. This needs a readiness probe, so that "ready" means that the application can serve.

**`Recreate` exists for a reason.** Two versions cannot run at once if only one of them understands the database schema, or if only one writer can use a volume. A few seconds of downtime is then the right answer.

**Running both versions at once limits the code.** During a rolling update, old and new Pods both serve requests, so a release must work together with the one before it. The same rule makes a rollback safe.

<div style="break-inside: avoid">

Two strategies that people expect are not built into Kubernetes.

| Strategy | How it is actually done |
| --- | --- |
| Blue-green | Two Deployments, and a Service selector moved between them |
| Canary | A second Deployment with few replicas, or a mesh splitting traffic by weight |

</div>

Blue-green switches all traffic from the old copy to the new one. A canary first sends a small part of the traffic to the new version. Argo Rollouts and Flagger are tools that add both.

<div style="break-inside: avoid">

## 25. Declarative against imperative

**Imperative** means that we give commands, and **declarative** means that we describe the result in a file. These are the two ways to work, and Kubernetes is built for the declarative way.

For example, a cluster is lost, and we apply the payroll files from Git again.

**Why we need it.** The choice decides whether the cluster can be rebuilt from a repository or only from memory.

| | Imperative | Declarative |
| --- | --- | --- |
| We say | Do this now | This is how it should be |
| Command | `kubectl create`, `run`, `scale`, `delete` | `kubectl apply -f` |
| Lives in | Shell history | Files, in git |
| Run twice | `create` fails the second time | Same result, no error |
| Records why | Nothing | The commit and its review |

</div>

Both are used in practice, and the difference is how long the change is meant to last.

<div style="break-inside: avoid">

The first two commands are imperative.

```bash
kubectl create deployment payroll --image=payroll:1.4
kubectl scale deployment payroll --replicas=5
```

The declarative way applies files.

```bash
kubectl apply -f k8s/
kubectl diff -f k8s/          # what would change, before changing it
```

</div>

**Declarative is better for anything that lasts.** The manifest is reviewed and versioned, and a rollback is a revert of the file. Applying it again restores the fields that somebody changed by hand, if the file contains them. GitOps tools automate this from Git.

**`apply` is idempotent and `create` is not.** Idempotent means that running it again gives the same result. Running `create` on something that exists is an error, but `apply` compares the file with the live object and changes only the difference.

**Imperative is still right for short tasks.** Examples are starting a debug pod, scaling during an incident and looking at the cluster. The rule is that nothing done by command should last longer than the day on which it was typed.

<div style="break-inside: avoid">

This command writes the manifest and does not create the object, which is a quick way to start a declarative file.

```bash
kubectl create deployment payroll --image=payroll:1.4 \
  --dry-run=client -o yaml > deployment.yaml
```

</div>

<div style="break-inside: avoid">

## The pieces together

| Piece | What it answers |
| --- | --- |
| API server | The only way in, and the only writer of etcd |
| etcd | Where all state lives |
| Scheduler | Which node a pod goes on |
| Controller manager | Keeping actual equal to desired |
| Kubelet | Starting and watching containers on one node |
| kube-proxy | Making a Service address reach a pod |
| Container runtime | Actually creating the container |
| Object | A record of intent, with spec and status |
| Pod | The smallest thing scheduled, and what holds an IP |
| Phase and STATUS | The rough state, against the reason something is stuck |
| `restartPolicy` | Whether a container comes back, and how fast |
| Deployment | How many Pods, which image, and how to roll back |
| Strategy | What happens between the old version and the new |
| Declarative | Why the manifest, not the command, is the source of truth |

</div>

For example, we run `kubectl apply -f deployment.yaml`. The API server authenticates the request, checks RBAC, runs admission, validates the object and writes it to etcd.

The Deployment controller sees the object and creates a ReplicaSet, and the ReplicaSet controller creates three pods with no node. The scheduler filters and scores the nodes and writes a node name onto each pod.

Each kubelet sees a pod assigned to it, asks containerd to pull the image and start it, and reports back. If a Service selects these pods, kube-proxy sets up the rules so that the Service address reaches them.

**Nine components take part in one path.** Saying this sequence out loud answers most Kubernetes architecture questions, and it helps us to place every failure. For practice, we write the steps from memory and then name what would happen if one part stopped.
