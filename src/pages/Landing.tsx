import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Gamepad2, Gift, ChevronRight, Zap, Trophy, Users, Clock, ArrowRight, Rocket, X, Disc3, Coins, Coffee, Target } from "lucide-react";
import { LiveStatusBar } from "@/components/landing/LiveStatusBar";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { RewardsTeaser } from "@/components/landing/RewardsTeaser";
import { SocialProof } from "@/components/landing/SocialProof";
import { BookingWidget } from "@/components/landing/BookingWidget";
import { useState } from "react";

const Landing = () => {
  const [showAnnouncement, setShowAnnouncement] = useState(true);

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Announcement Bar */}
      {showAnnouncement && (
        <div className="bg-gradient-to-r from-black via-red-950 to-black border-b border-red-900/50 text-white py-2 px-2 sm:py-3 sm:px-4 relative z-50">
          <div className="container mx-auto flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 sm:gap-3 flex-1 justify-center text-center">
              <Disc3 className="h-4 w-4 sm:h-5 sm:w-5 text-red-500 animate-spin flex-shrink-0" style={{ animationDuration: '3s' }} />
              <div className="flex flex-col sm:flex-row items-center gap-0 sm:gap-2 min-w-0">
                <span className="text-xs sm:text-sm font-bold tracking-wider text-gray-300 whitespace-nowrap">
                  NO EVENTS
                </span>
                <span className="text-[10px] sm:text-xs text-gray-500 font-medium whitespace-nowrap">
                  DJ NIGHTS SOON
                </span>
              </div>
              <Disc3 className="h-4 w-4 sm:h-5 sm:w-5 text-red-500 animate-spin flex-shrink-0" style={{ animationDuration: '3s', animationDirection: 'reverse' }} />
            </div>
            <button
              onClick={() => setShowAnnouncement(false)}
              className="ml-1 hover:bg-red-950/50 rounded p-1 transition-colors flex-shrink-0"
              aria-label="Close announcement"
            >
              <X className="h-3 w-3 text-gray-400 hover:text-white" />
            </button>
          </div>
        </div>
      )}

      {/* Neon gaming background effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {/* Hexagon grid pattern overlay */}
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0l25.98 15v30L30 60 4.02 45V15z' fill='none' stroke='%23dc2626' stroke-width='1'/%3E%3C/svg%3E")`,
          backgroundSize: '60px 60px'
        }} />

        {/* Animated gaming icons */}
        <div className="absolute top-[10%] left-[15%] text-red-600/20 animate-float">
          <Gamepad2 className="w-8 h-8" style={{ animationDuration: '4s' }} />
        </div>
        <div className="absolute top-[25%] right-[20%] text-red-500/20 animate-float" style={{ animationDelay: '1s' }}>
          <Gamepad2 className="w-6 h-6" style={{ animationDuration: '5s' }} />
        </div>
        <div className="absolute bottom-[30%] left-[25%] text-red-700/20 animate-float" style={{ animationDelay: '2s' }}>
          <Gamepad2 className="w-7 h-7" style={{ animationDuration: '4.5s' }} />
        </div>
        <div className="absolute bottom-[15%] right-[30%] text-red-600/20 animate-float" style={{ animationDelay: '0.5s' }}>
          <Gamepad2 className="w-5 h-5" style={{ animationDuration: '5.5s' }} />
        </div>
        <div className="absolute top-[60%] left-[10%] text-red-500/20 animate-float" style={{ animationDelay: '1.5s' }}>
          <Gamepad2 className="w-6 h-6" style={{ animationDuration: '4.8s' }} />
        </div>
        <div className="absolute top-[40%] right-[15%] text-red-700/20 animate-float" style={{ animationDelay: '2.5s' }}>
          <Gamepad2 className="w-8 h-8" style={{ animationDuration: '5.2s' }} />
        </div>
      </div>

      {/* Live Status Bar */}
      <LiveStatusBar />

      <div className="relative z-10">
        <main id="main-content">
          {/* Hero Section */}
          <section className="relative min-h-[90vh] flex items-center hero-gradient">
            <div className="container mx-auto px-4 py-20">
              <div className="text-center max-w-4xl mx-auto w-full">
                {/* RAD ROOM Logo */}
                <div className="mb-6 animate-fade-in">
                  <img
                    src="/logo.png"
                    alt="RAD ROOM"
                    className="h-16 md:h-20 mx-auto logo-glow"
                  />
                </div>

                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30 mb-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
                  <Zap className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium text-primary">Pre-Registration Open</span>
                </div>

                {/* Epic Main heading */}
                <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-8xl font-display font-black text-white tracking-tighter leading-tight mb-3 sm:mb-4 animate-fade-in" style={{ animationDelay: '0.15s' }}>
                  <span className="inline-block hover:scale-110 transition-transform duration-300">PLAY.</span>{' '}
                  <span className="inline-block hover:scale-110 transition-transform duration-300">EARN.</span>
                  <br />
                  <span className="text-white inline-block hover:scale-105 transition-transform duration-300">
                    DOMINATE.
                  </span>
                </h1>

                <p className="text-sm sm:text-lg md:text-xl text-gray-400 mb-6 sm:mb-8 max-w-2xl mx-auto animate-fade-in font-medium px-4" style={{ animationDelay: '0.2s' }}>
                  Earn coins every minute. Redeem epic rewards. Level up.
                </p>

                {/* Epic CTA Button */}
                <div className="animate-fade-in" style={{ animationDelay: '0.3s' }}>
                  <Button
                    asChild
                    size="lg"
                    className="bg-gradient-to-r from-red-600 via-red-500 to-orange-600 hover:from-red-700 hover:via-red-600 hover:to-orange-700 text-white font-display font-bold text-base sm:text-lg px-8 sm:px-10 py-4 sm:py-5 h-auto rounded-xl sm:rounded-2xl shadow-2xl shadow-red-900/50 hover:shadow-red-600/50 transform hover:scale-105 transition-all duration-300 border-2 border-red-500/50 w-full sm:w-auto max-w-xs mx-auto"
                  >
                    <Link to="/pre-register">
                      <Rocket className="w-4 h-4 sm:w-5 sm:h-5 mr-2 sm:mr-3 animate-bounce" />
                      ENTER THE ARENA
                      <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 ml-2 sm:ml-3" />
                    </Link>
                  </Button>
                </div>

                <p className="text-xs sm:text-sm text-gray-500 mt-3 sm:mt-4 animate-fade-in px-4" style={{ animationDelay: '0.35s' }}>
                  🎮 Get <span className="text-red-500 font-bold">50 bonus coins</span> on signup
                </p>
              </div>

              {/* Feature cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mt-12 sm:mt-20 w-full max-w-5xl mx-auto px-4 animate-fade-in" style={{ animationDelay: '0.5s' }}>
                <div className="bg-gradient-to-b from-red-950/50 to-black border-2 border-red-900/30 rounded-xl sm:rounded-2xl backdrop-blur-sm text-center p-4 sm:p-6 hover:scale-105 transition-all duration-300 group hover:border-orange-500/50 cursor-pointer hover:shadow-2xl hover:shadow-orange-900/20">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-gradient-to-br from-orange-600/30 to-orange-800/10 border border-orange-600/30 flex items-center justify-center mx-auto mb-3 sm:mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-orange-900/20">
                    <Coins className="w-6 h-6 sm:w-8 sm:h-8 text-orange-400 group-hover:animate-spin" style={{ animationDuration: '2s' }} />
                  </div>
                  <h3 className="font-display font-bold text-white mb-2 text-base sm:text-lg">EARN COINS</h3>
                  <p className="text-xs sm:text-sm text-gray-400 mb-2 sm:mb-3">10 coins per minute played</p>
                </div>

                <div className="bg-gradient-to-b from-red-950/50 to-black border-2 border-red-900/30 rounded-xl sm:rounded-2xl backdrop-blur-sm text-center p-4 sm:p-6 hover:scale-105 transition-all duration-300 group hover:border-red-500/50 cursor-pointer hover:shadow-2xl hover:shadow-red-900/20">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-gradient-to-br from-red-600/30 to-red-800/10 border border-red-600/30 flex items-center justify-center mx-auto mb-3 sm:mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-red-900/20">
                    <Coffee className="w-6 h-6 sm:w-8 sm:h-8 text-red-400 group-hover:rotate-12 transition-transform duration-300" />
                  </div>
                  <h3 className="font-display font-bold text-white mb-2 text-base sm:text-lg">REDEEM REWARDS</h3>
                  <p className="text-xs sm:text-sm text-gray-400 mb-2 sm:mb-3">Coffee, snacks & more</p>
                </div>

                <div className="bg-gradient-to-b from-red-950/50 to-black border-2 border-red-900/30 rounded-xl sm:rounded-2xl backdrop-blur-sm text-center p-4 sm:p-6 hover:scale-105 transition-all duration-300 group hover:border-red-600/50 cursor-pointer hover:shadow-2xl hover:shadow-red-900/20">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-gradient-to-br from-red-700/30 to-red-900/10 border border-red-700/30 flex items-center justify-center mx-auto mb-3 sm:mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-red-900/20">
                    <Trophy className="w-6 h-6 sm:w-8 sm:h-8 text-red-500 group-hover:animate-bounce" />
                  </div>
                  <h3 className="font-display font-bold text-white mb-2 text-base sm:text-lg">LEVEL UP</h3>
                  <p className="text-xs sm:text-sm text-gray-400 mb-2 sm:mb-3">Unlock achievements</p>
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
          <section id="stations" className="py-20 cyber-gradient">
            <div className="container mx-auto px-4">
              <div className="text-center mb-12">
                <h2 className="text-4xl font-display font-bold mb-4">
                  BOOK YOUR <span className="text-primary">STATION</span>
                </h2>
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
              <h2 className="text-4xl md:text-5xl font-display font-bold mb-6 text-white">
                READY TO LEVEL UP?
              </h2>
              <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
                Join the arena and start earning rewards today. Get 50 bonus coins on signup!
              </p>
              <Button asChild size="lg" className="neon-glow text-lg px-12 py-6 font-display">
                <Link to="/login">
                  GET STARTED FREE
                  <ChevronRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="py-8 border-t border-red-900/30 backdrop-blur-sm">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex items-center gap-2">
                <img src="/logo.png" alt="RAD ROOM" className="h-8 logo-glow" />
              </div>
              <div className="flex gap-6 text-sm text-muted-foreground">
                <Link to="/events" className="hover:text-primary transition-colors">Events</Link>
                <Link to="/rewards-preview" className="hover:text-primary transition-colors">Rewards</Link>
                <Link to="/login" className="hover:text-primary transition-colors">Login</Link>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Target className="w-3 h-3 text-red-500 flex-shrink-0" />
                <span>© {new Date().getFullYear()} RAD ROOM. All rights reserved.</span>
                <Target className="w-3 h-3 text-red-500 flex-shrink-0" />
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Landing;
