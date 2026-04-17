import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  Gamepad2,
  Instagram,
  Lock,
  Send,
  Share2,
  Sparkles,
  Target,
  Trophy,
  Twitter,
  Users,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { buildPublicUrl } from "@/lib/public-url";
import {
  listActivePreLaunchChallenges,
  listUserChallenges,
  upsertUserChallenge,
} from "@/services";
import type { PreLaunchChallenge, UserChallenge } from "@/integrations/appwrite/types";

interface StoredPreRegistration {
  $id?: string;
  id?: string;
  referral_code: string;
  bonus_coins?: number | null;
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export default function Challenges() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [challenges, setChallenges] = useState<PreLaunchChallenge[]>([]);
  const [userChallenges, setUserChallenges] = useState<Record<string, UserChallenge>>({});
  const [userEntry, setUserEntry] = useState<StoredPreRegistration | null>(null);

  useEffect(() => {
    const savedReg = localStorage.getItem("rad_room_pre_registration");
    if (savedReg) {
      setUserEntry(JSON.parse(savedReg) as StoredPreRegistration);
    }

    void loadChallenges();
  }, []);

  const userRegistrationId = userEntry?.$id || userEntry?.id || null;

  const loadChallenges = async () => {
    const challengeDocs = await listActivePreLaunchChallenges();
    setChallenges(challengeDocs);

    const savedReg = localStorage.getItem("rad_room_pre_registration");
    if (!savedReg) return;

    const parsed = JSON.parse(savedReg) as StoredPreRegistration;
    const registrationId = parsed.$id || parsed.id;
    if (!registrationId) return;

    const challengeProgress = await listUserChallenges(registrationId);
    const progressMap = challengeProgress.reduce<Record<string, UserChallenge>>((acc, challenge) => {
      acc[challenge.challenge_id] = challenge;
      return acc;
    }, {});

    setUserChallenges(progressMap);
  };

  const getIcon = (iconName: string | null) => {
    switch (iconName) {
      case "share":
        return <Share2 className="w-6 h-6" />;
      case "users":
        return <Users className="w-6 h-6" />;
      case "instagram":
        return <Instagram className="w-6 h-6" />;
      case "twitter":
        return <Twitter className="w-6 h-6" />;
      case "telegram":
        return <Send className="w-6 h-6" />;
      case "zap":
        return <Zap className="w-6 h-6" />;
      case "target":
        return <Target className="w-6 h-6" />;
      default:
        return <Trophy className="w-6 h-6" />;
    }
  };

  const getDifficultyColor = (difficulty: string | null) => {
    switch (difficulty) {
      case "easy":
        return "bg-green-500/20 text-green-400 border-green-500/30";
      case "medium":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
      case "hard":
        return "bg-orange-500/20 text-orange-400 border-orange-500/30";
      case "epic":
        return "bg-purple-500/20 text-purple-400 border-purple-500/30";
      default:
        return "bg-red-950";
    }
  };

  const handleChallengeAction = async (challenge: PreLaunchChallenge) => {
    if (!userRegistrationId || !userEntry) {
      toast({
        title: "Login required",
        description: "Please pre-register first to complete challenges.",
        variant: "destructive",
      });
      navigate("/pre-register");
      return;
    }

    const existingProgress = userChallenges[challenge.$id];
    if (existingProgress?.completed) {
      toast({
        title: "Already completed",
        description: "You have already earned this reward.",
      });
      return;
    }

    switch (challenge.type) {
      case "share": {
        const referralUrl = buildPublicUrl(`/pre-register?ref=${userEntry.referral_code}`);
        const shareText = `Join RAD ROOM Gaming Cafe! Pre-register now for 100 bonus coins! ${referralUrl}`;
        if (navigator.share) {
          await navigator.share({
            title: "RAD ROOM Gaming Cafe",
            text: shareText,
            url: referralUrl,
          });
        } else {
          await navigator.clipboard.writeText(shareText);
          toast({ title: "Copied!", description: "Share text copied to clipboard." });
        }
        break;
      }
      case "follow":
        window.open("https://instagram.com/radroom", "_blank");
        break;
      case "join":
        window.open("https://discord.gg/radroom", "_blank");
        break;
      default:
        toast({
          title: "Challenge started",
          description: "Complete the task to earn rewards.",
        });
    }

    const nextProgress = (existingProgress?.progress || 0) + 1;
    const target = challenge.requirement_count || 1;
    const completed = nextProgress >= target;

    const updated = await upsertUserChallenge({
      userId: userRegistrationId,
      challengeId: challenge.$id,
      progress: nextProgress,
      target,
      completed,
    });

    setUserChallenges((previous) => ({
      ...previous,
      [challenge.$id]: updated,
    }));
  };

