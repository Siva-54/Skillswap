import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { Skill } from "./useSkills";

export interface Exchange {
  id: string;
  requester_id: string;
  requester_skill_id: string;
  provider_id: string;
  provider_skill_id: string;
  status:
    | "pending"
    | "accepted"
    | "in_progress"
    | "completed"
    | "cancelled"
    | "rejected";
  format: "in_person" | "online" | "hybrid";
  proposed_date: string | null;
  confirmed_date: string | null;
  duration_minutes: number | null;
  meeting_location: string | null;
  meeting_location_lat: number | null;
  meeting_location_lng: number | null;
  notes: string | null;
  requester_notes: string | null;
  provider_notes: string | null;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
  requester_skill?: Skill;
  provider_skill?: Skill;
  requester_profile?: {
    id: string;
    full_name: string | null;
    avatar_url: string | null;
    email: string;
  };
  provider_profile?: {
    id: string;
    full_name: string | null;
    avatar_url: string | null;
    email: string;
  };
}

export function useExchanges(userId: string | undefined) {
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchExchanges = useCallback(async () => {
    if (!userId) return;

    try {
      setLoading(true);
      const { data, error: queryError } = await supabase
        .from("exchanges")
        .select(
          `
          *,
          requester_skill:skills!exchanges_requester_skill_id_fkey(*),
          provider_skill:skills!exchanges_provider_skill_id_fkey(*),
          requester_profile:profiles!exchanges_requester_id_fkey(id, full_name, avatar_url, email),
          provider_profile:profiles!exchanges_provider_id_fkey(id, full_name, avatar_url, email)
        `
        )
        .or(`requester_id.eq.${userId},provider_id.eq.${userId}`)
        .order("created_at", { ascending: false });

      if (queryError) throw queryError;
      setExchanges(data || []);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) {
      fetchExchanges();
    }
  }, [userId, fetchExchanges]);

  const createExchange = async (exchangeData: {
    provider_id: string;
    provider_skill_id: string;
    requester_skill_id: string;
    format: Exchange["format"];
    notes?: string;
    proposed_date?: string;
  }) => {
    if (!userId) return { error: new Error("No user ID") };

    try {
      const { data, error: createError } = await supabase
        .from("exchanges")
        .insert({
          requester_id: userId,
          ...exchangeData,
        })
        .select(
          `
          *,
          requester_skill:skills!exchanges_requester_skill_id_fkey(*),
          provider_skill:skills!exchanges_provider_skill_id_fkey(*),
          requester_profile:profiles!exchanges_requester_id_fkey(id, full_name, avatar_url, email),
          provider_profile:profiles!exchanges_provider_id_fkey(id, full_name, avatar_url, email)
        `
        )
        .single();

      if (createError) throw createError;
      setExchanges((prev) => [data, ...prev]);
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err as Error };
    }
  };

  const updateExchangeStatus = async (
    exchangeId: string,
    status: Exchange["status"]
  ) => {
    try {
      const updates: Record<string, string> = { status };

      if (status === "completed") {
        updates.completed_at = new Date().toISOString();
      }

      const { data, error: updateError } = await supabase
        .from("exchanges")
        .update(updates)
        .eq("id", exchangeId)
        .select(
          `
          *,
          requester_skill:skills!exchanges_requester_skill_id_fkey(*),
          provider_skill:skills!exchanges_provider_skill_id_fkey(*),
          requester_profile:profiles!exchanges_requester_id_fkey(id, full_name, avatar_url, email),
          provider_profile:profiles!exchanges_provider_id_fkey(id, full_name, avatar_url, email)
        `
        )
        .single();

      if (updateError) throw updateError;
      setExchanges((prev) =>
        prev.map((ex) => (ex.id === exchangeId ? data : ex))
      );
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err as Error };
    }
  };

  const updateExchange = async (
    exchangeId: string,
    updates: Partial<Exchange>
  ) => {
    try {
      const { data, error: updateError } = await supabase
        .from("exchanges")
        .update(updates)
        .eq("id", exchangeId)
        .select(
          `
          *,
          requester_skill:skills!exchanges_requester_skill_id_fkey(*),
          provider_skill:skills!exchanges_provider_skill_id_fkey(*),
          requester_profile:profiles!exchanges_requester_id_fkey(id, full_name, avatar_url, email),
          provider_profile:profiles!exchanges_provider_id_fkey(id, full_name, avatar_url, email)
        `
        )
        .single();

      if (updateError) throw updateError;
      setExchanges((prev) =>
        prev.map((ex) => (ex.id === exchangeId ? data : ex))
      );
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err as Error };
    }
  };

  return {
    exchanges,
    loading,
    error,
    createExchange,
    updateExchangeStatus,
    updateExchange,
    refetch: fetchExchanges,
  };
}