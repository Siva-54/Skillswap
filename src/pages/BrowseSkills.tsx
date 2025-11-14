import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useSkills } from "@/hooks/useSkills";
import { useBrowseSkills } from "@/hooks/useBrowseSkills";
import { SkillCard } from "@/components/browse/SkillCard";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Search, MapPin, X, AlertCircle } from "lucide-react";
import { useExchanges } from "@/hooks/useExchanges";
import { RequestExchangeDialog } from "@/components/exchange/RequestExchangeDialog";

export function BrowseSkills() {
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const { skills, getSkillsByCategory } = useSkills();
  const { results, loading, searchSkills } = useBrowseSkills(user?.id);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedSkillId, setSelectedSkillId] = useState<string>("");
  const [proficiencyFilter, setProficiencyFilter] = useState<string>("");
  const [maxDistance, setMaxDistance] = useState<number>(50);
  const [useLocation, setUseLocation] = useState(false);

  const categories = [...new Set(skills.map((s) => s.category))].sort();
  const skillsByCategory = getSkillsByCategory();
  const { createExchange } = useExchanges(user?.id);
  const [requestDialogOpen, setRequestDialogOpen] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<{
    id: string;
    name: string;
    skillId: string;
    skillName: string;
  } | null>(null);

  const handleSearch = useCallback(() => {
    const filters: Record<string, string | number> = {};

    if (selectedSkillId) {
      filters.skillId = selectedSkillId;
    }

    if (selectedCategory) {
      filters.category = selectedCategory;
    }

    if (proficiencyFilter) {
      filters.proficiencyLevel = proficiencyFilter;
    }

    if (useLocation && profile?.location_lat && profile?.location_lng) {
      filters.userLat = profile.location_lat;
      filters.userLng = profile.location_lng;
      filters.maxDistance = maxDistance;
    }

    searchSkills(filters);
  }, [
    selectedSkillId,
    selectedCategory,
    proficiencyFilter,
    useLocation,
    profile?.location_lat,
    profile?.location_lng,
    maxDistance,
    searchSkills,
  ]);

  useEffect(() => {
    handleSearch();
  }, [handleSearch]);

  const clearFilters = () => {
    setSelectedCategory("");
    setSelectedSkillId("");
    setProficiencyFilter("");
    setMaxDistance(50);
    setUseLocation(false);
    searchSkills();
  };

  const handleContact = (
    userId: string,
    skillName: string,
    skillId: string,
    userName: string
  ) => {
    setSelectedProvider({
      id: userId,
      name: userName,
      skillId: skillId,
      skillName: skillName,
    });
    setRequestDialogOpen(true);
  };

  const hasActiveFilters =
    selectedCategory || selectedSkillId || proficiencyFilter || useLocation;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Browse Skills</h1>
        <p className="text-muted-foreground mt-1">
          Discover people in your community willing to share their skills
        </p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
                <Input
                  placeholder="Search for a skill..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Button onClick={handleSearch}>
                <Search className="size-4 mr-2" />
                Search
              </Button>
            </div>

            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
              <Select
                value={selectedCategory}
                onValueChange={setSelectedCategory}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value=" ">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={selectedSkillId}
                onValueChange={setSelectedSkillId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Specific Skill" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value=" ">All Skills</SelectItem>
                  {Object.entries(skillsByCategory).map(
                    ([category, categorySkills]) => (
                      <div key={category}>
                        <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                          {category}
                        </div>
                        {categorySkills.map((skill) => (
                          <SelectItem key={skill.id} value={skill.id}>
                            {skill.name}
                          </SelectItem>
                        ))}
                      </div>
                    )
                  )}
                </SelectContent>
              </Select>

              <Select
                value={proficiencyFilter}
                onValueChange={setProficiencyFilter}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Any Level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value=" ">Any Level</SelectItem>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                  <SelectItem value="expert">Expert</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant={useLocation ? "default" : "outline"}
                onClick={() => {
                  if (!profile?.location_lat || !profile?.location_lng) {
                    alert("Please set your location in Profile Settings first");
                    return;
                  }
                  setUseLocation(!useLocation);
                }}
                className="w-full"
              >
                <MapPin className="size-4 mr-2" />
                {useLocation ? `Within ${maxDistance}km` : "Use Location"}
              </Button>
            </div>

            {useLocation && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Maximum Distance: {maxDistance} km
                </label>
                <input
                  type="range"
                  min="5"
                  max="200"
                  step="5"
                  value={maxDistance}
                  onChange={(e) => setMaxDistance(Number(e.target.value))}
                  className="w-full"
                />
              </div>
            )}

            {hasActiveFilters && (
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm text-muted-foreground">
                  Active filters:
                </span>
                {selectedCategory && (
                  <Badge variant="secondary">
                    Category: {selectedCategory}
                    <button
                      onClick={() => setSelectedCategory("")}
                      className="ml-1.5"
                    >
                      <X className="size-3" />
                    </button>
                  </Badge>
                )}
                {proficiencyFilter && (
                  <Badge variant="secondary">
                    Level: {proficiencyFilter}
                    <button
                      onClick={() => setProficiencyFilter("")}
                      className="ml-1.5"
                    >
                      <X className="size-3" />
                    </button>
                  </Badge>
                )}
                {useLocation && (
                  <Badge variant="secondary">
                    Within {maxDistance}km
                    <button
                      onClick={() => setUseLocation(false)}
                      className="ml-1.5"
                    >
                      <X className="size-3" />
                    </button>
                  </Badge>
                )}
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  Clear all
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {!profile?.location_lat && (
        <Alert>
          <AlertCircle className="size-4" />
          <AlertDescription>
            Set your location in Profile Settings to see distance-based results
            and connect with nearby skill sharers.
          </AlertDescription>
        </Alert>
      )}

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">
            {loading
              ? "Searching..."
              : `${results.length} ${
                  results.length === 1 ? "skill" : "skills"
                } found`}
          </h2>
        </div>

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <Card key={i}>
                <CardContent className="pt-6">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Skeleton className="size-12 rounded-full" />
                      <div className="space-y-2 flex-1">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    </div>
                    <Skeleton className="h-20 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : results.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <AlertCircle className="size-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                No skills found
              </h3>
              <p className="text-muted-foreground mb-4">
                Try adjusting your filters or search for different skills
              </p>
              <Button onClick={clearFilters} variant="outline">
                Clear Filters
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {results.map((result) => (
              <SkillCard
                key={result.id}
                skillResult={result}
                onContact={(userId, skillName) =>
                  handleContact(
                    userId,
                    skillName,
                    result.skill_id,
                    result.profile?.full_name || "User"
                  )
                }
              />
            ))}
          </div>
        )}
      </div>
      {selectedProvider && (
        <RequestExchangeDialog
          open={requestDialogOpen}
          onOpenChange={setRequestDialogOpen}
          providerId={selectedProvider.id}
          providerName={selectedProvider.name}
          providerSkillId={selectedProvider.skillId}
          providerSkillName={selectedProvider.skillName}
          currentUserId={user!.id}
          onSubmit={createExchange}
        />
      )}
    </div>
  );
}