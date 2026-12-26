# AI Engineering Roles

Eleven job titles describe the work of building with AI (Artificial Intelligence), and most of them overlap. This note ranks them by how often companies hire for them today, explains what each one does, and separates the titles that people often confuse.

## 1. How the roles are ranked

The roles are **ranked** by the number of job postings that carry each title on two job boards, SimplyHired and Indeed. A **posting** is one job advertisement.

For example, a search for "LLMOps Engineer" finds only a few postings, but a search for "AI Engineer" finds thousands.

**Why we need a ranking.** It shows which titles are worth searching for first.

<div style="break-inside: avoid">

| Rank | Role | SimplyHired | Indeed |
| --- | --- | --- | --- |
| 1 | AI Engineer | 4,094 | 2,166 |
| 2 | Forward Deployed Engineer | 3,049 | 1,868 |
| 3 | Agentic AI Engineer | 378 | 232 |
| 4 | AI Solutions Architect | 426 | 221 |
| 5 | Applied AI Engineer | 280 | 210 |
| 6 | AI Platform Engineer | 149 | 109 |
| 7 | MLOps (Machine Learning Operations) Engineer | 122 | 50 |
| 8 | Generative AI Engineer | 65 | 28 |
| 9 | AI Agent Engineer | 41 | 23 |
| 10 | LLM (Large Language Model) Engineer | 36 | 12 |
| 11 | LLMOps Engineer | 3 | 2 |

</div>

**The Indeed counts are by job title only, and they give exactly this order.** Indeed can limit a search to the title of the posting, so a posting that only mentions the role in its description is not counted.

**Agentic AI Engineer is placed above AI Solutions Architect because of growth.** SimplyHired puts the architect slightly ahead and Indeed puts the agentic title ahead, so the counts alone do not decide.

**Demand for agentic AI skills grew by more than 280% in one year,** and we found no comparable figure for the architect title.

Published growth figures support the top of the list:

| Role | Published evidence |
| --- | --- |
| AI Engineer | First on LinkedIn's Jobs on the Rise 2026, the fastest-growing title in the United States (US) |
| Forward Deployed Engineer | Postings up more than 1,000%, January to August 2026 against the same months of 2025 (Lightcast, reported by Fortune) |
| Forward Deployed Engineer | 643 postings on Indeed in April 2025, 5,330 in April 2026 (reported by Business Insider) |
| Agentic AI Engineer | Agentic AI skills went from 0.06% to 0.23% of US postings between 2024 and 2025, nearly 90,000 postings (Lightcast, Stanford AI Index 2026) |

**Lightcast is a company that studies job market data.** The **Stanford AI Index** is a yearly report about AI.

**These numbers rank titles, not work.** Much MLOps work is advertised as "ML (Machine Learning) Engineer" or "Platform Engineer". So a low rank means that few companies use that name, and it does not mean that few people do that work.

**The "AI Engineer" count includes longer titles.** A search for the phrase also finds "Applied AI Engineer", "Generative AI Engineer" and "Agentic AI Engineer". If we remove all three, which are 723 postings, about 3,370 remain, so first place does not change.

**A count from one day shows only that day.** Both boards include reposts from recruitment agencies, and both count postings, not hires. We trust the order more than the exact numbers.

## 2. The three families

A **family** is a group of titles that share a job, and it tells us what the person is responsible for. Most of the eleven titles belong to one of three families.

For example, a person who has done "Generative AI Engineer" work can usually apply for an "AI Engineer" posting.

**Why we need families.** Inside one family, the daily work is often the same under different names.

| Family | The question it answers | Titles |
| --- | --- | --- |
| Build | What does the product do with the model? | AI Engineer, Applied AI, Generative AI, LLM, Agentic AI, AI Agent |
| Run | Does the model stay fast, cheap and available? | AI Platform, MLOps, LLMOps |
| Customer | Does it work in this customer's systems? | Forward Deployed Engineer, AI Solutions Architect |

**A fourth family, the people who train models, is outside this list.** ML Engineer and Research Scientist belong there.

**The families differ in who uses the work.** Build roles make something for the users of the product. Run roles make something for other engineers. Customer roles make something work for one organization.

## 3. AI Engineer

