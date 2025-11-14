import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";

export interface Skill {
  id: string;
  name: string;
  category: string;
  description: string | null;
  icon_name: string | null;
  is_active: boolean;
  created_at: string;
}

export interface UserSkill {
  id: string;
  user_id: string;
  skill_id: string;
  proficiency_level: "beginner" | "intermediate" | "advanced" | "expert";
  years_of_experience: number | null;
  description: string | null;
  is_active: boolean;
  created_at: string;
  skill?: Skill;
}

export interface SkillRequest {
  id: string;
  user_id: string;
  skill_id: string;
  current_level: "none" | "beginner" | "intermediate";
  description: string | null;
  preferred_format: string | null;
  is_active: boolean;
  created_at: string;
  skill?: Skill;
}

export function useSkills() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("skills")
        .select("*")
        .eq("is_active", true)
        .order("category", { ascending: true })
        .order("name", { ascending: true });

      if (error) throw error;
      setSkills(data || []);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const getSkillsByCategory = () => {
    return skills.reduce((acc, skill) => {
      if (!acc[skill.category]) {
        acc[skill.category] = [];
      }
      acc[skill.category].push(skill);
      return acc;
    }, {} as Record<string, Skill[]>);
  };

  return {
    skills,
    loading,
    error,
    refetch: fetchSkills,
    getSkillsByCategory,
  };
}

export function useUserSkills(userId: string | undefined) {
  const [userSkills, setUserSkills] = useState<UserSkill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchUserSkills = useCallback(async () => {
    if (!userId) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("user_skills")
        .select(
          `
          *,
          skill:skills(*)
        `
        )
        .eq("user_id", userId)
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setUserSkills(data || []);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) {
      fetchUserSkills();
    }
  }, [userId, fetchUserSkills]);

  const addUserSkill = async (skillData: {
    skill_id: string;
    proficiency_level: UserSkill["proficiency_level"];
    years_of_experience?: number;
    description?: string;
  }) => {
    if (!userId) return { error: new Error("No user ID") };

    try {
      const { data: profileCheck, error: profileError } = await supabase
        .from("profiles")
        .select("id")
        .eq("id", userId)
        .single();

      if (profileError || !profileCheck) {
        throw new Error(
          "Profile not found. Please refresh the page and try again."
        );
      }

      const { data, error } = await supabase
        .from("user_skills")
        .insert({
          user_id: userId,
          ...skillData,
        })
        .select(
          `
          *,
          skill:skills(*)
        `
        )
        .single();

      if (error) throw error;
      setUserSkills((prev) => [data, ...prev]);
      return { data, error: null };
    } catch (err) {
      console.error("Add skill error:", err);
      return { data: null, error: err as Error };
    }
  };

  const updateUserSkill = async (
    skillId: string,
    updates: Partial<Omit<UserSkill, "id" | "user_id" | "skill_id">>
  ) => {
    try {
      const { data, error } = await supabase
        .from("user_skills")
        .update(updates)
        .eq("id", skillId)
        .select(
          `
          *,
          skill:skills(*)
        `
        )
        .single();

      if (error) throw error;
      setUserSkills((prev) => prev.map((s) => (s.id === skillId ? data : s)));
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err as Error };
    }
  };

  const removeUserSkill = async (skillId: string) => {
    try {
      const { error } = await supabase
        .from("user_skills")
        .delete()
        .eq("id", skillId);

      if (error) throw error;
      setUserSkills((prev) => prev.filter((s) => s.id !== skillId));
      return { error: null };
    } catch (err) {
      return { error: err as Error };
    }
  };

  return {
    userSkills,
    loading,
    error,
    addUserSkill,
    updateUserSkill,
    removeUserSkill,
    refetch: fetchUserSkills,
  };
}

export function useSkillRequests(userId: string | undefined) {
  const [skillRequests, setSkillRequests] = useState<SkillRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchSkillRequests = useCallback(async () => {
    if (!userId) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("skill_requests")
        .select(
          `
          *,
          skill:skills(*)
        `
        )
        .eq("user_id", userId)
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setSkillRequests(data || []);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) {
      fetchSkillRequests();
    }
  }, [userId, fetchSkillRequests]);

  const addSkillRequest = async (requestData: {
    skill_id: string;
    current_level: SkillRequest["current_level"];
    description?: string;
    preferred_format?: string;
  }) => {
    if (!userId) return { error: new Error("No user ID") };

    try {
      const { data, error } = await supabase
        .from("skill_requests")
        .insert({
          user_id: userId,
          ...requestData,
        })
        .select(
          `
          *,
          skill:skills(*)
        `
        )
        .single();

      if (error) throw error;
      setSkillRequests((prev) => [data, ...prev]);
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err as Error };
    }
  };

  const updateSkillRequest = async (
    requestId: string,
    updates: Partial<Omit<SkillRequest, "id" | "user_id" | "skill_id">>
  ) => {
    try {
      const { data, error } = await supabase
        .from("skill_requests")
        .update(updates)
        .eq("id", requestId)
        .select(
          `
          *,
          skill:skills(*)
        `
        )
        .single();

      if (error) throw error;
      setSkillRequests((prev) =>
        prev.map((r) => (r.id === requestId ? data : r))
      );
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err as Error };
    }
  };

  const removeSkillRequest = async (requestId: string) => {
    try {
      const { error } = await supabase
        .from("skill_requests")
        .delete()
        .eq("id", requestId);

      if (error) throw error;
      setSkillRequests((prev) => prev.filter((r) => r.id !== requestId));
      return { error: null };
    } catch (err) {
      return { error: err as Error };
    }
  };

  return {
    skillRequests,
    loading,
    error,
    addSkillRequest,
    updateSkillRequest,
    removeSkillRequest,
    refetch: fetchSkillRequests,
  };
}