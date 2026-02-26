import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Gamepad2, ChevronRight, ChevronLeft, Zap, Trophy, ArrowRight, Rocket, X, Disc3, Coins, Coffee, Target } from "lucide-react";
import { LiveStatusBar } from "@/components/landing/LiveStatusBar";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { RewardsTeaser } from "@/components/landing/RewardsTeaser";
import { SocialProof } from "@/components/landing/SocialProof";
import { BookingWidget } from "@/components/landing/BookingWidget";
import { useState } from "react";
import { RadMark } from "@/components/branding/RadMark";

const Landing = () => {
  const [showAnnouncement, setShowAnnouncement] = useState(true);

  return (
    <div className="min-h-screen bg-white dark:bg-black relative overflow-hidden">
      {/* Announcement Bar */}
      {showAnnouncement && (
        <div className="bg-black border-b border-red-900/50 py-2 px-2 sm:py-3 sm:px-4 relative z-50">
          <div className="container mx-auto flex items-center justify-between gap-2">
            <a href="/" className="flex items-center gap-1 text-white/80 hover:text-white transition-colors flex-shrink-0" aria-label="Back to landing page">
              <ChevronLeft className="h-4 w-4" />
            </a>
            <div className="flex items-center gap-2 sm:gap-3 flex-1 justify-center text-center">
              <Disc3 className="h-4 w-4 sm:h-5 sm:w-5 text-white border border-current rounded-full p-0.5 animate-spin flex-shrink-0" style={{ animationDuration: '3s' }} />
              <div className="flex flex-col sm:flex-row items-center gap-0 sm:gap-2 min-w-0">
                <span className="text-xs sm:text-sm font-bold tracking-wider text-white whitespace-nowrap">
                  NO EVENTS
                </span>
                <span className="text-[10px] sm:text-xs text-white/80 font-medium whitespace-nowrap">
                  DJ NIGHTS SOON
                </span>
              </div>
              <Disc3 className="h-4 w-4 sm:h-5 sm:w-5 text-white border border-current rounded-full p-0.5 animate-spin flex-shrink-0" style={{ animationDuration: '3s', animationDirection: 'reverse' }} />
            </div>
            <button
              onClick={() => setShowAnnouncement(false)}
              className="ml-1 hover:bg-red-50 dark:hover:bg-red-950/50 rounded p-1 transition-colors flex-shrink-0"
              aria-label="Close announcement"
            >
              <X className="h-3 w-3 text-white" />
            </button>
          </div>
        </div>
      )}

      {/* Background effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 opacity-[0.08] dark:opacity-5" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0l25.98 15v30L30 60 4.02 45V15z' fill='none' stroke='%23dc2626' stroke-width='1'/%3E%3C/svg%3E")`,
          backgroundSize: '60px 60px'
        }} />
        <div className="absolute inset-0 opacity-[0.04] dark:hidden" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='90' height='90' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0l25.98 15v30L30 60 4.02 45V15z' fill='none' stroke='%23991b1b' stroke-width='0.8'/%3E%3C/svg%3E")`,
          backgroundSize: '90px 90px'
        }} />
        <div className="absolute top-[10%] left-[15%] text-black/10 dark:text-white/10 animate-float">
          <Gamepad2 className="w-8 h-8" style={{ animationDuration: '4s' }} />
        </div>
        <div className="absolute top-[25%] right-[20%] text-black/10 dark:text-white/10 animate-float" style={{ animationDelay: '1s' }}>
          <Gamepad2 className="w-6 h-6" style={{ animationDuration: '5s' }} />
        </div>
        <div className="absolute bottom-[30%] left-[25%] text-black/10 dark:text-white/10 animate-float" style={{ animationDelay: '2s' }}>
          <Gamepad2 className="w-7 h-7" style={{ animationDuration: '4.5s' }} />
        </div>
        <div className="absolute bottom-[15%] right-[30%] text-black/10 dark:text-white/10 animate-float" style={{ animationDelay: '0.5s' }}>
          <Gamepad2 className="w-5 h-5" style={{ animationDuration: '5.5s' }} />
        </div>
      </div>

      {/* Live Status Bar */}
      <LiveStatusBar />

      <div className="relative z-10">
        <main id="main-content">
          {/* Hero Section */}
          <section className="relative min-h-[90vh] flex items-center bg-gradient-to-b from-white via-red-50/30 to-white dark:hero-gradient dark:from-transparent dark:via-transparent dark:to-transparent">
            <div className="container mx-auto px-4 py-20">
              <div className="text-center max-w-4xl mx-auto w-full">
                {/* RAD ROOM Logo */}
                <div className="mb-6 animate-fade-in">
                  <RadMark className="h-9 w-9 md:h-10 md:w-10 mx-auto mb-3 text-black dark:text-white" />
                  <img
                    src="/logo.png"
                    alt="RAD ROOM"
                    className="h-8 md:h-8 mx-auto dark:logo-glow mt-2"
                  />
                </div>

                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-transparent border border-gray-300 dark:border-gray-600 mb-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
                  <Zap className="w-4 h-4 text-gray-700 dark:text-gray-200" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-200">Pre-Registration Open</span>
                </div>

                <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-8xl font-display font-black text-gray-900 dark:text-white tracking-tighter leading-tight mb-3 sm:mb-4 animate-fade-in" style={{ animationDelay: '0.15s' }}>
                  <span className="inline-block hover:scale-110 transition-transform duration-300">PLAY.</span>{' '}
                  <span className="inline-block hover:scale-110 transition-transform duration-300">EARN.</span>
                  <br />
                  <span className="text-red-600 dark:text-white inline-block hover:scale-105 transition-transform duration-300">
                    DOMINATE.
                  </span>
                </h1>

                <p className="text-sm sm:text-lg md:text-xl text-gray-500 dark:text-gray-400 mb-6 sm:mb-8 max-w-2xl mx-auto animate-fade-in font-medium px-4" style={{ animationDelay: '0.2s' }}>
                  Earn coins every minute. Redeem epic rewards. Level up.
                </p>

                {/* CTA Button */}
                <div className="animate-fade-in" style={{ animationDelay: '0.3s' }}>
                  <Button
                    asChild
                    size="lg"
                    className="bg-gradient-to-r from-black via-red-800 to-red-600 hover:from-black hover:via-red-700 hover:to-red-500 text-white font-display font-bold text-base sm:text-lg px-8 sm:px-10 py-4 sm:py-5 h-auto rounded-xl sm:rounded-2xl shadow-xl shadow-red-900/50 hover:shadow-red-700/60 transform hover:scale-105 transition-all duration-300 border-2 border-red-700/50 hover:border-red-500/70 w-full sm:w-auto max-w-xs mx-auto"
                  >
                    <Link to="/login">
                      <Rocket className="w-4 h-4 sm:w-5 sm:h-5 mr-2 sm:mr-3 animate-bounce" />
                      ENTER THE ARENA
                      <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 ml-2 sm:ml-3" />
                    </Link>
                  </Button>
                </div>

                <p className="text-xs sm:text-sm text-gray-400 mt-3 sm:mt-4 animate-fade-in px-4" style={{ animationDelay: '0.35s' }}>
                  🎮 Get <span className="text-red-500 font-bold">50 bonus coins</span> on signup
                </p>
              </div>

              {/* Feature cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mt-12 sm:mt-20 w-full max-w-5xl mx-auto px-4 animate-fade-in" style={{ animationDelay: '0.5s' }}>
                <div className="bg-transparent border-2 border-red-700/50 shadow-[0_0_12px_rgba(220,38,38,0.35)] hover:shadow-[0_0_22px_rgba(220,38,38,0.6)] rounded-xl sm:rounded-2xl text-center p-4 sm:p-6 hover:scale-105 transition-all duration-300 group hover:border-red-500 cursor-pointer dark:bg-black dark:border-red-600 dark:hover:border-red-400">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-transparent border border-gray-400 dark:border-gray-500 shadow-none flex items-center justify-center mx-auto mb-3 sm:mb-4 group-hover:scale-110 transition-transform duration-300">
                    <Coins className="w-6 h-6 sm:w-8 sm:h-8 text-gray-800 dark:text-gray-200 group-hover:animate-spin" style={{ animationDuration: '2s' }} />
                  </div>
                  <h3 className="font-display font-bold text-gray-900 dark:text-white mb-2 text-base sm:text-lg">EARN COINS</h3>
                  <p className="text-xs sm:text-sm text-gray-700 dark:text-white/80 mb-2 sm:mb-3">10 coins per minute played</p>
                </div>

                <div className="bg-transparent border-2 border-red-700/50 shadow-[0_0_12px_rgba(220,38,38,0.35)] hover:shadow-[0_0_22px_rgba(220,38,38,0.6)] rounded-xl sm:rounded-2xl text-center p-4 sm:p-6 hover:scale-105 transition-all duration-300 group hover:border-red-500 cursor-pointer dark:bg-black dark:border-red-600 dark:hover:border-red-400">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-transparent border border-gray-400 dark:border-gray-500 shadow-none flex items-center justify-center mx-auto mb-3 sm:mb-4 group-hover:scale-110 transition-transform duration-300">
                    <Coffee className="w-6 h-6 sm:w-8 sm:h-8 text-gray-800 dark:text-gray-200 group-hover:rotate-12 transition-transform duration-300" />
                  </div>
                  <h3 className="font-display font-bold text-gray-900 dark:text-white mb-2 text-base sm:text-lg">REDEEM REWARDS</h3>
                  <p className="text-xs sm:text-sm text-gray-700 dark:text-white/80 mb-2 sm:mb-3">Coffee, snacks & more</p>
                </div>

                <div className="bg-transparent border-2 border-red-700/50 shadow-[0_0_12px_rgba(220,38,38,0.35)] hover:shadow-[0_0_22px_rgba(220,38,38,0.6)] rounded-xl sm:rounded-2xl text-center p-4 sm:p-6 hover:scale-105 transition-all duration-300 group hover:border-red-500 cursor-pointer dark:bg-black dark:border-red-600 dark:hover:border-red-400">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-transparent border border-gray-400 dark:border-gray-500 shadow-none flex items-center justify-center mx-auto mb-3 sm:mb-4 group-hover:scale-110 transition-transform duration-300">
                    <Trophy className="w-6 h-6 sm:w-8 sm:h-8 text-gray-800 dark:text-gray-200 group-hover:animate-bounce" />
                  </div>
                  <h3 className="font-display font-bold text-gray-900 dark:text-white mb-2 text-base sm:text-lg">LEVEL UP</h3>
                  <p className="text-xs sm:text-sm text-gray-700 dark:text-white/80 mb-2 sm:mb-3">Unlock achievements</p>
                </div>
              </div>
            </div>

            {/* Scroll indicator */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
              <ChevronRight className="w-8 h-8 text-gray-700 dark:text-gray-200 rotate-90" />
            </div>
          </section>

          {/* How It Works */}
          <HowItWorks />

          {/* Rewards Teaser */}
          <RewardsTeaser />

          {/* Station Booking */}
          <section id="stations" className="py-20 bg-white dark:cyber-gradient">
            <div className="container mx-auto px-4">
              <div className="text-center mb-12">
                <h2 className="text-4xl font-display font-bold mb-4 text-gray-900 dark:text-foreground">
                  BOOK YOUR SESSION
                </h2>
                <p className="text-gray-700 dark:text-muted-foreground max-w-2xl mx-auto">
                  Reserve your spot and start earning coins from the moment you arrive
                </p>
              </div>
              <BookingWidget />
            </div>
          </section>

          {/* Social Proof */}
          <SocialProof />

          {/* Footer CTA */}
          <section className="py-20 bg-gradient-to-b from-white to-red-50 dark:hero-gradient">
            <div className="container mx-auto px-4 text-center">
              <h2 className="text-4xl md:text-5xl font-display font-bold mb-6 text-gray-900 dark:text-white">
                READY TO LEVEL UP?
              </h2>
              <p className="text-xl text-gray-500 dark:text-muted-foreground mb-8 max-w-2xl mx-auto">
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
        <footer className="py-8 border-t border-gray-200 dark:border-red-900/30 bg-white dark:bg-transparent">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex items-center gap-2">
                <img src="/logo.png" alt="RAD ROOM" className="h-8 dark:logo-glow" />
              </div>
              <div className="flex gap-6 text-sm text-gray-500 dark:text-muted-foreground">
                <Link to="/events" className="hover:text-red-500 dark:hover:text-primary transition-colors">Events</Link>
                <Link to="/rewards-preview" className="hover:text-red-500 dark:hover:text-primary transition-colors">Rewards</Link>
                <Link to="/login" className="hover:text-red-500 dark:hover:text-primary transition-colors">Login</Link>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-400 dark:text-muted-foreground">
                <Target className="w-3 h-3 text-gray-700 dark:text-gray-200 flex-shrink-0" />
                <span>© {new Date().getFullYear()} RAD ROOM. All rights reserved.</span>
                <Target className="w-3 h-3 text-gray-700 dark:text-gray-200 flex-shrink-0" />
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Landing;
