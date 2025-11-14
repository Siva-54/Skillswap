import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useExchanges, Exchange } from "@/hooks/useExchanges";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CheckCircle2,
  XCircle,
  Clock,
  ArrowLeftRight,
  Monitor,
  Users,
  Loader2,
} from "lucide-react";

export function MyExchanges() {
  const { user } = useAuth();
  const { exchanges, loading, updateExchangeStatus } = useExchanges(user?.id);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const pendingExchanges = exchanges.filter((ex) => ex.status === "pending");
  const activeExchanges = exchanges.filter((ex) =>
    ["accepted", "in_progress"].includes(ex.status)
  );
  const completedExchanges = exchanges.filter(
    (ex) => ex.status === "completed"
  );

  const getStatusColor = (status: Exchange["status"]) => {
    switch (status) {
      case "pending":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case "accepted":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      case "in_progress":
        return "bg-purple-500/10 text-purple-500 border-purple-500/20";
      case "completed":
        return "bg-green-500/10 text-green-500 border-green-500/20";
      case "rejected":
        return "bg-red-500/10 text-red-500 border-red-500/20";
      case "cancelled":
        return "bg-gray-500/10 text-gray-500 border-gray-500/20";
      default:
        return "bg-secondary text-secondary-foreground";
    }
  };

  const getFormatIcon = (format: Exchange["format"]) => {
    switch (format) {
      case "in_person":
        return <Users className="size-4" />;
      case "online":
        return <Monitor className="size-4" />;
      case "hybrid":
        return <ArrowLeftRight className="size-4" />;
    }
  };

  const handleUpdateStatus = async (
    exchangeId: string,
    status: Exchange["status"]
  ) => {
    setUpdatingId(exchangeId);
    await updateExchangeStatus(exchangeId, status);
    setUpdatingId(null);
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

  const renderExchangeCard = (exchange: Exchange) => {
    const isRequester = exchange.requester_id === user?.id;
    const otherPerson = isRequester
      ? exchange.provider_profile
      : exchange.requester_profile;
    const mySkill = isRequester
      ? exchange.requester_skill
      : exchange.provider_skill;
    const theirSkill = isRequester
      ? exchange.provider_skill
      : exchange.requester_skill;

    return (
      <Card
        key={exchange.id}
        className="hover:border-primary/50 transition-colors"
      >
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <Avatar className="size-12 border-2 border-border">
                <AvatarImage src={otherPerson?.avatar_url || undefined} />
                <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                  {getInitials(otherPerson?.full_name)}
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="font-semibold text-foreground">
                  {otherPerson?.full_name || "Unknown User"}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {isRequester ? "Teaching you" : "Learning from you"}
                </p>
              </div>
            </div>
            <Badge className={getStatusColor(exchange.status)}>
              {exchange.status}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid gap-3">
            <div className="flex items-start gap-2">
              <ArrowLeftRight className="size-4 text-primary mt-1 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-muted-foreground">Exchange</p>
                <p className="font-medium text-foreground">
                  {theirSkill?.name} ↔ {mySkill?.name}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              {getFormatIcon(exchange.format)}
              <span className="capitalize">
                {exchange.format.replace("_", " ")}
              </span>
            </div>

            {exchange.notes && (
              <div className="p-3 rounded-md bg-muted/50 border border-border">
                <p className="text-sm text-muted-foreground">
                  {exchange.notes}
                </p>
              </div>
            )}
          </div>

          {exchange.status === "pending" && !isRequester && (
            <div className="flex gap-2 pt-2 border-t border-border">
              <Button
                onClick={() => handleUpdateStatus(exchange.id, "accepted")}
                disabled={updatingId === exchange.id}
                className="flex-1"
              >
                {updatingId === exchange.id ? (
                  <Loader2 className="size-4 mr-2 animate-spin" />
                ) : (
                  <CheckCircle2 className="size-4 mr-2" />
                )}
                Accept
              </Button>
              <Button
                onClick={() => handleUpdateStatus(exchange.id, "rejected")}
                disabled={updatingId === exchange.id}
                variant="outline"
                className="flex-1"
              >
                <XCircle className="size-4 mr-2" />
                Decline
              </Button>
            </div>
          )}

          {exchange.status === "pending" && isRequester && (
            <Alert>
              <Clock className="size-4" />
              <AlertDescription>
                Waiting for {otherPerson?.full_name} to respond
              </AlertDescription>
            </Alert>
          )}

          {exchange.status === "accepted" && (
            <Button
              onClick={() => handleUpdateStatus(exchange.id, "in_progress")}
              disabled={updatingId === exchange.id}
              variant="outline"
              className="w-full"
            >
              Mark as In Progress
            </Button>
          )}

          {exchange.status === "in_progress" && (
            <Button
              onClick={() => handleUpdateStatus(exchange.id, "completed")}
              disabled={updatingId === exchange.id}
              className="w-full"
            >
              {updatingId === exchange.id ? (
                <Loader2 className="size-4 mr-2 animate-spin" />
              ) : (
                <CheckCircle2 className="size-4 mr-2" />
              )}
              Mark as Completed
            </Button>
          )}

          {exchange.status === "completed" && (
            <div className="pt-2 border-t border-border">
              <p className="text-sm text-green-600 dark:text-green-400 flex items-center gap-2">
                <CheckCircle2 className="size-4" />
                Exchange completed!
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">My Exchanges</h1>
        <p className="text-muted-foreground mt-1">
          Manage your skill exchange requests and connections
        </p>
      </div>

      <Tabs defaultValue="pending" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="pending">
            Pending ({pendingExchanges.length})
          </TabsTrigger>
          <TabsTrigger value="active">
            Active ({activeExchanges.length})
          </TabsTrigger>
          <TabsTrigger value="completed">
            Completed ({completedExchanges.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          {loading ? (
            <div className="grid gap-4 md:grid-cols-2">
              {[...Array(2)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="pt-6">
                    <Skeleton className="h-32 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : pendingExchanges.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Clock className="size-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  No pending requests
                </h3>
                <p className="text-muted-foreground">
                  Browse skills to send exchange requests
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {pendingExchanges.map(renderExchangeCard)}
            </div>
          )}
        </TabsContent>

        <TabsContent value="active" className="space-y-4">
          {loading ? (
            <div className="grid gap-4 md:grid-cols-2">
              {[...Array(2)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="pt-6">
                    <Skeleton className="h-32 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : activeExchanges.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <ArrowLeftRight className="size-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  No active exchanges
                </h3>
                <p className="text-muted-foreground">
                  Accept pending requests to start exchanging skills
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {activeExchanges.map(renderExchangeCard)}
            </div>
          )}
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          {loading ? (
            <div className="grid gap-4 md:grid-cols-2">
              {[...Array(2)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="pt-6">
                    <Skeleton className="h-32 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : completedExchanges.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <CheckCircle2 className="size-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  No completed exchanges
                </h3>
                <p className="text-muted-foreground">
                  Your completed skill exchanges will appear here
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {completedExchanges.map(renderExchangeCard)}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}