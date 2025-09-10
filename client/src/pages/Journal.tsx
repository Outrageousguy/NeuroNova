import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Navigation } from "@/components/Navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Edit, Plus, Heart, Trash2, Calendar, TrendingUp, BookOpen } from "lucide-react";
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

export default function Journal() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isNewEntryOpen, setIsNewEntryOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("entries");
  
  const [newEntry, setNewEntry] = useState({
    title: "",
    content: "",
    tags: [] as string[],
  });

  const predefinedTags = [
    "grateful", "anxious", "happy", "stressed", "hopeful", "sad", 
    "excited", "worried", "calm", "frustrated", "proud", "lonely"
  ];

  const { data: journalEntries, isLoading } = useQuery({
    queryKey: ["/api/journal"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/journal");
      return response.json();
    },
  });

  const createEntryMutation = useMutation({
    mutationFn: async (entryData: any) => {
      const response = await apiRequest("POST", "/api/journal", entryData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Entry Saved! ✓",
        description: "Your journal entry has been saved successfully.",
      });
      setNewEntry({ title: "", content: "", tags: [] });
      setIsNewEntryOpen(false);
      queryClient.invalidateQueries({ queryKey: ["/api/journal"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save journal entry. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSaveEntry = () => {
    if (!newEntry.content.trim()) {
      toast({
        title: "Content Required",
        description: "Please write something in your journal entry.",
        variant: "destructive",
      });
      return;
    }

    createEntryMutation.mutate(newEntry);
  };

  const toggleTag = (tag: string) => {
    setNewEntry(prev => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter(t => t !== tag)
        : [...prev.tags, tag]
    }));
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getEntryPreview = (content: string) => {
    return content.length > 150 ? content.substring(0, 150) + "..." : content;
  };

  // Calculate some basic insights
  const totalEntries = journalEntries?.length || 0;
  const entriesThisWeek = journalEntries?.filter((entry: any) => {
    const entryDate = new Date(entry.createdAt);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return entryDate > weekAgo;
  }).length || 0;

  const allTags = journalEntries?.flatMap((entry: any) => entry.tags || []) || [];
  const tagCounts = allTags.reduce((acc: any, tag: string) => {
    acc[tag] = (acc[tag] || 0) + 1;
    return acc;
  }, {});
  const popularTags = Object.entries(tagCounts)
    .sort(([,a], [,b]) => (b as number) - (a as number))
    .slice(0, 5)
    .map(([tag]) => tag);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="gradient-bg rounded-2xl p-6 text-white relative overflow-hidden">
            <div className="relative z-10">
              <h2 className="text-2xl font-bold mb-2" data-testid="journal-welcome">
                Your Personal Journal 📝
              </h2>
              <p className="text-white/90 mb-4">
                A safe space to express your thoughts and track your emotional journey.
              </p>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <BookOpen className="h-4 w-4" />
                  <span className="text-sm">{totalEntries} total entries</span>
                </div>
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4" />
                  <span className="text-sm">{entriesThisWeek} entries this week</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <BookOpen className="h-8 w-8 text-primary mx-auto mb-2" />
              <div className="text-2xl font-bold text-foreground">{totalEntries}</div>
              <div className="text-sm text-muted-foreground">Total Entries</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <Calendar className="h-8 w-8 text-accent mx-auto mb-2" />
              <div className="text-2xl font-bold text-foreground">{entriesThisWeek}</div>
              <div className="text-sm text-muted-foreground">This Week</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <Heart className="h-8 w-8 text-secondary mx-auto mb-2" />
              <div className="text-2xl font-bold text-foreground">{Object.keys(tagCounts).length}</div>
              <div className="text-sm text-muted-foreground">Emotions Tracked</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Journal Content */}
          <div className="lg:col-span-3">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <div className="flex items-center justify-between mb-6">
                <TabsList>
                  <TabsTrigger value="entries" data-testid="entries-tab">
                    All Entries
                  </TabsTrigger>
                  <TabsTrigger value="insights" data-testid="insights-tab">
                    Insights
                  </TabsTrigger>
                </TabsList>
                
                <Dialog open={isNewEntryOpen} onOpenChange={setIsNewEntryOpen}>
                  <DialogTrigger asChild>
                    <Button data-testid="new-entry-button">
                      <Plus className="h-4 w-4 mr-2" />
                      New Entry
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl" data-testid="new-entry-dialog">
                    <DialogHeader>
                      <DialogTitle>Create New Journal Entry</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Title (Optional)</label>
                        <Input
                          value={newEntry.title}
                          onChange={(e) => setNewEntry(prev => ({ ...prev, title: e.target.value }))}
                          placeholder="Give your entry a title..."
                          data-testid="entry-title-input"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-2">Your Thoughts</label>
                        <Textarea
                          value={newEntry.content}
                          onChange={(e) => setNewEntry(prev => ({ ...prev, content: e.target.value }))}
                          placeholder="What's on your mind today? This is a safe space to express yourself..."
                          className="min-h-32"
                          data-testid="entry-content-textarea"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-2">How are you feeling?</label>
                        <div className="flex flex-wrap gap-2">
                          {predefinedTags.map((tag) => (
                            <Badge
                              key={tag}
                              variant={newEntry.tags.includes(tag) ? "default" : "secondary"}
                              className="cursor-pointer transition-colors"
                              onClick={() => toggleTag(tag)}
                              data-testid={`emotion-tag-${tag}`}
                            >
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-3">
                        <Button
                          onClick={handleSaveEntry}
                          disabled={createEntryMutation.isPending}
                          className="flex-1"
                          data-testid="save-entry-button"
                        >
                          {createEntryMutation.isPending ? "Saving..." : "Save Entry"}
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => setIsNewEntryOpen(false)}
                          data-testid="cancel-entry-button"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              <TabsContent value="entries">
                <Card data-testid="journal-entries">
                  <CardHeader>
                    <CardTitle>Your Journal Entries</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {isLoading ? (
                      <div className="space-y-4">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <div key={i} className="border rounded-lg p-4">
                            <div className="space-y-2">
                              <Skeleton className="h-4 w-1/4" />
                              <Skeleton className="h-4 w-full" />
                              <Skeleton className="h-4 w-3/4" />
                              <div className="flex space-x-2">
                                <Skeleton className="h-6 w-16" />
                                <Skeleton className="h-6 w-16" />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : journalEntries?.length === 0 ? (
                      <div className="text-center py-12">
                        <Edit className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-foreground mb-2">Start Your Journey</h3>
                        <p className="text-muted-foreground mb-4">
                          Begin documenting your thoughts and feelings. Writing can be a powerful tool for mental wellness.
                        </p>
                        <Button onClick={() => setIsNewEntryOpen(true)}>
                          Write Your First Entry
                        </Button>
                      </div>
                    ) : (
                      <ScrollArea className="h-96">
                        <div className="space-y-4">
                          {journalEntries?.map((entry: any) => (
                            <div key={entry.id} className="border rounded-lg p-4 hover:bg-muted/30 transition-colors" data-testid={`journal-entry-${entry.id}`}>
                              <div className="flex items-start justify-between mb-3">
                                <div className="flex-1">
                                  {entry.title && (
                                    <h3 className="font-semibold text-foreground mb-2">{entry.title}</h3>
                                  )}
                                  <p className="text-sm text-muted-foreground mb-2">
                                    {formatDate(entry.createdAt)}
                                  </p>
                                </div>
                                <Button variant="ghost" size="sm">
                                  <Edit className="h-4 w-4" />
                                </Button>
                              </div>
                              
                              <p className="text-foreground mb-3">{getEntryPreview(entry.content)}</p>
                              
                              {entry.tags && entry.tags.length > 0 && (
                                <div className="flex flex-wrap gap-1">
                                  {entry.tags.map((tag: string, index: number) => (
                                    <Badge key={index} variant="outline" className="text-xs">
                                      {tag}
                                    </Badge>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="insights">
                <Card data-testid="journal-insights">
                  <CardHeader>
                    <CardTitle>Your Wellness Insights</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold text-foreground mb-4">Writing Patterns</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-muted/30 rounded-lg p-4">
                          <div className="text-2xl font-bold text-primary">{entriesThisWeek}</div>
                          <div className="text-sm text-muted-foreground">Entries this week</div>
                        </div>
                        <div className="bg-muted/30 rounded-lg p-4">
                          <div className="text-2xl font-bold text-accent">
                            {journalEntries?.reduce((total: number, entry: any) => total + entry.content.length, 0) || 0}
                          </div>
                          <div className="text-sm text-muted-foreground">Total words written</div>
                        </div>
                      </div>
                    </div>

                    {popularTags.length > 0 && (
                      <div>
                        <h3 className="text-lg font-semibold text-foreground mb-4">Most Common Emotions</h3>
                        <div className="flex flex-wrap gap-2">
                          {popularTags.map((tag) => (
                            <Badge key={tag} variant="secondary" className="text-sm">
                              {tag} ({tagCounts[tag]})
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="bg-gradient-to-r from-accent/20 to-accent/10 rounded-lg p-4">
                      <h3 className="font-semibold text-foreground mb-2">💡 Insight</h3>
                      <p className="text-foreground text-sm">
                        {entriesThisWeek > 0 
                          ? `You've been actively journaling this week! Consistent writing can help improve emotional awareness and reduce stress.`
                          : `Consider writing more regularly. Even a few minutes of journaling can help process emotions and improve mental clarity.`
                        }
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Writing Prompts */}
            <Card data-testid="writing-prompts">
              <CardHeader>
                <CardTitle className="text-lg">Writing Prompts</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="p-3 bg-muted/30 rounded-lg">
                  <p className="text-sm text-foreground">What made you smile today?</p>
                </div>
                <div className="p-3 bg-muted/30 rounded-lg">
                  <p className="text-sm text-foreground">Describe a challenge you overcame recently.</p>
                </div>
                <div className="p-3 bg-muted/30 rounded-lg">
                  <p className="text-sm text-foreground">What are three things you're grateful for?</p>
                </div>
              </CardContent>
            </Card>

            {/* Privacy Reminder */}
            <Card data-testid="privacy-reminder">
              <CardHeader>
                <CardTitle className="text-lg flex items-center space-x-2">
                  <Heart className="h-5 w-5 text-accent" />
                  <span>Your Safe Space</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Your journal entries are private and encrypted. Only you can see your thoughts and feelings.
                </p>
              </CardContent>
            </Card>

            {/* Wellness Tips */}
            <Card data-testid="journaling-tips">
              <CardHeader>
                <CardTitle className="text-lg">Journaling Tips</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm">
                  <h4 className="font-medium text-foreground mb-1">Write freely</h4>
                  <p className="text-muted-foreground">Don't worry about grammar or structure. Just let your thoughts flow.</p>
                </div>
                <div className="text-sm">
                  <h4 className="font-medium text-foreground mb-1">Be honest</h4>
                  <p className="text-muted-foreground">Express your true feelings without judgment.</p>
                </div>
                <div className="text-sm">
                  <h4 className="font-medium text-foreground mb-1">Regular practice</h4>
                  <p className="text-muted-foreground">Even a few minutes daily can be beneficial.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
