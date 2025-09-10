import { Navigation } from "@/components/Navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  BookOpen, 
  Heart, 
  Phone, 
  Video, 
  Download, 
  ExternalLink,
  Clock,
  MapPin,
  AlertTriangle,
  Lightbulb,
  Users
} from "lucide-react";

export default function Resources() {
  const emergencyContacts = [
    { name: "National Suicide Prevention Lifeline", number: "988", description: "24/7 Crisis Support" },
    { name: "Crisis Text Line", number: "Text HOME to 741741", description: "Free 24/7 Crisis Support" },
    { name: "Campus Counseling Center", number: "(555) 123-4567", description: "Mon-Fri 8AM-5PM" },
    { name: "Campus Security", number: "(555) 123-4568", description: "24/7 Emergency Response" }
  ];

  const mentalHealthResources = [
    {
      title: "Understanding Anxiety",
      description: "Learn about anxiety symptoms and coping strategies",
      type: "Guide",
      icon: BookOpen
    },
    {
      title: "Mindfulness Exercises",
      description: "Daily mindfulness practices for stress reduction",
      type: "Audio/Video",
      icon: Video
    },
    {
      title: "Sleep Hygiene Tips",
      description: "Improve your sleep quality with these proven techniques",
      type: "Article",
      icon: Lightbulb
    },
    {
      title: "Building Resilience",
      description: "Strategies to develop mental resilience and emotional strength",
      type: "Workbook",
      icon: Download
    }
  ];

  const campusResources = [
    {
      title: "Student Counseling Services",
      description: "Free individual and group counseling sessions",
      location: "Student Health Building, 2nd Floor",
      hours: "Mon-Fri 8AM-5PM",
      contact: "(555) 123-4567"
    },
    {
      title: "Peer Support Groups",
      description: "Weekly support groups led by trained peer counselors",
      location: "Student Union, Room 204",
      hours: "Wed 6PM-7PM, Sat 2PM-3PM",
      contact: "peersupport@university.edu"
    },
    {
      title: "Wellness Center",
      description: "Meditation, yoga, and relaxation workshops",
      location: "Recreation Center, East Wing",
      hours: "Mon-Sun 6AM-10PM",
      contact: "(555) 123-4569"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Mental Health Resources</h1>
          <p className="text-muted-foreground">Access helpful resources, guides, and emergency support</p>
        </div>

        {/* Emergency Contacts */}
        <Card className="mb-8 border-red-200 dark:border-red-800" data-testid="emergency-contacts">
          <CardHeader>
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
              <CardTitle className="text-lg font-semibold text-red-600 dark:text-red-400">
                Emergency Contacts
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              If you're in crisis or need immediate help, please reach out to one of these resources:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {emergencyContacts.map((contact, index) => (
                <div key={index} className="flex items-center space-x-3 p-3 border border-border rounded-lg">
                  <Phone className="h-5 w-5 text-red-600 dark:text-red-400" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{contact.name}</p>
                    <p className="text-sm font-semibold text-red-600 dark:text-red-400">{contact.number}</p>
                    <p className="text-xs text-muted-foreground">{contact.description}</p>
                  </div>
                  <Button size="sm" variant="outline" data-testid={`call-${index}`}>
                    <Phone className="h-4 w-4 mr-1" />
                    Call
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Mental Health Resources */}
          <div className="space-y-6">
            <Card data-testid="mental-health-resources">
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Self-Help Resources</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mentalHealthResources.map((resource, index) => (
                    <div key={index} className="flex items-start space-x-4 p-4 border border-border rounded-lg hover:bg-muted/30 transition-colors">
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                        <resource.icon className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-medium text-foreground">{resource.title}</h4>
                          <span className="text-xs px-2 py-1 bg-accent/20 text-accent rounded-full">
                            {resource.type}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{resource.description}</p>
                        <Button size="sm" variant="outline" data-testid={`resource-${index}`}>
                          <ExternalLink className="h-4 w-4 mr-1" />
                          Access Resource
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Campus Resources */}
          <div className="space-y-6">
            <Card data-testid="campus-resources">
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Campus Resources</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {campusResources.map((resource, index) => (
                    <div key={index} className="p-4 border border-border rounded-lg hover:bg-muted/30 transition-colors">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium text-foreground">{resource.title}</h4>
                        <Users className="h-5 w-5 text-primary" />
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{resource.description}</p>
                      <div className="space-y-2 text-xs text-muted-foreground">
                        <div className="flex items-center space-x-2">
                          <MapPin className="h-3 w-3" />
                          <span>{resource.location}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Clock className="h-3 w-3" />
                          <span>{resource.hours}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Phone className="h-3 w-3" />
                          <span>{resource.contact}</span>
                        </div>
                      </div>
                      <Button size="sm" className="mt-3" data-testid={`campus-resource-${index}`}>
                        Learn More
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Additional Resources */}
        <Card className="mt-8" data-testid="additional-resources">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Additional Support</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <BookOpen className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h4 className="font-medium text-foreground mb-2">Academic Support</h4>
                <p className="text-sm text-muted-foreground mb-3">Get help with academic stress and time management</p>
                <Button size="sm" variant="outline" data-testid="academic-support-button">
                  Learn More
                </Button>
              </div>
              <div className="text-center p-4">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Heart className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <h4 className="font-medium text-foreground mb-2">Wellness Programs</h4>
                <p className="text-sm text-muted-foreground mb-3">Join wellness activities and health programs</p>
                <Button size="sm" variant="outline" data-testid="wellness-programs-button">
                  Explore Programs
                </Button>
              </div>
              <div className="text-center p-4">
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Users className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
                <h4 className="font-medium text-foreground mb-2">Peer Mentorship</h4>
                <p className="text-sm text-muted-foreground mb-3">Connect with trained peer mentors</p>
                <Button size="sm" variant="outline" data-testid="peer-mentorship-button">
                  Find a Mentor
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}