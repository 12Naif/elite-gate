import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabase';

export type TicketType = { id: string; event_id: string; name_en: string; name_ar: string; price: number; quantity: number; sold: number; gate: string };
export type EventRow = {
  id: string; title_en: string; title_ar: string; category: string; starts_at: string; venue_en: string; venue_ar: string;
  lat: number; lng: number; description_en: string; description_ar: string; image_url: string | null; color: string;
  resale_cap_pct: number; max_per_user: number; ticket_types?: TicketType[];
  stats?: { avg_rating: number | null; review_count: number };
};
export type Ticket = {
  id: string; code: string; event_id: string; status: string; face_value: number; transfer_count: number;
  scanned_at: string | null; events: EventRow; ticket_types: TicketType;
};

/** Small helper: run a loader, expose data/loading/error/reload */
export function useQuery<T>(fn: () => Promise<T>, deps: any[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<any>(null);
  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { setData(await fn()); } catch (e) { setError(e); } finally { setLoading(false); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => { load(); }, [load]);
  return { data, loading, error, reload: load };
}

async function unwrap<T>(p: PromiseLike<{ data: T | null; error: any }>): Promise<T> {
  const { data, error } = await p; if (error) throw error; return data as T;
}

export async function fetchEvents(): Promise<EventRow[]> {
  const [events, stats] = await Promise.all([
    unwrap<EventRow[]>(supabase.from('events').select('*, ticket_types(*)').order('starts_at')),
    unwrap<any[]>(supabase.from('event_stats').select('*')),
  ]);
  const m = new Map(stats.map(s => [s.event_id, s]));
  return events.map(e => ({ ...e, stats: m.get(e.id) }));
}
export async function fetchEvent(id: string): Promise<EventRow> {
  const [e, s] = await Promise.all([
    unwrap<EventRow>(supabase.from('events').select('*, ticket_types(*)').eq('id', id).single()),
    unwrap<any>(supabase.from('event_stats').select('*').eq('event_id', id).maybeSingle()),
  ]);
  e.ticket_types?.sort((a, b) => a.price - b.price);
  return { ...e, stats: s ?? undefined };
}
export async function fetchMyTickets(): Promise<Ticket[]> {
  return unwrap<Ticket[]>(supabase.from('tickets').select('*, events(*), ticket_types(*)').neq('status', 'cancelled').order('created_at', { ascending: false }));
}
export async function fetchTicket(id: string): Promise<Ticket> {
  return unwrap<Ticket>(supabase.from('tickets').select('*, events(*), ticket_types(*)').eq('id', id).single());
}
export async function rpc<T = any>(name: string, args: Record<string, any> = {}): Promise<T> {
  const { data, error } = await supabase.rpc(name, args); if (error) throw error; return data as T;
}
export { unwrap };

export const minPrice = (e: EventRow) => Math.min(...(e.ticket_types ?? []).map(t => Number(t.price)));
