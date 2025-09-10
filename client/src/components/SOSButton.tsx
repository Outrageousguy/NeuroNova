import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { AlertTriangle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export function SOSButton() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSOSAlert = async () => {
    setIsLoading(true);
    try {
      await apiRequest("POST", "/api/sos", {
        message: "SOS alert triggered from dashboard",
        location: "Dashboard",
      });

      toast({
        title: "Alert Sent",
        description: "Crisis response team has been notified. Help is on the way.",
        variant: "default",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send alert. Please try again or call emergency services.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          variant="destructive"
          className="sos-pulse w-full h-full"
          data-testid="sos-alert-button"
        >
          <div className="text-center">
            <AlertTriangle className="mx-auto mb-2" size={24} />
            <p className="font-semibold">SOS Alert</p>
            <p className="text-xs opacity-90">Need immediate help?</p>
          </div>
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Emergency Alert</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you need immediate help? This will alert our crisis response team
            and they will contact you immediately. If this is a life-threatening emergency,
            please call 911 instead.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel data-testid="sos-cancel">Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleSOSAlert}
            disabled={isLoading}
            className="bg-destructive hover:bg-destructive/90"
            data-testid="sos-confirm"
          >
            {isLoading ? "Sending Alert..." : "Send Alert"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
