import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const moodOptions = [
  { id: "very-sad", emoji: "😢", label: "Very Sad" },
  { id: "sad", emoji: "😔", label: "Sad" },
  { id: "neutral", emoji: "😐", label: "Neutral" },
  { id: "happy", emoji: "😊", label: "Happy" },
  { id: "very-happy", emoji: "😄", label: "Very Happy" },
];

const moodTags = [
  { id: "academics", label: "📚 Academics", icon: "📚" },
  { id: "relationships", label: "❤️ Relationships", icon: "❤️" },
  { id: "family", label: "👨‍👩‍👧‍👦 Family", icon: "👨‍👩‍👧‍👦" },
  { id: "health", label: "💪 Health", icon: "💪" },
  { id: "weather", label: "🌤️ Weather", icon: "🌤️" },
  { id: "sleep", label: "😴 Sleep", icon: "😴" },
];

export function MoodTracker() {
  const [selectedMood, setSelectedMood] = useState<string>("neutral");
  const [intensity, setIntensity] = useState([5]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const saveMoodMutation = useMutation({
    mutationFn: async (moodData: any) => {
      const response = await apiRequest("POST", "/api/mood", moodData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Mood Saved! ✓",
        description: "Your mood entry has been recorded successfully.",
      });
      // Reset form
      setSelectedMood("neutral");
      setIntensity([5]);
      setSelectedTags([]);
      // Invalidate mood logs query
      queryClient.invalidateQueries({ queryKey: ["/api/mood"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: "Failed to save mood entry. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleMoodSave = () => {
    saveMoodMutation.mutate({
      mood: selectedMood,
      intensity: intensity[0],
      tags: selectedTags,
    });
  };

  const toggleTag = (tagId: string) => {
    setSelectedTags(prev =>
      prev.includes(tagId)
        ? prev.filter(id => id !== tagId)
        : [...prev, tagId]
    );
  };

  const currentDate = new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <Card className="w-full" data-testid="mood-tracker">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-semibold">Daily Mood Check-in</CardTitle>
            <p className="text-muted-foreground">How are you feeling right now?</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Today</p>
            <p className="text-lg font-semibold" data-testid="current-date">{currentDate}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Mood Selection */}
        <div>
          <div className="flex justify-center space-x-6 mb-4">
            {moodOptions.map((mood) => (
              <div key={mood.id} className="text-center">
                <div
                  className={`mood-emoji ${selectedMood === mood.id ? "selected" : ""}`}
                  onClick={() => setSelectedMood(mood.id)}
                  data-testid={`mood-${mood.id}`}
                >
                  {mood.emoji}
                </div>
                <p className="text-xs text-muted-foreground mt-1">{mood.label}</p>
              </div>
            ))}
          </div>

          {/* Intensity Slider */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">
              Intensity Level: {intensity[0]}
            </label>
            <Slider
              value={intensity}
              onValueChange={setIntensity}
              max={10}
              min={1}
              step={1}
              className="w-full"
              data-testid="mood-intensity-slider"
            />
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>Low</span>
              <span>High</span>
            </div>
          </div>

          {/* Mood Tags */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">
              What's influencing your mood today? (Optional)
            </label>
            <div className="flex flex-wrap gap-2">
              {moodTags.map((tag) => (
                <Badge
                  key={tag.id}
                  variant={selectedTags.includes(tag.id) ? "default" : "secondary"}
                  className="cursor-pointer transition-colors"
                  onClick={() => toggleTag(tag.id)}
                  data-testid={`mood-tag-${tag.id}`}
                >
                  {tag.label}
                </Badge>
              ))}
            </div>
          </div>

          <Button
            onClick={handleMoodSave}
            disabled={saveMoodMutation.isPending}
            className="w-full"
            data-testid="save-mood-button"
          >
            {saveMoodMutation.isPending ? "Saving..." : "Save Mood Entry"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