An **AI Engineer** is a software engineer who builds product features on top of models that somebody else trained. A **model** is a program that has learned how to produce an answer from many examples.

For example, an engineer adds a button that summarizes a long support ticket. The engineer also chooses the model and decides what to show when it fails.

**Why we need the role.** A model is not a product until someone connects it to the application.

**In this note the role is the point of comparison.** Every other title in the Build family is this role with a narrower focus.

```
Skills:  Python, TypeScript or Java · model APIs · prompts · RAG
         evaluation · cost control · ordinary backend engineering
```

**A prompt is the text that we send to the model,** and **RAG** (Retrieval-Augmented Generation) means finding documents and sending them with the question.

**It is first because it is the default name.** When a company wants someone to add AI features to its product and has no reason to be more exact, this is the title that it uses.

## 4. Forward Deployed Engineer

A **Forward Deployed Engineer** (**FDE**) is a software engineer who works inside a customer's organization and builds what is needed to make the product work in that customer's systems.

For example, a hospital wants an assistant. An engineer works with its staff and connects the assistant to their records system safely.

**Why we need the role.** A model that works in a demonstration still has to be connected to a customer's data, permissions and processes.

**The title comes from Palantir,** a software company that sent engineers to sit with each customer. AI companies then started to use the title.

| Responsibility | What it involves |
| --- | --- |
| Find the real problem | Decide with the customer's team what to build first |
| Integrate | Connect the product to the customer's data, identity system and tools |
| Build the missing parts | Write the code the standard product does not provide |
| Deploy and support | Take it to production in the customer's environment |
| Report back | Tell the product team what customers keep asking for |

**An identity system manages who a user is and what they may access,** and **production** is the system that real users use.

```
Skills:  Python or TypeScript · APIs and data integration · SQL
         cloud and security basics · LLM application patterns
         working directly with customers
```

