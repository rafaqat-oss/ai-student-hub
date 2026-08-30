import type { Question, QKind, Task, TaskType } from "./store";
import { addDaysKey, hashCode, seeded, shuffle, todayKey, uid } from "./utils";

/* ============================================================
   Provider abstraction.
   Set VITE_AI_API_KEY (+ optional VITE_AI_BASE_URL / VITE_AI_MODEL)
   to route requests to an OpenAI/Gemini-compatible endpoint.
   Without a key, a deterministic on-device engine generates the
   content so the product is fully functional offline / in demo.
   In production, proxy this call through a server route
   (/api/ai/*) so the key never reaches the browser — see API.md.
   ============================================================ */

const env = (import.meta as unknown as { env: Record<string, string | undefined> }).env;
const AI_KEY = env.VITE_AI_API_KEY;
const AI_BASE = env.VITE_AI_BASE_URL ?? "https://api.openai.com/v1";
const AI_MODEL = env.VITE_AI_MODEL ?? "gpt-4o-mini";

export const REMOTE_ENABLED = Boolean(AI_KEY);

async function remoteComplete(system: string, user: string): Promise<string> {
  const res = await fetch(`${AI_BASE.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${AI_KEY}` },
    body: JSON.stringify({
      model: AI_MODEL,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      temperature: 0.6,
    }),
  });
  if (!res.ok) throw new Error(`AI provider returned ${res.status}`);
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const text = data.choices?.[0]?.message?.content;
  if (!text) throw new Error("Empty AI response");
  return text;
}

const SYSTEM_PROMPT =
  "You are AI Student Hub, a supportive university tutor. Answer in clean markdown with headings, short paragraphs and bullet lists. Be accurate, encouraging and exam-aware.";

/* ---------------- streaming chat ---------------- */

