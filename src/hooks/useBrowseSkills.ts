import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import {  UserSkill } from './useSkills'

export interface BrowseSkillResult extends UserSkill {
  profile?: {
    id: string
    full_name: string | null
    avatar_url: string | null
    bio: string | null
    location_name: string | null
    location_lat: number | null
    location_lng: number | null
  }
  distance_km?: number
}

interface BrowseFilters {
  skillId?: string
  category?: string
  proficiencyLevel?: string
  maxDistance?: number
  userLat?: number
  userLng?: number
}

/**
 * Hook for browsing and discovering skills offered by other users
 * Supports filtering by skill, category, proficiency, and proximity
 */
export function useBrowseSkills(currentUserId: string | undefined) {
  const [results, setResults] = useState<BrowseSkillResult[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  /**
   * Search for skills with optional filters
   */
  const searchSkills = async (filters: BrowseFilters = {}) => {
    setLoading(true)
    setError(null)

    try {
      let query = supabase
        .from('user_skills')
        .select(`
          *,
          skill:skills(*),
          profile:profiles(
            id,
            full_name,
            avatar_url,
            bio,
            location_name,
            location_lat,
            location_lng
          )
        `)
        .eq('is_active', true)

      // Exclude current user's skills
      if (currentUserId) {
        query = query.neq('user_id', currentUserId)
      }

      // Filter by specific skill
      if (filters.skillId) {
        query = query.eq('skill_id', filters.skillId)
      }

      // Filter by proficiency level
      if (filters.proficiencyLevel) {
        query = query.eq('proficiency_level', filters.proficiencyLevel)
      }

      // Order by created date (newest first)
      query = query.order('created_at', { ascending: false })

      const { data, error: queryError } = await query

      if (queryError) throw queryError

      let processedResults = data || []

      // Calculate distances if user location provided
      if (filters.userLat && filters.userLng) {
        processedResults = processedResults
          .map((result) => {
            if (result.profile?.location_lat && result.profile?.location_lng) {
              const distance = calculateDistance(
                filters.userLat!,
                filters.userLng!,
                result.profile.location_lat,
                result.profile.location_lng
              )
              return { ...result, distance_km: distance }
            }
            return result
          })
          .sort((a, b) => {
            // Sort by distance (closest first), then by date
            if (a.distance_km !== undefined && b.distance_km !== undefined) {
              return a.distance_km - b.distance_km
            }
            if (a.distance_km !== undefined) return -1
            if (b.distance_km !== undefined) return 1
            return 0
          })

        // Filter by max distance if specified
        if (filters.maxDistance) {
          processedResults = processedResults.filter(
            (result) =>
              result.distance_km === undefined ||
              result.distance_km <= filters.maxDistance!
          )
        }
      }

      // Filter by category (done client-side since it's a joined field)
      if (filters.category) {
        processedResults = processedResults.filter(
          (result) => result.skill?.category === filters.category
        )
      }

      setResults(processedResults)
    } catch (err) {
      setError(err as Error)
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  return {
    results,
    loading,
    error,
    searchSkills,
  }
}

/**
 * Calculate distance between two coordinates using Haversine formula
 * Returns distance in kilometers
 */
function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371 // Earth's radius in km
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  const distance = R * c

  return Math.round(distance * 10) / 10 // Round to 1 decimal place
}

function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180
}