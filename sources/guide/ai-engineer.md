# AI Engineer

## 1. What is an AI Engineer?

An **AI (Artificial Intelligence) Engineer** is a software engineer who builds products on top of AI models, but who does not usually build the models. A **model** is a program that has learned how to produce an answer from a very large number of examples.

For example, a support team wants replies to customers to be written automatically. An AI Engineer chooses the model, sends it the customer's question with the right help articles, and checks the reply before anyone sees it.

**Why we need it.** A model alone is not a product. Someone has to connect it to our data and our application and make it reliable.

**The work is connecting a model to a product, not research.** We choose a model, give it the right **context**, which is the information it needs for this request, handle what it returns, and make the result reliable enough to release.

**We use a model that someone else built.** We pay for access to it, or we download one that is free to use. We call a model in much the same way as we call a database, and our skill is in everything around that call.

## 2. Roles and responsibilities

The job has seven main responsibilities. Each one is a decision or a task around the model call.

For example, a chat feature answers well in testing, but in production one user pastes a whole book into it. That single request costs far more than the rest, so we need a limit on the input.

**Why we need them.** A model call that works in a demo can still be slow, costly, unsafe or wrong with real users.

| Responsibility | What it involves |
| --- | --- |
| Choosing a model | Matching capability, latency and cost to the task |
| Designing prompts | Getting reliable output from an unreliable component |
| Supplying context | Retrieving the right data and fitting it in the window |
| Handling output | Validating, parsing, and deciding what to do when it is wrong |
| Evaluating | Measuring quality, because tests alone cannot |
| Controlling cost | Tokens are billed, so design decisions are spending decisions |
| Guarding | Preventing prompt injection, leaks and unsafe output |

A **prompt** is the text that we send to the model. **Latency** is how long we wait for the answer, and the **window** is the largest amount of text the model can take in at once. A **token** is a small piece of text, often a word or part of a word, and providers charge by the number of tokens.

**Prompt injection is an attack through the text.** Someone writes instructions inside a message or a document, and the model follows them as if they were ours.

**Evaluation is the part that is new.** Most ordinary code is either right or wrong, but a model's answer can be better or worse. So the job includes deciding what "good enough" means and then measuring it.

## 3. Impact on product development

Adding a model to a product changes how we specify, test and pay for a feature.

For example, a team writes a test that expects one exact summary. The test fails on the next run, because the model words the same summary differently.

**Why we need to understand this.** A team that plans a model feature like any other feature will promise results that it cannot guarantee.

<div style="break-inside: avoid">

| Before | With a model in the product |
| --- | --- |
| Features are specified exactly | Behavior is guided, not specified |
| Output is deterministic | The same input can give different output |
| Testing checks correctness | Evaluation estimates quality |
| Cost is servers | Cost is per request, and grows with use |
| A bug is a defect | A wrong answer may be within normal behavior |

</div>

**Deterministic means that the same input always gives the same output.** Most ordinary code works like this. A language model usually does not, because it picks each next token with some randomness.

**Products can now do things that nobody could specify.** We could not write exact rules for summarizing, drafting, sorting free text into groups or answering questions in everyday language. A model can do these tasks, and that is what changed.

**However, we lose certainty.** A feature built on a model needs a plan for the times when the model is wrong. We make that plan while we design the feature, not afterwards.

## 4. AI Engineer against ML Engineer

An **ML (Machine Learning) Engineer** produces the models and the systems that train them. An AI Engineer builds products that use those models.

For example, a company that wants a chatbot over its own documents needs an AI Engineer. However, a company that wants its own fraud model trained on its payment records needs an ML Engineer.

**Why we need to know the difference.** The two jobs need different skills, so hiring or preparing for the wrong one wastes time.

<div style="break-inside: avoid">

| | AI Engineer | ML Engineer |
| --- | --- | --- |
| Builds | Products that use models | The models, and the systems that train them |
| Starts from | A model that already exists | Data |
| Main skills | Software engineering, prompting, retrieval | Statistics, modeling, training pipelines |
| Typical output | A feature in an application | A trained model and a serving endpoint |
| Cares about | Latency, cost, correctness of the answer | Accuracy, drift, training cost |

</div>

**Retrieval** means finding the right documents to send with a request. A **serving endpoint** is an address that our application calls to use the model, and **drift** means that a model gets worse because real data slowly stops looking like its training data.

**The main difference is whether we change the model's weights.** **Weights** are the numbers inside a model that training sets. An ML Engineer produces and improves them, and an AI Engineer mostly takes them as they are and builds around them.

