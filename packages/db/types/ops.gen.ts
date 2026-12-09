/** Ops-schema table types (split for the 400-line structure limit). */
import type { Json } from './json';

export type ProviderCapabilities = {
  Row: {
    provider: string; background_search: boolean; cache_hours: number; display_price: boolean;
    derived_ranges: boolean; deep_links: boolean; event_reuse: boolean;
    approved_by: string | null; approved_at: string | null; notes: string | null;
  };
  Insert: {
    provider: string; background_search?: boolean; cache_hours?: number; display_price?: boolean;
    derived_ranges?: boolean; deep_links?: boolean; event_reuse?: boolean;
    approved_by?: string | null; approved_at?: string | null; notes?: string | null;
  };
  Update: {
    provider?: string; background_search?: boolean; cache_hours?: number; display_price?: boolean;
    derived_ranges?: boolean; deep_links?: boolean; event_reuse?: boolean;
    approved_by?: string | null; approved_at?: string | null; notes?: string | null;
  };
};
export type PartnerLinks = {
  Row: {
    id: string; destination: string; partner: string;
    kind: 'flights' | 'hotel' | 'package' | 'activity' | 'car';
    target_template: string; allowed_host: string;
    status: 'active' | 'disabled' | 'broken'; checked_at: string | null;
  };
  Insert: {
    id: string; destination: string; partner: string;
    kind: 'flights' | 'hotel' | 'package' | 'activity' | 'car';
    target_template: string; allowed_host: string;
    status?: 'active' | 'disabled' | 'broken'; checked_at?: string | null;
  };
  Update: {
    id?: string; destination?: string; partner?: string;
    kind?: 'flights' | 'hotel' | 'package' | 'activity' | 'car';
    target_template?: string; allowed_host?: string;
    status?: 'active' | 'disabled' | 'broken'; checked_at?: string | null;
  };
};
export type PermittedPriceObservations = {
  Row: {
    id: number; provider: string; origin: string; destination: string;
    depart_on: string; return_on: string; party_size: number;
    kind: 'flight' | 'hotel' | 'total'; amount_usd: number; observed_at: string; expires_at: string;
  };
  Insert: {
    id?: number; provider: string; origin: string; destination: string;
    depart_on: string; return_on: string; party_size: number;
    kind: 'flight' | 'hotel' | 'total'; amount_usd: number; observed_at: string; expires_at: string;
  };
  Update: {
    id?: number; provider?: string; origin?: string; destination?: string;
    depart_on?: string; return_on?: string; party_size?: number;
    kind?: 'flight' | 'hotel' | 'total'; amount_usd?: number; observed_at?: string; expires_at?: string;
  };
};
export type ClickEvents = {
  Row: { event_id: string; link_id: string; source_page: string; at: string; anonymous_key: string; sub_id: string | null };
  Insert: { event_id: string; link_id: string; source_page: string; at?: string; anonymous_key: string; sub_id?: string | null };
  Update: { event_id?: string; link_id?: string; source_page?: string; at?: string; anonymous_key?: string; sub_id?: string | null };
};
export type PartnerEvents = {
  Row: { id: number; partner: string; external_ref: string; sub_id: string | null; event_type: string; payload: Json; received_at: string };
  Insert: { id?: number; partner: string; external_ref: string; sub_id?: string | null; event_type: string; payload: Json; received_at?: string };
  Update: { id?: number; partner?: string; external_ref?: string; sub_id?: string | null; event_type?: string; payload?: Json; received_at?: string };
};
export type CommissionLedger = {
  Row: {
    id: number; partner: string; external_ref: string; amount_usd: number;
    status: 'pending' | 'confirmed' | 'reversed' | 'paid'; report_date: string;
  };
  Insert: {
    id?: number; partner: string; external_ref: string; amount_usd: number;
    status: 'pending' | 'confirmed' | 'reversed' | 'paid'; report_date: string;
  };
  Update: {
    id?: number; partner?: string; external_ref?: string; amount_usd?: number;
    status?: 'pending' | 'confirmed' | 'reversed' | 'paid'; report_date?: string;
  };
};
export type SourceRecords = {
  Row: {
    id: string; url: string; retrieved_at: string;
    content_rights: 'facts_only' | 'licensed' | 'public_domain' | 'partner'; sha256: string;
  };
  Insert: {
    id?: string; url: string; retrieved_at: string;
    content_rights: 'facts_only' | 'licensed' | 'public_domain' | 'partner'; sha256: string;
  };
  Update: {
    id?: string; url?: string; retrieved_at?: string;
    content_rights?: 'facts_only' | 'licensed' | 'public_domain' | 'partner'; sha256?: string;
  };
};
export type ContentRevisions = {
  Row: {
    id: string; entity: string; entity_key: string; before: Json | null; after: Json;
    source_record_id: string | null; confidence: number;
    status: 'pending' | 'approved' | 'rejected'; run_id: string;
    reviewed_by: string | null; reviewed_at: string | null; created_at: string;
  };
  Insert: {
    id?: string; entity: string; entity_key: string; before?: Json | null; after: Json;
    source_record_id?: string | null; confidence: number;
    status?: 'pending' | 'approved' | 'rejected'; run_id: string;
    reviewed_by?: string | null; reviewed_at?: string | null; created_at?: string;
  };
  Update: {
    id?: string; entity?: string; entity_key?: string; before?: Json | null; after?: Json;
    source_record_id?: string | null; confidence?: number;
    status?: 'pending' | 'approved' | 'rejected'; run_id?: string;
    reviewed_by?: string | null; reviewed_at?: string | null; created_at?: string;
  };
};
export type WorkerHeartbeats = {
  Row: { worker: string; last_seen_at: string; last_run_id: string | null; last_publish_at: string | null; summary: Json | null };
  Insert: { worker: string; last_seen_at: string; last_run_id?: string | null; last_publish_at?: string | null; summary?: Json | null };
  Update: { worker?: string; last_seen_at?: string; last_run_id?: string | null; last_publish_at?: string | null; summary?: Json | null };
};
