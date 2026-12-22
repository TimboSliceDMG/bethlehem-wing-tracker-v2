import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { CommunityReview, HeatLevel, WingChecklist, WingStyle } from '../types/wing';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const supabasePublishableKey = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined
)?.trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);

let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured || !supabaseUrl || !supabasePublishableKey) return null;
  if (!client) {
    client = createClient(supabaseUrl, supabasePublishableKey, {
      auth: { persistSession: false },
    });
  }
  return client;
}

interface ReviewRow {
  id: string;
  spot_id: string;
  author: string;
  created_at: string;
  crispiness: number;
  sauce_heat: number;
  value_score: number;
  heat_level: number | null;
  checklist: Partial<WingChecklist> | null;
  favorite_sauce: string;
  style: string;
  note: string;
  photo_url: string | null;
}

export async function fetchSharedReviews(): Promise<Record<string, CommunityReview[]>> {
  const sb = getSupabaseClient();
  if (!sb) return {};
  try {
    const { data, error } = await sb
      .from('community_reviews')
      .select(
        'id, spot_id, author, created_at, crispiness, sauce_heat, value_score, heat_level, checklist, favorite_sauce, style, note, photo_url'
      )
      .order('created_at', { ascending: false })
      .limit(200);

    if (error || !Array.isArray(data)) return {};

    const grouped: Record<string, CommunityReview[]> = {};
    for (const row of data as ReviewRow[]) {
      const review: CommunityReview = {
        id: row.id,
        spotId: row.spot_id,
        author: row.author,
        createdAt: String(row.created_at).slice(0, 10),
        crispiness: Number(row.crispiness),
        sauceHeat: Number(row.sauce_heat),
        value: Number(row.value_score),
        heatLevel: (row.heat_level ?? undefined) as HeatLevel | undefined,
        checklist: row.checklist ?? undefined,
        favoriteSauce: row.favorite_sauce,
        style: row.style as WingStyle,
        note: row.note,
        photoDataUrl: row.photo_url ?? undefined,
      };
      if (!grouped[review.spotId]) grouped[review.spotId] = [];
      grouped[review.spotId].push(review);
    }
    return grouped;
  } catch {
    return {};
  }
}

export async function publishSharedReview(review: CommunityReview): Promise<boolean> {
  const sb = getSupabaseClient();
  if (!sb) return false;
  try {
    const { error } = await sb.from('community_reviews').insert({
      spot_id: review.spotId,
      author: review.author.slice(0, 40),
      crispiness: review.crispiness,
      sauce_heat: review.sauceHeat,
      value_score: review.value,
      heat_level: review.heatLevel ?? null,
      checklist: review.checklist ?? null,
      favorite_sauce: review.favoriteSauce.slice(0, 60),
      style: review.style,
      note: review.note.slice(0, 280),
      photo_url: review.photoDataUrl ? review.photoDataUrl.slice(0, 180000) : null,
    });
    return !error;
  } catch {
    return false;
  }
}
