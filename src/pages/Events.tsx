import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, ChevronLeft, Clock, Users, Trophy, Gamepad2, MapPin } from "lucide-react";

const events = [
  {
    title: "Weekend Tournament",
    description: "Battle it out in our weekly gaming tournament. Top 3 winners get exclusive rewards!",
    date: "Saturday, Jan 28",
    time: "8:00 PM",
    type: "Tournament",
    game: "Valorant",
    participants: 24,
    prize: "5000 Coins",
  },
  {
    title: "DJ Night Gaming",
    description: "Game while listening to live DJ sets. Free energy drinks for all players!",
    date: "Friday, Jan 27",
    time: "9:00 PM",
    type: "Special",
    game: "Any Game",
    participants: 50,
    prize: "2x Coins",
  },
  {
    title: "Retro Gaming Night",
    description: "Classic games night! Play retro titles and earn bonus XP.",
    date: "Sunday, Jan 29",
    time: "6:00 PM",
    type: "Theme Night",
    game: "Retro Classics",
    participants: 30,
    prize: "1000 Coins",
  },
];

const Events = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              Back to home
            </Link>
            <Button asChild>
              <Link to="/login">Join Events</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Upcoming Events</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Join our tournaments, theme nights, and special events to win exclusive rewards
          </p>
        </div>

        {/* Events list */}
        <div className="space-y-6 max-w-4xl mx-auto">
          {events.map((event, index) => (
            <div
              key={index}
              className="p-6 rounded-2xl glass-card hover-lift border border-border"
            >
              <div className="flex flex-col md:flex-row gap-6">
                {/* Date badge */}
                <div className="flex-shrink-0">
                  <div className="w-20 h-20 rounded-xl bg-primary/10 border border-primary/20 flex flex-col items-center justify-center">
                    <Calendar className="w-5 h-5 text-primary mb-1" />
                    <span className="text-xs text-muted-foreground">
                      {event.date.split(",")[0]}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-xl font-bold mb-1">{event.title}</h3>
                      <p className="text-muted-foreground">{event.description}</p>
                    </div>
                    <Badge
                      variant="outline"
                      className={
                        event.type === "Tournament"
                          ? "border-primary text-primary"
                          : event.type === "Special"
                          ? "border-accent text-accent"
                          : "border-neon-purple text-neon-purple"
                      }
                    >
                      {event.type}
                    </Badge>
                  </div>

                  {/* Details */}
                  <div className="flex flex-wrap gap-4 text-sm">
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      <span>{event.date} at {event.time}</span>
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Gamepad2 className="w-4 h-4" />
                      <span>{event.game}</span>
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Users className="w-4 h-4" />
                      <span>{event.participants} spots</span>
                    </div>
                    <div className="flex items-center gap-1 text-primary">
                      <Trophy className="w-4 h-4" />
                      <span className="font-semibold">{event.prize}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 pt-2">
                    <Button asChild>
                      <Link to="/login">Register Now</Link>
                    </Button>
                    <Button variant="outline">Learn More</Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Location info */}
        <div className="mt-16 p-8 rounded-2xl glass-card border border-border text-center max-w-2xl mx-auto">
          <MapPin className="w-12 h-12 text-primary mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Visit Us</h2>
          <p className="text-muted-foreground mb-4">
            123 Gaming Street, Tech City<br />
            Open 24/7 • Contact: +91 98765 43210
          </p>
          <Button variant="outline">Get Directions</Button>
        </div>
      </main>
    </div>
  );
};

export default Events;
