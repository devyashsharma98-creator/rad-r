import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  CheckCircle2,
  Clock,
  Copy,
  Gamepad2,
  Gift,
  Loader2,
  Share2,
  Smartphone,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { buildPublicUrl } from "@/lib/public-url";
import { cn } from "@/lib/utils";
import {
  createPreRegistration,
  findPreRegistrationByEmail,
  getLaunchSettings,
  getPreRegistrationCount,
  recordSocialShare,
} from "@/services";

interface PreRegistrationData {
  $id: string;
  id?: string;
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
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const referralCodeFromUrl = searchParams.get("ref");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    referralCode: referralCodeFromUrl || "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registration, setRegistration] = useState<PreRegistrationData | null>(null);
  const [launchConfig, setLaunchConfig] = useState<LaunchConfig | null>(null);
  const [totalRegistrations, setTotalRegistrations] = useState(0);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    void loadLaunchData();

    const savedRegistration = localStorage.getItem("rad_room_pre_registration");
    if (savedRegistration) {
      const parsed = JSON.parse(savedRegistration) as PreRegistrationData;
      setRegistration({
        ...parsed,
        $id: parsed.$id || parsed.id || "",
      });
    }
  }, []);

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
        seconds: Math.floor((diff % (1000 * 60)) / 1000),
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [launchConfig]);

  const loadLaunchData = async () => {
    const [settings, count] = await Promise.all([getLaunchSettings(), getPreRegistrationCount()]);
    setLaunchConfig({
      launch_date: settings.launch_date || "",
      pre_launch_mode: settings.pre_launch_mode === "true" || settings.pre_launch_mode === "1",
    });
    setTotalRegistrations(count);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!formData.name || !formData.email) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Creating your account...",
      description: "Please wait a moment.",
    });

    setIsSubmitting(true);
    try {
      const existing = await findPreRegistrationByEmail(formData.email);
      if (existing) {
        const normalized: PreRegistrationData = {
          $id: existing.$id,
          email: existing.email,
          name: existing.name,
          referral_code: existing.referral_code,
          position: existing.position,
          bonus_coins: existing.bonus_coins ?? 0,
          referral_count: existing.referral_count ?? 0,
        };
        localStorage.setItem("rad_room_pre_registration", JSON.stringify(normalized));
        setRegistration(normalized);
        setIsSubmitting(false);
        toast({
          title: "Already registered",
          description: "This email is already on the waitlist.",
        });
        return;
      }

      const created = await createPreRegistration({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        referralCode: formData.referralCode,
        source: "pre-register",
      });

      const normalized: PreRegistrationData = {
        $id: created.$id,
        email: created.email,
        name: created.name,
        referral_code: created.referral_code,
        position: created.position,
        bonus_coins: created.bonus_coins ?? 0,
        referral_count: created.referral_count ?? 0,
      };

      localStorage.setItem("rad_room_pre_registration", JSON.stringify(normalized));
      setRegistration(normalized);
      await loadLaunchData();

      toast({
        title: "Welcome to RAD ROOM!",
        description: `You're #${normalized.position} on the waitlist.`,
      });
    } catch (error) {
      console.error("Registration error:", error);
      toast({
        title: "Registration failed",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const referralLink = useMemo(() => {
    if (!registration) return "";
    return buildPublicUrl(`/pre-register?ref=${registration.referral_code}`);
  }, [registration]);

  const copyReferralLink = async () => {
    if (!referralLink) return;
    await navigator.clipboard.writeText(referralLink);
    toast({
      title: "Copied!",
      description: "Referral link copied to clipboard.",
    });
  };

  const shareReferral = async (platform: string) => {
    if (!registration || !referralLink) return;

    const text = `I'm #${registration.position} on the RAD ROOM waitlist! Pre-register now for 100 bonus coins!`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: "Join RAD ROOM Gaming Cafe",
          text,
          url: referralLink,
        });
      } else {
        window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${referralLink}`)}`, "_blank");
      }

      await recordSocialShare({
        userId: registration.$id,
        platform,
        sharedUrl: referralLink,
        referrerCode: registration.referral_code,
      });
    } catch (error) {
      console.error("Share error:", error);
    }
  };

  if (registration) {
    return (
      <div className="min-h-screen bg-background">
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
              <Card className="glass-card border-border mb-8">
                <CardContent className="p-8 text-center">
                  <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 className="w-10 h-10 text-primary" />
                  </div>

                  <h1 className="text-3xl font-bold mb-2">You're In!</h1>
                  <p className="text-muted-foreground mb-6">Welcome to the RAD ROOM family.</p>

                  <div className="bg-red-950/30 rounded-2xl p-6 mb-6">
                    <div className="text-6xl font-black text-primary mb-2">#{registration.position}</div>
                    <p className="text-muted-foreground">Your position on the waitlist</p>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="bg-red-950/30 rounded-xl p-4">
                      <div className="text-2xl font-bold text-accent">{registration.bonus_coins}</div>
                      <div className="text-xs text-muted-foreground">Bonus Coins</div>
                    </div>
                    <div className="bg-red-950/30 rounded-xl p-4">
                      <div className="text-2xl font-bold text-primary">{registration.referral_count}</div>
                      <div className="text-xs text-muted-foreground">Referrals</div>
                    </div>
                    <div className="bg-red-950/30 rounded-xl p-4">
                      <div className="text-2xl font-bold text-green-400">{totalRegistrations}</div>
                      <div className="text-xs text-muted-foreground">Total Gamers</div>
                    </div>
                  </div>

                  <div className="mb-6">
                    <p className="text-sm text-muted-foreground mb-3">Launching In:</p>
                    <div className="grid grid-cols-4 gap-2">
                      {[
                        { label: "Days", value: timeLeft.days },
                        { label: "Hours", value: timeLeft.hours },
                        { label: "Mins", value: timeLeft.minutes },
                        { label: "Secs", value: timeLeft.seconds },
                      ].map((item) => (
                        <div key={item.label} className="bg-red-950/50 rounded-lg p-3">
                          <div className="text-2xl font-bold">{item.value}</div>
                          <div className="text-xs text-muted-foreground">{item.label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card border-border mb-8">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Share2 className="w-5 h-5 text-primary" />
                    Invite Friends & Move Up!
                  </CardTitle>
                  <CardDescription>
                    Share your referral link to earn 100 coins per friend and improve your waitlist position.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-2">
                    <Input value={referralLink} readOnly className="bg-red-950/30 font-mono text-sm" />
                    <Button onClick={copyReferralLink} variant="outline" size="icon" aria-label="Copy referral link">
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Button onClick={() => void shareReferral("whatsapp")} className="bg-green-600 hover:bg-green-700">
                      <Smartphone className="w-4 h-4 mr-2" />
                      WhatsApp
                    </Button>
                    <Button onClick={() => void shareReferral("copy")} variant="outline">
                      <Share2 className="w-4 h-4 mr-2" />
                      Share Link
                    </Button>
                  </div>

                  <div className="pt-4 border-t border-border">
                    <div className="flex justify-between text-sm mb-2">
                      <span>Progress to VIP Status</span>
                      <span className="text-primary">{registration.referral_count}/5 referrals</span>
                    </div>
                    <Progress value={(registration.referral_count / 5) * 100} className="h-2" />
                    <p className="text-xs text-muted-foreground mt-2">
                      Top referrers get VIP lifetime access plus bonus coins.
                    </p>
                  </div>
                </CardContent>
              </Card>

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

  return (
    <div className="min-h-screen bg-background">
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
            <div className="space-y-8">
              <div className="space-y-4">
                <Badge className="bg-primary/20 text-primary border-primary/30">Pre-Registration Open</Badge>
                <h1 className="text-5xl md:text-6xl font-black leading-tight">
                  Be the First to
                  <span className="gradient-text block">PLAY.</span>
                </h1>
                <p className="text-xl text-muted-foreground">
                  Pre-register now and get 100 bonus coins plus early access when we launch!
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: Gift, title: "100 Coins", copy: "Free on signup" },
                  { icon: Trophy, title: "VIP Status", copy: "Top 100 get VIP" },
                  { icon: Users, title: "Refer & Earn", copy: "100 coins/friend" },
                  { icon: Zap, title: "Early Access", copy: "Play before others" },
                ].map((item) => (
                  <Card key={item.title} className="glass-card border-border">
                    <CardContent className="p-4 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                        <item.icon className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <div className="font-bold">{item.title}</div>
                        <div className="text-xs text-muted-foreground">{item.copy}</div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <span>{totalRegistrations} gamers registered</span>
                </div>
                <div className="h-4 w-px bg-border" />
                <div>Limited spots available</div>
              </div>
            </div>

            <div className="relative">
              <Card className="glass-card border-border relative z-10">
                <CardHeader>
                  <CardTitle className="text-2xl">Pre-Register Now</CardTitle>
                  <CardDescription>Join the waitlist and secure your bonus coins.</CardDescription>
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
                        className="bg-red-950/30"
                        required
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
                        className="bg-red-950/30"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-sm font-medium">
                        Phone Number
                      </Label>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="+91 98765 43210"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="bg-red-950/30"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="referral-code" className="text-sm font-medium">
                        Referral Code (Optional)
                      </Label>
                      <Input
                        id="referral-code"
                        placeholder="RAD-XXXXXX"
                        value={formData.referralCode}
                        onChange={(e) => setFormData({ ...formData, referralCode: e.target.value })}
                        className={cn("bg-red-950/30 font-mono uppercase")}
                      />
                    </div>

                    <Button type="submit" className="w-full neon-glow text-lg py-6" disabled={isSubmitting}>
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
                    </p>
                  </form>
                </CardContent>
              </Card>

              <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 to-accent/20 rounded-3xl blur-3xl -z-10 opacity-50" />
            </div>
          </div>
        </div>
      </main>

      <div className="border-t border-border/50 mt-12">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-center gap-6">
            <span className="text-muted-foreground">Launching In:</span>
            <div className="flex gap-4">
              {[
                { label: "Days", value: timeLeft.days },
                { label: "Hours", value: timeLeft.hours },
                { label: "Mins", value: timeLeft.minutes },
                { label: "Secs", value: timeLeft.seconds },
              ].map((item) => (
                <div key={item.label} className="text-center">
                  <div className="text-3xl font-bold">{item.value}</div>
                  <div className="text-xs text-muted-foreground">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