**The two jobs sometimes overlap.** **Fine-tuning** means training an existing model a little more on our own examples. It changes the weights, and AI Engineers sometimes do it too.

## 5. AI Engineer against Data Scientist

A **Data Scientist** uses data to answer questions and to support decisions. An AI Engineer uses models to release working features.

For example, a Data Scientist finds out why customers cancel and presents the reasons to managers. An AI Engineer builds the assistant that customers use every day.

**Why we need to know the difference.** Both roles work with data and models, so it is easy to confuse their work.

| | AI Engineer | Data Scientist |
| --- | --- | --- |
| Goal | Release a working feature | Answer a question about the data |
| Output | Production code | An analysis, a model, a recommendation |
| Audience | Users | Decision makers |
| Ends when | It runs reliably for everyone | The question is answered |

The two roles use many of the same tools, but their work is finished at different points.

## 6. How does AI fit into modern software development?

A model fits into software as one more **remote dependency**, which means a service that our code calls over the network, but this one has some unusual properties.

For example, if a model provider becomes slow one afternoon, our page still loads, because we had set a timeout. The page shows the text without a summary.

**Why we need this view.** It lets us reuse what we already know about calling other services.

<div style="break-inside: avoid">

| Like any dependency | Unlike any dependency |
| --- | --- |
| Called over the network | Answers differently to the same input |
| Can be slow, or unavailable | Can be confidently wrong |
| Costs money per call | Cost varies with the length of the input |
| Needs timeouts and retries | Needs evaluation, not only tests |

</div>

**The usual protections for a service apply to it.** A **timeout** stops waiting after a set time, a **retry** tries the call again, and a **circuit breaker** stops calling a failing service for a while. **Caching** saves an answer to reuse it, and **observability** means that our logs and measurements show what happened.

**So the design around a model looks much like the design around a slow third-party API (Application Programming Interface).** An **API** is the set of calls that a service offers to other programs.

<div style="break-inside: avoid">

## 7. AI, Machine Learning, Deep Learning and Generative AI

