import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Navigation } from "@/components/Navigation";
import { MoodTracker } from "@/components/MoodTracker";
import { PeerForum } from "@/components/PeerForum";
import { SOSButton } from "@/components/SOSButton";
import { ChatBot } from "@/components/ChatBot";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Lightbulb, BookOpen, Heart, Star, Flame, Bot, Edit } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";

export default function StudentDashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [isJournalOpen, setIsJournalOpen] = useState(false);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [journalEntry, setJournalEntry] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: gamificationData } = useQuery({
    queryKey: ["/api/gamification"],
    queryFn: async () => {
      const response = await fetch("/api/gamification", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      if (!response.ok) throw new Error("Failed to fetch gamification data");
      return response.json();
    },
  });

  const { data: upcomingSessions } = useQuery({
    queryKey: ["/api/sessions"],
    queryFn: async () => {
      const response = await fetch("/api/sessions", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      if (!response.ok) throw new Error("Failed to fetch sessions");
      return response.json();
    },
  });

  const { data: resources } = useQuery({
    queryKey: ["/api/resources"],
    queryFn: async () => {
      const response = await fetch("/api/resources", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      if (!response.ok) throw new Error("Failed to fetch resources");
      return response.json();
    },
  });

  const { data: counselors } = useQuery({
    queryKey: ["/api/counselors"],
    queryFn: async () => {
      const response = await fetch("/api/counselors", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      if (!response.ok) throw new Error("Failed to fetch counselors");
      return response.json();
    },
  });

  const createJournalMutation = useMutation({
    mutationFn: (content: string) => 
      apiRequest('POST', '/api/journal', { content }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/journal'] });
      setIsJournalOpen(false);
      setJournalEntry("");
      toast({ title: "Journal entry saved!", description: "Your thoughts have been recorded." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to save journal entry", variant: "destructive" });
    }
  });

  const handleQuickJournal = () => {
    if (!journalEntry.trim()) {
      toast({ title: "Please write something first", variant: "destructive" });
      return;
    }
    createJournalMutation.mutate(journalEntry);
  };

  const handleJoinSession = (sessionId: string) => {
    toast({ title: "Session Starting", description: "Connecting you to your counseling session..." });
    // In a real app, this would redirect to a video call or session room
    // window.open(`/sessions/${sessionId}`, '_blank');
  };

  const handleRescheduleSession = (sessionId: string) => {
    toast({ title: "Rescheduling", description: "Please contact your counselor to reschedule this session." });
    // In a real app, this would open a reschedule dialog or form
  };

  const handleBookWithCounselor = (counselorId: string, counselorName: string) => {
    // Navigate to sessions page with counselor pre-selected
    setLocation(`/sessions?counselor=${counselorId}`);
    toast({ 
      title: "Redirecting to Booking", 
      description: `Taking you to book a session with ${counselorName}` 
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Header */}
        <div className="mb-8">
          <div className="gradient-bg rounded-2xl p-6 text-white relative overflow-hidden">
            <div className="relative z-10">
              <h2 className="text-2xl font-bold mb-2" data-testid="welcome-message">
                Good afternoon, {user?.firstName}! 👋
              </h2>
              <p className="text-white/90 mb-4">
                How are you feeling today? Your mental wellness journey matters.
              </p>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4" />
                  <span className="text-sm">Day {gamificationData?.streakDays || 0} of your wellness streak</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Star className="h-4 w-4" />
                  <span className="text-sm">{gamificationData?.points || 0} wellness points</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="h-24">
              <SOSButton />
            </div>
            
            <Button 
              className="bg-accent hover:bg-accent/90 text-accent-foreground p-4 rounded-xl h-24 transition-all transform hover:scale-105"
              data-testid="ai-support-button"
            >
              <div className="text-center">
                <Bot className="mx-auto mb-2" size={24} />
                <p className="font-semibold">AI Support</p>
                <p className="text-xs opacity-90">Chat with Nova</p>
              </div>
            </Button>

            <Dialog open={isJournalOpen} onOpenChange={setIsJournalOpen}>
              <DialogTrigger asChild>
                <Button 
                  className="bg-secondary hover:bg-secondary/90 text-secondary-foreground p-4 rounded-xl h-24 transition-all transform hover:scale-105"
                  data-testid="quick-journal-button"
                >
                  <div className="text-center">
                    <Edit className="mx-auto mb-2" size={24} />
                    <p className="font-semibold">Quick Journal</p>
                    <p className="text-xs opacity-90">Express your thoughts</p>
                  </div>
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Quick Journal Entry</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="journal-content">What's on your mind?</Label>
                    <Textarea
                      id="journal-content"
                      placeholder="Write about your thoughts, feelings, or experiences..."
                      value={journalEntry}
                      onChange={(e) => setJournalEntry(e.target.value)}
                      className="min-h-[120px]"
                      data-testid="journal-textarea"
                    />
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={() => setIsJournalOpen(false)} data-testid="cancel-journal-button">
                      Cancel
                    </Button>
                    <Button onClick={handleQuickJournal} disabled={createJournalMutation.isPending} data-testid="save-journal-button">
                      {createJournalMutation.isPending ? "Saving..." : "Save Entry"}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            <Dialog open={isBookingOpen} onOpenChange={setIsBookingOpen}>
              <DialogTrigger asChild>
                <Button 
                  className="bg-primary hover:bg-primary/90 text-primary-foreground p-4 rounded-xl h-24 transition-all transform hover:scale-105"
                  data-testid="book-session-button"
                >
                  <div className="text-center">
                    <Calendar className="mx-auto mb-2" size={24} />
                    <p className="font-semibold">Book Session</p>
                    <p className="text-xs opacity-90">Talk to counselor</p>
                  </div>
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Book a Counseling Session</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="text-sm text-muted-foreground mb-4">
                    Select a counselor to book your session with:
                  </div>
                  {counselors?.length > 0 ? (
                    <div className="space-y-3">
                      {counselors.map((counselor: any) => (
                        <div key={counselor.id} className="border border-border rounded-lg p-4 hover:bg-muted/30 cursor-pointer transition-colors">
                          <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                              <span className="text-primary-foreground font-medium">
                                {counselor.firstName?.[0]}{counselor.lastName?.[0]}
                              </span>
                            </div>
                            <div className="flex-1">
                              <p className="font-medium text-foreground">
                                {counselor.firstName} {counselor.lastName}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {counselor.specializations?.join(", ") || "General Counseling"}
                              </p>
                              <p className="text-xs text-accent mt-1">Available for booking</p>
                            </div>
                            <Button 
                              size="sm" 
                              onClick={() => handleBookWithCounselor(counselor.id, `${counselor.firstName} ${counselor.lastName}`)}
                              data-testid={`book-${counselor.id}`}
                            >
                              Book Session
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <Calendar className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">No counselors available at the moment.</p>
                    </div>
                  )}
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            <MoodTracker />
            <PeerForum />
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Upcoming Sessions */}
            <Card data-testid="upcoming-sessions">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold">Upcoming Sessions</CardTitle>
                  <Button variant="ghost" className="text-primary hover:text-primary/80 text-sm font-medium">
                    View All
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {upcomingSessions?.length > 0 ? (
                  <div className="space-y-3">
                    {upcomingSessions.slice(0, 2).map((session: any) => (
                      <div key={session.id} className="border border-border rounded-lg p-3">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                            <span className="text-primary-foreground font-medium">
                              {session.counselorName?.[0] || "C"}
                            </span>
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-foreground">{session.counselorName || "Counselor"}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(session.scheduledAt).toLocaleDateString()}
                            </p>
                            <p className="text-xs text-accent">{session.type} Session</p>
                          </div>
                          <div className="flex space-x-2">
                            <Button 
                              size="sm" 
                              variant="outline" 
                              onClick={() => handleRescheduleSession(session.id)}
                              data-testid={`reschedule-session-${session.id}`}
                            >
                              Reschedule
                            </Button>
                            <Button 
                              size="sm" 
                              onClick={() => handleJoinSession(session.id)}
                              data-testid={`join-session-${session.id}`}
                            >
                              Join
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <Calendar className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
                    <p className="text-muted-foreground mb-3">Ready to book your next session?</p>
                    <Dialog open={isBookingOpen} onOpenChange={setIsBookingOpen}>
                      <DialogTrigger asChild>
                        <Button className="bg-primary hover:bg-primary/90 text-primary-foreground" data-testid="book-session-sidebar">
                          Book Session
                        </Button>
                      </DialogTrigger>
                    </Dialog>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Wellness Tips */}
            <Card data-testid="wellness-tips">
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Daily Wellness Tips</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-gradient-to-r from-accent/20 to-accent/10 rounded-lg p-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center">
                      <Lightbulb className="h-5 w-5 text-accent-foreground" />
                    </div>
                    <div>
                      <h4 className="font-medium text-foreground">Mindful Breathing</h4>
                      <p className="text-sm text-muted-foreground">Try the 4-7-8 technique before your next class</p>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-secondary/20 to-secondary/10 rounded-lg p-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center">
                      <Heart className="h-5 w-5 text-secondary-foreground" />
                    </div>
                    <div>
                      <h4 className="font-medium text-foreground">Movement Break</h4>
                      <p className="text-sm text-muted-foreground">A 5-minute walk can boost your mood significantly</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Resource Library */}
            <Card data-testid="resource-library">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold">Resources</CardTitle>
                  <Button variant="ghost" className="text-primary hover:text-primary/80 text-sm font-medium">
                    View All
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {resources?.slice(0, 3).map((resource: any) => (
                    <div key={resource.id} className="flex items-center space-x-3 p-3 hover:bg-muted/30 rounded-lg cursor-pointer transition-colors">
                      <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center">
                        <BookOpen className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground text-sm">{resource.title}</p>
                        <p className="text-xs text-muted-foreground">{resource.type} • {resource.category}</p>
                      </div>
                    </div>
                  )) || (
                    <div className="text-center py-4">
                      <BookOpen className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">No resources available</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Wellness Achievements */}
            <Card data-testid="wellness-achievements">
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Wellness Achievements</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-accent rounded-full flex items-center justify-center">
                      <Flame className="h-4 w-4 text-accent-foreground" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{gamificationData?.streakDays || 0}-Day Streak</p>
                      <p className="text-xs text-muted-foreground">Daily check-ins</p>
                    </div>
                  </div>
                  <span className="text-lg">🔥</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                      <Star className="h-4 w-4 text-primary-foreground" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">Wellness Points</p>
                      <p className="text-xs text-muted-foreground">{gamificationData?.points || 0} total points</p>
                    </div>
                  </div>
                  <span className="text-lg">⭐</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <ChatBot />
    </div>
  );
}
