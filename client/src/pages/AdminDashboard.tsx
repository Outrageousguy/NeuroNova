import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Navigation } from "@/components/Navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  BarChart3, 
  Users, 
  AlertTriangle, 
  TrendingUp, 
  Shield, 
  Settings,
  FileText,
  Activity
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("analytics");

  const { data: sosAlerts, isLoading: alertsLoading } = useQuery({
    queryKey: ["/api/sos"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/sos");
      return response.json();
    },
  });

  const { data: resources, isLoading: resourcesLoading } = useQuery({
    queryKey: ["/api/resources"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/resources");
      return response.json();
    },
  });

  // Mock analytics data - in real implementation, this would come from backend
  const analyticsData = {
    totalUsers: 1247,
    activeUsers: 892,
    totalSessions: 3456,
    alertsThisWeek: 12,
    averageMoodScore: 6.8,
    wellnessImprovement: 15.3,
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} days ago`;
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Header */}
        <div className="mb-8">
          <div className="gradient-bg rounded-2xl p-6 text-white relative overflow-hidden">
            <div className="relative z-10">
              <h2 className="text-2xl font-bold mb-2" data-testid="admin-welcome">
                Welcome, {user?.firstName}! 🛡️
              </h2>
              <p className="text-white/90 mb-4">
                Monitor campus wellness trends and manage platform operations.
              </p>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Users className="h-4 w-4" />
                  <span className="text-sm">{analyticsData.activeUsers} active users</span>
                </div>
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4" />
                  <span className="text-sm">+{analyticsData.wellnessImprovement}% wellness improvement</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <Users className="h-8 w-8 text-primary mx-auto mb-2" />
              <div className="text-2xl font-bold text-foreground">{analyticsData.totalUsers}</div>
              <div className="text-sm text-muted-foreground">Total Users</div>
              <div className="text-xs text-accent mt-1">{analyticsData.activeUsers} active</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <Activity className="h-8 w-8 text-accent mx-auto mb-2" />
              <div className="text-2xl font-bold text-foreground">{analyticsData.totalSessions}</div>
              <div className="text-sm text-muted-foreground">Total Sessions</div>
              <div className="text-xs text-accent mt-1">All time</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <AlertTriangle className="h-8 w-8 text-destructive mx-auto mb-2" />
              <div className="text-2xl font-bold text-foreground">{analyticsData.alertsThisWeek}</div>
              <div className="text-sm text-muted-foreground">Alerts This Week</div>
              <div className="text-xs text-muted-foreground mt-1">-20% from last week</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <TrendingUp className="h-8 w-8 text-secondary mx-auto mb-2" />
              <div className="text-2xl font-bold text-foreground">{analyticsData.averageMoodScore}</div>
              <div className="text-sm text-muted-foreground">Avg Mood Score</div>
              <div className="text-xs text-accent mt-1">+{analyticsData.wellnessImprovement}% improvement</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="analytics" data-testid="analytics-tab">
              Analytics
            </TabsTrigger>
            <TabsTrigger value="users" data-testid="users-tab">
              User Management
            </TabsTrigger>
            <TabsTrigger value="content" data-testid="content-tab">
              Content
            </TabsTrigger>
            <TabsTrigger value="crisis" data-testid="crisis-tab">
              Crisis Management
            </TabsTrigger>
          </TabsList>

          <TabsContent value="analytics" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card data-testid="wellness-trends">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <BarChart3 className="h-5 w-5" />
                    <span>Campus Wellness Trends</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 bg-muted/30 rounded-xl flex items-center justify-center">
                    <div className="text-center">
                      <BarChart3 className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-foreground mb-2">Wellness Analytics</h3>
                      <p className="text-muted-foreground mb-4">
                        Anonymized mood trends and engagement metrics
                      </p>
                      <Button>View Detailed Report</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="usage-statistics">
                <CardHeader>
                  <CardTitle>Platform Usage Statistics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">Daily Active Users</span>
                    <div className="text-right">
                      <div className="text-lg font-semibold text-foreground">432</div>
                      <div className="text-xs text-accent">+12% from yesterday</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">Mood Check-ins</span>
                    <div className="text-right">
                      <div className="text-lg font-semibold text-foreground">89</div>
                      <div className="text-xs text-accent">Today</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">Forum Posts</span>
                    <div className="text-right">
                      <div className="text-lg font-semibold text-foreground">23</div>
                      <div className="text-xs text-muted-foreground">This week</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">Sessions Completed</span>
                    <div className="text-right">
                      <div className="text-lg font-semibold text-foreground">156</div>
                      <div className="text-xs text-accent">This month</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="users" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card data-testid="user-overview">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Users className="h-5 w-5" />
                    <span>User Overview</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-primary rounded-full"></div>
                      <span className="text-sm font-medium text-foreground">Students</span>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-semibold text-foreground">1,089</div>
                      <div className="text-xs text-muted-foreground">87% of total</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-accent rounded-full"></div>
                      <span className="text-sm font-medium text-foreground">Counselors</span>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-semibold text-foreground">24</div>
                      <div className="text-xs text-muted-foreground">2% of total</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-secondary rounded-full"></div>
                      <span className="text-sm font-medium text-foreground">Administrators</span>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-semibold text-foreground">8</div>
                      <div className="text-xs text-muted-foreground">1% of total</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="user-actions">
                <CardHeader>
                  <CardTitle>User Management Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button className="w-full justify-start" variant="outline">
                    <Users className="h-4 w-4 mr-2" />
                    Manage User Roles
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <Shield className="h-4 w-4 mr-2" />
                    Review Permissions
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <Settings className="h-4 w-4 mr-2" />
                    Platform Settings
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <FileText className="h-4 w-4 mr-2" />
                    Export User Reports
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="content" className="mt-6">
            <Card data-testid="content-management">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <FileText className="h-5 w-5" />
                  <span>Content Management</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {resourcesLoading ? (
                  <div className="space-y-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="flex items-center space-x-3 p-3 border rounded-lg">
                        <Skeleton className="w-8 h-8 rounded" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-4 w-3/4" />
                          <Skeleton className="h-4 w-1/2" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-foreground">Resource Library</h3>
                      <Button>Add New Resource</Button>
                    </div>
                    
                    <ScrollArea className="h-64">
                      <div className="space-y-3">
                        {resources?.slice(0, 10).map((resource: any) => (
                          <div key={resource.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/30 transition-colors">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center">
                                <FileText className="h-4 w-4 text-primary" />
                              </div>
                              <div>
                                <p className="font-medium text-foreground">{resource.title}</p>
                                <div className="flex items-center space-x-2">
                                  <Badge variant="outline" className="text-xs">
                                    {resource.type}
                                  </Badge>
                                  <Badge variant="outline" className="text-xs">
                                    {resource.category}
                                  </Badge>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button variant="outline" size="sm">Edit</Button>
                              <Button variant="destructive" size="sm">Remove</Button>
                            </div>
                          </div>
                        )) || (
                          <div className="text-center py-8">
                            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                            <p className="text-muted-foreground">No resources available</p>
                          </div>
                        )}
                      </div>
                    </ScrollArea>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="crisis" className="mt-6">
            <Card data-testid="crisis-management">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                  <span>Crisis Management</span>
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
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                      <Card>
                        <CardContent className="p-4 text-center">
                          <div className="text-2xl font-bold text-destructive">{sosAlerts?.length || 0}</div>
                          <div className="text-sm text-muted-foreground">Active Alerts</div>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardContent className="p-4 text-center">
                          <div className="text-2xl font-bold text-foreground">
                            {sosAlerts?.filter((alert: any) => alert.status === "acknowledged").length || 0}
                          </div>
                          <div className="text-sm text-muted-foreground">Acknowledged</div>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardContent className="p-4 text-center">
                          <div className="text-2xl font-bold text-accent">
                            {sosAlerts?.filter((alert: any) => alert.status === "resolved").length || 0}
                          </div>
                          <div className="text-sm text-muted-foreground">Resolved</div>
                        </CardContent>
                      </Card>
                    </div>

                    {sosAlerts?.length === 0 ? (
                      <div className="text-center py-12">
                        <Shield className="h-16 w-16 text-accent mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-foreground mb-2">All Clear</h3>
                        <p className="text-muted-foreground">No active crisis alerts at this time.</p>
                      </div>
                    ) : (
                      <ScrollArea className="h-64">
                        <div className="space-y-3">
                          {sosAlerts?.map((alert: any) => (
                            <div key={alert.id} className="border rounded-lg p-4" data-testid={`admin-alert-${alert.id}`}>
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center space-x-2 mb-2">
                                    <Badge 
                                      variant={alert.status === "pending" ? "destructive" : 
                                              alert.status === "acknowledged" ? "secondary" : "outline"}
                                    >
                                      {alert.status.toUpperCase()}
                                    </Badge>
                                    <span className="text-sm text-muted-foreground">
                                      {formatTimeAgo(alert.createdAt)}
                                    </span>
                                  </div>
                                  <p className="text-foreground mb-2">{alert.message || "SOS alert triggered"}</p>
                                  {alert.location && (
                                    <p className="text-sm text-muted-foreground">Location: {alert.location}</p>
                                  )}
                                  {alert.acknowledgedAt && (
                                    <p className="text-sm text-muted-foreground">
                                      Acknowledged: {formatTimeAgo(alert.acknowledgedAt)}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