**The role writes production code.** This separates it from an [AI Solutions Architect](#6-ai-solutions-architect), who designs and advises but rarely owns the code that is released.

**It builds for one customer at a time.** An AI Engineer builds for every user of the product. An FDE builds what one customer needs and then passes the repeated needs to the product team, so that the next customer gets them as standard.

**Unclear problems and time at the customer's site are part of the job.** Many postings expect travel, and the problem is often not defined when the work starts.

**Large companies advertise the role,** including Palantir, OpenAI, Anthropic, Google, Microsoft and Meta.

## 5. Agentic AI Engineer

An **Agentic AI Engineer** builds systems in which a model plans the steps of a task and calls tools to carry them out, instead of answering once. A **tool** is a function that the model may ask our code to run.

For example, a model can open a support case and issue a refund, so an engineer decides which of these needs a person's approval.

**Why we need the role.** A system that can act needs careful limits.

| Responsibility | What it involves |
| --- | --- |
| Design the workflow | Decide which steps the model chooses and which stay fixed in code |
| Build the tools | Expose internal systems as functions or MCP (Model Context Protocol) servers, each with narrow permissions |
| Control the loop | Step limits, token budgets, and approval before any action with side effects |
| Evaluate whole runs | Score the result of many steps, not one reply |
| Trace | Record every step, so a wrong action can be explained afterwards |

**MCP is a standard way to connect tools to a model,** a **token** is a small piece of text, and a **side effect** is a change outside the conversation.

```
Skills:  Python · an agent framework such as LangGraph or Google ADK
         tool calling and MCP · multi-step evaluation · tracing
         permission design
```

**The difference from an AI Engineer is side effects.** When an AI Engineer's feature is wrong, it shows a bad answer. When an agent is wrong, it has already changed something, such as a refund, a ticket or a deployment.

**So most of this role is the design that limits what the agent can do,** and that checks an action before the agent performs it.

## 6. AI Solutions Architect

An **AI Solutions Architect** designs how an AI system fits into an organization's existing architecture, and helps to choose the models, services and patterns before a team builds it.

For example, a bank must keep its data in one country. So the architect rules out a service that cannot do that, before anyone writes code.

**Why we need the role.** A wrong early choice is costly to change later.

**Many work for cloud and data platform vendors** and design for the customers of that vendor. Others work inside a large company and design for its internal teams. A **vendor** is a company that sells a product or service.

| Responsibility | What it involves |
| --- | --- |
| Gather requirements | Data sources, users, latency, regulation, budget |
| Design the system | Model, retrieval, data flow and security boundaries |
| Choose services | Hosted or self-hosted model, which managed services to use |
| Estimate cost and risk | Cost per request at expected volume, and what fails first |
| Prove the design | A proof of concept, then a handover to the team that builds it |

**Latency is waiting time,** a **hosted** model runs at a provider, and a **self-hosted** one runs on our own machines. A **proof of concept** is a small build that shows the design can work.

```
Skills:  cloud architecture on one major provider · LLM and RAG patterns
         security and data governance · cost estimation
         writing and presenting designs
```

**The architect designs, and other people build.** An architect produces the design and the proof of concept and then moves to the next customer or project.

**Wide knowledge matters more than deep knowledge.** The architect has to know enough about models, data, networking and security to see where a design will fail. Deep knowledge of one framework matters less.

**At a vendor, the role often supports sales.** The design shows a customer that the product can do what they need, so many postings ask for presentation skills and pre-sales experience.

## 7. Applied AI Engineer

An **Applied AI Engineer** uses AI models to solve a specific business or product problem, and is measured by the result for that problem and not by the model.

For example, the goal is to reduce the time that support staff spend on each ticket, so the engineer measures that time before and after the change.

**Why we need the role.** A good model is not useful if the business number does not change.

| Responsibility | What it involves |
| --- | --- |
| Define success | Agree on the business number that shows the problem is solved |
| Choose the approach | A hosted model with a prompt, retrieval, fine-tuning, or a classic ML model |
| Build and ship | Put the solution into the product |
| Measure the result | Compare the business number before and after |

**Fine-tuning means training an existing model a little more on our own examples,** and **classic ML** means older machine learning methods that are trained on our own data.

```
Skills:  Python · model APIs and open models · fine-tuning basics
         classic ML with scikit-learn · experiment design
         knowledge of the business domain
```

**In most postings it is the AI Engineer job.** When the two titles differ, the applied role goes further into the data and the choice of model.

**It may choose a small classifier,** which is a model that sorts input into fixed categories, where a large language model would be slower and more expensive.

**At some AI labs, Applied AI is the name of a team.** At OpenAI and Anthropic, it is the group that turns the lab's models into products and customer solutions. Those roles are closer to an FDE or an AI Engineer than to research.

## 8. AI Platform Engineer

An **AI Platform Engineer** builds the shared internal platform that other teams use to call, serve and monitor models.

For example, a product team wants to add an AI feature. It gets a key, a spending limit and logs from the platform on the first day.

**Why we need the role.** Without a platform, every team solves the same problems again.

| Responsibility | What it involves |
| --- | --- |
| Model access | One internal gateway to hosted and self-hosted models |
| Serving | GPU (Graphics Processing Unit) capacity, autoscaling and inference servers |
| Shared services | Vector stores, a prompt registry, evaluation runs |
| Limits and cost | Quotas, API (Application Programming Interface) keys, logging, and spend per team |
| Reliability | SLOs (Service Level Objectives) and on-call for everything above |

An **inference server** runs a model and answers requests, a **vector store** searches text by meaning, and a **prompt registry** keeps versions of prompts. An **SLO** is a target for reliability, such as 99.9% of requests succeeding.

```
Skills:  Kubernetes · Terraform · one major cloud · Go, Python or Java
         inference servers such as vLLM or Triton · observability
         GPU scheduling basics
```

**Its users are engineers, not customers.** The platform succeeds if product teams can add an AI feature without solving serving, keys, quotas and logging again each time.

**It is the general title of the Run family.** [MLOps](#9-mlops-engineer) and [LLMOps (Large Language Model Operations)](#13-llmops-engineer) describe parts of what an AI platform team does, and larger companies use the platform title and include both in it.

## 9. MLOps Engineer

An **MLOps Engineer** automates the life cycle of machine learning models: training, versioning, deployment and monitoring in production.

For example, a fraud model starts to miss a new kind of fraud. The monitoring shows the drop, and a new training run starts.

**Why we need the role.** A model that was good last year can become bad without anyone noticing.

| Responsibility | What it involves |
| --- | --- |
| Training pipelines | Repeatable training runs, from versioned data |
| Model registry | Every model version stored with its data and its scores |
| Deployment | CI/CD (Continuous Integration and Continuous Delivery) for models, with a gradual rollout |
| Monitoring | Prediction quality, latency and drift |
| Retraining | A new training run when quality drops |

**CI/CD means building, testing and releasing changes automatically,** and a **gradual rollout** gives a new version to a few users first.

```
Skills:  Python · Docker and Kubernetes · CI/CD · MLflow or Kubeflow
         Vertex AI or SageMaker · data pipelines · monitoring
```

**It assumes that the team trains its own models.** Fraud scoring, recommendations and demand forecasts are trained inside the company on its own data, and MLOps was built for that work.

**Drift is the problem that the role exists for.** **Drift** means that the live data slowly becomes different from the training data, so the model gets worse without any code change. MLOps detects it and starts a new training run.

## 10. Generative AI Engineer

A **Generative AI Engineer** builds features that produce content, such as text, images, audio or code, with generative models.

For example, a feature creates product pictures, so the engineer adds a filter to make sure that unsafe pictures are never shown.

**Why we need the role.** Creating content needs its own checks for quality and safety.

| Responsibility | What it involves |
| --- | --- |
| Build generation features | Drafting, summarizing, image or speech generation |
| Write prompts and templates | Reliable output from a model that varies |
| Work with several media | Image, speech and video models beside text models |
| Check the output | Quality evaluation, and filters for unsafe content |

```
Skills:  Python · text and image model APIs · prompting · RAG
         evaluation · content safety filters
```

**Most postings describe the AI Engineer job.** When the title means something different, the difference is media other than text: image, audio and video generation.

## 11. AI Agent Engineer

An **AI Agent Engineer** builds and sets up individual AI agents for defined tasks, often on a vendor's agent platform. An **agent** is a system where the model chooses steps and uses tools.

For example, a shop needs one agent that answers order questions and passes anything unusual to a person.

**Why we need the role.** Many business tasks are narrow and repeated.

| Responsibility | What it involves |
| --- | --- |
| Build the agent | One agent for one task, such as answering order questions |
| Connect tools | Give it access to the systems it needs, and nothing more |
| Write its instructions | Behavior, limits and when to hand over to a person |
| Test and adjust | Run real cases through it and correct what fails |

```
Skills:  Python or a low-code agent builder · tool calling
         prompt design · testing with real conversations
```

**A low-code agent builder is a tool where we configure an agent mostly without writing code.**

**In most postings it is the Agentic AI Engineer job.** Both titles ask for the same skills, and employers use one for the other.

**When the titles differ, the difference is scope.** An Agentic AI Engineer designs a system of steps, sometimes with several agents, and the controls around it. An AI Agent Engineer builds one agent for one task, often by configuration on the agent builder of a cloud vendor or a CRM (Customer Relationship Management) vendor.

## 12. LLM Engineer

An **LLM Engineer** works on large language models themselves, as well as on the applications that use them: fine-tuning, serving and optimizing the model. An **LLM** is a model trained on a very large amount of text.

For example, a company fine-tunes a small open model to sort tickets, which costs far less for each ticket than a large model.

**Why we need the role.** Sometimes a general model is too large, too slow or not exact enough.

| Responsibility | What it involves |
| --- | --- |
| Fine-tune | Adapt an open model to a domain, often with LoRA (Low-Rank Adaptation) |
| Serve and optimize | Quantization, batching and inference servers |
| Evaluate models | Benchmarks and task-specific evaluations |
| Build on the model | RAG and prompts, as an AI Engineer would |

An **open model** is one whose weights we can download, and **LoRA** is a way to fine-tune that trains only a small set of extra weights. A **benchmark** is a standard test used to compare models.

**Quantization means storing the model's weights with fewer bits,** so it needs less memory and often answers faster, with a small loss of quality.

```
Skills:  Python · PyTorch · Hugging Face Transformers · LoRA
         inference optimization · GPU basics · model evaluation
```

**The role sits between an AI Engineer and an ML Engineer.** An AI Engineer mostly takes the model as it is. An LLM Engineer often changes it by fine-tuning, or runs it on the company's own GPUs.

**Postings disagree about what the title means.** Some describe ordinary application work, and some describe model work close to research. The responsibilities show which: PyTorch, LoRA and GPU work mean the second kind.

## 13. LLMOps Engineer

An **LLMOps Engineer** runs language model applications in production: deployment, evaluation, monitoring, cost and safety.

For example, a provider releases a new model version. The team runs its test questions and finds that the answers became worse, before any user sees them.

**Why we need the role.** A model application can get worse, slower or more expensive without any error.

| Responsibility | What it involves |
| --- | --- |
| Version | Prompts, models and their settings, released like code |
| Evaluate on each change | A fixed set of test questions run before every release |
| Monitor | Latency, tokens, cost per request, and answer quality |
| Control cost | Caching, and routing simple requests to cheaper models |
| Guard | Prompt injection checks, and filters for personal data |

**Routing means choosing which model gets a request,** and **prompt injection** is text that tries to make the model ignore its instructions.

```
Skills:  Python · LLM tracing tools such as Langfuse or LangSmith
         evaluation pipelines · CI/CD · an AI gateway · one major cloud
```

**It is like MLOps for a model that nobody on the team trained.** Usually there is no training pipeline and no retraining. The model changes when the provider releases a new version, so the work moves to prompts, evaluation and cost per request.

**It is almost never a title on its own.** The work appears inside AI Platform, MLOps and AI Engineer postings, so we learn the skills and search for those titles.

## 14. Telling the roles apart

**Three questions** tell us where almost any posting belongs, whatever its title.

For example, a posting has the title "AI Specialist", but it asks the person to write production code for one customer. So it describes a Forward Deployed Engineer.

**Why we need the questions.** Titles change and overlap, but these answers do not depend on the title.

<div style="break-inside: avoid">

```
Does the person write the production code?
  no   →  AI Solutions Architect
  yes  →  Who uses what they build?
            one customer           →  Forward Deployed Engineer
            other engineers        →  AI Platform, MLOps, LLMOps
            the product's users    →  Does the work change the model?
                                        yes  →  LLM Engineer
                                        no   →  AI Engineer and its variants
```

</div>

**We read the responsibilities, not the title.** Titles in this area change every year, and the same title can mean different work at two companies. The responsibilities part of a posting usually answers the three questions in a few lines.

## The pieces together

| Role | In one line |
| --- | --- |
| AI Engineer | Builds product features on models somebody else trained |
| Forward Deployed Engineer | Makes the product work inside one customer, and writes the code |
| Agentic AI Engineer | Builds systems where the model chooses steps and takes actions |
| AI Solutions Architect | Designs the system and hands it to the team that builds it |
| Applied AI Engineer | Solves one business problem, with whatever model fits |
| AI Platform Engineer | Gives other teams one way to call, serve and monitor models |
| MLOps Engineer | Trains, deploys, watches and retrains in-house models |
| Generative AI Engineer | An AI Engineer, sometimes with images, audio or video |
| AI Agent Engineer | Builds one agent for one task, often on a vendor platform |
| LLM Engineer | Fine-tunes, serves and optimizes the model itself |
| LLMOps Engineer | Runs model applications in production: evaluation, cost, safety |

For example, a software company adds an AI support assistant to its product. An AI Engineer builds the feature that answers customers from the help articles. An Agentic AI Engineer lets it issue refunds through a tool that needs a person's approval above a set amount. **The AI Platform team runs the gateway that every model call goes through.** It also does the LLMOps work: an evaluation run on every prompt change, and a cost report for each team.

**Two other roles work on models.** An LLM Engineer fine-tunes a small open model to sort incoming tickets, because the large model is too expensive for that volume. An MLOps Engineer keeps retraining the existing churn model, which predicts which customers will leave.

**A bank wants the assistant but requires its data to stay in its own cloud.** An AI Solutions Architect designs that setup, and a Forward Deployed Engineer spends six weeks at the bank connecting it to their ticket system. **Two months later the model provider releases a new version,** and the answers for the bank get worse. The evaluation run fails before the change reaches the bank, so the release waits.

**The titles change faster than the work.** Three things stay the same: who uses what we build, whether we change the model, and whether we write the code ourselves.

**Practice:** take one job posting and answer the three questions about it, and then name the closest title in this list.
