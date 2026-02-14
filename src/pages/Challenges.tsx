import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { 
  Trophy, 
  Zap, 
  Share2, 
  Users, 
  Clock,
  ArrowLeft,
  CheckCircle2,
  Lock,
  Sparkles,
  Target,
  Award,
  Gamepad2,
  Instagram,
  Twitter,
  Send
} from "lucide-react";

interface Challenge {
  id: string;
  title: string;
  description: string | null;
  type: string;
  reward_coins: number | null;
  reward_xp: number | null;
  difficulty: string | null;
  requirement_type: string | null;
  requirement_count: number | null;
  icon_name: string | null;
  is_active: boolean | null;
}

interface UserChallenge {
  challenge_id: string;
  completed: boolean;
  progress: number;
  completed_at: string | null;
}

interface PreRegistrationEntry {
  id: string;
  referral_code: string;
  bonus_coins?: number | null;
}

export default function Challenges() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [userChallenges, setUserChallenges] = useState<Record<string, UserChallenge>>({});
  const [userEntry, setUserEntry] = useState<PreRegistrationEntry | null>(null);
  const [totalCoins, setTotalCoins] = useState(0);

  useEffect(() => {
    // Check if user is registered
    const savedReg = localStorage.getItem('rad_room_pre_registration');
    if (savedReg) {
      const data: PreRegistrationEntry = JSON.parse(savedReg);
      setUserEntry(data);
      setTotalCoins(data.bonus_coins || 0);
    }

    loadChallenges();
  }, []);

  const loadChallenges = async () => {
    const { data } = await supabase
      .from('pre_launch_challenges')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    if (data) {
      setChallenges(data);
    }

    // Load user's challenge progress if registered
    const savedReg = localStorage.getItem('rad_room_pre_registration');
    if (savedReg) {
      const userData: PreRegistrationEntry = JSON.parse(savedReg);
      const { data: progressData } = await supabase
        .from('user_challenges')
        .select('*')
        .eq('user_id', userData.id);

      if (progressData) {
        const progressMap: Record<string, UserChallenge> = {};
        for (const uc of progressData) {
          progressMap[uc.challenge_id] = {
            challenge_id: uc.challenge_id,
            completed: Boolean(uc.completed),
            progress: uc.progress ?? 0,
            completed_at: uc.completed_at,
          };
        }
        setUserChallenges(progressMap);
      }
    }
  };

  const getIcon = (iconName: string | null) => {
    switch (iconName) {
      case 'share': return <Share2 className="w-6 h-6" />;
      case 'users': return <Users className="w-6 h-6" />;
      case 'instagram': return <Instagram className="w-6 h-6" />;
      case 'twitter': return <Twitter className="w-6 h-6" />;
      case 'telegram': return <Send className="w-6 h-6" />;
      case 'zap': return <Zap className="w-6 h-6" />;
      case 'target': return <Target className="w-6 h-6" />;
      default: return <Trophy className="w-6 h-6" />;
    }
  };

  const getDifficultyColor = (difficulty: string | null) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'medium': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'hard': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'epic': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      default: return 'bg-secondary';
    }
  };

  const handleChallengeAction = async (challenge: Challenge) => {
    if (!userEntry) {
      toast({
        title: "Login Required",
        description: "Please pre-register first to complete challenges",
        variant: "destructive"
      });
      navigate('/pre-register');
      return;
    }

            const existingProgress = userChallenges[challenge.id];
            if (existingProgress?.completed) {
              toast({
                title: "Already Completed",
                description: "You've already earned this reward!"
              });
              return;
            }

    // Handle different challenge types
    switch (challenge.type) {
      case 'share': {
        // Open share dialog
        const shareText = `Join RAD ROOM Gaming Cafe! Pre-register now for 100 bonus coins! 🎮 rad-room-planner.vercel.app/pre-register?ref=${userEntry.referral_code}`;
        if (navigator.share) {
          await navigator.share({
            title: 'RAD ROOM Gaming Cafe',
            text: shareText,
            url: `https://rad-room-planner.vercel.app/pre-register?ref=${userEntry.referral_code}`
          });
        } else {
          navigator.clipboard.writeText(shareText);
          toast({ title: "Copied!", description: "Share text copied to clipboard" });
        }
        break;
      }

      case 'follow':
        // Open social media
        window.open('https://instagram.com/radroom', '_blank');
        break;

      case 'join':
        // Open Discord/Telegram
        window.open('https://discord.gg/radroom', '_blank');
        break;

      default:
        // Mark as in progress
        toast({
          title: "Challenge Started",
          description: "Complete the task to earn rewards!"
        });
    }

      // Track the challenge attempt
      await supabase
        .from('user_challenges')
        .upsert({
          user_id: userEntry.id,
          challenge_id: challenge.id,
          completed: false,
          progress: existingProgress ? existingProgress.progress + 1 : 1,
          target: challenge.requirement_count || 1
        });

    loadChallenges();
  };

  const completedCount = Object.values(userChallenges).filter(uc => uc.completed).length;
  const totalRewards = challenges.reduce((acc, c) => {
    if (userChallenges[c.id]?.completed) {
      return acc + (c.reward_coins || 0);
    }
    return acc;
  }, 0);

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
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-black mb-4">
              <span className="gradient-text">Pre-Launch Challenges</span>
            </h1>
            <p className="text-muted-foreground text-lg">
              Complete challenges to earn bonus coins before we open!
            </p>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-3 gap-4 mb-12">
            <Card className="glass-card border-primary/30">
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

          {/* Challenges Grid */}
          <div className="grid md:grid-cols-2 gap-4">
            {challenges.map((challenge) => {
              const progress = userChallenges[challenge.id];
              const isCompleted = progress?.completed;
              const isInProgress = progress && !progress.completed;

              return (
                <Card 
                  key={challenge.id} 
                  className={cn(
                    "glass-card border-border transition-all hover:border-primary/50",
                    isCompleted && "border-green-500/50 bg-green-500/5"
                  )}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      {/* Icon */}
                      <div className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center shrink-0",
                        isCompleted ? "bg-green-500/20 text-green-400" : "bg-primary/20 text-primary"
                      )}>
                        {isCompleted ? <CheckCircle2 className="w-6 h-6" /> : getIcon(challenge.icon_name)}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h3 className="font-bold truncate">{challenge.title}</h3>
                          <Badge 
                            variant="outline" 
                            className={cn("shrink-0", getDifficultyColor(challenge.difficulty))}
                          >
                            {challenge.difficulty}
                          </Badge>
                        </div>

                        <p className="text-sm text-muted-foreground mb-3">
                          {challenge.description}
                        </p>

                        {/* Rewards */}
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

                        {/* Progress or Action */}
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
                            onClick={() => handleChallengeAction(challenge)}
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

          {/* Not Registered CTA */}
          {!userEntry && (
            <Card className="glass-card border-accent/30 mt-8">
              <CardContent className="p-8 text-center">
                <Lock className="w-12 h-12 mx-auto mb-4 text-accent" />
                <h3 className="text-xl font-bold mb-2">Pre-Register to Start Earning</h3>
                <p className="text-muted-foreground mb-4">
                  Create an account to track your progress and claim rewards
                </p>
                <Button className="neon-glow" onClick={() => navigate('/pre-register')}>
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

// Utility function
function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
