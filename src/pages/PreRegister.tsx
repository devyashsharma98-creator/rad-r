import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { 
  Gamepad2, 
  Gift, 
  Trophy, 
  Users, 
  Zap, 
  Share2, 
  Clock,
  ChevronRight,
  CheckCircle2,
  Copy,
  Smartphone,
  Mail,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SplineScene } from "@/components/landing/SplineScene";

// Types
interface PreRegistrationData {
  id: string;
  email: string;
  name: string;
  referral_code: string;
  position: number;
  bonus_coins: number;
  referral_count: number;
}

interface LaunchConfig {
  launch_date: string;
  pre_launch_mode: boolean;
}

export default function PreRegister() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const referralCodeFromUrl = searchParams.get("ref");

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    referralCode: referralCodeFromUrl || ""
  });
  
  // UI state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registration, setRegistration] = useState<PreRegistrationData | null>(null);
  const [launchConfig, setLaunchConfig] = useState<LaunchConfig | null>(null);
  const [totalRegistrations, setTotalRegistrations] = useState(0);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  // Load launch config and stats
  useEffect(() => {
    loadLaunchConfig();
    loadStats();
    
    // Check if user already registered (from localStorage)
    const savedReg = localStorage.getItem('rad_room_pre_registration');
    if (savedReg) {
      try {
        const parsed = JSON.parse(savedReg) as Partial<PreRegistrationData>;
        if (parsed?.id && parsed.email && parsed.name && parsed.referral_code) {
          setRegistration({
            id: String(parsed.id),
            email: String(parsed.email),
            name: String(parsed.name),
            referral_code: String(parsed.referral_code),
            position: Number(parsed.position ?? 0),
            bonus_coins: Number(parsed.bonus_coins ?? 0),
            referral_count: Number(parsed.referral_count ?? 0),
          });
        }
      } catch {
        // Ignore invalid/stale localStorage data
      }
    }
  }, []);

  // Countdown timer
  useEffect(() => {
    if (!launchConfig?.launch_date) return;

    const launchDate = new Date(launchConfig.launch_date);
    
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
  }, [launchConfig]);

  const loadLaunchConfig = async () => {
    const { data } = await supabase
      .from('launch_config')
      .select('key, value')
      .in('key', ['launch_date', 'pre_launch_mode']);
    
    if (data) {
      const configMap = data.reduce<Record<string, string>>((acc, item) => {
        acc[item.key] = item.value;
        return acc;
      }, {});

      const preLaunchRaw = configMap.pre_launch_mode ?? "false";
      const preLaunch = preLaunchRaw === "true" || preLaunchRaw === "1";

      setLaunchConfig({
        launch_date: configMap.launch_date ?? "",
        pre_launch_mode: preLaunch,
      });
    }
  };

  const loadStats = async () => {
    const { count } = await supabase
      .from('pre_registrations')
      .select('*', { count: 'exact', head: true });
    
    setTotalRegistrations(count || 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    // Show immediate feedback
    toast({
      title: "Creating your account...",
      description: "Please wait a moment",
    });
    
    setIsSubmitting(true);

    try {
      // Check if email already exists - use maybeSingle() instead of single() to avoid errors
      const { data: existing, error: checkError } = await supabase
        .from('pre_registrations')
        .select('id, email')
        .eq('email', formData.email)
        .maybeSingle();

      if (checkError) {
        console.error('Check error:', checkError);
      }

      if (existing) {
        toast({
          title: "Already Registered",
          description: "This email is already pre-registered! Redirecting to your dashboard...",
          variant: "destructive"
        });
        
        // Load existing registration
        const { data: existingData } = await supabase
          .from('pre_registrations')
          .select('*')
          .eq('email', formData.email)
          .single();
          
        if (existingData) {
          const normalized: PreRegistrationData = {
            id: existingData.id,
            email: existingData.email,
            name: existingData.name,
            referral_code: existingData.referral_code,
            position: existingData.position,
            bonus_coins: existingData.bonus_coins ?? 0,
            referral_count: existingData.referral_count ?? 0,
          };

          localStorage.setItem('rad_room_pre_registration', JSON.stringify(normalized));
          setRegistration(normalized);
        }
        
        setIsSubmitting(false);
        return;
      }

      // Create pre-registration with minimal data
      const { data, error } = await supabase
        .from('pre_registrations')
        .insert({
          name: formData.name,
          email: formData.email,
          phone: formData.phone || null,
          referred_by: formData.referralCode || null,
          status: 'registered',
          position: 0,
          referral_code: ''
        })
        .select('id, email, name, referral_code, position, bonus_coins, referral_count')
        .single();

      if (error) {
        console.error('Insert error:', error);
        throw error;
      }

      if (!data) {
        throw new Error("Registration insert returned no data");
      }

      const normalized: PreRegistrationData = {
        id: data.id,
        email: data.email,
        name: data.name,
        referral_code: data.referral_code,
        position: data.position,
        bonus_coins: data.bonus_coins ?? 0,
        referral_count: data.referral_count ?? 0,
      };

      // Save to localStorage immediately
      localStorage.setItem('rad_room_pre_registration', JSON.stringify(normalized));
      
      // Update UI immediately (don't wait for stats)
      setRegistration(normalized);

      toast({
        title: "🎉 Welcome to RAD ROOM!",
        description: `You're #${normalized.position} on the waitlist!`,
      });

      // Update stats in background (non-blocking)
      loadStats().catch(console.error);

    } catch (error) {
      console.error('Registration error:', error);
      toast({
        title: "Registration Failed",
        description: "Something went wrong. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyReferralLink = () => {
    if (!registration) return;
    
    const link = `https://rad-room-planner.vercel.app/pre-register?ref=${registration.referral_code}`;
    navigator.clipboard.writeText(link);
    
    toast({
      title: "Copied!",
      description: "Referral link copied to clipboard"
    });
  };

  const shareReferral = async (platform: string) => {
    if (!registration) return;
    
    const link = `https://rad-room-planner.vercel.app/pre-register?ref=${registration.referral_code}`;
    const text = `I'm #${registration.position} on the RAD ROOM waitlist! Pre-register now for 100 bonus coins! 🎮`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Join RAD ROOM Gaming Cafe',
          text: text,
          url: link
        });
      } else {
        // Fallback
        window.open(`https://wa.me/?text=${encodeURIComponent(text + ' ' + link)}`, '_blank');
      }

      // Track share
      await supabase.from('social_shares').insert({
        user_id: registration.id,
        platform: platform,
        shared_url: link,
        referrer_code: registration.referral_code
      });

    } catch (error) {
      console.error('Share error:', error);
    }
  };

  // Success view after registration
  if (registration) {
    return (
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="border-b border-border/50 backdrop-blur-lg sticky top-0 z-50">
          <div className="container mx-auto px-4 h-16 flex items-center justify-between">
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
          <div className="max-w-2xl mx-auto">
            {/* Success Card */}
            <Card className="glass-card border-border mb-8">
              <CardContent className="p-8 text-center">
                <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="w-10 h-10 text-primary" />
                </div>
                
                <h1 className="text-3xl font-bold mb-2">You're In! 🎉</h1>
                <p className="text-muted-foreground mb-6">
                  Welcome to the RAD ROOM family
                </p>

                {/* Position Display */}
                <div className="bg-secondary/30 rounded-2xl p-6 mb-6">
                  <div className="text-6xl font-black text-primary mb-2">
                    #{registration.position}
                  </div>
                  <p className="text-muted-foreground">Your position on the waitlist</p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="bg-secondary/30 rounded-xl p-4">
                    <div className="text-2xl font-bold text-accent">{registration.bonus_coins}</div>
                    <div className="text-xs text-muted-foreground">Bonus Coins</div>
                  </div>
                  <div className="bg-secondary/30 rounded-xl p-4">
                    <div className="text-2xl font-bold text-primary">{registration.referral_count}</div>
                    <div className="text-xs text-muted-foreground">Referrals</div>
                  </div>
                  <div className="bg-secondary/30 rounded-xl p-4">
                    <div className="text-2xl font-bold text-green-400">{totalRegistrations}</div>
                    <div className="text-xs text-muted-foreground">Total Gamers</div>
                  </div>
                </div>

                {/* Countdown */}
                <div className="mb-6">
                  <p className="text-sm text-muted-foreground mb-3">Launching In:</p>
                  <div className="grid grid-cols-4 gap-2">
                    <div className="bg-secondary/50 rounded-lg p-3">
                      <div className="text-2xl font-bold">{timeLeft.days}</div>
                      <div className="text-xs text-muted-foreground">Days</div>
                    </div>
                    <div className="bg-secondary/50 rounded-lg p-3">
                      <div className="text-2xl font-bold">{timeLeft.hours}</div>
                      <div className="text-xs text-muted-foreground">Hours</div>
                    </div>
                    <div className="bg-secondary/50 rounded-lg p-3">
                      <div className="text-2xl font-bold">{timeLeft.minutes}</div>
                      <div className="text-xs text-muted-foreground">Mins</div>
                    </div>
                    <div className="bg-secondary/50 rounded-lg p-3">
                      <div className="text-2xl font-bold">{timeLeft.seconds}</div>
                      <div className="text-xs text-muted-foreground">Secs</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Referral Section */}
            <Card className="glass-card border-border mb-8">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Share2 className="w-5 h-5 text-primary" />
                  Invite Friends & Move Up!
                </CardTitle>
                <CardDescription>
                  Share your referral link to earn 100 coins per friend and improve your waitlist position
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Referral Link */}
                <div className="flex gap-2">
                  <Input
                    value={`https://rad-room-planner.vercel.app/pre-register?ref=${registration.referral_code}`}
                    readOnly
                    className="bg-secondary/30 font-mono text-sm"
                  />
                  <Button onClick={copyReferralLink} variant="outline" size="icon" aria-label="Copy referral link">
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>

                {/* Share Buttons */}
                <div className="grid grid-cols-2 gap-2">
                  <Button 
                    onClick={() => shareReferral('whatsapp')}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <Smartphone className="w-4 h-4 mr-2" />
                    WhatsApp
                  </Button>
                  <Button 
                    onClick={() => shareReferral('copy')}
                    variant="outline"
                  >
                    <Share2 className="w-4 h-4 mr-2" />
                    Share Link
                  </Button>
                </div>

                {/* Progress to VIP */}
                <div className="pt-4 border-t border-border">
                  <div className="flex justify-between text-sm mb-2">
                    <span>Progress to VIP Status</span>
                    <span className="text-primary">{registration.referral_count}/5 referrals</span>
                  </div>
                  <Progress value={(registration.referral_count / 5) * 100} className="h-2" />
                  <p className="text-xs text-muted-foreground mt-2">
                    Top 10 referrers get VIP lifetime access + 500 bonus coins!
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* CTA */}
            <div className="flex gap-4">
              <Button asChild className="flex-1 neon-glow">
                <Link to="/waitlist">
                  <Trophy className="w-4 h-4 mr-2" />
                  View Waitlist
                </Link>
              </Button>
              <Button asChild variant="outline" className="flex-1">
                <Link to="/challenges">
                  <Zap className="w-4 h-4 mr-2" />
                  Earn More Coins
                </Link>
              </Button>
            </div>
          </div>
        </div>
        </main>
      </div>
    );
  }

  // Registration form view
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 backdrop-blur-lg sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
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
        <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
          {/* Left: Info */}
          <div className="space-y-8">
            <div className="space-y-4">
              <Badge className="bg-primary/20 text-primary border-primary/30">
                🎮 Pre-Registration Open
              </Badge>
              <h1 className="text-5xl md:text-6xl font-black leading-tight">
                Be the First to
                <span className="gradient-text block">PLAY.</span>
              </h1>
              <p className="text-xl text-muted-foreground">
                Pre-register now and get 100 bonus coins + early access when we launch!
              </p>
            </div>

            {/* Benefits */}
            <div className="grid grid-cols-2 gap-4">
              <Card className="glass-card border-border">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                    <Gift className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div className="font-bold">100 Coins</div>
                    <div className="text-xs text-muted-foreground">Free on signup</div>
                  </div>
                </CardContent>
              </Card>
              <Card className="glass-card border-border">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center">
                    <Trophy className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <div className="font-bold">VIP Status</div>
                    <div className="text-xs text-muted-foreground">Top 100 get VIP</div>
                  </div>
                </CardContent>
              </Card>
              <Card className="glass-card border-border">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                    <Users className="w-5 h-5 text-green-400" />
                  </div>
                  <div>
                    <div className="font-bold">Refer & Earn</div>
                    <div className="text-xs text-muted-foreground">100 coins/friend</div>
                  </div>
                </CardContent>
              </Card>
              <Card className="glass-card border-border">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-orange-500/20 flex items-center justify-center">
                    <Zap className="w-5 h-5 text-orange-400" />
                  </div>
                  <div>
                    <div className="font-bold">Early Access</div>
                    <div className="text-xs text-muted-foreground">Play before others</div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Live Stats */}
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span>{totalRegistrations} gamers registered</span>
              </div>
              <div className="h-4 w-px bg-border" />
              <div>Limited spots available</div>
            </div>
          </div>

          {/* Right: Form */}
          <div className="relative">
            <Card className="glass-card border-border relative z-10">
              <CardHeader>
                <CardTitle className="text-2xl">Pre-Register Now</CardTitle>
                <CardDescription>
                  Join the waitlist and secure your bonus coins
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="full-name" className="text-sm font-medium">
                      Full Name <span aria-label="required" className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="full-name"
                      placeholder="Enter your name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="bg-secondary/30"
                      required
                      aria-required="true"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-medium">
                      Email Address <span aria-label="required" className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="bg-secondary/30"
                      required
                      aria-required="true"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-sm font-medium">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="bg-secondary/30"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="referral-code" className="text-sm font-medium">Referral Code (Optional)</Label>
                    <Input
                      id="referral-code"
                      placeholder="RAD-XXXXXX"
                      value={formData.referralCode}
                      onChange={(e) => setFormData({ ...formData, referralCode: e.target.value })}
                      className="bg-secondary/30 font-mono uppercase"
                    />
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full neon-glow text-lg py-6"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Registering...
                      </>
                    ) : (
                      <>
                        <Gamepad2 className="w-5 h-5 mr-2" />
                        Get Early Access
                      </>
                    )}
                  </Button>

                  <p className="text-xs text-muted-foreground text-center">
                    By registering, you agree to receive updates about RAD ROOM. 
                    Unsubscribe anytime.
                  </p>
                </form>
              </CardContent>
            </Card>

            {/* Decorative */}
            <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 to-accent/20 rounded-3xl blur-3xl -z-10 opacity-50" />
          </div>
        </div>
      </div>
      </main>

      {/* Countdown Footer */}
      <div className="border-t border-border/50 mt-12">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-center gap-6">
            <span className="text-muted-foreground">Launching In:</span>
            <div className="flex gap-4">
              <div className="text-center">
                <div className="text-3xl font-bold">{timeLeft.days}</div>
                <div className="text-xs text-muted-foreground">Days</div>
              </div>
              <div className="text-3xl font-bold text-muted-foreground">:</div>
              <div className="text-center">
                <div className="text-3xl font-bold">{timeLeft.hours}</div>
                <div className="text-xs text-muted-foreground">Hours</div>
              </div>
              <div className="text-3xl font-bold text-muted-foreground">:</div>
              <div className="text-center">
                <div className="text-3xl font-bold">{timeLeft.minutes}</div>
                <div className="text-xs text-muted-foreground">Mins</div>
              </div>
              <div className="text-3xl font-bold text-muted-foreground">:</div>
              <div className="text-center">
                <div className="text-3xl font-bold">{timeLeft.seconds}</div>
                <div className="text-xs text-muted-foreground">Secs</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
