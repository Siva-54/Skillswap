import { useState } from "react";

interface NominatimResult {
  place_id: number;
  lat: string;
  lon: string;
  display_name: string;
  address: {
    city?: string;
    town?: string;
    village?: string;
    state?: string;
    country?: string;
    postcode?: string;
  };
}

interface GeocodingState {
  results: NominatimResult[];
  loading: boolean;
  error: string | null;
}

/**
 * Custom hook for OpenStreetMap Nominatim API
 * Provides geocoding (address → coordinates) and reverse geocoding
 */
export function useNominatim() {
  const [state, setState] = useState<GeocodingState>({
    results: [],
    loading: false,
    error: null,
  });

  /**
   * Search for locations by address/place name
   * @param query - Search query (e.g., "Portland, OR" or "Eiffel Tower")
   */
  const searchLocation = async (query: string) => {
    if (!query.trim()) {
      setState({ results: [], loading: false, error: null });
      return;
    }

    setState((prev) => ({ ...prev, loading: true, error: null }));

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?` +
          new URLSearchParams({
            q: query,
            format: "json",
            addressdetails: "1",
            limit: "5", // Return top 5 results
          }),
        {
          headers: {
            Accept: "application/json",
            // Nominatim requires a User-Agent per usage policy
            "User-Agent": "CommunitySkillSwap/1.0",
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch location data");
      }

      const data = await response.json();

      setState({
        results: data,
        loading: false,
        error: null,
      });

      return data;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Search failed";
      setState({
        results: [],
        loading: false,
        error: errorMessage,
      });
    }
  };

  /**
   * Reverse geocoding: Get address from coordinates
   * @param lat - Latitude
   * @param lon - Longitude
   */
  const reverseGeocode = async (lat: number, lon: number) => {
    setState((prev) => ({ ...prev, loading: true, error: null }));

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?` +
          new URLSearchParams({
            lat: lat.toString(),
            lon: lon.toString(),
            format: "json",
            addressdetails: "1",
          }),
        {
          headers: {
            Accept: "application/json",
            "User-Agent": "CommunitySkillSwap/1.0",
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to reverse geocode");
      }

      const data = await response.json();

      setState({
        results: [data],
        loading: false,
        error: null,
      });

      return data;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Reverse geocoding failed";
      setState({
        results: [],
        loading: false,
        error: errorMessage,
      });
    }
  };

  /**
   * Clear search results
   */
  const clearResults = () => {
    setState({ results: [], loading: false, error: null });
  };

  return {
    ...state,
    searchLocation,
    reverseGeocode,
    clearResults,
  };
}