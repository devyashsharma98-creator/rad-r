import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Clock, Users, Monitor, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

export const BookingWidget = () => {
  const [stationType, setStationType] = useState("");
  const [playerCount, setPlayerCount] = useState("1");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  return (
    <div className="max-w-4xl mx-auto">
      <div className="p-6 md:p-8 rounded-2xl bg-white text-black border-2 border-red-700/50 shadow-[0_0_12px_rgba(220,38,38,0.2)] dark:bg-card dark:text-foreground dark:border-border dark:shadow-none">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {/* Station Type */}
          <div className="space-y-2">
            <Label htmlFor="booking-station-type" className="flex items-center gap-2 text-gray-700 dark:text-muted-foreground">
              <Monitor className="w-4 h-4" />
              Station Type
            </Label>
            <Select value={stationType} onValueChange={setStationType}>
              <SelectTrigger
                id="booking-station-type"
                name="stationType"
                className="bg-white text-black border-gray-300 dark:bg-background dark:text-foreground"
              >
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent className="bg-white text-black dark:bg-popover dark:text-popover-foreground">
                <SelectItem value="pc">Gaming PC</SelectItem>
                <SelectItem value="ps5">PlayStation 5</SelectItem>
                <SelectItem value="xbox">Xbox Series X</SelectItem>
                <SelectItem value="vr">VR Station</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Players */}
          <div className="space-y-2">
            <Label htmlFor="booking-players" className="flex items-center gap-2 text-gray-700 dark:text-muted-foreground">
              <Users className="w-4 h-4" />
              Players
            </Label>
            <Select value={playerCount} onValueChange={setPlayerCount}>
              <SelectTrigger
                id="booking-players"
                name="playerCount"
                className="bg-white text-black border-gray-300 dark:bg-background dark:text-foreground"
              >
                <SelectValue placeholder="1" />
              </SelectTrigger>
              <SelectContent className="bg-white text-black dark:bg-popover dark:text-popover-foreground">
                <SelectItem value="1">1 Player</SelectItem>
                <SelectItem value="2">2 Players</SelectItem>
                <SelectItem value="3">3 Players</SelectItem>
                <SelectItem value="4">4 Players</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Date */}
          <div className="space-y-2">
            <Label htmlFor="booking-date" className="flex items-center gap-2 text-gray-700 dark:text-muted-foreground">
              <Calendar className="w-4 h-4" />
              Date
            </Label>
            <Input
              id="booking-date"
              name="bookingDate"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-white text-black border-gray-300 cursor-pointer dark:bg-background dark:text-foreground"
              min={new Date().toISOString().split('T')[0]}
              required
            />
          </div>

          {/* Time */}
          <div className="space-y-2">
            <Label htmlFor="booking-time" className="flex items-center gap-2 text-gray-700 dark:text-muted-foreground">
              <Clock className="w-4 h-4" />
              Time
            </Label>
            <Input
              id="booking-time"
              name="bookingTime"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="bg-white text-black border-gray-300 cursor-pointer dark:bg-background dark:text-foreground"
              required
            />
          </div>
        </div>

        {/* Availability Preview */}
        <div className="mt-6 p-4 rounded-xl bg-white border border-red-700/40 dark:bg-red-950/50 dark:border-red-900/30">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="space-y-1">
              <div className="text-sm text-gray-700 dark:text-muted-foreground">Available Slots</div>
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {["6:00 PM", "7:00 PM", "8:00 PM", "9:00 PM"].map((slot, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 rounded-full text-xs font-medium bg-white text-gray-900 border border-red-600/40 whitespace-nowrap dark:bg-red-500/10 dark:text-red-500 dark:border-red-500/30"
                  >
                    {slot}
                  </span>
                ))}
              </div>
            </div>
            <Button asChild className="neon-glow">
              <Link to="/login">
                Book Now
                <ChevronRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>

        <p className="text-center text-sm text-gray-700 dark:text-muted-foreground mt-4">
          Sign up to confirm your booking and start earning coins!
        </p>
      </div>
    </div>
  );
};
