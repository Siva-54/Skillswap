import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useUserSkills, useSkillRequests } from "@/hooks/useSkills";
import { AddSkillDialog } from "@/components/skills/AddSkillDialog";
import { AddSkillRequestDialog } from "@/components/skills/AddSkillRequestDialog";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Plus,
  Trash2,
  Award,
  BookOpen,
  Loader2,
  AlertCircle,
} from "lucide-react";

export function MySkills() {
  const { user } = useAuth();
  const {
    userSkills,
    loading: skillsLoading,
    addUserSkill,
    removeUserSkill,
  } = useUserSkills(user?.id);
  const {
    skillRequests,
    loading: requestsLoading,
    addSkillRequest,
    removeSkillRequest,
  } = useSkillRequests(user?.id);

  const [addSkillOpen, setAddSkillOpen] = useState(false);
  const [addRequestOpen, setAddRequestOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDeleteSkill = async (skillId: string) => {
    if (!confirm("Remove this skill from your offerings?")) return;

    setDeletingId(skillId);
    await removeUserSkill(skillId);
    setDeletingId(null);
  };

  const handleDeleteRequest = async (requestId: string) => {
    if (!confirm("Remove this skill request?")) return;

    setDeletingId(requestId);
    await removeSkillRequest(requestId);
    setDeletingId(null);
  };

  const getProficiencyColor = (level: string) => {
    switch (level) {
      case "beginner":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "intermediate":
        return "bg-green-100 text-green-800 border-green-200";
      case "advanced":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "expert":
        return "bg-orange-100 text-orange-800 border-orange-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">My Skills</h1>
        <p className="text-muted-foreground mt-1">
          Manage the skills you offer and want to learn
        </p>
      </div>

      <Tabs defaultValue="offering" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="offering">
            <Award className="size-4 mr-2" />
            Skills I Offer ({userSkills.length})
          </TabsTrigger>
          <TabsTrigger value="learning">
            <BookOpen className="size-4 mr-2" />
            Want to Learn ({skillRequests.length})
          </TabsTrigger>
        </TabsList>

        {/* Skills I Offer Tab */}
        <TabsContent value="offering" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Skills You Can Teach</CardTitle>
                  <CardDescription>
                    Share your expertise with the community
                  </CardDescription>
                </div>
                <Button onClick={() => setAddSkillOpen(true)}>
                  <Plus className="size-4 mr-2" />
                  Add Skill
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {skillsLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="size-8 animate-spin text-muted-foreground" />
                </div>
              ) : userSkills.length === 0 ? (
                <Alert>
                  <AlertCircle className="size-4" />
                  <AlertDescription>
                    You haven't added any skills yet. Click "Add Skill" to get
                    started!
                  </AlertDescription>
                </Alert>
              ) : (
                <div className="grid gap-4">
                  {userSkills.map((userSkill) => (
                    <div
                      key={userSkill.id}
                      className="border rounded-lg p-4 hover:bg-muted/30 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-semibold text-foreground text-lg">
                              {userSkill.skill?.name}
                            </h3>
                            <Badge variant="outline">
                              {userSkill.skill?.category}
                            </Badge>
                            <Badge
                              className={getProficiencyColor(
                                userSkill.proficiency_level
                              )}
                            >
                              {userSkill.proficiency_level}
                            </Badge>
                            {userSkill.years_of_experience && (
                              <span className="text-sm text-muted-foreground">
                                {userSkill.years_of_experience}{" "}
                                {userSkill.years_of_experience === 1
                                  ? "year"
                                  : "years"}{" "}
                                experience
                              </span>
                            )}
                          </div>

                          {userSkill.description && (
                            <p className="text-sm text-muted-foreground">
                              {userSkill.description}
                            </p>
                          )}
                        </div>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteSkill(userSkill.id)}
                          disabled={deletingId === userSkill.id}
                        >
                          {deletingId === userSkill.id ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <Trash2 className="size-4 text-destructive" />
                          )}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Want to Learn Tab */}
        <TabsContent value="learning" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Skills You Want to Learn</CardTitle>
                  <CardDescription>
                    Find teachers in your community
                  </CardDescription>
                </div>
                <Button onClick={() => setAddRequestOpen(true)}>
                  <Plus className="size-4 mr-2" />
                  Add Request
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {requestsLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="size-8 animate-spin text-muted-foreground" />
                </div>
              ) : skillRequests.length === 0 ? (
                <Alert>
                  <AlertCircle className="size-4" />
                  <AlertDescription>
                    You haven't requested any skills yet. Click "Add Request" to
                    find teachers!
                  </AlertDescription>
                </Alert>
              ) : (
                <div className="grid gap-4">
                  {skillRequests.map((request) => (
                    <div
                      key={request.id}
                      className="border rounded-lg p-4 hover:bg-muted/30 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-semibold text-foreground text-lg">
                              {request.skill?.name}
                            </h3>
                            <Badge variant="outline">
                              {request.skill?.category}
                            </Badge>
                            <Badge variant="secondary">
                              Current: {request.current_level}
                            </Badge>
                            {request.preferred_format && (
                              <Badge variant="outline">
                                {request.preferred_format === "in_person"
                                  ? "In-Person"
                                  : request.preferred_format === "online"
                                  ? "Online"
                                  : "Either Format"}
                              </Badge>
                            )}
                          </div>

                          {request.description && (
                            <p className="text-sm text-muted-foreground">
                              {request.description}
                            </p>
                          )}
                        </div>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteRequest(request.id)}
                          disabled={deletingId === request.id}
                        >
                          {deletingId === request.id ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <Trash2 className="size-4 text-destructive" />
                          )}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add Skill Dialog */}
      <AddSkillDialog
        open={addSkillOpen}
        onOpenChange={setAddSkillOpen}
        onAddSkill={addUserSkill}
        existingSkillIds={userSkills.map((s) => s.skill_id)}
        title="Add Skill to Your Offerings"
        description="Select a skill you can teach others"
      />

      {/* Add Skill Request Dialog */}
      <AddSkillRequestDialog
        open={addRequestOpen}
        onOpenChange={setAddRequestOpen}
        onAddRequest={addSkillRequest}
        existingSkillIds={skillRequests.map((r) => r.skill_id)}
      />
    </div>
  );
}