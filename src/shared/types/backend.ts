export type UserRole = 'owner' | 'admin' | 'member';

export interface BackendUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  client_id: string;
  is_verified: boolean;
  is_active: boolean;
  created_at: string;
}

export interface BackendClient {
  id: string;
  name: string;
  email: string;
  is_active: boolean;
  allowed_origins: string[];
  widget_settings: unknown;
  created_at: string;
}

export interface BackendApiKey {
  id: string;
  key: string;
  key_type: 'publishable' | 'secret';
  is_active: boolean;
  last_used_at: string | null;
  expires_at: string | null;
  blocked_until: string | null;
  rate_limit_per_minute: number;
  monthly_quota_messages: number;
  created_at: string;
}

export interface BackendDocument {
  id: string;
  client_id: string;
  title: string;
  source_type: string;
  source_url: string | null;
  file_path: string | null;
  file_type: string | null;
  status: 'processing' | 'completed' | 'failed';
  created_at: string;
}

export interface BackendChatSession {
  session_token: string;
  created_at: string;
  last_message_at: string | null;
}

export interface BackendChatMessage {
  role: string;
  content: string;
  created_at: string;
  metadata: unknown;
}

export interface BackendUsageSummary {
  total_requests: number;
  total_input_tokens: number;
  total_output_tokens: number;
  total_billable_units: string;
}

export interface BackendCurrentCycleBill {
  plan_code: string | null;
  base_amount_cents: number;
  overage_amount_cents: number;
  total_amount_cents: number;
  usage: BackendUsageSummary;
}
