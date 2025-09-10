import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Navigation } from "@/components/Navigation";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Calendar, 
  Video, 
  Phone, 
  MapPin, 
  Clock, 
  User, 
  Star,
  Plus,
  CheckCircle,
  AlertCircle
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Sessions() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [location] = useLocation();
  const [activeTab, setActiveTab] = useState("upcoming");
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  
  const [bookingData, setBookingData] = useState({
    counselorId: "",
    date: "",
    time: "",
    type: "video",
  });

  const { data: sessions, isLoading: sessionsLoading } = useQuery({
    queryKey: ["/api/sessions"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/sessions");
      return response.json();
    },
  });

  const { data: counselors, isLoading: counselorsLoading } = useQuery({
    queryKey: ["/api/counselors"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/counselors");
      return response.json();
    },
  });

  // Create a mapping from counselorId to counselor data
  const counselorMap = useMemo(() => {
    if (!counselors) return {};
    return counselors.reduce((map: any, counselor: any) => {
      map[counselor.id] = counselor;
      return map;
    }, {});
  }, [counselors]);

  // Handle pre-selected counselor from URL query params
  useEffect(() => {
    const params = new URLSearchParams(location.split('?')[1] || '');
    const counselorId = params.get('counselor');
    if (counselorId && counselors) {
      const selectedCounselor = counselors.find((c: any) => c.id === counselorId);
      if (selectedCounselor) {
        setBookingData(prev => ({ ...prev, counselorId }));
        setIsBookingOpen(true);
        toast({
          title: "Counselor Pre-selected",
          description: `Ready to book with ${selectedCounselor.firstName} ${selectedCounselor.lastName}`
        });
      }
    }
  }, [location, counselors, toast]);

  const bookSessionMutation = useMutation({
    mutationFn: async (sessionData: any) => {
      const scheduledAt = new Date(`${sessionData.date}T${sessionData.time}`);
      const response = await apiRequest("POST", "/api/sessions", {
        counselorId: sessionData.counselorId,
        scheduledAt: scheduledAt.toISOString(),
        type: sessionData.type,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Session Booked! ✓",
        description: "Your counseling session has been scheduled successfully.",
      });
      setBookingData({ counselorId: "", date: "", time: "", type: "video" });
      setIsBookingOpen(false);
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
    },
    onError: () => {
      toast({
        title: "Booking Failed",
        description: "Failed to book session. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleBookSession = () => {
    if (!bookingData.counselorId || !bookingData.date || !bookingData.time) {
      toast({
        title: "Missing Information",
        description: "Please fill in all booking details.",
        variant: "destructive",
      });
      return;
    }

    bookSessionMutation.mutate(bookingData);
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
      time: date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  };

  const getSessionStatusBadge = (status: string) => {
    const variants = {
      scheduled: "secondary",
      "in_progress": "default",
      completed: "outline",
      cancelled: "destructive",
    } as const;
    
    const colors = {
      scheduled: "text-blue-600",
      "in_progress": "text-green-600",
      completed: "text-gray-600",
      cancelled: "text-red-600",
    } as const;
    
    return (
      <Badge variant={variants[status as keyof typeof variants] || "secondary"}>
        {status.replace("_", " ")}
      </Badge>
    );
  };

  const getSessionIcon = (type: string) => {
    switch (type) {
      case "video":
        return <Video className="h-4 w-4" />;
      case "phone":
        return <Phone className="h-4 w-4" />;
      case "in-person":
        return <MapPin className="h-4 w-4" />;
      default:
        return <Video className="h-4 w-4" />;
    }
  };

  const upcomingSessions = sessions?.filter((session: any) => {
    const sessionDate = new Date(session.scheduledAt);
    const now = new Date();
    return sessionDate > now && session.status === "scheduled";
  }) || [];

  const pastSessions = sessions?.filter((session: any) => {
    const sessionDate = new Date(session.scheduledAt);
    const now = new Date();
    return sessionDate <= now || session.status === "completed";
  }) || [];

  // Generate time slots
  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 9; hour <= 17; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        slots.push(timeString);
      }
    }
    return slots;
  };

  const timeSlots = generateTimeSlots();

  // Get minimum date (tomorrow)
  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="gradient-bg rounded-2xl p-6 text-white relative overflow-hidden">
            <div className="relative z-10">
              <h2 className="text-2xl font-bold mb-2" data-testid="sessions-welcome">
                {user?.role === "student" ? "Your Counseling Sessions 🤝" : "Session Management 📅"}
              </h2>
              <p className="text-white/90 mb-4">
                {user?.role === "student" 
                  ? "Connect with professional counselors for personalized support."
                  : "Manage your counseling sessions and student appointments."
                }
              </p>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4" />
                  <span className="text-sm">{upcomingSessions.length} upcoming sessions</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4" />
                  <span className="text-sm">{pastSessions.length} completed sessions</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        {user?.role === "student" && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6 text-center">
                <Calendar className="h-8 w-8 text-primary mx-auto mb-2" />
                <div className="text-2xl font-bold text-foreground">{upcomingSessions.length}</div>
                <div className="text-sm text-muted-foreground">Upcoming</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6 text-center">
                <CheckCircle className="h-8 w-8 text-accent mx-auto mb-2" />
                <div className="text-2xl font-bold text-foreground">{pastSessions.length}</div>
                <div className="text-sm text-muted-foreground">Completed</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6 text-center">
                <Star className="h-8 w-8 text-secondary mx-auto mb-2" />
                <div className="text-2xl font-bold text-foreground">50</div>
                <div className="text-sm text-muted-foreground">Credits Available</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6 text-center">
                <User className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <div className="text-2xl font-bold text-foreground">{counselors?.length || 0}</div>
                <div className="text-sm text-muted-foreground">Available Counselors</div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sessions List */}
          <div className="lg:col-span-3">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <div className="flex items-center justify-between mb-6">
                <TabsList>
                  <TabsTrigger value="upcoming" data-testid="upcoming-tab">
                    Upcoming ({upcomingSessions.length})
                  </TabsTrigger>
                  <TabsTrigger value="past" data-testid="past-tab">
                    Past Sessions
                  </TabsTrigger>
                </TabsList>
                
                {user?.role === "student" && (
                  <Dialog open={isBookingOpen} onOpenChange={setIsBookingOpen}>
                    <DialogTrigger asChild>
                      <Button data-testid="book-session-button">
                        <Plus className="h-4 w-4 mr-2" />
                        Book Session
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md" data-testid="book-session-dialog">
                      <DialogHeader>
                        <DialogTitle>Book a Counseling Session</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">Select Counselor</label>
                          <Select 
                            value={bookingData.counselorId} 
                            onValueChange={(value) => setBookingData(prev => ({ ...prev, counselorId: value }))}
                          >
                            <SelectTrigger data-testid="counselor-select">
                              <SelectValue placeholder="Choose a counselor" />
                            </SelectTrigger>
                            <SelectContent>
                              {counselors?.map((counselor: any) => (
                                <SelectItem key={counselor.id} value={counselor.id}>
                                  {counselor.firstName} {counselor.lastName} ({counselor.specializations?.join(", ") || "General"})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium mb-2">Date</label>
                          <input
                            type="date"
                            min={getMinDate()}
                            value={bookingData.date}
                            onChange={(e) => setBookingData(prev => ({ ...prev, date: e.target.value }))}
                            className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
                            data-testid="session-date-input"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium mb-2">Time</label>
                          <Select 
                            value={bookingData.time} 
                            onValueChange={(value) => setBookingData(prev => ({ ...prev, time: value }))}
                          >
                            <SelectTrigger data-testid="session-time-select">
                              <SelectValue placeholder="Choose a time" />
                            </SelectTrigger>
                            <SelectContent>
                              {timeSlots.map((time) => (
                                <SelectItem key={time} value={time}>
                                  {time}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium mb-2">Session Type</label>
                          <Select 
                            value={bookingData.type} 
                            onValueChange={(value) => setBookingData(prev => ({ ...prev, type: value }))}
                          >
                            <SelectTrigger data-testid="session-type-select">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="video">Video Call</SelectItem>
                              <SelectItem value="phone">Phone Call</SelectItem>
                              <SelectItem value="in-person">In-Person</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div className="flex items-center space-x-3">
                          <Button
                            onClick={handleBookSession}
                            disabled={bookSessionMutation.isPending}
                            className="flex-1"
                            data-testid="confirm-booking-button"
                          >
                            {bookSessionMutation.isPending ? "Booking..." : "Book Session"}
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => setIsBookingOpen(false)}
                            data-testid="cancel-booking-button"
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                )}
              </div>

              <TabsContent value="upcoming">
                <Card data-testid="upcoming-sessions-list">
                  <CardHeader>
                    <CardTitle>Upcoming Sessions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {sessionsLoading ? (
                      <div className="space-y-4">
                        {Array.from({ length: 3 }).map((_, i) => (
                          <div key={i} className="border rounded-lg p-4">
                            <div className="flex items-center space-x-4">
                              <Skeleton className="w-12 h-12 rounded-full" />
                              <div className="flex-1 space-y-2">
                                <Skeleton className="h-4 w-3/4" />
                                <Skeleton className="h-4 w-1/2" />
                                <Skeleton className="h-4 w-1/3" />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : upcomingSessions.length === 0 ? (
                      <div className="text-center py-12">
                        <Calendar className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-foreground mb-2">No Upcoming Sessions</h3>
                        <p className="text-muted-foreground mb-4">
                          Ready to connect with a counselor? Book your next session.
                        </p>
                        {user?.role === "student" && (
                          <Button onClick={() => setIsBookingOpen(true)}>
                            Book Your First Session
                          </Button>
                        )}
                      </div>
                    ) : (
                      <ScrollArea className="h-96">
                        <div className="space-y-4">
                          {upcomingSessions.map((session: any) => (
                            <div key={session.id} className="border rounded-lg p-4 hover:bg-muted/30 transition-colors" data-testid={`upcoming-session-${session.id}`}>
                              <div className="flex items-start justify-between">
                                <div className="flex items-center space-x-4">
                                  <Avatar className="w-12 h-12">
                                    <AvatarImage src="" />
                                    <AvatarFallback>
                                      {counselorMap[session.counselorId] 
                                        ? counselorMap[session.counselorId].firstName?.[0]
                                        : "C"
                                      }
                                    </AvatarFallback>
                                  </Avatar>
                                  <div>
                                    <h3 className="font-semibold text-foreground">
                                      {counselorMap[session.counselorId] 
                                        ? `${counselorMap[session.counselorId].firstName} ${counselorMap[session.counselorId].lastName}`
                                        : "Counselor"
                                      }
                                    </h3>
                                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                                      <Calendar className="h-4 w-4" />
                                      <span>{formatDateTime(session.scheduledAt).date}</span>
                                    </div>
                                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                                      <Clock className="h-4 w-4" />
                                      <span>{formatDateTime(session.scheduledAt).time}</span>
                                    </div>
                                  </div>
                                </div>
                                <div className="flex flex-col items-end space-y-2">
                                  {getSessionStatusBadge(session.status)}
                                  <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                                    {getSessionIcon(session.type)}
                                    <span className="capitalize">{session.type}</span>
                                  </div>
                                  <Button size="sm" variant="outline">
                                    Join Session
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

              <TabsContent value="past">
                <Card data-testid="past-sessions-list">
                  <CardHeader>
                    <CardTitle>Past Sessions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {pastSessions.length === 0 ? (
                      <div className="text-center py-12">
                        <CheckCircle className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-foreground mb-2">No Past Sessions</h3>
                        <p className="text-muted-foreground">Your completed sessions will appear here.</p>
                      </div>
                    ) : (
                      <ScrollArea className="h-96">
                        <div className="space-y-4">
                          {pastSessions.map((session: any) => (
                            <div key={session.id} className="border rounded-lg p-4 hover:bg-muted/30 transition-colors" data-testid={`past-session-${session.id}`}>
                              <div className="flex items-start justify-between">
                                <div className="flex items-center space-x-4">
                                  <Avatar className="w-12 h-12">
                                    <AvatarImage src="" />
                                    <AvatarFallback>
                                      {counselorMap[session.counselorId] 
                                        ? counselorMap[session.counselorId].firstName?.[0]
                                        : "C"
                                      }
                                    </AvatarFallback>
                                  </Avatar>
                                  <div>
                                    <h3 className="font-semibold text-foreground">
                                      {counselorMap[session.counselorId] 
                                        ? `${counselorMap[session.counselorId].firstName} ${counselorMap[session.counselorId].lastName}`
                                        : "Counselor"
                                      }
                                    </h3>
                                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                                      <Calendar className="h-4 w-4" />
                                      <span>{formatDateTime(session.scheduledAt).date}</span>
                                    </div>
                                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                                      <Clock className="h-4 w-4" />
                                      <span>{formatDateTime(session.scheduledAt).time}</span>
                                    </div>
                                  </div>
                                </div>
                                <div className="flex flex-col items-end space-y-2">
                                  {getSessionStatusBadge(session.status)}
                                  <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                                    {getSessionIcon(session.type)}
                                    <span className="capitalize">{session.type}</span>
                                  </div>
                                  {user?.role === "student" && (
                                    <Button size="sm" variant="outline">
                                      Leave Review
                                    </Button>
                                  )}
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
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Available Counselors */}
            {user?.role === "student" && (
              <Card data-testid="available-counselors">
                <CardHeader>
                  <CardTitle className="text-lg">Available Counselors</CardTitle>
                </CardHeader>
                <CardContent>
                  {counselorsLoading ? (
                    <div className="space-y-3">
                      {Array.from({ length: 3 }).map((_, i) => (
                        <div key={i} className="flex items-center space-x-3">
                          <Skeleton className="w-10 h-10 rounded-full" />
                          <div className="flex-1 space-y-1">
                            <Skeleton className="h-4 w-3/4" />
                            <Skeleton className="h-3 w-1/2" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <ScrollArea className="h-48">
                      <div className="space-y-3">
                        {counselors?.slice(0, 5).map((counselor: any) => (
                          <div key={counselor.id} className="flex items-center space-x-3 p-2 hover:bg-muted/30 rounded-lg transition-colors">
                            <Avatar className="w-10 h-10">
                              <AvatarImage src="" />
                              <AvatarFallback>
                                {counselor.firstName?.[0]}{counselor.lastName?.[0]}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <p className="font-medium text-foreground text-sm">{counselor.firstName} {counselor.lastName}</p>
                              <p className="text-xs text-muted-foreground">
                                {counselor.specializations?.join(", ") || "General Counseling"}
                              </p>
                              <div className="flex items-center space-x-1 mt-1">
                                <div className={`w-2 h-2 rounded-full ${counselor.isAvailable ? "bg-green-500" : "bg-gray-400"}`}></div>
                                <span className="text-xs text-muted-foreground">
                                  {counselor.isAvailable ? "Available" : "Busy"}
                                </span>
                              </div>
                            </div>
                          </div>
                        )) || (
                          <div className="text-center py-4">
                            <User className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                            <p className="text-sm text-muted-foreground">No counselors available</p>
                          </div>
                        )}
                      </div>
                    </ScrollArea>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Session Guidelines */}
            <Card data-testid="session-guidelines">
              <CardHeader>
                <CardTitle className="text-lg">Session Guidelines</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm">
                  <h4 className="font-medium text-foreground mb-1">Before your session</h4>
                  <p className="text-muted-foreground">Find a quiet, private space where you feel comfortable.</p>
                </div>
                <div className="text-sm">
                  <h4 className="font-medium text-foreground mb-1">During the session</h4>
                  <p className="text-muted-foreground">Be open and honest about your feelings and experiences.</p>
                </div>
                <div className="text-sm">
                  <h4 className="font-medium text-foreground mb-1">Technical requirements</h4>
                  <p className="text-muted-foreground">Ensure stable internet connection for video sessions.</p>
                </div>
              </CardContent>
            </Card>

            {/* Emergency Contact */}
            <Card data-testid="emergency-contact">
              <CardHeader>
                <CardTitle className="text-lg flex items-center space-x-2">
                  <AlertCircle className="h-5 w-5 text-destructive" />
                  <span>Crisis Support</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-3">
                  If you're experiencing a mental health emergency, don't wait for your session.
                </p>
                <div className="space-y-2">
                  <Button variant="destructive" className="w-full" size="sm">
                    Crisis Hotline
                  </Button>
                  <Button variant="outline" className="w-full" size="sm">
                    Emergency Services
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
