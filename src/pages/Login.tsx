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
      customer: { email: "demo+customer@radroom.app", password: "demo123456" },
      owner: { email: "demo+owner@radroom.app", password: "demo123456" },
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
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      // If login successful, proceed
      if (!signInError && signInData.user) {
        // Top up demo customer if balance is low (for testing rewards)
        if (role === "customer") {
          const { data: profile } = await supabase
            .from("profiles")
            .select("coin_balance")
            .eq("id", signInData.user.id)
            .single();

          if (profile && (profile.coin_balance || 0) < 200) {
            await supabase
              .from("profiles")
              .update({ coin_balance: 500 })
              .eq("id", signInData.user.id);
          }
        }

        toast({
          title: `Welcome back, Demo ${role === "customer" ? "Gamer" : "Owner"}!`,
          description: "Signed in successfully.",
        });

        navigate(role === "customer" ? "/app/dashboard" : "/admin/overview");
        return;
      }

      // If user doesn't exist or invalid credentials, create the demo account
      console.log("Creating demo account...", role);
      
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username: role === "customer" ? "DemoGamer" : "ArcadeOwner",
            display_name: role === "customer" ? "Demo Gamer" : "Arcade Owner",
            role: role,
          },
        },
      });

      if (signUpError) {
        // If user already exists but we got here, try signing in again
        if (signUpError.message.includes("User already registered")) {
          const { data: retryData, error: retryError } = await supabase.auth.signInWithPassword({
            email,
            password,
          });
          
          if (retryError) throw retryError;
          
          // If owner, ensure admin role exists
          if (role === "owner" && retryData.user) {
            const { error: roleError } = await supabase
              .from("user_roles")
              .upsert({ user_id: retryData.user.id, role: "admin" });
            
            if (roleError) {
              console.error("Failed to set admin role:", roleError);
            }
            
            // Wait for role to be committed before navigating
            await new Promise(resolve => setTimeout(resolve, 500));
          }
          
          toast({
            title: `Welcome back, Demo ${role === "customer" ? "Gamer" : "Owner"}!`,
            description: "Signed in successfully.",
          });
          
          navigate(role === "customer" ? "/app/dashboard" : "/admin/overview");
          return;
        }
        throw signUpError;
      }

      // Account created successfully
      if (signUpData.user) {
        // Wait a moment for the trigger to create the profile
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Update the profile with demo data
        const { error: updateError } = await supabase
          .from("profiles")
          .update({ 
            coin_balance: role === "customer" ? 500 : 0,
            display_name: role === "customer" ? "Demo Gamer" : "Demo Owner",
            username: role === "customer" ? "DemoGamer" : "DemoOwner"
          })
          .eq("id", signUpData.user.id);

        if (updateError) {
          console.error("Failed to update profile:", updateError);
        }

        // For owner, add admin role to user_roles table
        if (role === "owner") {
          const { error: roleError } = await supabase
            .from("user_roles")
            .insert({ user_id: signUpData.user.id, role: "admin" });
          
          if (roleError) {
            console.error("Failed to set admin role:", roleError);
          }
          
          // Wait for role to be committed before navigating
          await new Promise(resolve => setTimeout(resolve, 500));
        }

        toast({
          title: `Demo ${role} account created! 🎮`,
          description: role === "customer"
            ? "Welcome! You've received 500 demo coins."
            : "Welcome, Owner! You now have full access.",
        });

        navigate(role === "customer" ? "/app/dashboard" : "/admin/overview");
      }
    } catch (error) {
      console.error("Demo login error:", error);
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
                className="h-12 sm:h-14 logo-glow"
              />
            </div>
            <CardTitle className="text-xl sm:text-2xl">Enter the Arena</CardTitle>
            <CardDescription className="text-sm">
              Sign in to start earning coins and rewards
            </CardDescription>
          </CardHeader>

          <CardContent>
            <Tabs defaultValue="login" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-4 sm:mb-6">
                <TabsTrigger value="login" className="text-sm">Login</TabsTrigger>
                <TabsTrigger value="signup" className="text-sm">Sign Up</TabsTrigger>
              </TabsList>

              {/* Login Form */}
              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-3 sm:space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email" className="text-sm">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="login-email"
                        name="email"
                        type="email"
                        placeholder="gamer@arcade.os"
                        className="pl-10 py-5 text-base"  // Increased padding for better touch targets
                        autoComplete="email"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="login-password" className="text-sm">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="login-password"
                        name="password"
                        type="password"
                        placeholder="••••••••"
                        className="pl-10 py-5 text-base"  // Increased padding for better touch targets
                        autoComplete="current-password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <Button type="submit" className="w-full neon-glow py-5 text-base" disabled={isLoading}>  // Increased padding for better touch targets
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
                <form onSubmit={handleSignup} className="space-y-3 sm:space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-username" className="text-sm">Username</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="signup-username"
                        name="username"
                        type="text"
                        placeholder="ProGamer123"
                        className="pl-10 py-5 text-base"  // Increased padding for better touch targets
                        autoComplete="username"
                        value={signupUsername}
                        onChange={(e) => setSignupUsername(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-email" className="text-sm">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="signup-email"
                        name="email"
                        type="email"
                        placeholder="gamer@arcade.os"
                        className="pl-10 py-5 text-base"  // Increased padding for better touch targets
                        autoComplete="email"
                        value={signupEmail}
                        onChange={(e) => setSignupEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-password" className="text-sm">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="signup-password"
                        name="password"
                        type="password"
                        placeholder="••••••••"
                        className="pl-10 py-5 text-base"  // Increased padding for better touch targets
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
                      <span className="text-xl sm:text-2xl">🎁</span>
                      <span className="text-primary font-medium text-sm sm:text-base">
                        Get 50 bonus coins on signup!
                      </span>
                    </div>
                  </div>

                  <Button type="submit" className="w-full neon-glow py-5 text-base" disabled={isLoading}>  // Increased padding for better touch targets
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

          <CardFooter className="flex flex-col gap-3 sm:gap-4">
            {/* Demo Login Section */}
            <div className="w-full space-y-3">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-xs sm:text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">
                    Or try a demo
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleDemoLogin("customer")}
                  disabled={isLoading}
                  className="w-full py-5 text-base"  // Increased padding for better touch targets
                >
                  <Gamepad2 className="w-4 h-4 mr-2" />
                  Demo Player
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleDemoLogin("owner")}
                  disabled={isLoading}
                  className="w-full py-5 text-base"  // Increased padding for better touch targets
                >
                  <Crown className="w-4 h-4 mr-2" />
                  Demo Owner
                </Button>
              </div>
            </div>

            <p className="text-center text-xs sm:text-sm text-muted-foreground px-2">
              By continuing, you agree to our Terms of Service and Privacy Policy.
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default Login;
