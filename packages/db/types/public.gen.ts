/** Public-schema table types (split for the 400-line structure limit). */
import type { Json } from './json';
export type Origins = {
  Row: { iata: string; city: string; time_zone: string; enabled: boolean; created_at: string };
  Insert: { iata: string; city: string; time_zone: string; enabled?: boolean; created_at?: string };
  Update: { iata?: string; city?: string; time_zone?: string; enabled?: boolean; created_at?: string };
};
export type Destinations = {
  Row: {
    slug: string; city: string; region: string; airports: string[]; time_zone: string;
    car_need: 'unnecessary' | 'optional' | 'useful' | 'strongly_recommended';
    ready: boolean; editorial_priority: number; created_at: string;
  };
  Insert: {
    slug: string; city: string; region: string; airports: string[]; time_zone: string;
    car_need: 'unnecessary' | 'optional' | 'useful' | 'strongly_recommended';
    ready?: boolean; editorial_priority?: number; created_at?: string;
  };
  Update: {
    slug?: string; city?: string; region?: string; airports?: string[]; time_zone?: string;
    car_need?: 'unnecessary' | 'optional' | 'useful' | 'strongly_recommended';
    ready?: boolean; editorial_priority?: number; created_at?: string;
  };
};
export type Neighborhoods = {
  Row: { slug: string; destination: string; name: string; summary: string; recommended: boolean };
  Insert: { slug: string; destination: string; name: string; summary: string; recommended?: boolean };
  Update: { slug?: string; destination?: string; name?: string; summary?: string; recommended?: boolean };
};
export type Places = {
  Row: {
    id: string; destination: string; neighborhood: string | null;
    kind: 'restaurant' | 'sight' | 'activity' | 'transit' | 'event';
    name: string; summary: string; is_free: boolean; valid_until: string | null;
    source_record_id: string | null; updated_at: string;
  };
  Insert: {
    id?: string; destination: string; neighborhood?: string | null;
    kind: 'restaurant' | 'sight' | 'activity' | 'transit' | 'event';
    name: string; summary: string; is_free?: boolean; valid_until?: string | null;
    source_record_id?: string | null; updated_at?: string;
  };
  Update: {
    id?: string; destination?: string; neighborhood?: string | null;
    kind?: 'restaurant' | 'sight' | 'activity' | 'transit' | 'event';
    name?: string; summary?: string; is_free?: boolean; valid_until?: string | null;
    source_record_id?: string | null; updated_at?: string;
  };
};
export type DailyManifests = {
  Row: {
    origin: string; local_date: string; version: number;
    status: 'draft' | 'approved' | 'published' | 'superseded';
    run_id: string; trips: Json; published_at: string | null; approved_by: string | null;
  };
  Insert: {
    origin: string; local_date: string; version: number;
    status: 'draft' | 'approved' | 'published' | 'superseded';
    run_id: string; trips: Json; published_at?: string | null; approved_by?: string | null;
  };
  Update: {
    origin?: string; local_date?: string; version?: number;
    status?: 'draft' | 'approved' | 'published' | 'superseded';
    run_id?: string; trips?: Json; published_at?: string | null; approved_by?: string | null;
  };
};
export type Profiles = {
  Row: { user_id: string; display_name: string | null; theme: 'light' | 'dark'; marketing_opt_in: boolean; created_at: string };
  Insert: { user_id: string; display_name?: string | null; theme?: 'light' | 'dark'; marketing_opt_in?: boolean; created_at?: string };
  Update: { user_id?: string; display_name?: string | null; theme?: 'light' | 'dark'; marketing_opt_in?: boolean; created_at?: string };
};
export type UserAirports = {
  Row: { user_id: string; iata: string; is_home: boolean };
  Insert: { user_id: string; iata: string; is_home?: boolean };
  Update: { user_id?: string; iata?: string; is_home?: boolean };
};
export type SavedDestinations = {
  Row: { user_id: string; destination: string; origin: string | null; saved_at: string };
  Insert: { user_id: string; destination: string; origin?: string | null; saved_at?: string };
  Update: { user_id?: string; destination?: string; origin?: string | null; saved_at?: string };
};
export type Trips = {
  Row: {
    id: string; user_id: string; destination: string; origin: string | null;
    start_date: string; end_date: string; party_size: number;
    neighborhood: string | null; notes: string | null; created_at: string;
  };
  Insert: {
    id?: string; user_id: string; destination: string; origin?: string | null;
    start_date: string; end_date: string; party_size: number;
    neighborhood?: string | null; notes?: string | null; created_at?: string;
  };
  Update: {
    id?: string; user_id?: string; destination?: string; origin?: string | null;
    start_date?: string; end_date?: string; party_size?: number;
    neighborhood?: string | null; notes?: string | null; created_at?: string;
  };
};
export type TripItems = {
  Row: {
    id: string; trip_id: string; user_id: string;
    kind: 'flight' | 'hotel' | 'activity' | 'car' | 'meal' | 'note';
    title: string; starts_at: string | null;
    status: 'saved' | 'clicked' | 'booked' | 'partner_confirmed' | 'canceled';
    planned_usd: number | null; created_at: string;
  };
  Insert: {
    id?: string; trip_id: string; user_id: string;
    kind: 'flight' | 'hotel' | 'activity' | 'car' | 'meal' | 'note';
    title: string; starts_at?: string | null;
    status?: 'saved' | 'clicked' | 'booked' | 'partner_confirmed' | 'canceled';
    planned_usd?: number | null; created_at?: string;
  };
  Update: {
    id?: string; trip_id?: string; user_id?: string;
    kind?: 'flight' | 'hotel' | 'activity' | 'car' | 'meal' | 'note';
    title?: string; starts_at?: string | null;
    status?: 'saved' | 'clicked' | 'booked' | 'partner_confirmed' | 'canceled';
    planned_usd?: number | null; created_at?: string;
  };
};
export type Reservations = {
  Row: {
    id: string; trip_item_id: string; user_id: string; provider_name: string;
    confirmation_ref_enc: string | null; recorded_usd: number | null; created_at: string;
  };
  Insert: {
    id?: string; trip_item_id: string; user_id: string; provider_name: string;
    confirmation_ref_enc?: string | null; recorded_usd?: number | null; created_at?: string;
  };
  Update: {
    id?: string; trip_item_id?: string; user_id?: string; provider_name?: string;
    confirmation_ref_enc?: string | null; recorded_usd?: number | null; created_at?: string;
  };
};
export type TripExpenses = {
  Row: { id: string; trip_id: string; user_id: string; label: string; amount_usd: number; spent_on: string | null };
  Insert: { id?: string; trip_id: string; user_id: string; label: string; amount_usd: number; spent_on?: string | null };
  Update: { id?: string; trip_id?: string; user_id?: string; label?: string; amount_usd?: number; spent_on?: string | null };
};
export type NotificationPreferences = {
  Row: { user_id: string; daily_board_email: boolean; origin: string | null };
  Insert: { user_id: string; daily_board_email?: boolean; origin?: string | null };
  Update: { user_id?: string; daily_board_email?: boolean; origin?: string | null };
};
