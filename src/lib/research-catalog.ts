export type ResearchSection = {
  heading: string;
  paragraphs: string[];
};

export type ResearchPublication = {
  slug: string;
  number: string;
  title: string;
  subtitle: string;
  category: string;
  authors: string;
  date: string;
  readingTime: string;
  preview: string;
  sections: ResearchSection[];
};

export const RESEARCH_PUBLICATIONS: ResearchPublication[] = [
  {
    slug: "enterprise-world-models",
    number: "01",
    title: "Enterprise World Models",
    subtitle: "Why intelligent systems need a structured substrate of entities, relationships, and signals to reason about enterprise state.",
    category: "Foundations",
    authors: "Womo Labs Research",
    date: "July 2026",
    readingTime: "18 min read",
    preview:
      "Language models can draft, summarize, and converse. The harder problem begins when an organization asks a system to reason about what is happening now, what might happen next, and which intervention is safe.",
    sections: [
      {
        heading: "The missing operational substrate",
        paragraphs: [
          "Most enterprise intelligence is assembled from fragments: transactional tables, documents, event streams, policies, forecasts, and the informal knowledge carried by teams. Each fragment can be searched, but the organization itself is not represented as a coherent, evolving state.",
          "An enterprise world model treats entities, relationships, constraints, and observed signals as parts of one governed system. It preserves what is known, what is inferred, and how confidence changes as new evidence arrives.",
        ],
      },
      {
        heading: "From retrieval to state estimation",
        paragraphs: [
          "Retrieval answers which records resemble a question. State estimation asks which explanation best accounts for the evidence, which dependencies are active, and where uncertainty remains material.",
          "This distinction matters because decisions are made in a changing environment. A useful model must reconcile evidence across time, detect contradictions, and maintain alternative hypotheses instead of collapsing prematurely onto one narrative.",
        ],
      },
      {
        heading: "Simulation before intervention",
        paragraphs: [
          "Once the system has an explicit state, it can evaluate interventions against plausible futures. The objective is not a perfect forecast. It is a calibrated comparison of choices, side effects, reversibility, and exposure.",
          "The strongest deployments pair simulation with governance: every recommendation carries assumptions, confidence, policy boundaries, and a trace of the evidence that produced it.",
        ],
      },
      {
        heading: "A measurable intelligence layer",
        paragraphs: [
          "World models should be evaluated by decision quality rather than conversational fluency. Relevant measures include calibration, time-to-detection, counterfactual accuracy, constraint adherence, and realized operational impact.",
          "The result is an intelligence layer that can be inspected and improved—one designed to support accountable action rather than merely generate plausible language.",
        ],
      },
    ],
  },
  {
    slug: "continual-learning",
    number: "02",
    title: "Continual Learning Without Catastrophic Forgetting",
    subtitle: "Methods for adapting foundation models to enterprise domains without losing prior capability.",
    category: "Learning Systems",
    authors: "Womo Labs Research",
    date: "July 2026",
    readingTime: "16 min read",
    preview:
      "Enterprise systems operate in environments where policies, suppliers, products, and risk conditions change continuously. Static models become stale; naïve retraining can erase capabilities that were previously reliable.",
    sections: [
      {
        heading: "The cost of static intelligence",
        paragraphs: [
          "A model deployed into an organization immediately encounters distribution shift. New terminology appears, operational processes change, and the relationship between signals and outcomes moves over time.",
          "Periodic full retraining is expensive and slow. More importantly, it can hide regressions: improved performance on recent data may degrade rare but critical behavior learned earlier.",
        ],
      },
      {
        heading: "Memory as governed evidence",
        paragraphs: [
          "Continual learning begins with a distinction between durable knowledge, temporary context, and unverified observation. Treating every new example as equally trustworthy makes the system vulnerable to noise and feedback loops.",
          "A governed memory layer records provenance, confidence, validity windows, and the decisions influenced by each item. Updates can then be evaluated before they modify durable behavior.",
        ],
      },
      {
        heading: "Preserving capability",
        paragraphs: [
          "Practical systems combine replay, targeted adapters, constrained optimization, and evaluation suites that emphasize high-consequence edge cases. The goal is not to freeze the model, but to make change observable.",
          "Every adaptation should produce a capability delta: what improved, what remained stable, and which behaviors require human review before release.",
        ],
      },
      {
        heading: "Learning at organizational speed",
        paragraphs: [
          "The mature pattern is a closed loop from observation to hypothesis, evaluation, controlled deployment, and monitored outcome. This lets intelligence evolve at the speed of the organization without turning production into an uncontrolled experiment.",
        ],
      },
    ],
  },
  {
    slug: "association-to-intervention",
    number: "03",
    title: "From Association to Intervention",
    subtitle: "Building causal context for language models—moving from pattern retrieval to consequence reasoning.",
    category: "Causal Reasoning",
    authors: "Womo Labs Research",
    date: "July 2026",
    readingTime: "20 min read",
    preview:
      "Modern retrieval systems answer with information that is semantically similar to a question. Decisions require something stronger: an account of what changes when an organization acts.",
    sections: [
      {
        heading: "Why association is not enough",
        paragraphs: [
          "A pattern can predict an outcome without explaining which variable produced it. When the environment changes or a decision-maker intervenes, correlations that once looked stable can fail abruptly.",
          "Enterprise reasoning must distinguish observation from intervention. A price increase observed during scarcity does not imply that raising price will recreate the same demand conditions.",
        ],
      },
      {
        heading: "Representing mechanisms",
        paragraphs: [
          "Causal context captures mechanisms, temporal order, confounders, and boundary conditions. Some relationships are learned from data; others come from process knowledge, policy, or controlled experiments.",
          "The model should preserve disagreement between sources and expose where a recommendation depends on an assumption that has not been tested.",
        ],
      },
      {
        heading: "Counterfactual evaluation",
        paragraphs: [
          "A useful counterfactual compares a proposed action with a credible alternative while holding relevant context constant. This requires explicit treatment of selection effects, delayed consequences, and feedback between the organization and its environment.",
          "The objective is decision support with calibrated uncertainty—not the appearance of causal certainty where evidence is weak.",
        ],
      },
      {
        heading: "Intervention with guardrails",
        paragraphs: [
          "Causal reasoning becomes operational when linked to approval boundaries, monitoring plans, and rollback conditions. An intervention should state what evidence would invalidate it and which metrics determine whether it continues.",
          "This creates a bridge from analysis to governed action: decisions remain attributable, falsifiable, and responsive to the outcomes they create.",
        ],
      },
    ],
  },
];

export function getPublication(slug: string) {
  return RESEARCH_PUBLICATIONS.find((publication) => publication.slug === slug);
}
