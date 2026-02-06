import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Gamepad2, Mail, Lock, User, Loader2, ChevronLeft, Crown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const Login = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  // Login form state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Signup form state
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupUsername, setSignupUsername] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginEmail,
        password: loginPassword,
      });

      if (error) throw error;

      toast({
        title: "Welcome back!",
        description: "You've successfully logged in.",
      });

      navigate("/app/dashboard");
    } catch (error) {
      const message = error instanceof Error
        ? error.message
        : "Please check your credentials and try again.";
      toast({
        title: "Login failed",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: signupEmail,
        password: signupPassword,
        options: {
          emailRedirectTo: window.location.origin,
          data: {
            username: signupUsername,
            display_name: signupUsername,
          },
        },
      });

      if (error) throw error;

      toast({
        title: "Account created! 🎮",
        description: "Welcome to Arcade OS! You've received 50 bonus coins.",
      });

      navigate("/app/dashboard");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Please try again.";
      toast({
        title: "Signup failed",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async (role: "customer" | "owner") => {
    const credentials = {
      customer: { email: "demo@customer.arcade", password: "demo123456" },
      owner: { email: "demo@owner.arcade", password: "demo123456" },
    };

    const { email, password } = credentials[role];

    // Autofill the login form with animation effect
    setLoginEmail("");
    setLoginPassword("");

    // Animate typing effect for email
    let emailIndex = 0;
    const emailInterval = setInterval(() => {
      if (emailIndex <= email.length) {
        setLoginEmail(email.slice(0, emailIndex));
        emailIndex++;
      } else {
        clearInterval(emailInterval);
        // Start password animation after email is done
        let passIndex = 0;
        const passInterval = setInterval(() => {
          if (passIndex <= password.length) {
            setLoginPassword(password.slice(0, passIndex));
            passIndex++;
          } else {
            clearInterval(passInterval);
            // Auto-submit after autofill completes
            setTimeout(() => {
              performDemoSignIn(role, email, password);
            }, 300);
          }
        }, 30);
      }
    }, 40);
  };

  const performDemoSignIn = async (role: "customer" | "owner", email: string, password: string) => {
    setIsLoading(true);

    try {
      // Try to sign in first
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        // If user doesn't exist, create the demo account
        if (error.message.includes("Invalid login credentials")) {
          const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
            email,
            password,
            options: {
              emailRedirectTo: window.location.origin,
              data: {
                username: role === "customer" ? "DemoGamer" : "ArcadeOwner",
                display_name: role === "customer" ? "Demo Gamer" : "Arcade Owner",
              },
            },
          });

          if (signUpError) throw signUpError;

          // For owner, we need to add admin role
          if (role === "owner" && signUpData.user) {
            const { error: roleError } = await supabase
              .from("user_roles")
              .insert({ user_id: signUpData.user.id, role: "admin" });

            if (roleError) {
              console.error("Failed to set admin role:", roleError);
            }
          }

          toast({
            title: `Demo ${role} account created! 🎮`,
            description: role === "customer"
              ? "Welcome! You've received 500 demo coins."
              : "Welcome, Admin! You now have full access.",
          });

          // Give demo customer extra coins to test rewards
          if (role === "customer" && signUpData.user) {
            await supabase
              .from("profiles")
              .update({ coin_balance: 500 })
              .eq("user_id", signUpData.user.id);
          }

          navigate(role === "customer" ? "/app/dashboard" : "/admin/overview");
          return;
        }
        throw error;
      }

      // Top up demo customer if balance is low (for testing rewards)
      if (role === "customer" && data.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("coin_balance")
          .eq("user_id", data.user.id)
          .single();

        if (profile && (profile.coin_balance || 0) < 200) {
          await supabase
            .from("profiles")
            .update({ coin_balance: 500 })
            .eq("user_id", data.user.id);
        }
      }

      toast({
        title: `Welcome back, Demo ${role === "customer" ? "Gamer" : "Owner"}!`,
        description: "Signed in successfully.",
      });

      navigate(role === "customer" ? "/app/dashboard" : "/admin/overview");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Please try again.";
      toast({
        title: "Demo login failed",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background hero-gradient px-4">
      <div className="w-full max-w-md">
        {/* Back link */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to home
        </Link>

        <Card className="glass-card border-border">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <img
                src="/logo.png"
                alt="RAD ROOM"
                className="h-14 logo-glow"
              />
            </div>
            <CardTitle className="text-2xl">Enter the Arena</CardTitle>
            <CardDescription>
              Sign in to start earning coins and rewards
            </CardDescription>
          </CardHeader>

          <CardContent>
            <Tabs defaultValue="login" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="signup">Sign Up</TabsTrigger>
              </TabsList>

              {/* Login Form */}
              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="login-email"
                        name="email"
                        type="email"
                        placeholder="gamer@arcade.os"
                        className="pl-10"
                        autoComplete="email"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="login-password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="login-password"
                        name="password"
                        type="password"
                        placeholder="••••••••"
                        className="pl-10"
                        autoComplete="current-password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <Button type="submit" className="w-full neon-glow" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Logging in...
                      </>
                    ) : (
                      "Enter Arena"
                    )}
                  </Button>
                </form>
              </TabsContent>

              {/* Signup Form */}
              <TabsContent value="signup">
                <form onSubmit={handleSignup} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-username">Username</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="signup-username"
                        name="username"
                        type="text"
                        placeholder="ProGamer123"
                        className="pl-10"
                        autoComplete="username"
                        value={signupUsername}
                        onChange={(e) => setSignupUsername(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="signup-email"
                        name="email"
                        type="email"
                        placeholder="gamer@arcade.os"
                        className="pl-10"
                        autoComplete="email"
                        value={signupEmail}
                        onChange={(e) => setSignupEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="signup-password"
                        name="password"
                        type="password"
                        placeholder="••••••••"
                        className="pl-10"
                        autoComplete="new-password"
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                        required
                        minLength={6}
                      />
                    </div>
                  </div>

                  {/* Bonus indicator */}
                  <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-2xl">🎁</span>
                      <span className="text-primary font-medium">
                        Get 50 bonus coins on signup!
                      </span>
                    </div>
                  </div>

                  <Button type="submit" className="w-full neon-glow" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating account...
                      </>
                    ) : (
                      "Create Account"
                    )}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>

          <CardFooter className="flex flex-col gap-4">
            {/* Demo Login Section */}
            <div className="w-full space-y-3">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">
                    Or try a demo
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleDemoLogin("customer")}
                  disabled={isLoading}
                  className="w-full"
                >
                  <Gamepad2 className="w-4 h-4 mr-2" />
                  Demo Player
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleDemoLogin("owner")}
                  disabled={isLoading}
                  className="w-full"
                >
                  <Crown className="w-4 h-4 mr-2" />
                  Demo Owner
                </Button>
              </div>
            </div>

            <p className="text-center text-sm text-muted-foreground">
              By continuing, you agree to our Terms of Service and Privacy Policy.
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default Login;
