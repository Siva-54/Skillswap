import { useState, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useProfile } from "@/hooks/useProfile";
import { useGeolocation } from "@/hooks/useGeolocation";
import { useNominatim } from "@/hooks/useNominatim";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { MapPin, Loader2, Navigation } from "lucide-react";

const profileFormSchema = z.object({
  full_name: z.string().min(2, "Name must be at least 2 characters").max(100),
  bio: z.string().max(500, "Bio must be less than 500 characters").optional(),
  phone: z
    .string()
    .regex(
      /^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/,
      "Invalid phone number"
    )
    .optional()
    .or(z.literal("")),
  location_name: z.string().min(2, "Please enter your location").max(200),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

interface ProfileSettingsProps {
  userId: string;
}

interface NominatimResult {
  place_id: number | string;
  lat: string;
  lon: string;
  display_name: string;
  address: {
    city?: string;
    town?: string;
    village?: string;
  };
}

export function ProfileSettings({ userId }: ProfileSettingsProps) {
  const {
    profile,
    loading: profileLoading,
    updateProfile,
  } = useProfile(userId);
  const {
    latitude,
    longitude,
    error: geoError,
    loading: geoLoading,
    getCurrentLocation,
  } = useGeolocation();
  const {
    results,
    loading: searchLoading,
    searchLocation,
    reverseGeocode,
    clearResults,
  } = useNominatim();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLocation, setSelectedLocation] = useState<{
    name: string;
    lat: number;
    lon: number;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      full_name: "",
      bio: "",
      phone: "",
      location_name: "",
    },
  });

  useEffect(() => {
    if (profile) {
      form.reset({
        full_name: profile.full_name || "",
        bio: profile.bio || "",
        phone: profile.phone || "",
        location_name: profile.location_name || "",
      });

      if (profile.location_lat && profile.location_lng) {
        setSelectedLocation({
          name: profile.location_name || "",
          lat: profile.location_lat,
          lon: profile.location_lng,
        });
      }
    }
  }, [profile, form]);

  const handleSearchLocation = useCallback(() => {
    if (searchQuery.trim().length > 2) {
      searchLocation(searchQuery);
    }
  }, [searchQuery, searchLocation]);

  useEffect(() => {
    const timer = setTimeout(() => {
      handleSearchLocation();
    }, 500);

    return () => clearTimeout(timer);
  }, [handleSearchLocation]);

  useEffect(() => {
    if (latitude && longitude) {
      reverseGeocode(latitude, longitude);
    }
  }, [latitude, longitude, reverseGeocode]);

  useEffect(() => {
    if (results.length > 0 && latitude && longitude) {
      const result = results[0];
      const locationName = result.display_name;

      setSelectedLocation({
        name: locationName,
        lat: latitude,
        lon: longitude,
      });

      form.setValue("location_name", locationName);
      clearResults();
    }
  }, [results, latitude, longitude, form, clearResults]);

  const handleUseCurrentLocation = () => {
    getCurrentLocation();
  };

  const handleSelectLocation = (result: NominatimResult) => {
    const locationName = result.display_name;

    setSelectedLocation({
      name: locationName,
      lat: parseFloat(result.lat),
      lon: parseFloat(result.lon),
    });

    form.setValue("location_name", locationName);
    setSearchQuery("");
    clearResults();
  };

  const onSubmit = async (values: ProfileFormValues) => {
    setSaving(true);
    setMessage(null);

    try {
      const updates: Record<string, string | number | null> = {
        full_name: values.full_name,
        bio: values.bio || null,
        phone: values.phone || null,
        location_name: values.location_name,
      };

      if (selectedLocation) {
        updates.location_lat = selectedLocation.lat;
        updates.location_lng = selectedLocation.lon;
      }

      const { error } = await updateProfile(updates);

      if (error) throw error;

      setMessage({
        type: "success",
        text: "Profile updated successfully!",
      });

      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      const err = error as Error;
      setMessage({
        type: "error",
        text: err.message || "Failed to update profile",
      });
    } finally {
      setSaving(false);
    }
  };

  if (profileLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="size-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Profile Settings</h1>
        <p className="text-muted-foreground mt-1">
          Manage your personal information and location
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
          <CardDescription>
            This information will be visible to other community members
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="full_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="John Doe" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="bio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bio</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Tell us about yourself, your interests, and skills..."
                        className="resize-none min-h-[100px]"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      {field.value?.length || 0}/500 characters
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <Input placeholder="+1 (555) 123-4567" {...field} />
                    </FormControl>
                    <FormDescription>
                      Optional - Only visible to your exchange partners
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-4 pt-4 border-t">
                <div>
                  <h3 className="text-lg font-semibold text-foreground">
                    Location
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Help others find skills near them
                  </p>
                </div>

                {selectedLocation && (
                  <div className="flex items-start gap-2 p-3 bg-muted/50 rounded-md">
                    <MapPin className="size-5 text-primary mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">
                        Selected Location
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {selectedLocation.name}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {selectedLocation.lat.toFixed(6)},{" "}
                        {selectedLocation.lon.toFixed(6)}
                      </p>
                    </div>
                  </div>
                )}

                <div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleUseCurrentLocation}
                    disabled={geoLoading}
                    className="w-full"
                  >
                    {geoLoading ? (
                      <>
                        <Loader2 className="size-4 mr-2 animate-spin" />
                        Detecting location...
                      </>
                    ) : (
                      <>
                        <Navigation className="size-4 mr-2" />
                        Use My Current Location
                      </>
                    )}
                  </Button>
                  {geoError && (
                    <p className="text-xs text-destructive mt-2">{geoError}</p>
                  )}
                </div>

                <FormField
                  control={form.control}
                  name="location_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Or Search for a Location</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            placeholder="City, address, or landmark..."
                            value={searchQuery}
                            onChange={(e) => {
                              setSearchQuery(e.target.value);
                              field.onChange(e);
                            }}
                          />
                          {searchLoading && (
                            <Loader2 className="absolute right-3 top-3 size-4 animate-spin text-muted-foreground" />
                          )}
                        </div>
                      </FormControl>
                      <FormDescription>
                        Start typing to search for your location
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {results.length > 0 && searchQuery && (
                  <div className="border rounded-md divide-y max-h-60 overflow-y-auto">
                    {results.map((result) => (
                      <button
                        key={result.place_id}
                        type="button"
                        onClick={() => handleSelectLocation(result)}
                        className="w-full p-3 text-left hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-start gap-2">
                          <MapPin className="size-4 text-muted-foreground mt-1 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground">
                              {result.address.city ||
                                result.address.town ||
                                result.address.village}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              {result.display_name}
                            </p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {message && (
                <div
                  className={`p-3 rounded-md text-sm ${
                    message.type === "success"
                      ? "bg-green-50 text-green-800 border border-green-200"
                      : "bg-red-50 text-red-800 border border-red-200"
                  }`}
                >
                  {message.text}
                </div>
              )}

              <Button type="submit" disabled={saving} className="w-full">
                {saving ? (
                  <>
                    <Loader2 className="size-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}