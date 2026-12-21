export type DiscoverySource =
  | "manual" | "csv_import" | "email_receipt"
  | "financial_provider" | "recurring_transaction_analysis";

export interface SubscriptionCandidate {
  source: DiscoverySource;
  serviceName: string;
  amount: number | null;
  currency: string | null;
  interval: "weekly" | "monthly" | "quarterly" | "yearly" | "unknown";
  nextBillingDate: string | null;
  confidence: number;
  evidenceDate: string | null;
}

export interface DiscoveryAdapter {
  readonly source: DiscoverySource;
  discover(input: unknown): Promise<SubscriptionCandidate[]>;
}