**AI, [Machine Learning](#8-what-is-machine-learning), [Deep Learning](#10-what-is-deep-learning) and Generative AI** are nested inside each other, so they are not four choices that we pick between.

For example, a spam filter and a tool that writes emails are both AI, but only the second one is generative AI.

**Why we need this.** People often use the four words as if they meant the same thing, which confuses a design discussion.

<svg viewBox="0 0 760 210" width="100%" font-family="Calibri, Carlito, Arial" font-size="12" text-anchor="middle">
  <rect x="30" y="0" width="480" height="205" rx="6" fill="#e3eaf2"/>
  <rect x="60" y="36" width="420" height="159" rx="6" fill="#a9c1d9"/>
  <rect x="90" y="72" width="360" height="113" rx="6" fill="#4a7db5"/>
  <rect x="120" y="110" width="300" height="65" rx="6" fill="#1f3f63"/>
  <text x="270" y="22" fill="#111">Artificial Intelligence</text>
  <text x="270" y="58" fill="#111">Machine Learning</text>
  <text x="270" y="95" fill="#fff">Deep Learning</text>
  <text x="270" y="147" fill="#fff">Generative AI</text>
  <g text-anchor="start" fill="#777" font-size="11">
    <text x="530" y="22">Imitates intelligence</text>
    <text x="530" y="58">Learns its rules from data</text>
    <text x="530" y="95">Neural networks with many layers</text>
    <text x="530" y="147">Produces new content</text>
  </g>
</svg>

</div>

**Each inner box is one way of doing the thing in the box around it.** So generative AI, as we meet it in products today, is deep learning, which is machine learning, which is artificial intelligence. Some older and simpler ways of generating text do not use deep learning.

| Term | Means |
| --- | --- |
| Artificial Intelligence | Any system that performs tasks needing intelligence |
| Machine Learning | AI where the rules are learned from data, not written |
| Deep Learning | Machine learning using neural networks of many layers |
| Generative AI | Deep learning that produces new content rather than a label |

**A label is a short answer that names a group,** such as "spam" or "not spam". Generative AI instead produces something new, such as a paragraph, an image or a piece of code.

<div style="break-inside: avoid">

## 8. What is Machine Learning?

**Machine Learning** is the practice of teaching a program the rules from examples, instead of writing the rules ourselves.

For example, we cannot list every rule that makes an email spam. However, we have thousands of emails that people already marked as spam, and a program can learn from them.

**Why we need it.** For many tasks nobody can write the rules down, but we can collect examples of correct answers.

```
Traditional     rules  +  data    →  answers
Machine Learning data  +  answers →  rules
```

</div>

**Machine learning works in the opposite order to traditional programming.** In traditional programming we give rules and data and get answers, but in machine learning we give data and answers and get rules. In the same way, a model can learn the rules for recognizing a cat from enough labeled photographs.

## 9. The types of Machine Learning

**Machine Learning has three main types,** and they differ in what the program learns from.

For example, a shop with no marked data about its customers cannot use supervised learning to sort them. However, unsupervised learning can still group the customers who buy in a similar way.

**Why we need to know them.** The data that we have decides which type we can use.

| Type | Learns from | Example |
| --- | --- | --- |
| Supervised | Labeled examples | Spam or not spam, from marked emails |
| Unsupervised | Unlabeled data | Grouping customers by behavior |
| Reinforcement | Rewards for actions taken | A model learning to play a game |

**Labeled means that each example comes with its correct answer.** A **reward** is a score that tells the program how good its last action was.

**Most machine learning in production is supervised learning,** because most business problems already have past answers that we can learn from.

**Current language models were built with a fourth type, self-supervised learning.** The labels come from the data itself. We hide the next word in a sentence and ask the model to predict it, so no person has to label anything. That is why this method could use huge amounts of text.

**Chat models get more training after that.** People rate or correct the answers, and the model is adjusted so that it follows instructions better.

## 10. What is Deep Learning?

**Deep Learning** is machine learning that uses [neural networks](#11-what-is-a-neural-network) with many layers. "Deep" refers to the number of layers.

For example, in a photograph, the first layers find edges, later layers join the edges into shapes, and the last layers join the shapes into objects such as a face. So each layer builds on the one before it.

**Why we need it.** Images, sound and language are too complex for a person to describe by hand.

**Deep learning removed most of the need for feature engineering.** **Feature engineering** means that a person decides which properties of the data matter, such as the number of links in an email. A deep network works this out itself when it has enough data and computing power.

<div style="break-inside: avoid">

## 11. What is a neural network?

A **neural network** is a set of connected units arranged in **layers**, which are groups of units in a row. Each connection has a **weight**, a number that is adjusted during training.

For example, to read a handwritten digit, the input layer takes the brightness of each dot in the picture, and the output layer gives a score for each digit from 0 to 9.

**Why we need it.** It can learn a very complicated rule that we could not write by hand.

```
input  →  layer  →  layer  →  layer  →  output
```

</div>

**Each unit does a small calculation.**

1. It takes numbers in.
2. It multiplies them by its weights.
3. It adds them up, together with one extra number called the **bias**.
4. It applies a simple function.
5. It passes the result on.

**Training means adjusting the weights.**

1. The network makes a prediction.
2. We measure the error.
3. Every weight is moved a little in the direction that would have made the error smaller.

This method is called **gradient descent**, and repeating it over many examples is how the network learns.

**A trained model is mostly its weights.** When we download a model, we mostly download numbers, together with a description of how they are connected. A text model also comes with a **tokenizer**, which splits text into tokens. When we run the model, it does arithmetic with these numbers.


## The pieces together

| Term | In one line |
| --- | --- |
| AI Engineer | Builds products on models somebody else trained |
| Against an ML Engineer | One releases features on a model, the other produces the model |
| Against a Data Scientist | One builds software, the other answers questions with data |
| Artificial Intelligence | Any system doing work that needs intelligence |
| Machine Learning | Rules learned from data instead of written down |
| Supervised, unsupervised, reinforcement | Labeled examples, unlabeled data, rewards |
| Deep Learning | Machine learning with many-layered neural networks |
| Generative AI | The part of deep learning that produces content |
| Neural network | Weights adjusted until the output matches the examples |

For example, a team adds a "summarize this thread" button, and no one on the team trains anything. The team chooses a model, decides what text to send, writes the instruction and keeps its versions, limits the length of the answer, and decides what to show when the model is unavailable or wrong.

**The team also collects a set of sample threads.** With this set, we can tell whether a change to any of those choices made the summaries better. These tasks are the job, and none of them is machine learning in the older sense.

**The role exists because a feature that once needed a research team now needs only an integration.** People who do the job well do not need to know how the model was trained. They know that they cannot easily change the model, that we control everything around it, and that the parts around it decide whether the product succeeds.

**Practice:** pick one feature in an app that we use and write down which model it might call, what text it would send, and what it should show when the model fails.
