import { useState } from "react";
import { useSkills } from "@/hooks/useSkills";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Loader2, Search, X } from "lucide-react";
import { Skill } from "@/hooks/useSkills";

interface AddSkillDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddSkill: (data: {
    skill_id: string;
    proficiency_level: "beginner" | "intermediate" | "advanced" | "expert";
    years_of_experience?: number;
    description?: string;
  }) => Promise<{ error: Error | null }>;
  existingSkillIds?: string[];
  title?: string;
  description?: string;
}

export function AddSkillDialog({
  open,
  onOpenChange,
  onAddSkill,
  existingSkillIds = [],
  title = "Add Skill",
  description = "Select a skill and your proficiency level",
}: AddSkillDialogProps) {
  const { skills, loading: skillsLoading } = useSkills();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [proficiencyLevel, setProficiencyLevel] = useState<
    "beginner" | "intermediate" | "advanced" | "expert"
  >("intermediate");
  const [yearsOfExperience, setYearsOfExperience] = useState("");
  const [skillDescription, setSkillDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredSkills = skills.filter((skill) => {
    const matchesSearch =
      skill.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      skill.category.toLowerCase().includes(searchQuery.toLowerCase());
    const notAlreadyAdded = !existingSkillIds.includes(skill.id);
    return matchesSearch && notAlreadyAdded;
  });

  const skillsByCategory = filteredSkills.reduce((acc, skill) => {
    if (!acc[skill.category]) {
      acc[skill.category] = [];
    }
    acc[skill.category].push(skill);
    return acc;
  }, {} as Record<string, Skill[]>);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSkill) return;

    setSaving(true);
    setError(null);

    const { error: submitError } = await onAddSkill({
      skill_id: selectedSkill.id,
      proficiency_level: proficiencyLevel,
      years_of_experience: yearsOfExperience
        ? parseInt(yearsOfExperience)
        : undefined,
      description: skillDescription || undefined,
    });

    setSaving(false);

    if (submitError) {
      setError(submitError.message);
    } else {
      setSelectedSkill(null);
      setSearchQuery("");
      setProficiencyLevel("intermediate");
      setYearsOfExperience("");
      setSkillDescription("");
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card text-card-foreground border-border">
        <DialogHeader>
          <DialogTitle className="text-foreground">{title}</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            {description}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-3">
            <Label className="text-foreground">Select Skill</Label>

            <div className="relative">
              <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
              <Input
                placeholder="Search skills..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-background border-border text-foreground"
              />
            </div>

            {selectedSkill && (
              <div className="flex items-center gap-2 p-3 bg-primary/10 rounded-md border border-border">
                <Badge variant="secondary">{selectedSkill.category}</Badge>
                <span className="font-medium text-foreground flex-1">
                  {selectedSkill.name}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedSkill(null)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              </div>
            )}

            {!selectedSkill && (
              <div className="border border-border rounded-md max-h-64 overflow-y-auto bg-background">
                {skillsLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="size-6 animate-spin text-muted-foreground" />
                  </div>
                ) : filteredSkills.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    {existingSkillIds.length === skills.length
                      ? "All available skills have been added"
                      : "No skills found"}
                  </div>
                ) : (
                  <div className="divide-y divide-border">
                    {Object.entries(skillsByCategory).map(
                      ([category, categorySkills]) => (
                        <div key={category}>
                          <div className="px-4 py-2 bg-muted text-sm font-medium text-muted-foreground sticky top-0">
                            {category}
                          </div>
                          {categorySkills.map((skill) => (
                            <button
                              key={skill.id}
                              type="button"
                              onClick={() => setSelectedSkill(skill)}
                              className="w-full px-4 py-3 text-left hover:bg-accent transition-colors"
                            >
                              <div className="font-medium text-foreground">
                                {skill.name}
                              </div>
                              {skill.description && (
                                <div className="text-xs text-muted-foreground mt-1">
                                  {skill.description}
                                </div>
                              )}
                            </button>
                          ))}
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {selectedSkill && (
            <>
              <div className="space-y-2">
                <Label htmlFor="proficiency" className="text-foreground">
                  Proficiency Level
                </Label>
                <Select
                  value={proficiencyLevel}
                  onValueChange={(value: "beginner" | "intermediate" | "advanced" | "expert") => setProficiencyLevel(value)}
                >
                  <SelectTrigger
                    id="proficiency"
                    className="bg-background border-border text-foreground"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-border">
                    <SelectItem value="beginner">
                      Beginner - Just starting out
                    </SelectItem>
                    <SelectItem value="intermediate">
                      Intermediate - Comfortable with basics
                    </SelectItem>
                    <SelectItem value="advanced">
                      Advanced - Highly skilled
                    </SelectItem>
                    <SelectItem value="expert">
                      Expert - Professional level
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="years" className="text-foreground">
                  Years of Experience (Optional)
                </Label>
                <Input
                  id="years"
                  type="number"
                  min="0"
                  max="50"
                  value={yearsOfExperience}
                  onChange={(e) => setYearsOfExperience(e.target.value)}
                  placeholder="e.g., 3"
                  className="bg-background border-border text-foreground"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="text-foreground">
                  Description (Optional)
                </Label>
                <Textarea
                  id="description"
                  value={skillDescription}
                  onChange={(e) => setSkillDescription(e.target.value)}
                  placeholder="Tell others about your experience with this skill..."
                  className="resize-none min-h-[80px] bg-background border-border text-foreground"
                  maxLength={500}
                />
                <p className="text-xs text-muted-foreground">
                  {skillDescription.length}/500 characters
                </p>
              </div>
            </>
          )}

          {error && (
            <div className="p-3 rounded-md bg-destructive/10 border border-destructive/20">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={!selectedSkill || saving}>
              {saving ? (
                <>
                  <Loader2 className="size-4 mr-2 animate-spin" />
                  Adding...
                </>
              ) : (
                "Add Skill"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}