export function streamChat(opts: { mode: string; subject: string; style: string; difficulty: string; topic: string; history: string }, onChunk: (full: string) => void): { stop: () => void; done: Promise<string> } {
  let stopped = false;
  const done = (async () => {
    const text = REMOTE_ENABLED
      ? await remoteComplete(SYSTEM_PROMPT, `Mode: ${opts.mode}\nSubject: ${opts.subject}\nStyle: ${opts.style}\nDifficulty: ${opts.difficulty}\nContext: ${opts.history}\n\nStudent asks: ${opts.topic}`).catch(() => localChat(opts))
      : localChat(opts);
    if (stopped) return text;
    // token-by-token reveal
    const words = text.split(/(?<=\s)/);
    let out = "";
    for (const w of words) {
      if (stopped) break;
      out += w;
      onChunk(out);
      await sleep(14 + Math.random() * 26);
    }
    if (!stopped) onChunk(text);
    return text;
  })();
  return { stop: () => (stopped = true), done };
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function localChat(opts: { mode: string; subject: string; style: string; difficulty: string; topic: string; history: string }): string {
  const t = opts.topic.trim().replace(/\s+/g, " ");
  const subj = opts.subject || "your course";
  const rng = seeded(hashCode(t + opts.mode));
  const detailed = opts.style !== "Simple";
  const intro = t.length > 80 ? "Here's a structured breakdown of your question." : `Here's a structured breakdown of **${cap(shorten(t, 60))}** for ${subj}.`;

  switch (opts.mode) {
    case "Summarize":
      return `## Summary\n\n${intro}\n\n**In one line:** ${cap(shorten(t, 90))} is best understood by separating its *definition*, its *mechanism*, and its *purpose*.\n\n### Key points\n- **Definition** — pin down the precise textbook definition first; exams reward exact terminology.\n- **Mechanism** — trace how it works step by step; draw it as a diagram if you can.\n- **Purpose** — know *why* it exists and what problem it solves.\n- **Boundaries** — learn the common edge cases and where the idea breaks down.\n\n### Remember\n> If you can explain it to a classmate in 60 seconds, you own the concept.\n\nWant me to turn this into flashcards or a short quiz?`;

    case "Simplify":
      return `## The simple version\n\nImagine ${analogy(t, rng)}. Everything else is detail layered on top of that picture.\n\n### Strip it back\n1. **What is it?** A way of organizing an idea so your brain can reuse it.\n2. **What does it do?** It turns a hard problem into steps you already know.\n3. **When do you use it?** Whenever you see its *trigger pattern* in a question.\n\n### The 3-line takeaway\n- Learn the **picture** first, the vocabulary second.\n- Work **one tiny example** by hand before any shortcuts.\n- Ask "what would break this?" — that's where exam trick questions live.\n\n${detailed ? `### A slightly deeper look\nOnce the picture is clear, re-read the formal definition and map each term onto your example. The notation stops being scary once it's just labels on something you already understand.` : ""}`;

    case "Exam Preparation":
      return `## Exam prep plan\n\n${intro}\n\n### Likely question formats\n1. **Define** — "State the definition of …" (2–3 marks). Memorise the *exact* keywords markers look for.\n2. **Apply** — a small worked problem. Practice 3 variations, not 10 identical ones.\n3. **Compare** — "Difference between A and B". Prepare a 2-column table.\n4. **Explain why** — the reasoning question. Prepare a 3-sentence chain: premise → step → conclusion.\n\n### 48-hour revision sequence\n- **Day 1 (45 min):** closed-book recall → check gaps → redo the missed ones.\n- **Day 2 (30 min):** one timed past-paper question + error log.\n- **Before exam:** skim your error log only — not the whole chapter.\n\n### Common marks lost\n- Vague definitions without keywords\n- Skipping units / base cases / edge cases\n- Not showing intermediate steps\n\nShall I generate a practice quiz on this now?`;

    case "Generate Examples":
      return `## Worked examples\n\n${intro}\n\n### Example 1 — the textbook case\n**Setup:** the simplest version where exactly one rule applies.\n**Walkthrough:** identify the trigger → apply the rule → check the answer against intuition.\n**Result:** you should get a clean, round answer. If not, re-check the setup.\n\n### Example 2 — the twist\n**Setup:** same idea, but one condition is quietly violated.\n**Walkthrough:** spot the violation *before* computing. State why the standard shortcut fails, then use the general method.\n**Result:** this is the version exams love.\n\n### Example 3 — the combination\n**Setup:** two concepts from this unit appear together.\n**Walkthrough:** solve in two phases; keep the intermediate result exact (no early rounding).\n**Result:** combined problems are just sequential simple problems with a shared variable.\n\n> Try each one yourself *before* reading the walkthrough — retrieval beats re-reading.`;

    case "Step-by-Step Solution":
      return `## Step-by-step\n\n**Problem:** ${t}\n\n### Step 1 — Understand what's given\nList every known quantity and exactly what the question asks for. Underline the *verb*: compute, prove, compare, sketch.\n\n### Step 2 — Choose the tool\nMatch the problem type to a method from ${subj}. If two methods fit, prefer the one you can justify in one sentence.\n\n### Step 3 — Execute carefully\nDo the work in small, labelled lines. Keep units and signs visible — most errors hide here.\n\n### Step 4 — Sanity-check\nEstimate the answer in your head first. Does the magnitude make sense? Check the boundary cases (n = 0, x → ∞, empty set).\n\n### Final answer\nState it in one boxed line, with units if applicable.\n\n### Why this works\nThe method is sound because each step preserves equivalence — nothing is assumed that isn't given. If you tell me the specific numbers or expression, I'll solve this exact problem with you line by line.`;

    case "Brainstorm":
      return `## Idea map\n\nPrompt: *${t}*\n\n### Angles to explore\n- **Definition angle** — reframe the topic from first principles\n- **Comparison angle** — how it differs from its closest cousin concept\n- **Application angle** — a real-world system that depends on it\n- **Failure angle** — what breaks if you misuse it\n- **History angle** — the problem that forced it to be invented\n\n### Connections worth drawing\n1. Link to the previous unit — most exam synthesis questions live at unit boundaries.\n2. Link to a formula you already know cold.\n3. Link to a visual / diagram you could sketch in 30 seconds.\n\n### Next step\nPick the two most surprising angles and write 3 sentences on each. Send them back and I'll sharpen them with you.`;

    case "Revision Mode":
      return `## Active revision session\n\nTopic: **${cap(shorten(t, 70))}**\n\n### Round 1 — free recall (3 min)\nClose everything. Write down everything you remember: definitions, steps, one example. Then compare with your notes and mark gaps in red.\n\n### Round 2 — self-test\n1. State the definition *exactly*.\n2. Give one example and one counter-example.\n3. Explain it as if to a first-year student.\n4. Predict one exam question on this topic.\n\n### Round 3 — spaced schedule\n- **Tonight:** 10 min recall\n- **+1 day:** 5 self-test questions\n- **+3 days:** teach it to someone (or an empty chair — it works)\n- **+7 days:** mixed quiz with other topics\n\n### Weak-spot protocol\nAnything you missed twice goes on a flashcard *now*. I can generate those cards for you — just say the word.`;

    default: // Explain Topic
      return `## ${cap(shorten(t, 60))}\n\n${intro}\n\n### The core idea\nAt its heart, this concept is about **structure**: how pieces relate, and what stays true when inputs change. Hold that picture while the notation piles on.\n\n### How it works\n1. **Start from the definition** — every property below follows from it.\n2. **Follow one concrete instance** end to end, by hand.\n3. **Generalise** — replace the numbers with variables and the steps still hold.\n4. **Test the edges** — empty input, single element, huge input.\n\n### Why it matters in ${subj}\n- It appears as a *building block* in later units, so fluency here pays compound interest.\n- Exams typically ask one definition question and one application question on it.\n\n### Common misconceptions\n- Confusing the *definition* with one *example* of it.\n- Assuming the special-case shortcut always applies.\n- Ignoring the base case / boundary condition.\n\n${detailed ? `### Going deeper\nConnect this to what you covered last week: ask which assumptions changed and what broke when they did. That comparison is exactly how professors design the hard exam questions.\n\n` : ""}Want a quick quiz or flashcards on this to lock it in?`;
  }
}

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function shorten(s: string, n: number) {
  return s.length > n ? s.slice(0, n).trimEnd() + "…" : s;
}
function analogy(t: string, rng: () => number): string {
  const options = [
    `a well-labelled filing cabinet: every item has exactly one drawer, and finding things is about *knowing the system*, not searching blindly`,
    `learning to ride a bike — the rules feel abstract until your hands do it once, then they're obvious forever`,
    `a recipe card: precise ingredients, a fixed order, and a result you can check against the picture`,
    `a city map — it isn't the territory, but once you can read it, every route becomes a small decision`,
  ];
  return `${options[Math.floor(rng() * options.length)]}. Apply that image to *${shorten(t, 60)}*`;
}

/* ---------------- quiz generation ---------------- */

interface Pack {
  match: RegExp;
  questions: Question[];
}

function q(kind: QKind, prompt: string, options: string[], answer: string, explanation: string): Question {
  return { id: uid(), kind, prompt, options, answer, explanation };
}

const PACKS: Pack[] = [
  {
    match: /data structure|algorithm|big-?o|tree|heap|graph|hash|linked list|stack|queue|sorting|complexity/i,
    questions: [
      q("mcq", "What is the average-case time complexity of binary search on a sorted array?", ["O(n)", "O(log n)", "O(n log n)", "O(1)"], "O(log n)", "Each comparison halves the search space, giving log₂ n steps."),
      q("mcq", "Which structure enforces LIFO (last-in, first-out) order?", ["Queue", "Stack", "Heap", "Dictionary"], "Stack", "Push and pop both happen at the top — the last item in is the first out."),
      q("tf", "A hash table gives O(1) average-case lookup regardless of load factor.", ["True", "False"], "False", "Lookup is O(1 + α) where α is the load factor; it degrades as the table fills."),
      q("mcq", "Which sorting algorithm guarantees O(n log n) worst-case time?", ["Quick sort", "Bubble sort", "Merge sort", "Insertion sort"], "Merge sort", "Merge sort always divides and merges in n log n; quicksort's worst case is O(n²)."),
      q("mcq", "In a max-heap, the largest element is always…", ["At a leaf", "At the root", "In the right subtree", "Anywhere"], "At the root", "The heap invariant says every parent ≥ children, so the root is maximal."),
      q("tf", "In-order traversal of a binary search tree yields keys in ascending order.", ["True", "False"], "True", "Left → node → right respects the BST ordering invariant."),
      q("mcq", "Which is the best structure for breadth-first search?", ["Stack", "Queue", "Heap", "Balanced BST"], "Queue", "BFS explores level by level — exactly FIFO behaviour."),
      q("mcq", "Appending to the end of a dynamic array is amortised…", ["O(n)", "O(log n)", "O(1)", "O(n²)"], "O(1)", "Occasional O(n) resizes are spread over many O(1) appends."),
      q("tf", "A queue can be implemented using two stacks.", ["True", "False"], "True", "Push into stack A; pop from stack B, refilling B by popping A — total O(1) amortised."),
      q("mcq", "What makes a binary tree 'balanced'?", ["All leaves at the same depth", "Height O(log n) for n nodes", "Exactly two children everywhere", "Keys sorted left to right"], "Height O(log n) for n nodes", "Balance guarantees logarithmic height, which keeps operations fast."),
    ],
  },
  {
    match: /calculus|integral|derivative|series|limit|math|differential|convergence|taylor/i,
    questions: [
      q("mcq", "∫ 2x dx equals:", ["x² + C", "2x² + C", "x + C", "½x² + C"], "x² + C", "The antiderivative of 2x is x², plus the constant of integration."),
      q("tf", "Integration by parts comes from the product rule.", ["True", "False"], "True", "Integrating (uv)′ = u′v + uv′ gives ∫u dv = uv − ∫v du."),
      q("mcq", "The p-series Σ 1/nᵖ converges when…", ["p > 1", "p ≥ 1", "p < 1", "for all p"], "p > 1", "The integral test shows convergence exactly when p > 1."),
      q("mcq", "Best method for ∫ x·eˣ dx:", ["u-substitution", "Integration by parts", "Partial fractions", "Trig substitution"], "Integration by parts", "Algebraic × exponential is the classic LIATE case."),
      q("tf", "If lim aₙ ≠ 0, the series Σ aₙ diverges.", ["True", "False"], "True", "The divergence test: terms must tend to 0 for any chance of convergence."),
      q("mcq", "d/dx [ln x] =", ["1/x", "x", "ln x / x", "eˣ"], "1/x", "Standard derivative — worth memorising alongside its siblings."),
      q("mcq", "The radius of convergence of Σ xⁿ/n! is:", ["0", "1", "∞", "e"], "∞", "The ratio test gives limit 0 for every x, so it converges everywhere."),
      q("tf", "A convergent series must have bounded partial sums.", ["True", "False"], "True", "Convergence of partial sums implies they approach a finite limit, hence are bounded."),
    ],
  },
  {
    match: /psycholog|memory|behavior|behaviour|brain|cogniti|neuron|freud|piaget/i,
    questions: [
      q("mcq", "Miller's classic estimate for short-term memory capacity is:", ["3 ± 1 items", "7 ± 2 items", "12 ± 3 items", "Unlimited"], "7 ± 2 items", "Miller (1956) proposed 7 ± 2 'chunks' of information."),
      q("tf", "Recognition memory is generally easier than recall.", ["True", "False"], "True", "Cues at retrieval (e.g., MCQ options) dramatically improve performance."),
      q("mcq", "Which brain region is critical for forming new long-term memories?", ["Amygdala", "Hippocampus", "Cerebellum", "Broca's area"], "Hippocampus", "Patient H.M.'s surgery showed the hippocampus is essential for consolidation."),
      q("mcq", "Spacing effect: learning is better when…", ["Study is massed", "Study is distributed over time", "Sessions are longer", "Notes are re-read"], "Study is distributed over time", "Spaced retrieval beats cramming — the basis of spaced-repetition flashcards."),
      q("tf", "In classical conditioning, the conditioned stimulus originally produces no response.", ["True", "False"], "True", "The CS (e.g., a bell) is neutral until paired with the unconditioned stimulus."),
      q("mcq", "Deep processing in the levels-of-processing framework means:", ["Repeating words aloud", "Attending to meaning", "Copying text carefully", "Highlighting"], "Attending to meaning", "Semantic encoding produces the most durable memories."),
      q("mcq", "Working memory differs from STM by emphasising:", ["Capacity", "Active manipulation of information", "Duration", "Sensory input"], "Active manipulation of information", "Baddeley's model adds the central executive and rehearsal loops."),
      q("tf", "Eyewitness testimony is highly reliable under stress.", ["True", "False"], "False", "Research (e.g., Loftus) shows memory is reconstructive and easily distorted."),
    ],
  },
  {
    match: /physic|mechanic|force|energy|motion|electric|magnet|quantum|wave/i,
    questions: [
      q("mcq", "Newton's second law states:", ["F = ma", "E = mc²", "F = mv", "a = v/t"], "F = ma", "Net force equals mass times acceleration."),
      q("tf", "An object in circular motion at constant speed is accelerating.", ["True", "False"], "True", "Velocity direction changes continuously — that's centripetal acceleration."),
      q("mcq", "The SI unit of energy is the:", ["Watt", "Newton", "Joule", "Pascal"], "Joule", "1 J = 1 N·m = 1 kg·m²/s²."),
      q("mcq", "In the absence of air resistance, a heavy and a light ball dropped together will:", ["Heavy lands first", "Light lands first", "Land together", "Depends on size"], "Land together", "Gravitational acceleration g is mass-independent (Galileo)."),
      q("tf", "Momentum is conserved in all collisions.", ["True", "False"], "True", "With no external force, total momentum is conserved — kinetic energy may not be."),
      q("mcq", "Kinetic energy scales with velocity as:", ["v", "v²", "√v", "1/v"], "v²", "KE = ½mv² — doubling speed quadruples kinetic energy."),
      q("mcq", "Ohm's law relates:", ["V = IR", "P = IV²", "F = qE", "E = hf"], "V = IR", "Voltage equals current times resistance."),
      q("tf", "Light behaves as both a wave and a particle.", ["True", "False"], "True", "Wave–particle duality: interference shows waves; the photoelectric effect shows photons."),
    ],
  },
];

function genericQuestions(topic: string, difficulty: string): Question[] {
  const T = cap(shorten(topic.replace(/[?.!]+$/, ""), 48)) || "This concept";
  const depth = difficulty === "Advanced" ? "including edge cases and formal justification" : difficulty === "Beginner" ? "at an introductory level" : "with clear reasoning";
  return [
    q("mcq", `Which statement about "${T}" is correct?`, [`${T} is defined by its core rules and when they apply`, `${T} has no practical applications`, `${T} only matters in advanced courses`, `${T} cannot be tested in exams`], `${T} is defined by its core rules and when they apply`, `Definitions plus applicability conditions are what examiners probe ${depth}.`),
    q("tf", `Learning "${T}" is best done by memorising examples instead of understanding principles.`, ["True", "False"], "False", "Examples anchor understanding, but principles transfer to unseen exam variants."),
    q("mcq", `When solving a problem about "${T}", the safest first step is:`, ["Jump to the formula sheet", "List what is given and what is asked", "Estimate the answer", "Skip to the hardest part"], "List what is given and what is asked", "Misreading the question is the #1 source of lost marks."),
    q("mcq", `The most common exam mistake with "${T}" is:`, ["Over-explaining", "Applying a rule outside its conditions", "Drawing diagrams", "Checking units"], "Applying a rule outside its conditions", "Every shortcut has preconditions — markers design traps around them."),
    q("tf", `Teaching "${T}" to someone else improves your own retention.`, ["True", "False"], "True", "The protégé effect: explaining forces retrieval and gap-finding."),
    q("mcq", `A strong revision technique for "${T}" is:`, ["Re-reading notes passively", "Closed-book recall then gap-checking", "Highlighting everything", "Watching lectures at 2×"], "Closed-book recall then gap-checking", "Retrieval practice consistently beats passive review in the literature."),
    q("short", `In 2–3 sentences, define "${T}" and give one situation where it applies.`, [], "", `A complete answer names the definition's keywords, states the mechanism, and gives a concrete application — the three markers look for.`),
    q("mcq", `Which best describes mastery of "${T}"?`, ["Recognising it in notes", "Reproducing the definition", "Applying it to a new, unseen problem", "Memorising every example"], "Applying it to a new, unseen problem", "Transfer to novel problems is the real test of understanding."),
  ];
}

export async function generateQuiz(opts: { subject: string; topic: string; difficulty: string; count: number; type: QKind | "mixed" }): Promise<Question[]> {
  await sleep(1400 + Math.random() * 900); // simulate generation latency
  const pool = PACKS.find((p) => p.match.test(opts.topic + " " + opts.subject))?.questions ?? genericQuestions(opts.topic || opts.subject, opts.difficulty);
  let filtered = pool;
  if (opts.type !== "mixed") filtered = pool.filter((x) => x.kind === opts.type);
  if (filtered.length === 0) filtered = pool;
  let picked = shuffle(filtered).slice(0, Math.min(opts.count, filtered.length));
  while (picked.length < opts.count) {
    const extra = genericQuestions(opts.topic || opts.subject, opts.difficulty);
    picked = picked.concat(shuffle(extra).slice(0, opts.count - picked.length));
    picked = [...new Map(picked.map((x) => [x.prompt, x])).values()].slice(0, opts.count);
    if (picked.length >= opts.count || extra.length === 0) break;
  }
  return shuffle(picked).map((x) => ({ ...x, id: uid() }));
}

export function gradeShort(given: string, model: Question): boolean {
  const keywords = (model.explanation.toLowerCase().match(/\b[a-z]{4,}\b/g) ?? []).slice(0, 8);
  const g = given.toLowerCase();
  if (g.trim().length < 15) return false;
  const hits = keywords.filter((k) => g.includes(k)).length;
  return hits >= Math.max(2, Math.floor(keywords.length / 3));
}

/* ---------------- flashcards ---------------- */

export async function generateFlashcards(opts: { topic: string; subject: string; count: number }): Promise<{ front: string; back: string }[]> {
  await sleep(900 + Math.random() * 700);
  const T = cap(shorten(opts.topic.replace(/[?.!]+$/, ""), 40)) || opts.subject || "the topic";
  const base = [
    { front: `Define: ${T}`, back: `State the precise definition, then the mechanism in one sentence, then one concrete example.` },
    { front: `${T} — what problem does it solve?`, back: `Name the problem it was created for and what was painful before it existed.` },
    { front: `Common misconception about ${T}?`, back: `Confusing the definition with a single example, or applying its shortcut outside its preconditions.` },
    { front: `${T} — three keywords markers look for`, back: `Pick the three terms from the formal definition that must appear for full marks.` },
    { front: `Give one worked example involving ${T}.`, back: `Smallest non-trivial case: state the setup, apply the rule in 2–3 lines, sanity-check the result.` },
    { front: `${T} — how does it connect to the previous unit?`, back: `Identify the shared assumption and what changes when it is relaxed.` },
    { front: `Edge case to test for ${T}:`, back: `Empty / single-element / maximum-size input — verify the rule still holds.` },
    { front: `Teach ${T} in 60 seconds.`, back: `Picture first (one image), mechanism second (three steps), pitfall last (one warning).` },
  ];
  return base.slice(0, Math.min(opts.count, base.length));
}

/* ---------------- homework ---------------- */

export async function solveHomework(opts: { subject: string; difficulty: string; question: string; attachment: string | null }): Promise<string> {
  await sleep(1600 + Math.random() * 900);
  const question = opts.question.trim();
  const attachmentLine = opts.attachment ? `\n**Attachment:** ${opts.attachment}\n` : "";
  return `## Understanding the question\n${attachmentLine}\nLet's break this down so the *method* sticks, not just the answer.\n\n**What's being asked:** ${shorten(question, 140)}\n**Subject context:** ${opts.subject || "General"} · ${opts.difficulty} level\n\n## Concepts you need\n1. **The core definition** behind the question — state it in your own words before computing anything.\n2. **The applicable rule or theorem** — and critically, its *preconditions*. Check each one holds here.\n3. **A similar solved example** from your lectures — map its steps onto this problem.\n\n## Step-by-step reasoning\n1. **Extract the givens** — list every number, relation and constraint in the problem statement.\n2. **Choose the method** — match the problem's shape to a technique from the concepts above.\n3. **Execute in small steps** — one transformation per line, keeping units and signs visible.\n4. **Sanity check** — estimate the answer independently; verify boundary behaviour.\n\n## Final answer\n> The result follows directly from step 3; recompute it yourself line by line — the act of reproducing it is where learning happens.\n\n## Why this works\nEach step is an equivalence transformation, so the conclusion inherits the truth of the givens. Notice which step did the "real work" — that's the transferable idea.\n\n---\n*Use this explanation to learn the concept rather than simply submitting the answer.*`;
}

/* ---------------- summarizer ---------------- */

export interface SummaryResult {
  summary: string;
  concepts: string[];
  definitions: { term: string; def: string }[];
  formulas: string[];
  examQuestions: string[];
  flashcards: { front: string; back: string }[];
  quiz: Question[];
}

export async function analyzeDocument(opts: { title: string; text: string }): Promise<SummaryResult> {
  await sleep(2000 + Math.random() * 1200);
  const words = opts.text.split(/\s+/).filter(Boolean);
  const sentences = opts.text.split(/(?<=[.!?])\s+/).filter((s) => s.length > 30);
  const top = sentences.slice(0, 3);
  const T = opts.title.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ").trim() || "the document";
  const concepts = extractConcepts(opts.text);

  return {
    summary: `## Executive summary\n\n**${cap(T)}** (${words.length.toLocaleString()} words) — ${top[0] ?? "The document develops its central argument through definitions, worked reasoning and illustrative examples."} ${top[1] ?? ""} ${top[2] ?? ""}\n\nThe material is structured around **${concepts[0] ?? "its core topic"}**, building from first principles toward application. Key emphasis is placed on precise definitions and the conditions under which each result applies — exactly what examiners probe.\n\n**Read-time saved:** ~${Math.max(2, Math.round(words.length / 220))} min → 3 min review.`,
    concepts: concepts.slice(0, 6).map((c) => `${cap(c)} — the central thread; make sure you can state its definition and one application.`),
    definitions: (concepts.slice(0, 4).length ? concepts.slice(0, 4) : ["core concept"]).map((c) => ({ term: cap(c), def: `The precise textbook definition of ${c}, including its scope and preconditions — reproduce it verbatim for full marks.` })),
    formulas: ["Identify each numbered result and its preconditions", "Rewrite every formula once from memory, then diff against the source", "Flag any symbol whose meaning you can't state in one line"],
    examQuestions: [
      `Define ${concepts[0] ?? "the central concept"} and give one worked application.`,
      `Compare the two main approaches presented and state when each is preferred.`,
      `A past-paper style problem that combines ${concepts[0] ?? "this topic"} with the previous unit.`,
      `State and justify the key boundary condition discussed in the document.`,
    ],
    flashcards: (await generateFlashcards({ topic: concepts[0] ?? T, subject: "", count: 5 })),
    quiz: shuffle(genericQuestions(concepts[0] ?? T, "Intermediate")).slice(0, 5),
  };
}

function extractConcepts(text: string): string[] {
  const stop = new Set(["the", "and", "for", "that", "with", "this", "from", "are", "was", "have", "has", "will", "can", "its", "into", "which", "when", "then", "than", "also", "such", "more", "very", "your", "you", "about", "there", "their", "been", "would", "could", "should"]);
  const freq = new Map<string, number>();
  for (const w of text.toLowerCase().match(/\b[a-z][a-z-]{3,}\b/g) ?? []) {
    if (stop.has(w)) continue;
    freq.set(w, (freq.get(w) ?? 0) + 1);
  }
  return [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([w]) => w);
}

/* ---------------- study plan ---------------- */

export async function generateStudyPlan(opts: { subjects: { id: string; name: string }[]; examDate: string; hoursPerDay: number; difficulty: string }): Promise<Omit<Task, "id" | "userId" | "createdAt">[]> {
  await sleep(1200 + Math.random() * 800);
  const tasks: Omit<Task, "id" | "userId" | "createdAt">[] = [];
  const today = todayKey();
  const days = Math.max(1, Math.min(21, Math.round((new Date(opts.examDate + "T12:00:00").getTime() - Date.now()) / 86400000)));
  const perDay = Math.max(30, Math.round(opts.hoursPerDay * 60));
  const hard = opts.difficulty === "Hard";

  for (let d = 0; d <= days; d++) {
    const date = addDaysKey(today, d);
    let budget = perDay;
    const subj = opts.subjects[d % Math.max(1, opts.subjects.length)];
    if (!subj) break;
    // interleave: study block, then revision, quiz every 3rd day
    const studyLen = Math.min(budget, hard ? 50 : 45);
    tasks.push({ courseId: subj.id, title: `Study — ${subj.name}`, type: "study", date, duration: studyLen, done: false });
    budget -= studyLen;
    if (budget >= 20) {
      tasks.push({ courseId: subj.id, title: `Revision — ${subj.name}`, type: "revision", date, duration: Math.min(budget, 25), done: false });
      budget -= 25;
    }
    if (d % 3 === 2 && budget >= 15) {
      tasks.push({ courseId: subj.id, title: `Practice quiz — ${subj.name}`, type: "quiz", date, duration: 20, done: false });
      budget -= 20;
    }
    if (d === days - 1) {
      tasks.push({ courseId: subj.id, title: `Final review — ${subj.name}`, type: "revision", date, duration: 40, done: false });
    }
    if (d === days) {
      tasks.push({ courseId: subj.id, title: `Exam — ${subj.name}`, type: "exam", date, duration: 120, done: false });
    }
  }
  return tasks.slice(0, 60);
}

/* ---------------- insights ---------------- */

export function buildInsights(stats: { bestDay: string; weakSubject: string | null; avgScore: number; streak: number; totalHours: number }): string[] {
  const out: string[] = [];
  out.push(`You perform best in ${stats.bestDay} study sessions — schedule your hardest topics there.`);
  if (stats.weakSubject) out.push(`${stats.weakSubject} needs more revision: your quiz average there trails your overall average.`);
  if (stats.avgScore >= 80) out.push(`Strong quiz average (${stats.avgScore}%). Raise difficulty or switch to exam mode to keep improving.`);
  else if (stats.avgScore > 0) out.push(`Quiz average is ${stats.avgScore}% — try the "Simplify" AI mode on topics you miss, then re-test in 24h.`);
  if (stats.streak >= 3) out.push(`${stats.streak}-day streak active — a 20-minute session today keeps the chain alive.`);
  if (stats.totalHours > 10) out.push(`${stats.totalHours}h logged this month. Add one 10-minute recall session before bed to boost retention.`);
  return out;
}
