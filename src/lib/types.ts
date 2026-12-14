export type ProjectStatus = "draft" | "submitted";

export type Challenge = {
  id: string;
  event_id: string;
  slug: string;
  name: string;
  prize: string | null;
  sponsor: string | null;
  kind: string;
  short_description: string;
  long_description: string;
};

export type EventRow = {
  id: string;
  slug: string;
  name: string;
  format: string;
  submissions_open: string;
  submissions_close: string;
};

export type ProjectRow = {
  id: string;
  event_id: string;
  owner_sub: string | null;
  status: ProjectStatus;
  name: string;
  short_description: string;
  description: string;
  technologies: string[];
  github_url: string | null;
  demo_url: string | null;
  video_url: string | null;
  submitter_email: string;
  submitter_name: string;
  team_members: string[];
  auth_method: string;
  wallet_address: string | null;
  human_verified: boolean;
  human_score: number | null;
  registration_score: number | null;
  submitted_at: string | null;
  updated_at: string;
  created_at: string;
};

export type DecisionAnswer = {
  key: string;
  type: "noul" | "choice" | "score";
  value: number | string;
  confidence: number;
  probabilities?: Record<string, number>;
  provider: string;
};
