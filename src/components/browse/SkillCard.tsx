import { BrowseSkillResult } from "@/hooks/useBrowseSkills";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MapPin, Award, Clock, MessageCircle } from "lucide-react";

interface SkillCardProps {
  skillResult: BrowseSkillResult;
  onContact: (userId: string, skillName: string) => void;
}

export function SkillCard({ skillResult, onContact }: SkillCardProps) {
  const {
    profile,
    skill,
    proficiency_level,
    years_of_experience,
    description,
    distance_km,
  } = skillResult;

  const getProficiencyColor = (level: string) => {
    switch (level) {
      case "beginner":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      case "intermediate":
        return "bg-green-500/10 text-green-500 border-green-500/20";
      case "advanced":
        return "bg-purple-500/10 text-purple-500 border-purple-500/20";
      case "expert":
        return "bg-orange-500/10 text-orange-500 border-orange-500/20";
      default:
        return "bg-secondary text-secondary-foreground";
    }
  };

  const getInitials = (name: string | null | undefined): string => {
    if (!name) return "?";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <Card className="hover:border-primary/50 transition-colors duration-200">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <Avatar className="size-12 border-2 border-border">
              <AvatarImage src={profile?.avatar_url || undefined} />
              <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                {getInitials(profile?.full_name)}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground truncate">
                {profile?.full_name || "Anonymous User"}
              </h3>
              <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                {profile?.location_name && (
                  <div className="flex items-center gap-1">
                    <MapPin className="size-3" />
                    <span className="truncate">
                      {profile.location_name.split(",")[0]}
                    </span>
                  </div>
                )}
                {distance_km !== undefined && (
                  <span className="text-primary font-medium">
                    • {distance_km} km away
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <h4 className="font-semibold text-lg text-foreground">
              {skill?.name}
            </h4>
            <Badge variant="outline" className="text-xs">
              {skill?.category}
            </Badge>
          </div>

          <div className="flex items-center gap-3 text-sm">
            <div className="flex items-center gap-1.5">
              <Award className="size-4 text-muted-foreground" />
              <Badge className={getProficiencyColor(proficiency_level)}>
                {proficiency_level}
              </Badge>
            </div>

            {years_of_experience && (
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Clock className="size-4" />
                <span>
                  {years_of_experience}{" "}
                  {years_of_experience === 1 ? "year" : "years"}
                </span>
              </div>
            )}
          </div>
        </div>

        {description && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {description}
          </p>
        )}

        {profile?.bio && (
          <p className="text-sm text-muted-foreground line-clamp-2 pt-2 border-t border-border">
            {profile.bio}
          </p>
        )}

        <Button
          onClick={() => onContact(profile?.id || "", skill?.name || "")}
          className="w-full mt-4"
          variant="default"
        >
          <MessageCircle className="size-4 mr-2" />
          Request Exchange
        </Button>
      </CardContent>
    </Card>
  );
}