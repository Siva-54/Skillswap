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

interface AddSkillRequestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddRequest: (data: {
    skill_id: string;
    current_level: "none" | "beginner" | "intermediate";
    description?: string;
    preferred_format?: string;
  }) => Promise<{ error: Error | null }>;
  existingSkillIds?: string[];
}

export function AddSkillRequestDialog({
  open,
  onOpenChange,
  onAddRequest,
  existingSkillIds = [],
}: AddSkillRequestDialogProps) {
  const { skills, loading: skillsLoading } = useSkills();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [currentLevel, setCurrentLevel] = useState<
    "none" | "beginner" | "intermediate"
  >("none");
  const [preferredFormat, setPreferredFormat] = useState("either");
  const [requestDescription, setRequestDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredSkills = skills.filter((skill) => {
    const matchesSearch =
      skill.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      skill.category.toLowerCase().includes(searchQuery.toLowerCase());
    const notAlreadyRequested = !existingSkillIds.includes(skill.id);
    return matchesSearch && notAlreadyRequested;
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

    const { error: submitError } = await onAddRequest({
      skill_id: selectedSkill.id,
      current_level: currentLevel,
      description: requestDescription || undefined,
      preferred_format: preferredFormat,
    });

    setSaving(false);

    if (submitError) {
      setError(submitError.message);
    } else {
      setSelectedSkill(null);
      setSearchQuery("");
      setCurrentLevel("none");
      setPreferredFormat("either");
      setRequestDescription("");
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card text-card-foreground border-border">
        <DialogHeader>
          <DialogTitle className="text-foreground">
            Request a Skill to Learn
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Let others know what you'd like to learn
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-3">
            <Label className="text-foreground">
              What skill do you want to learn?
            </Label>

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
                      ? "All skills have been requested"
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
                <Label htmlFor="current-level" className="text-foreground">
                  Your Current Level
                </Label>
                <Select
                  value={currentLevel}
                  onValueChange={(
                    value: "none" | "beginner" | "intermediate"
                  ) => setCurrentLevel(value)}
                >
                  <SelectTrigger
                    id="current-level"
                    className="bg-background border-border text-foreground"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-border">
                    <SelectItem value="none">
                      Complete Beginner - No experience
                    </SelectItem>
                    <SelectItem value="beginner">
                      Beginner - Some basic knowledge
                    </SelectItem>
                    <SelectItem value="intermediate">
                      Intermediate - Want to advance further
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="format" className="text-foreground">
                  Preferred Format
                </Label>
                <Select
                  value={preferredFormat}
                  onValueChange={setPreferredFormat}
                >
                  <SelectTrigger
                    id="format"
                    className="bg-background border-border text-foreground"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-border">
                    <SelectItem value="in_person">In-Person Only</SelectItem>
                    <SelectItem value="online">Online Only</SelectItem>
                    <SelectItem value="either">
                      Either In-Person or Online
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="request-description"
                  className="text-foreground"
                >
                  What specifically do you want to learn?
                </Label>
                <Textarea
                  id="request-description"
                  value={requestDescription}
                  onChange={(e) => setRequestDescription(e.target.value)}
                  placeholder="e.g., I want to learn how to build responsive websites with React..."
                  className="resize-none min-h-[100px] bg-background border-border text-foreground"
                  maxLength={500}
                />
                <p className="text-xs text-muted-foreground">
                  {requestDescription.length}/500 characters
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
                "Add Request"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}