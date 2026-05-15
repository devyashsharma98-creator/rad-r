import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Mail, Lock, User, Loader2, ChevronLeft } from "lucide-react";
import { authService } from "@/integrations/appwrite/authService";
import { useToast } from "@/hooks/use-toast";
import { RadMark } from "@/components/branding/RadMark";
import { createProfile, getUserRoles } from "@/services";

const getRadRoomErrorMessage = (message: string) => {
  const msg = message.toLowerCase();
  if (msg.includes("invalid credentials")) {
    return "Access Denied: Invalid credentials. Check your loadout and try again! 👾";
  }
  if (msg.includes("password") && (msg.includes("characters") || msg.includes("between"))) {
    return "Weak Shield: Password must be at least 8 characters to enter the Arena! 🛡️";
  }
  if (msg.includes("already exists")) {
    return "Clone Detected: That email is already registered in the Arena! 👯";
  }
  if (msg.includes("rate limit") || msg.includes("many requests")) {
    return "Cooldown Active: Too many attempts! Wait a bit before rushing again. ⏱️";
  }
  return `System Error: ${message} 🔌`;
};

const isRecoveryUserNotFound = (error: unknown) => {
  if (!(error instanceof Error)) return false;
  const message = error.message.toLowerCase();
  return message.includes("user") && message.includes("not") && message.includes("found");
};

const Login = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  // Login form state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showRecovery, setShowRecovery] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState("");

  // Signup form state
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupUsername, setSignupUsername] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const session = await authService.signIn(loginEmail, loginPassword);
      
      const userId = session?.userId;
      let destination = "/app/dashboard";

      if (userId) {
        const roles = await getUserRoles(userId);
        const isAdminOrStaff = roles.some(
          (roleRow) => roleRow.role === "admin" || roleRow.role === "staff"
        );
        if (isAdminOrStaff) {
          destination = "/admin/overview";
        }
      }

      toast({
        title: "Welcome back!",
        description: "You've successfully logged in.",
      });

      navigate(destination);
    } catch (error) {
      const rawMessage = error instanceof Error
        ? error.message
        : "Please check your credentials and try again.";
      toast({
        title: "Login failed",
        description: getRadRoomErrorMessage(rawMessage),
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
      const { user } = await authService.signUp(signupEmail, signupPassword, signupUsername);

      if (user) {
        await createProfile(user.$id, {
          username: signupUsername,
          display_name: signupUsername,
          coin_balance: 50,
          tier: "bronze",
        });
      }

      toast({
        title: "Account created! 🎮",
        description: "Welcome to Arcade OS! You've received 50 bonus coins.",
      });

      navigate("/app/dashboard");
    } catch (error) {
      const rawMessage = error instanceof Error ? error.message : "Please try again.";
      toast({
        title: "Signup failed",
        description: getRadRoomErrorMessage(rawMessage),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      try {
        await authService.resetPassword(recoveryEmail);
      } catch (error) {
        if (!isRecoveryUserNotFound(error)) {
          throw error;
        }
      }

      toast({
        title: "Reset link sent",
        description: "Check your email for the password reset link.",
      });
      setShowRecovery(false);
      setRecoveryEmail("");
    } catch (error) {
      const rawMessage = error instanceof Error ? error.message : "Please try again.";
      toast({
        title: "Reset failed",
        description: getRadRoomErrorMessage(rawMessage),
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
              <div className="flex flex-col items-center">
                <RadMark className="h-9 w-9 sm:h-10 sm:w-10 mb-2 text-black dark:text-white" />
                <img
                  src="/logo.png"
                  alt="RAD ROOM"
                  className="h-5 sm:h-5 dark:logo-glow mt-2"
                />
              </div>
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
                {showRecovery ? (
                  <form onSubmit={handlePasswordReset} className="space-y-3 sm:space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="recovery-email" className="text-sm">Recovery email</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="recovery-email"
                          name="recoveryEmail"
                          type="email"
                          placeholder="gamer@arcade.os"
                          className="pl-10 py-5 text-base"
                          autoComplete="email"
                          value={recoveryEmail}
                          onChange={(e) => setRecoveryEmail(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <Button type="submit" className="w-full neon-glow py-5 text-base" disabled={isLoading}>
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Sending link...
                        </>
                      ) : (
                        "Send reset link"
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      className="w-full"
                      onClick={() => setShowRecovery(false)}
                      disabled={isLoading}
                    >
                      Back to login
                    </Button>
                  </form>
                ) : (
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
                        className="pl-10 py-5 text-base"
                        autoComplete="email"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <Label htmlFor="login-password" className="text-sm">Password</Label>
                      <Button
                        type="button"
                        variant="link"
                        className="h-auto p-0 text-xs"
                        onClick={() => {
                          setRecoveryEmail(loginEmail);
                          setShowRecovery(true);
                        }}
                      >
                        Forgot password?
                      </Button>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="login-password"
                        name="password"
                        type="password"
                        placeholder="••••••••"
                        className="pl-10 py-5 text-base"
                        autoComplete="current-password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <Button type="submit" className="w-full neon-glow py-5 text-base" disabled={isLoading}>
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
                )}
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
                        className="pl-10 py-5 text-base"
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
                        className="pl-10 py-5 text-base"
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
                        className="pl-10 py-5 text-base"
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

                  <Button type="submit" className="w-full neon-glow py-5 text-base" disabled={isLoading}>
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
