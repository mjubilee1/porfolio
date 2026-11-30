export type ReviewInput = {
  application: Record<string, unknown>;
  requirements: string[];
  documentNames: string[];
};

export type ReviewResult = {
  provider: string;
  model: string;
  summary: string;
  verifiedFacts: Array<{ field: string; value: string; source: string }>;
  suggestions: Array<{ type: string; message: string; consequential: boolean }>;
  sources: Array<{ label: string; citation?: string }>;
};

export interface AIReviewProvider {
  review(input: ReviewInput): Promise<ReviewResult>;
}

class LocalRulesProvider implements AIReviewProvider {
  async review(input: ReviewInput): Promise<ReviewResult> {
    const missing = input.requirements.filter(
      (requirement) =>
        !input.documentNames.some((name) =>
          name.toLowerCase().includes(requirement.toLowerCase().split(" ")[0]),
        ),
    );
    return {
      provider: "local",
      model: "deterministic-review-v1",
      summary: `${input.documentNames.length} document(s) were compared with ${input.requirements.length} configured requirement(s).`,
      verifiedFacts: Object.entries(input.application)
        .filter(([, value]) => typeof value === "string" && value)
        .slice(0, 5)
        .map(([field, value]) => ({ field, value: String(value), source: "Application form" })),
      suggestions: missing.map((requirement) => ({
        type: "POTENTIALLY_MISSING",
        message: `Confirm whether “${requirement}” has been provided.`,
        consequential: false,
      })),
      sources: [{ label: "Tenant-configured rental license requirements" }],
    };
  }
}

export function getAIProvider(): AIReviewProvider {
  // External providers must implement this interface and pass data-governance review.
  return new LocalRulesProvider();
}
