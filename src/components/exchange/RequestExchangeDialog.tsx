import { useState } from "react";
import { useUserSkills } from "@/hooks/useSkills";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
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
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, AlertCircle } from "lucide-react";

interface RequestExchangeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  providerId: string;
  providerName: string;
  providerSkillId: string;
  providerSkillName: string;
  currentUserId: string;
  onSubmit: (data: {
    provider_id: string;
    provider_skill_id: string;
    requester_skill_id: string;
    format: "in_person" | "online" | "hybrid";
    notes?: string;
  }) => Promise<{ error: Error | null }>;
}

export function RequestExchangeDialog({
  open,
  onOpenChange,
  providerId,
  providerName,
  providerSkillId,
  providerSkillName,
  currentUserId,
  onSubmit,
}: RequestExchangeDialogProps) {
  const { userSkills } = useUserSkills(currentUserId);

  const [selectedSkillId, setSelectedSkillId] = useState("");
  const [format, setFormat] = useState<
    "in_person" | "online" | "hybrid" | "either"
  >("either");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedSkillId) {
      setError("Please select a skill you can offer in exchange");
      return;
    }

    setSubmitting(true);
    setError(null);

    const finalFormat: "in_person" | "online" | "hybrid" =
      format === "either" ? "hybrid" : format;

    const { error: submitError } = await onSubmit({
      provider_id: providerId,
      provider_skill_id: providerSkillId,
      requester_skill_id: selectedSkillId,
      format: finalFormat,
      notes: notes || undefined,
    });

    setSubmitting(false);

    if (submitError) {
      setError(submitError.message);
    } else {
      setSelectedSkillId("");
      setFormat("either");
      setNotes("");
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg bg-card text-card-foreground border-border">
        <DialogHeader>
          <DialogTitle className="text-foreground">
            Request Skill Exchange
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Propose an exchange with {providerName} to learn {providerSkillName}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
            <p className="text-sm font-medium text-foreground mb-1">
              You want to learn:
            </p>
            <p className="text-lg font-semibold text-primary">
              {providerSkillName}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="skill" className="text-foreground">
              What skill will you teach in exchange?
            </Label>
            {userSkills.length === 0 ? (
              <Alert>
                <AlertCircle className="size-4" />
                <AlertDescription>
                  You need to add skills you can offer first. Go to "My Skills"
                  to add your offerings.
                </AlertDescription>
              </Alert>
            ) : (
              <Select
                value={selectedSkillId}
                onValueChange={setSelectedSkillId}
              >
                <SelectTrigger
                  id="skill"
                  className="bg-background border-border"
                >
                  <SelectValue placeholder="Select a skill you can teach" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {userSkills.map((userSkill) => (
                    <SelectItem key={userSkill.id} value={userSkill.skill_id}>
                      <div className="flex items-center gap-2">
                        <span>{userSkill.skill?.name}</span>
                        <Badge variant="secondary" className="text-xs">
                          {userSkill.proficiency_level}
                        </Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="format" className="text-foreground">
              Preferred Format
            </Label>
            <Select
              value={format}
              onValueChange={(
                value: "in_person" | "online" | "hybrid" | "either"
              ) => setFormat(value)}
            >
              <SelectTrigger
                id="format"
                className="bg-background border-border"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                <SelectItem value="in_person">In-Person</SelectItem>
                <SelectItem value="online">Online</SelectItem>
                <SelectItem value="either">Either (Flexible)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes" className="text-foreground">
              Message (Optional)
            </Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Tell them why you want to learn this skill and what you can offer..."
              className="resize-none min-h-[100px] bg-background border-border"
              maxLength={500}
            />
            <p className="text-xs text-muted-foreground">
              {notes.length}/500 characters
            </p>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="size-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting || userSkills.length === 0}
            >
              {submitting ? (
                <>
                  <Loader2 className="size-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                "Send Request"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}