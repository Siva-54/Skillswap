import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useUserSkills, useSkillRequests } from "@/hooks/useSkills";
import { useExchanges } from "@/hooks/useExchanges";
import { ProfileSettings } from "./ProfileSettings";
import { MySkills } from "./MySkills";
import { BrowseSkills } from "./BrowseSkills";
import { MyExchanges } from "./MyExchanges";
import {
  Settings,
  Home,
  LogOut,
  Award,
  Compass,
  MessageSquare,
  TrendingUp,
  Users,
  BookOpen,
  ArrowRight,
  MapPin,
  CheckCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function Dashboard() {
  const { user, signOut } = useAuth();
  const { profile } = useProfile(user?.id);
  const { userSkills } = useUserSkills(user?.id);
  const { skillRequests } = useSkillRequests(user?.id);
  const { exchanges } = useExchanges(user?.id);
  const [currentView, setCurrentView] = useState<
    "home" | "browse" | "skills" | "exchanges" | "settings"
  >("home");

  const handleSignOut = async () => {
    await signOut();
  };

  // Calculate stats
  const pendingExchanges = exchanges.filter(
    (ex) => ex.status === "pending"
  ).length;

  const completedExchanges = exchanges.filter(
    (ex) => ex.status === "completed"
  ).length;
  const profileCompletion = calculateProfileCompletion();

  function calculateProfileCompletion() {
    let score = 0;
    const maxScore = 5;

    if (profile?.full_name) score++;
    if (profile?.bio) score++;
    if (profile?.location_name) score++;
    if (userSkills.length > 0) score++;
    if (skillRequests.length > 0) score++;

    return Math.round((score / maxScore) * 100);
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="size-8 rounded-lg bg-primary flex items-center justify-center">
                <Users className="size-5 text-primary-foreground" />
              </div>
              <h1 className="text-xl font-bold text-foreground">SkillSwap</h1>
            </div>

            <nav className="flex items-center gap-2 cursor-pointer">
              <Button
                variant={currentView === "home" ? "default" : "ghost"}
                size="sm"
                onClick={() => setCurrentView("home")}
              >
                <Home className="size-4 mr-2 cursor-pointer" />
                Home
              </Button>
              <Button
                variant={currentView === "browse" ? "default" : "ghost"}
                size="sm"
                onClick={() => setCurrentView("browse")}
              >
                <Compass className="size-4 mr-2 cursor-pointer" />
                Browse
              </Button>
              <Button
                variant={currentView === "skills" ? "default" : "ghost"}
                size="sm"
                onClick={() => setCurrentView("skills")}
              >
                <Award className="size-4 mr-2" />
                My Skills
              </Button>
              <Button
                variant={currentView === "exchanges" ? "default" : "ghost"}
                size="sm"
                onClick={() => setCurrentView("exchanges")}
              >
                <MessageSquare className="size-4 mr-2" />
                Exchanges
                {pendingExchanges > 0 && (
                  <Badge className="ml-2 bg-red-500 text-white px-1.5 py-0 text-xs">
                    {pendingExchanges}
                  </Badge>
                )}
              </Button>
              <Button
                variant={currentView === "settings" ? "default" : "ghost"}
                size="sm"
                onClick={() => setCurrentView("settings")}
              >
                <Settings className="size-4 mr-2" />
                Profile
              </Button>
              <Button variant="ghost" size="sm" onClick={handleSignOut}>
                <LogOut className="size-4 mr-2" />
                Sign Out
              </Button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {currentView === "home" && (
          <div className="max-w-7xl mx-auto space-y-8">
            {/* Hero Welcome Section */}
            <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary/20 via-primary/10 to-background border border-primary/20 p-8">
              <div className="relative z-10">
                <h2 className="text-4xl font-bold text-foreground mb-3">
                  Welcome back, {profile?.full_name?.split(" ")[0] || "there"}!
                  👋
                </h2>
                <p className="text-lg text-muted-foreground mb-6 max-w-2xl">
                  {completedExchanges > 0
                    ? `You've completed ${completedExchanges} skill ${
                        completedExchanges === 1 ? "exchange" : "exchanges"
                      }! Keep learning and sharing.`
                    : "Ready to start your skill-sharing journey? Connect with amazing people in your community."}
                </p>
              </div>
              <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full blur-3xl -z-0" />
            </div>

            {/* Profile Completion Alert */}
            {profileCompletion < 100 && (
              <Card className="border-yellow-500/20 bg-yellow-500/5">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-foreground">
                        Complete Your Profile
                      </CardTitle>
                      <CardDescription>
                        Unlock all features and increase your visibility
                      </CardDescription>
                    </div>
                    <Badge
                      variant="outline"
                      className="bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20"
                    >
                      {profileCompletion}%
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Progress value={profileCompletion} className="h-2" />
                  <div className="grid gap-2">
                    {!profile?.full_name && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <div className="size-2 rounded-full bg-yellow-500" />
                        Add your full name
                      </div>
                    )}
                    {!profile?.bio && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <div className="size-2 rounded-full bg-yellow-500" />
                        Write a bio
                      </div>
                    )}
                    {!profile?.location_name && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <div className="size-2 rounded-full bg-yellow-500" />
                        Set your location
                      </div>
                    )}
                    {userSkills.length === 0 && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <div className="size-2 rounded-full bg-yellow-500" />
                        Add skills you can teach
                      </div>
                    )}
                    {skillRequests.length === 0 && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <div className="size-2 rounded-full bg-yellow-500" />
                        Add skills you want to learn
                      </div>
                    )}
                  </div>
                  <Button
                    onClick={() => setCurrentView("settings")}
                    variant="outline"
                    className="w-full"
                  >
                    Complete Profile
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Main Content Grid */}
            <div className="grid gap-6 lg:grid-cols-3">
              {/* Left Column - Stats & Insights */}
              <div className="lg:col-span-2 space-y-6">
                {/* Your Activity Stats */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="size-5 text-primary" />
                      Your Activity
                    </CardTitle>
                    <CardDescription>
                      Track your skill-sharing journey
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">
                            Skills Offered
                          </span>
                          <Award className="size-4 text-primary" />
                        </div>
                        <p className="text-3xl font-bold text-foreground">
                          {userSkills.length}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {userSkills.length === 0
                            ? "Add your first skill!"
                            : "Keep sharing your expertise"}
                        </p>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">
                            Learning Goals
                          </span>
                          <BookOpen className="size-4 text-blue-500" />
                        </div>
                        <p className="text-3xl font-bold text-foreground">
                          {skillRequests.length}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {skillRequests.length === 0
                            ? "Set learning goals!"
                            : "Skills you want to master"}
                        </p>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">
                            Exchanges
                          </span>
                          <CheckCircle className="size-4 text-green-500" />
                        </div>
                        <p className="text-3xl font-bold text-foreground">
                          {completedExchanges}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {completedExchanges === 0
                            ? "Start your first swap!"
                            : "Successful connections"}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Your Skills Overview */}
                {userSkills.length > 0 && (
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle>Your Skills</CardTitle>
                          <CardDescription>
                            What you're teaching others
                          </CardDescription>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setCurrentView("skills")}
                        >
                          View all <ArrowRight className="size-4 ml-1" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {userSkills.slice(0, 8).map((skill) => (
                          <Badge
                            key={skill.id}
                            variant="secondary"
                            className="px-3 py-1.5 text-sm"
                          >
                            {skill.skill?.name}
                          </Badge>
                        ))}
                        {userSkills.length > 8 && (
                          <Badge
                            variant="outline"
                            className="px-3 py-1.5 text-sm"
                          >
                            +{userSkills.length - 8} more
                          </Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Learning Goals */}
                {skillRequests.length > 0 && (
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle>Learning Goals</CardTitle>
                          <CardDescription>
                            Skills you're seeking to learn
                          </CardDescription>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setCurrentView("skills")}
                        >
                          View all <ArrowRight className="size-4 ml-1" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {skillRequests.slice(0, 3).map((request) => (
                          <div
                            key={request.id}
                            className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 border border-border"
                          >
                            <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                              <BookOpen className="size-5 text-primary" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-foreground">
                                {request.skill?.name}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                Current level: {request.current_level}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Recent Exchange Activity */}
                {exchanges.length > 0 && (
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle>Recent Activity</CardTitle>
                          <CardDescription>
                            Your latest exchanges
                          </CardDescription>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setCurrentView("exchanges")}
                        >
                          View all <ArrowRight className="size-4 ml-1" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {exchanges.slice(0, 3).map((exchange) => {
                          const isRequester =
                            exchange.requester_id === user?.id;
                          const otherPerson = isRequester
                            ? exchange.provider_profile
                            : exchange.requester_profile;
                          const theirSkill = isRequester
                            ? exchange.provider_skill
                            : exchange.requester_skill;

                          return (
                            <div
                              key={exchange.id}
                              className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 border border-border"
                            >
                              <Avatar className="size-10 border-2 border-border">
                                <AvatarImage
                                  src={otherPerson?.avatar_url || undefined}
                                />
                                <AvatarFallback className="bg-primary/10 text-primary text-xs">
                                  {otherPerson?.full_name
                                    ?.slice(0, 2)
                                    .toUpperCase() || "??"}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-foreground">
                                  {isRequester ? "Learning" : "Teaching"}{" "}
                                  {theirSkill?.name}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  with {otherPerson?.full_name}
                                </p>
                                <Badge
                                  className="mt-1 text-xs"
                                  variant={
                                    exchange.status === "completed"
                                      ? "default"
                                      : exchange.status === "pending"
                                      ? "secondary"
                                      : "outline"
                                  }
                                >
                                  {exchange.status}
                                </Badge>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Empty State - Get Started Guide */}
                {userSkills.length === 0 &&
                  skillRequests.length === 0 &&
                  exchanges.length === 0 && (
                    <Card className="bg-gradient-to-br from-primary/5 to-background">
                      <CardHeader>
                        <CardTitle>
                          🚀 Get Started with Skill Swapping
                        </CardTitle>
                        <CardDescription>
                          Follow these steps to begin your journey
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex gap-4">
                          <div className="size-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <span className="text-lg font-bold text-primary">
                              1
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-foreground mb-1">
                              Add Your Skills
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Share what you know - photography, coding,
                              cooking, anything! Go to "My Skills" tab.
                            </p>
                          </div>
                        </div>

                        <div className="flex gap-4">
                          <div className="size-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <span className="text-lg font-bold text-primary">
                              2
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-foreground mb-1">
                              Find Teachers
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Browse skills others are offering. Use filters to
                              find exactly what you need.
                            </p>
                          </div>
                        </div>

                        <div className="flex gap-4">
                          <div className="size-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <span className="text-lg font-bold text-primary">
                              3
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-foreground mb-1">
                              Request Exchange
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Propose a skill swap - you teach them something,
                              they teach you!
                            </p>
                          </div>
                        </div>

                        <div className="flex gap-4">
                          <div className="size-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <span className="text-lg font-bold text-primary">
                              4
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-foreground mb-1">
                              Connect & Learn
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Meet up (online or in-person) and start learning
                              together!
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
              </div>

              {/* Right Column - Insights & Tips */}
              <div className="space-y-6">
                {/* Pending Notifications */}
                {pendingExchanges > 0 && (
                  <Card className="border-orange-500/20 bg-orange-500/5">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-orange-600 dark:text-orange-400">
                        <MessageSquare className="size-5" />
                        Action Required
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground mb-3">
                        You have {pendingExchanges} pending exchange{" "}
                        {pendingExchanges === 1 ? "request" : "requests"}{" "}
                        waiting for your response.
                      </p>
                      <Button
                        onClick={() => setCurrentView("exchanges")}
                        className="w-full"
                        variant="outline"
                      >
                        View Requests
                      </Button>
                    </CardContent>
                  </Card>
                )}

                {/* Location Card */}
                <Card className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 border-blue-500/20">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="size-5 text-blue-600 dark:text-blue-400" />
                      Your Location
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {profile?.location_name ? (
                      <>
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">
                            You're in
                          </p>
                          <p className="font-medium text-foreground">
                            {profile.location_name}
                          </p>
                        </div>
                        <div className="p-3 rounded-lg bg-background/50 border border-border">
                          <p className="text-xs text-muted-foreground">
                            💡 You can discover skills near you and see how far
                            others are from your location.
                          </p>
                        </div>
                      </>
                    ) : (
                      <>
                        <p className="text-sm text-muted-foreground">
                          Set your location to find skills near you and connect
                          with local community members.
                        </p>
                        <Button
                          onClick={() => setCurrentView("settings")}
                          variant="outline"
                          className="w-full"
                        >
                          <MapPin className="size-4 mr-2" />
                          Set Location
                        </Button>
                      </>
                    )}
                  </CardContent>
                </Card>

                {/* Community Tips */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      💡 Quick Tips
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="p-3 rounded-lg bg-muted/50 border border-border">
                      <p className="text-sm font-medium text-foreground mb-1">
                        Be Specific
                      </p>
                      <p className="text-xs text-muted-foreground">
                        When describing your skills, mention what exactly you
                        can teach for better matches.
                      </p>
                    </div>

                    <div className="p-3 rounded-lg bg-muted/50 border border-border">
                      <p className="text-sm font-medium text-foreground mb-1">
                        Stay Active
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Respond quickly to requests and keep your availability
                        updated.
                      </p>
                    </div>

                    <div className="p-3 rounded-lg bg-muted/50 border border-border">
                      <p className="text-sm font-medium text-foreground mb-1">
                        Give Feedback
                      </p>
                      <p className="text-xs text-muted-foreground">
                        After completing exchanges, reviews help build trust in
                        the community.
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {/* Stats Summary */}
                <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/20">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="size-5 text-green-600 dark:text-green-400" />
                      Your Impact
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        Skills Shared
                      </span>
                      <span className="text-lg font-bold text-foreground">
                        {userSkills.length}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        Connections Made
                      </span>
                      <span className="text-lg font-bold text-foreground">
                        {exchanges.length}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        Success Rate
                      </span>
                      <span className="text-lg font-bold text-foreground">
                        {exchanges.length > 0
                          ? Math.round(
                              (completedExchanges / exchanges.length) * 100
                            )
                          : 0}
                        %
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}

        {currentView === "browse" && <BrowseSkills />}
        {currentView === "skills" && <MySkills />}
        {currentView === "exchanges" && <MyExchanges />}
        {currentView === "settings" && <ProfileSettings userId={user!.id} />}
      </main>
    </div>
  );
}
