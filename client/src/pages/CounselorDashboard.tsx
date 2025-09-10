import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useWebSocket } from "@/hooks/useWebSocket";
import { Navigation } from "@/components/Navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertTriangle, Calendar, CheckCircle, Clock, Users, Video, Phone, MessageSquare } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

export default function CounselorDashboard() {
  const { user } = useAuth();
  const { lastMessage } = useWebSocket();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("alerts");

  // Listen for SOS alerts via WebSocket
  if (lastMessage && lastMessage.type === "sos_alert") {
    toast({
      title: "🚨 SOS Alert Received",
      description: lastMessage.message,
      variant: "destructive",
    });
    // Refresh alerts
    queryClient.invalidateQueries({ queryKey: ["/api/sos"] });
  }

  const { data: sosAlerts, isLoading: alertsLoading } = useQuery({
    queryKey: ["/api/sos"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/sos");
      return response.json();
    },
  });

  const { data: sessions, isLoading: sessionsLoading } = useQuery({
    queryKey: ["/api/sessions"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/sessions");
      return response.json();
    },
  });

  const acknowledgeMutation = useMutation({
    mutationFn: async (alertId: string) => {
      const response = await apiRequest("PATCH", `/api/sos/${alertId}/acknowledge`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Alert Acknowledged",
        description: "You have acknowledged this SOS alert.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/sos"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to acknowledge alert. Please try again.",
        variant: "destructive",
      });
    },
  });

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} days ago`;
  };

  const getSessionStatusBadge = (status: string) => {
    const variants = {
      scheduled: "secondary",
      "in_progress": "default",
      completed: "outline",
      cancelled: "destructive",
    } as const;
    
    return (
      <Badge variant={variants[status as keyof typeof variants] || "secondary"}>
        {status.replace("_", " ")}
      </Badge>
    );
  };

  const todaySessions = sessions?.filter((session: any) => {
    const sessionDate = new Date(session.scheduledAt).toDateString();
    const today = new Date().toDateString();
    return sessionDate === today;
  }) || [];

  const upcomingSessions = sessions?.filter((session: any) => {
    const sessionDate = new Date(session.scheduledAt);
    const now = new Date();
    return sessionDate > now && session.status === "scheduled";
  }) || [];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Header */}
        <div className="mb-8">
          <div className="gradient-bg rounded-2xl p-6 text-white relative overflow-hidden">
            <div className="relative z-10">
              <h2 className="text-2xl font-bold mb-2" data-testid="counselor-welcome">
                Welcome back, Dr. {user?.lastName}! 👨‍⚕️
              </h2>
              <p className="text-white/90 mb-4">
                Ready to support students on their wellness journey today.
              </p>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4" />
                  <span className="text-sm">{todaySessions.length} sessions today</span>
                </div>
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="h-4 w-4" />
                  <span className="text-sm">{sosAlerts?.length || 0} active alerts</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <AlertTriangle className="h-8 w-8 text-destructive mx-auto mb-2" />
              <div className="text-2xl font-bold text-foreground">{sosAlerts?.length || 0}</div>
              <div className="text-sm text-muted-foreground">Active SOS Alerts</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <Calendar className="h-8 w-8 text-primary mx-auto mb-2" />
              <div className="text-2xl font-bold text-foreground">{todaySessions.length}</div>
              <div className="text-sm text-muted-foreground">Today's Sessions</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <Clock className="h-8 w-8 text-accent mx-auto mb-2" />
              <div className="text-2xl font-bold text-foreground">{upcomingSessions.length}</div>
              <div className="text-sm text-muted-foreground">Upcoming Sessions</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <Users className="h-8 w-8 text-secondary mx-auto mb-2" />
              <div className="text-2xl font-bold text-foreground">24</div>
              <div className="text-sm text-muted-foreground">Active Students</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="alerts" data-testid="alerts-tab">
              SOS Alerts ({sosAlerts?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="sessions" data-testid="sessions-tab">
              Sessions
            </TabsTrigger>
            <TabsTrigger value="students" data-testid="students-tab">
              Student Profiles
            </TabsTrigger>
          </TabsList>

          <TabsContent value="alerts" className="mt-6">
            <Card data-testid="sos-alerts-panel">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                  <span>Active SOS Alerts</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {alertsLoading ? (
                  <div className="space-y-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="border rounded-lg p-4">
                        <div className="flex items-start space-x-4">
                          <Skeleton className="w-12 h-12 rounded-full" />
                          <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-1/4" />
                            <Skeleton className="h-4 w-3/4" />
                            <Skeleton className="h-4 w-1/2" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : sosAlerts?.length === 0 ? (
                  <div className="text-center py-12">
                    <CheckCircle className="h-16 w-16 text-accent mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-foreground mb-2">No Active Alerts</h3>
                    <p className="text-muted-foreground">All students are safe. Great work!</p>
                  </div>
                ) : (
                  <ScrollArea className="h-96">
                    <div className="space-y-4">
                      {sosAlerts?.map((alert: any) => (
                        <div key={alert.id} className="border border-destructive/20 bg-destructive/5 rounded-lg p-4" data-testid={`sos-alert-${alert.id}`}>
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-2">
                                <Badge variant="destructive">URGENT</Badge>
                                <span className="text-sm text-muted-foreground">
                                  {formatTimeAgo(alert.createdAt)}
                                </span>
                              </div>
                              <h4 className="font-semibold text-foreground mb-2">Anonymous Student</h4>
                              <p className="text-foreground mb-2">{alert.message || "SOS alert triggered"}</p>
                              {alert.location && (
                                <p className="text-sm text-muted-foreground">Location: {alert.location}</p>
                              )}
                            </div>
                            <div className="flex flex-col space-y-2">
                              <Button
                                size="sm"
                                onClick={() => acknowledgeMutation.mutate(alert.id)}
                                disabled={acknowledgeMutation.isPending || alert.status !== "pending"}
                                data-testid={`acknowledge-alert-${alert.id}`}
                              >
                                {alert.status === "acknowledged" ? "Acknowledged" : "Acknowledge"}
                              </Button>
                              <Button variant="outline" size="sm">
                                Contact
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sessions" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Today's Sessions */}
              <Card data-testid="todays-sessions">
                <CardHeader>
                  <CardTitle>Today's Sessions</CardTitle>
                </CardHeader>
                <CardContent>
                  {sessionsLoading ? (
                    <div className="space-y-4">
                      {Array.from({ length: 3 }).map((_, i) => (
                        <div key={i} className="border rounded-lg p-3">
                          <div className="flex items-center space-x-3">
                            <Skeleton className="w-10 h-10 rounded-full" />
                            <div className="flex-1 space-y-2">
                              <Skeleton className="h-4 w-3/4" />
                              <Skeleton className="h-4 w-1/2" />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : todaySessions.length === 0 ? (
                    <div className="text-center py-8">
                      <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No sessions scheduled for today</p>
                    </div>
                  ) : (
                    <ScrollArea className="h-64">
                      <div className="space-y-3">
                        {todaySessions.map((session: any) => (
                          <div key={session.id} className="border rounded-lg p-3 hover:bg-muted/30 transition-colors" data-testid={`session-${session.id}`}>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                                  <Users className="h-5 w-5 text-primary-foreground" />
                                </div>
                                <div>
                                  <p className="font-medium text-foreground">Student Session</p>
                                  <p className="text-sm text-muted-foreground">
                                    {new Date(session.scheduledAt).toLocaleTimeString([], {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center space-x-2">
                                {getSessionStatusBadge(session.status)}
                                {session.type === "video" && <Video className="h-4 w-4 text-muted-foreground" />}
                                {session.type === "phone" && <Phone className="h-4 w-4 text-muted-foreground" />}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  )}
                </CardContent>
              </Card>

              {/* Upcoming Sessions */}
              <Card data-testid="upcoming-sessions">
                <CardHeader>
                  <CardTitle>Upcoming Sessions</CardTitle>
                </CardHeader>
                <CardContent>
                  {sessionsLoading ? (
                    <div className="space-y-4">
                      {Array.from({ length: 3 }).map((_, i) => (
                        <div key={i} className="border rounded-lg p-3">
                          <div className="flex items-center space-x-3">
                            <Skeleton className="w-10 h-10 rounded-full" />
                            <div className="flex-1 space-y-2">
                              <Skeleton className="h-4 w-3/4" />
                              <Skeleton className="h-4 w-1/2" />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : upcomingSessions.length === 0 ? (
                    <div className="text-center py-8">
                      <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No upcoming sessions</p>
                    </div>
                  ) : (
                    <ScrollArea className="h-64">
                      <div className="space-y-3">
                        {upcomingSessions.slice(0, 10).map((session: any) => (
                          <div key={session.id} className="border rounded-lg p-3 hover:bg-muted/30 transition-colors">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center">
                                  <Users className="h-5 w-5 text-accent-foreground" />
                                </div>
                                <div>
                                  <p className="font-medium text-foreground">Student Session</p>
                                  <p className="text-sm text-muted-foreground">
                                    {new Date(session.scheduledAt).toLocaleDateString()} at{" "}
                                    {new Date(session.scheduledAt).toLocaleTimeString([], {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center space-x-2">
                                {getSessionStatusBadge(session.status)}
                                {session.type === "video" && <Video className="h-4 w-4 text-muted-foreground" />}
                                {session.type === "phone" && <Phone className="h-4 w-4 text-muted-foreground" />}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="students" className="mt-6">
            <Card data-testid="student-profiles">
              <CardHeader>
                <CardTitle>Student Profiles & Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Users className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">Student Analytics</h3>
                  <p className="text-muted-foreground mb-4">
                    Access anonymized mood trends and wellness analytics for your students
                  </p>
                  <Button>View Analytics Dashboard</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
