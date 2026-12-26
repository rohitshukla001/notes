# Notes site — project instructions

## Voice in the PDF documents

Write the documents in first person plural. Use **we**, never **you**.

This applies to every PDF under `notes/` and `docs/`, on every revision, including
small edits to a single sentence. It is a rule about the finished document, not a
starting preference to be traded away.

Replace the whole family, not just the subject pronoun, or the result reads as a
half-finished find and replace:

| Second person | Use instead | Example |
| --- | --- | --- |
| you (subject) | we | "You describe what data you want" → "We describe what data we want" |
| you (object) | us | "That gives you rows 41 to 60" → "That gives us rows 41 to 60" |
| your | our | "your pagination breaks" → "our pagination breaks" |
| yourself | ourselves | "If you find yourself writing a loop" → "If we find ourselves writing a loop" |
| you're / you'd | we're / we'd | "You'd do ORDER BY ..." → "We'd do ORDER BY ..." |

Two things this rule does not touch:

- **Code.** Identifiers, string literals, and SQL or shell comments stay exactly as
  written, even when they contain "you".
- **Imperatives.** "Always name the columns", "Watch query plans" and similar have no
  pronoun to convert. Leave them alone rather than forcing a "we" in.

Some sentences break when converted literally and need rewriting instead. "Future you
will read this code more than you write it" became "We will read this code more often
than we write it".

# Writing Style

## Our Tone

* Friendly and direct, like explaining something to a colleague.
* Use "we" instead of "you" wherever possible.
* Calm and factual. Explain both benefits and drawbacks without dramatic claims.
* Keep the explanation natural and easy to follow.

## Our Wording

* Use simple, everyday English that is easy for Indian readers to understand.
* Prefer simple words over complex ones. For example, use "old copies" instead of "stale copies".
* Do not add explanations of technical terms, in brackets or in extra sentences. Explain only short forms, by writing the full form the first time it appears in a document, such as "LRU (Least Recently Used)". After that, write only "LRU". Never repeat the full form.
* Use full sentences with short, clear wording.
* Keep one main idea in each sentence.
* Connect ideas using simple words like "so", "but", "however", and "for example".
* Avoid unnecessary technical jargon, fancy words, and complicated sentence structures.

## Our Writing Rules

* Preserve the original meaning. Do not change the technical concept.
* Use fewer words without removing important information.
* Remove repetition and unnecessary details.
* Keep explanations easy to understand, even for beginners.
* Use paragraph format by default, not bullet points. Use a numbered list for the steps of a process.
* Explain the concept directly without unnecessary introductions or conclusions.
* When rewriting text, do not add information that is not present in the original text. A new topic can have new examples.
* Keep the explanation concise but complete.

**Main goal:** Explain technical concepts in the simplest possible English, as if we are explaining them to a colleague who is learning the topic.

## Our Topic Format

Start a topic with its name in bold and a plain definition. Then give an example that begins with "For example,". Then explain why we need it and how it works.

# Working on the PDFs

* Answer doubts in chat. Change a PDF only when I ask.
* "Show me first" means show the text only, without changing the PDF.
* Add the text I paste as it is written.
* Do only what I asked. Do not add extra files or explanations.
* Keep every PDF's markdown source and the build script in this repo. Edit the source, never the PDF.
* The sources for `guide/` are in `sources/guide/`. Run `npm install` once in `sources/`, then build with `node sources/render.mjs sources/guide/<name>.md guide/<name>.pdf`.

# Software Architecture Diagram Standards

Whenever I ask for a software architecture diagram or system design visual:

1. **Save as Separate Files:** Always save both an editable `.drawio` file and a preview `.svg` file into the `diagrams/` folder using a descriptive filename (e.g., `diagrams/vertical-scaling.drawio` and `diagrams/vertical-scaling.svg`).
2. **Never Use Mermaid or Emojis:** Do NOT use Mermaid (`flowchart`), ASCII text boxes, or Unicode emojis (`📱`, `🗄️`) to represent hardware.
3. **Direct File Generation (No Connector Needed):**
   - Write valid `.drawio` XML (`<mxfile>`) directly to disk using built-in draw.io stencil shapes (such as `shape=cylinder3` for databases and standard network/hardware icons for phones, laptops, desktops, server racks, and load balancers—not plain rectangles).
   - Also export a matching standalone `.svg` file with crisp vector icons so I can preview it immediately.
4. **Visual Style (Reference Standard):**
   - **Layout:** Clean left-to-right flow (Clients -> Routing/Logic -> Server -> Data).
   - **Styling:** Crisp black outlines (`#000000`), bright flat fills (cyan/blue `#00C2FF` for clients and database cylinders, green `#2ECC71` or warm orange `#F39C12` for servers/scaling).
   - **Connections:** Clean, solid black two-way arrows (`<-->`) for request/response flows, and bold labeled arrows for scaling or state transitions.
   - **Minimal Text:** Keep labels short (1–4 words per icon). Avoid long descriptions inside boxes.
   - **Voice:** Follow the project's first-person plural (**we / our**) rule if any explanatory notes are included.
