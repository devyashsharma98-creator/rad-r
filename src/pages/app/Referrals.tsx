/**
 * Referrals Page
 * Social growth feature - invite friends to earn coins
 * 
 * @author Devyash Labs
 */

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Copy, Share2, Check, Gift, Trophy, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { buildPublicUrl } from "@/lib/public-url";

const Referrals = () => {
    const { toast } = useToast();
    const [copied, setCopied] = useState(false);
    const referralCode = "DEVYASH-8892"; // Mock code
    const referralLink = buildPublicUrl(`/pre-register?ref=${referralCode}`);

    const copyToClipboard = () => {
        navigator.clipboard.writeText(referralLink);
        setCopied(true);
        toast({
            title: "Link Copied!",
            description: "Share this link with your friends.",
        });
        setTimeout(() => setCopied(false), 2000);
    };

    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: "Join Rad Room Planner",
                    text: "Use my code to get 100 free coins!",
                    url: referralLink,
                });
            } catch (err) {
                console.error("Share failed", err);
            }
        } else {
            copyToClipboard();
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold tracking-tight">Referrals</h1>
                <p className="text-muted-foreground">Invite friends and earn rewards together.</p>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
                {/* Main Invite Card */}
                <Card className="bg-white dark:glass-card border-primary/30 neon-glow">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-2xl">
                            <Gift className="w-6 h-6 text-primary" />
                            Invite & Earn
                        </CardTitle>
                        <CardDescription className="text-lg">
                            Get <span className="text-primary font-bold">100 Coins</span> for every friend who joins!
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="p-4 rounded-xl bg-white dark:bg-red-950/30 border border-red-500/30 dark:border-border">
                            <label htmlFor="referral-link" className="text-sm font-medium mb-2 text-muted-foreground">Your Referral Link</label>
                            <div className="flex gap-2">
                                <Input id="referral-link" name="referralLink" value={referralLink} readOnly className="bg-background/50 font-mono" />
                                <Button onClick={copyToClipboard} size="icon" variant="outline" aria-label={copied ? "Copied" : "Copy referral link"}>
                                    {copied ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
                                </Button>
                                <Button onClick={handleShare} size="icon" className="bg-primary hover:bg-primary/90" aria-label="Share referral link">
                                    <Share2 className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-4 text-center">
                            <div className="p-3 rounded-lg bg-background/30">
                                <div className="text-2xl font-bold text-primary">12</div>
                                <div className="text-xs text-muted-foreground">Invited</div>
                            </div>
                            <div className="p-3 rounded-lg bg-background/30">
                                <div className="text-2xl font-bold text-green-400">5</div>
                                <div className="text-xs text-muted-foreground">Active</div>
                            </div>
                            <div className="p-3 rounded-lg bg-background/30">
                                <div className="text-2xl font-bold text-yellow-400">1200</div>
                                <div className="text-xs text-muted-foreground">Coins Earned</div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* How it Works & Milestones */}
                <div className="space-y-6">
                    <Card className="bg-white dark:glass-card border-border">
                        <CardHeader>
                            <CardTitle className="text-lg">How it works</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex gap-4">
                                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                                    <span className="font-bold text-primary">1</span>
                                </div>
                                <div>
                                    <div className="font-medium">Share your link</div>
                                    <div className="text-sm text-muted-foreground">Send your unique link to friends</div>
                                </div>
                            </div>
                            <div className="flex gap-4">
                                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                                    <span className="font-bold text-primary">2</span>
                                </div>
                                <div>
                                    <div className="font-medium">They sign up & play</div>
                                    <div className="text-sm text-muted-foreground">Friend completes their first session</div>
                                </div>
                            </div>
                            <div className="flex gap-4">
                                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                                    <span className="font-bold text-primary">3</span>
                                </div>
                                <div>
                                    <div className="font-medium">You both get paid</div>
                                    <div className="text-sm text-muted-foreground">100 coins for you, 50 starter coins for them</div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-white dark:glass-card border-border">
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Trophy className="w-5 h-5 text-yellow-400" />
                                Referral Milestones
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-red-950/20 border border-red-500/20 dark:border-transparent">
                                <div className="flex items-center gap-3">
                                    <Users className="w-4 h-4 text-muted-foreground" />
                                    <span className="text-sm">Invite 5 friends</span>
                                </div>
                                <Badge variant="secondary" className="bg-green-500/10 text-green-400 border-green-500/20">Completed</Badge>
                            </div>
                            <div className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-red-950/20 border border-red-500/20 dark:border-transparent opacity-50">
                                <div className="flex items-center gap-3">
                                    <Users className="w-4 h-4 text-muted-foreground" />
                                    <span className="text-sm">Invite 20 friends</span>
                                </div>
                                <div className="text-xs text-muted-foreground">12/20</div>
                            </div>
                            <div className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-red-950/20 border border-red-500/20 dark:border-transparent opacity-50">
                                <div className="flex items-center gap-3">
                                    <Users className="w-4 h-4 text-muted-foreground" />
                                    <span className="text-sm">Invite 50 friends</span>
                                </div>
                                <div className="text-xs text-muted-foreground">12/50</div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default Referrals;
