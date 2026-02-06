import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Gamepad2, Gift, MapPin, ChevronRight, Zap, Trophy, Users } from "lucide-react";
import { LiveStatusBar } from "@/components/landing/LiveStatusBar";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { RewardsTeaser } from "@/components/landing/RewardsTeaser";
import { SocialProof } from "@/components/landing/SocialProof";
import { BookingWidget } from "@/components/landing/BookingWidget";
import { SplineScene } from "@/components/landing/SplineScene";

const Landing = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Live Status Bar */}
      <LiveStatusBar />

      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center hero-gradient">
        <div className="container mx-auto px-4 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: Text + CTAs */}
            <div className="space-y-8 animate-fade-in">
              <div className="space-y-4">
                {/* RAD ROOM Logo */}
                <div className="mb-6">
                  <img
                    src="/logo.png"
                    alt="RAD ROOM"
                    className="h-16 md:h-20 logo-glow"
                  />
                </div>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
                  <Zap className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium text-primary">Now Open 24/7</span>
                </div>
                <h1 className="text-5xl md:text-7xl font-black tracking-tight">
                  <span className="gradient-text">PLAY.</span>
                  <br />
                  <span className="text-foreground">EARN.</span>
                  <br />
                  <span className="text-accent">DOMINATE.</span>
                </h1>
                <p className="text-xl text-muted-foreground max-w-md">
                  Earn coins per minute. Redeem snacks. Unlock ranks.
                  The ultimate gaming cafe rewards experience.
                </p>
              </div>

              {/* CTAs */}
              <div className="flex flex-wrap gap-4">
                <Button asChild size="lg" className="neon-glow text-lg px-8 py-6">
                  <Link to="/login">
                    <Gamepad2 className="mr-2 h-5 w-5" />
                    Enter Arena
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="text-lg px-8 py-6">
                  <Link to="/rewards-preview">
                    <Gift className="mr-2 h-5 w-5" />
                    View Rewards
                  </Link>
                </Button>
                <Button asChild variant="ghost" size="lg" className="text-lg px-8 py-6">
                  <a href="#stations">
                    <MapPin className="mr-2 h-5 w-5" />
                    Check Live Seats
                  </a>
                </Button>
              </div>

              {/* Quick Stats */}
              <div className="flex gap-8 pt-4">
                <div className="space-y-1">
                  <div className="text-3xl font-bold text-foreground">100+</div>
                  <div className="text-sm text-muted-foreground">Active Gamers</div>
                </div>
                <div className="space-y-1">
                  <div className="text-3xl font-bold text-accent">50K+</div>
                  <div className="text-sm text-muted-foreground">Coins Earned</div>
                </div>
                <div className="space-y-1">
                  <div className="text-3xl font-bold text-primary">24/7</div>
                  <div className="text-sm text-muted-foreground">Always Open</div>
                </div>
              </div>
            </div>

            {/* Right: 3D Scene */}
            <div className="relative h-[500px] lg:h-[600px] animate-fade-in">
              <SplineScene />
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <ChevronRight className="w-8 h-8 text-muted-foreground rotate-90" />
        </div>
      </section>

      {/* How It Works */}
      <HowItWorks />

      {/* Rewards Teaser */}
      <RewardsTeaser />

      {/* Station Booking */}
      <section id="stations" className="py-20 bg-secondary/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Book Your Station</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Reserve your spot and start earning coins from the moment you arrive
            </p>
          </div>
          <BookingWidget />
        </div>
      </section>

      {/* Social Proof */}
      <SocialProof />

      {/* Footer CTA */}
      <section className="py-20 hero-gradient">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Ready to <span className="gradient-text">Level Up?</span>
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join the arena and start earning rewards today. Get 50 bonus coins on signup!
          </p>
          <Button asChild size="lg" className="neon-glow text-lg px-12 py-6">
            <Link to="/login">
              Get Started Free
              <ChevronRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <img src="/logo.png" alt="RAD ROOM" className="h-8 logo-glow" />
            </div>
            <div className="flex gap-6 text-sm text-muted-foreground">
              <Link to="/events" className="hover:text-foreground transition-colors">Events</Link>
              <Link to="/rewards-preview" className="hover:text-foreground transition-colors">Rewards</Link>
              <Link to="/login" className="hover:text-foreground transition-colors">Login</Link>
            </div>
            <div className="text-sm text-muted-foreground text-center md:text-right">
              © {new Date().getFullYear()} RAD ROOM. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
