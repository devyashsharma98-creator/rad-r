import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Users, Monitor, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import type { Profile } from "@/services";

type OutletContext = {
  profile: Profile | null;
};

type BookingDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export const BookingDialog = ({ open, onOpenChange }: BookingDialogProps) => {
  const { profile } = useOutletContext<OutletContext>();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [stationType, setStationType] = useState("");
  const [playerCount, setPlayerCount] = useState("1");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!profile || !stationType || !date || !time) {
      toast({
        title: "Missing information",
        description: "Please fill in all fields.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.from("bookings").insert({
        user_id: profile.user_id,
        station_type: stationType,
        player_count: parseInt(playerCount),
        booking_date: date,
        start_time: time,
        duration_minutes: 60,
        status: "pending",
      });

      if (error) throw error;

      toast({
        title: "Booking submitted! 🎮",
        description: "Your booking request has been received. We'll confirm shortly.",
      });

      // Reset form and close dialog
      setStationType("");
      setPlayerCount("1");
      setDate("");
      setTime("");
      onOpenChange(false);
    } catch (error) {
      console.error("Booking error:", error);
      toast({
        title: "Booking failed",
        description: "Failed to submit booking. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] bg-background border-red-900/30">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display text-white">
            BOOK YOUR <span className="text-primary">STATION</span>
          </DialogTitle>
          <DialogDescription>
            Reserve your gaming station and start earning coins!
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          {/* Station Type */}
          <div className="space-y-2">
            <Label htmlFor="station-type" className="flex items-center gap-2 text-muted-foreground">
              <Monitor className="w-4 h-4" />
              Station Type
            </Label>
            <Select value={stationType} onValueChange={setStationType} required>
              <SelectTrigger id="station-type" className="bg-background">
                <SelectValue placeholder="Select station type" />
              </SelectTrigger>
              <SelectContent className="bg-popover">
                <SelectItem value="pc">Gaming PC</SelectItem>
                <SelectItem value="ps5">PlayStation 5</SelectItem>
                <SelectItem value="xbox">Xbox Series X</SelectItem>
                <SelectItem value="vr">VR Station</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Players */}
          <div className="space-y-2">
            <Label htmlFor="players" className="flex items-center gap-2 text-muted-foreground">
              <Users className="w-4 h-4" />
              Number of Players
            </Label>
            <Select value={playerCount} onValueChange={setPlayerCount}>
              <SelectTrigger id="players" className="bg-background">
                <SelectValue placeholder="1" />
              </SelectTrigger>
              <SelectContent className="bg-popover">
                <SelectItem value="1">1 Player</SelectItem>
                <SelectItem value="2">2 Players</SelectItem>
                <SelectItem value="3">3 Players</SelectItem>
                <SelectItem value="4">4 Players</SelectItem>
                <SelectItem value="5+">5+ Players</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Date and Time Selection */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="w-4 h-4 text-primary" />
              <span>Click on the fields below to select date and time</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Date */}
              <div className="space-y-2">
                <Label htmlFor="date" className="text-white font-medium">
                  Date *
                </Label>
                <Input
                  id="date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="bg-red-950/30 border-2 border-red-900/50 hover:border-primary/70 focus:border-primary cursor-pointer text-white h-12 transition-all font-medium [color-scheme:dark]"
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>

              {/* Time */}
              <div className="space-y-2">
                <Label htmlFor="time" className="text-white font-medium">
                  Time *
                </Label>
                <Input
                  id="time"
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="bg-red-950/30 border-2 border-red-900/50 hover:border-primary/70 focus:border-primary cursor-pointer text-white h-12 transition-all font-medium [color-scheme:dark]"
                  required
                />
              </div>
            </div>
          </div>

          {/* Available Slots Info */}
          <div className="p-3 rounded-xl bg-red-950/50 border border-red-900/30">
            <p className="text-sm text-muted-foreground text-center">
              Prime time slots: 6:00 PM - 11:00 PM
            </p>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full neon-glow"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Booking Request"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
