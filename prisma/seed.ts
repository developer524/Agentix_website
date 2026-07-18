import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const papers = [
  {
    slug: "enterprise-world-models",
    title: "Enterprise World Models",
    abstract:
      "A placeholder research brief describing how operational world models can combine causal structure, uncertainty, and governed action for enterprise decision systems.",
    authors: "Womo Labs Research",
    publicationYear: 2026,
    category: "Foundations",
  },
  {
    slug: "continual-learning",
    title: "Continual Learning Without Catastrophic Forgetting",
    abstract:
      "A placeholder paper on evaluation, confidence calibration, counterfactual simulation, and measurable outcomes in high-stakes organizational workflows.",
    authors: "Womo Labs Research",
    publicationYear: 2026,
    category: "Learning Systems",
  },
  {
    slug: "association-to-intervention",
    title: "From Association to Intervention",
    abstract:
      "A placeholder field guide to policy-aware agents, approval boundaries, auditability, and safe escalation paths for enterprise autonomy.",
    authors: "Womo Labs Research",
    publicationYear: 2026,
    category: "Causal Reasoning",
  },
];

async function main() {
  for (const paper of papers) {
    await prisma.researchPaper.upsert({
      where: { slug: paper.slug },
      update: paper,
      create: paper,
    });
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
