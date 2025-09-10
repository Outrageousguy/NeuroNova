import { Navigation } from "@/components/Navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MessageCircle, Users, Plus, Heart, MessageSquare, ThumbsUp } from "lucide-react";
import { PeerForum } from "@/components/PeerForum";

export default function Community() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Community</h1>
              <p className="text-muted-foreground">Connect with fellow students in a safe, anonymous space</p>
            </div>
            <Button className="bg-primary hover:bg-primary/90" data-testid="create-post-button">
              <Plus className="mr-2 h-4 w-4" />
              New Post
            </Button>
          </div>
        </div>

        {/* Community Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card data-testid="active-users-card">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">247</p>
                  <p className="text-sm text-muted-foreground">Active Members</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="posts-today-card">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center">
                  <MessageCircle className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">18</p>
                  <p className="text-sm text-muted-foreground">Posts Today</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="support-given-card">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
                  <Heart className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">156</p>
                  <p className="text-sm text-muted-foreground">Support Reactions</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Community Guidelines */}
        <Card className="mb-8" data-testid="community-guidelines">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Community Guidelines</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              <div className="flex items-start space-x-3">
                <MessageSquare className="h-4 w-4 text-primary mt-0.5" />
                <p className="text-muted-foreground">Be respectful and supportive to all community members</p>
              </div>
              <div className="flex items-start space-x-3">
                <ThumbsUp className="h-4 w-4 text-primary mt-0.5" />
                <p className="text-muted-foreground">Share experiences and offer constructive advice</p>
              </div>
              <div className="flex items-start space-x-3">
                <Heart className="h-4 w-4 text-primary mt-0.5" />
                <p className="text-muted-foreground">Maintain anonymity - no personal information sharing</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Forum */}
        <PeerForum />
      </div>
    </div>
  );
}