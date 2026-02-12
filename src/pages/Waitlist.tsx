import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { 
  Trophy, 
  Users, 
  ArrowLeft,
  Crown,
  Medal,
  Award,
  Clock,
  Share2,
  TrendingUp
} from "lucide-react";

interface WaitlistEntry {
  position: number;
  referral_count: number;
  bonus_coins: number;
  name: string;
  referral_code: string;
}

interface TopReferrer {
  position: number;
  name: string;
  referral_count: number;
  is_vip?: boolean;
}

export default function Waitlist() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [userEntry, setUserEntry] = useState<WaitlistEntry | null>(null);
  const [topReferrers, setTopReferrers] = useState<TopReferrer[]>([]);
  const [totalRegistrations, setTotalRegistrations] = useState(0);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    // Check if user is registered
    const savedReg = localStorage.getItem('rad_room_pre_registration');
    if (savedReg) {
      const data = JSON.parse(savedReg);
      setUserEntry(data);
    }

    loadStats();
    loadTopReferrers();
    loadLaunchDate();
  }, []);

  const loadStats = async () => {
    const { count } = await supabase
      .from('pre_registrations')
      .select('*', { count: 'exact', head: true });
    
    setTotalRegistrations(count || 0);
  };

  const loadTopReferrers = async () => {
    const { data } = await supabase
      .from('pre_registrations')
      .select('position, name, referral_count')
      .order('referral_count', { ascending: false })
      .limit(10);
    
    if (data) {
      setTopReferrers(data.map((entry, index) => ({
        ...entry,
        position: index + 1,
        is_vip: index < 10
      })));
    }
  };

  const loadLaunchDate = async () => {
    const { data } = await supabase
      .from('launch_config')
      .select('value')
      .eq('key', 'launch_date')
      .single();
    
    if (data?.value) {
      const launchDate = new Date(data.value);
      
      const timer = setInterval(() => {
        const now = new Date();
        const diff = launchDate.getTime() - now.getTime();
        
        if (diff <= 0) {
          clearInterval(timer);
          setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
          return;
        }
        
        setTimeLeft({
          days: Math.floor(diff / (1000 * 60 * 60 * 24)),
          hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((diff % (1000 * 60)) / 1000)
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  };

  const getRankIcon = (position: number) => {
    if (position === 1) return <Crown className="w-5 h-5 text-yellow-400" />;
    if (position === 2) return <Medal className="w-5 h-5 text-gray-400" />;
    if (position === 3) return <Medal className="w-5 h-5 text-orange-400" />;
    return <span className="w-5 h-5 flex items-center justify-center font-bold text-muted-foreground">{position}</span>;
  };

  const getRankStyle = (position: number) => {
    if (position === 1) return "bg-yellow-500/10 border-yellow-500/30";
    if (position === 2) return "bg-gray-400/10 border-gray-400/30";
    if (position === 3) return "bg-orange-400/10 border-orange-400/30";
    return "bg-secondary/30";
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 backdrop-blur-lg sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/pre-register" className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-5 h-5" />
            Back
          </Link>
          <Link to="/" className="flex items-center gap-2">
            <img src="/logo.png" alt="RAD ROOM" className="h-8 logo-glow" />
          </Link>
          <Badge variant="outline" className="border-primary/50 text-primary">
            <Clock className="w-3 h-3 mr-1" />
            Coming Soon
          </Badge>
        </div>
      </header>

      <main id="main-content">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Page Title */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-black mb-4">
              <span className="gradient-text">Leaderboard</span>
            </h1>
            <p className="text-muted-foreground text-lg">
              Compete for VIP status and bonus rewards
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left: User Stats */}
            <div className="lg:col-span-1 space-y-6">
              {userEntry ? (
                <Card className="glass-card border-primary/30">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Trophy className="w-5 h-5 text-primary" />
                      Your Position
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="text-center">
                      <div className="text-6xl font-black text-primary mb-2">
                        #{userEntry.position}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        out of {totalRegistrations} gamers
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-accent">{userEntry.bonus_coins}</div>
                        <div className="text-xs text-muted-foreground">Coins</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-primary">{userEntry.referral_count}</div>
                        <div className="text-xs text-muted-foreground">Referrals</div>
                      </div>
                    </div>

                    <div className="pt-4">
                      <p className="text-xs text-muted-foreground text-center mb-3">
                        Share your code to move up the waitlist
                      </p>
                      <Button 
                        className="w-full" 
                        variant="outline"
                        onClick={() => {
                          navigator.clipboard.writeText(`https://rad-room-planner.vercel.app/pre-register?ref=${userEntry.referral_code}`);
                          toast({ title: "Copied!", description: "Referral link copied" });
                        }}
                      >
                        <Share2 className="w-4 h-4 mr-2" />
                        Copy Link
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card className="glass-card border-border">
                  <CardContent className="p-6 text-center">
                    <p className="text-muted-foreground mb-4">
                      Not registered yet? Join the waitlist!
                    </p>
                    <Button className="w-full neon-glow" onClick={() => navigate('/pre-register')}>
                      Pre-Register Now
                    </Button>
                  </CardContent>
                </Card>
              )}

              {/* Countdown */}
              <Card className="glass-card border-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Clock className="w-5 h-5 text-primary" />
                    Launch Countdown
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-4 gap-2">
                    <div className="bg-secondary/30 rounded-lg p-2 text-center">
                      <div className="text-xl font-bold">{timeLeft.days}</div>
                      <div className="text-xs text-muted-foreground">Days</div>
                    </div>
                    <div className="bg-secondary/30 rounded-lg p-2 text-center">
                      <div className="text-xl font-bold">{timeLeft.hours}</div>
                      <div className="text-xs text-muted-foreground">Hrs</div>
                    </div>
                    <div className="bg-secondary/30 rounded-lg p-2 text-center">
                      <div className="text-xl font-bold">{timeLeft.minutes}</div>
                      <div className="text-xs text-muted-foreground">Min</div>
                    </div>
                    <div className="bg-secondary/30 rounded-lg p-2 text-center">
                      <div className="text-xl font-bold">{timeLeft.seconds}</div>
                      <div className="text-xs text-muted-foreground">Sec</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* VIP Info */}
              <Card className="glass-card border-accent/30">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Award className="w-5 h-5 text-accent" />
                    VIP Benefits
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-2">
                    <Crown className="w-4 h-4 text-yellow-400 mt-1 shrink-0" />
                    <span className="text-sm">Lifetime VIP status</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <TrendingUp className="w-4 h-4 text-green-400 mt-1 shrink-0" />
                    <span className="text-sm">2x coin multiplier forever</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Users className="w-4 h-4 text-primary mt-1 shrink-0" />
                    <span className="text-sm">Priority access to stations</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Award className="w-4 h-4 text-accent mt-1 shrink-0" />
                    <span className="text-sm">500 bonus coins on launch</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right: Leaderboard */}
            <div className="lg:col-span-2">
              <Card className="glass-card border-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-primary" />
                    Top Referrers
                    <Badge variant="outline" className="ml-auto border-accent/50 text-accent">
                      <Users className="w-3 h-3 mr-1" />
                      {totalRegistrations} Total
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {topReferrers.map((referrer, index) => (
                      <div
                        key={referrer.position}
                        className={cn(
                          "flex items-center gap-4 p-3 rounded-xl border transition-all",
                          getRankStyle(referrer.position),
                          userEntry?.position === referrer.position && "ring-2 ring-primary"
                        )}
                      >
                        <div className="flex items-center justify-center w-10">
                          {getRankIcon(referrer.position)}
                        </div>
                        
                        <div className="flex-1">
                          <div className="font-semibold flex items-center gap-2">
                            {referrer.name}
                            {referrer.is_vip && (
                              <Badge variant="outline" className="border-accent/50 text-accent text-xs">
                                VIP
                              </Badge>
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {referrer.referral_count} referrals
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="font-bold text-primary">
                            {referrer.referral_count * 100} coins
                          </div>
                          <div className="text-xs text-muted-foreground">
                            earned
                          </div>
                        </div>
                      </div>
                    ))}

                    {topReferrers.length === 0 && (
                      <div className="text-center py-12 text-muted-foreground">
                        <Trophy className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>Leaderboard loading...</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
      </main>
    </div>
  );
}

// Utility function
function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