  const completedCount = useMemo(
    () => Object.values(userChallenges).filter((challenge) => challenge.completed).length,
    [userChallenges]
  );

  const totalRewards = useMemo(
    () =>
      challenges.reduce((sum, challenge) => {
        return userChallenges[challenge.$id]?.completed ? sum + (challenge.reward_coins || 0) : sum;
      }, 0),
    [challenges, userChallenges]
  );

  return (
    <div className="min-h-screen bg-background">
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
            <div className="text-center mb-8">
              <h1 className="text-4xl md:text-5xl font-black mb-4">
                <span className="gradient-text">Pre-Launch Challenges</span>
              </h1>
              <p className="text-muted-foreground text-lg">
                Complete challenges to earn bonus coins before we open!
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-12">
              <Card className="glass-card border-red-900/30">
                <CardContent className="p-4 text-center">
                  <div className="text-3xl font-bold text-primary">{completedCount}</div>
                  <div className="text-xs text-muted-foreground">Completed</div>
                </CardContent>
              </Card>
              <Card className="glass-card border-accent/30">
                <CardContent className="p-4 text-center">
                  <div className="text-3xl font-bold text-accent">{totalRewards}</div>
                  <div className="text-xs text-muted-foreground">Coins Earned</div>
                </CardContent>
              </Card>
              <Card className="glass-card border-border">
                <CardContent className="p-4 text-center">
                  <div className="text-3xl font-bold">{challenges.length}</div>
                  <div className="text-xs text-muted-foreground">Challenges</div>
                </CardContent>
              </Card>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {challenges.map((challenge) => {
                const progress = userChallenges[challenge.$id];
                const isCompleted = progress?.completed;
                const isInProgress = progress && !progress.completed;

                return (
                  <Card
                    key={challenge.$id}
                    className={cn(
                      "glass-card border-border transition-all hover:border-red-900/50",
                      isCompleted && "border-green-500/50 bg-green-500/5"
                    )}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <div
                          className={cn(
                            "w-12 h-12 rounded-xl flex items-center justify-center shrink-0",
                            isCompleted ? "bg-green-500/20 text-green-400" : "bg-primary/20 text-primary"
                          )}
                        >
                          {isCompleted ? <CheckCircle2 className="w-6 h-6" /> : getIcon(challenge.icon_name)}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <h3 className="font-bold truncate">{challenge.title}</h3>
                            <Badge variant="outline" className={cn("shrink-0", getDifficultyColor(challenge.difficulty))}>
                              {challenge.difficulty}
                            </Badge>
                          </div>

                          <p className="text-sm text-muted-foreground mb-3">{challenge.description}</p>

                          <div className="flex items-center gap-4 mb-3">
                            <div className="flex items-center gap-1 text-accent">
                              <Sparkles className="w-4 h-4" />
                              <span className="font-bold">+{challenge.reward_coins}</span>
                              <span className="text-xs">coins</span>
                            </div>
                            {challenge.reward_xp && (
                              <div className="flex items-center gap-1 text-primary">
                                <Zap className="w-4 h-4" />
                                <span className="font-bold">+{challenge.reward_xp}</span>
                                <span className="text-xs">XP</span>
                              </div>
                            )}
                          </div>

                          {isCompleted ? (
                            <div className="flex items-center gap-2 text-green-400 text-sm">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Completed!</span>
                            </div>
                          ) : (
                            <Button
                              size="sm"
                              className="w-full"
                              variant={isInProgress ? "outline" : "default"}
                              onClick={() => void handleChallengeAction(challenge)}
                            >
                              {isInProgress ? (
                                <>
                                  <Target className="w-4 h-4 mr-2" />
                                  Continue
                                </>
                              ) : (
                                <>
                                  <Gamepad2 className="w-4 h-4 mr-2" />
                                  Start Challenge
                                </>
                              )}
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {!userRegistrationId && (
              <Card className="glass-card border-accent/30 mt-8">
                <CardContent className="p-8 text-center">
                  <Lock className="w-12 h-12 mx-auto mb-4 text-accent" />
                  <h3 className="text-xl font-bold mb-2">Pre-register to start earning</h3>
                  <p className="text-muted-foreground mb-4">
                    Create an account to track your progress and claim rewards.
                  </p>
                  <Button className="neon-glow" onClick={() => navigate("/pre-register")}>
                    <Award className="w-4 h-4 mr-2" />
                    Pre-Register Now
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
