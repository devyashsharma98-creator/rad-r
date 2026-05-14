import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ChevronLeft, Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadMark } from "@/components/branding/RadMark";
import { useToast } from "@/hooks/use-toast";
import { authService } from "@/integrations/appwrite/authService";

const ResetPassword = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const userId = searchParams.get("userId") ?? "";
  const secret = searchParams.get("secret") ?? "";
  const hasRecoveryParams = Boolean(userId && secret);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast({
        title: "Passwords do not match",
        description: "Enter the same password in both fields.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      await authService.completePasswordRecovery(userId, secret, password);
      toast({
        title: "Password updated",
        description: "You can now log in with your new password.",
      });
      navigate("/login");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Please request a new reset link.";
      toast({
        title: "Reset failed",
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
        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to login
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
            <CardTitle className="text-xl sm:text-2xl">Reset password</CardTitle>
            <CardDescription className="text-sm">
              Choose a new password for your RAD ROOM account
            </CardDescription>
          </CardHeader>

          <CardContent>
            {hasRecoveryParams ? (
              <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="new-password" className="text-sm">New password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="new-password"
                      name="newPassword"
                      type="password"
                      placeholder="••••••••"
                      className="pl-10 py-5 text-base"
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      minLength={8}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirm-password" className="text-sm">Confirm password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="confirm-password"
                      name="confirmPassword"
                      type="password"
                      placeholder="••••••••"
                      className="pl-10 py-5 text-base"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      minLength={8}
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full neon-glow py-5 text-base" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Resetting...
                    </>
                  ) : (
                    "Reset password"
                  )}
                </Button>
              </form>
            ) : (
              <div className="space-y-4 text-center">
                <p className="text-sm text-muted-foreground">
                  This reset link is missing required recovery details. Request a new password reset link.
                </p>
                <Button asChild className="w-full">
                  <Link to="/login">Go to login</Link>
                </Button>
              </div>
            )}
          </CardContent>

          <CardFooter className="flex flex-col gap-3 sm:gap-4">
            <p className="text-center text-xs sm:text-sm text-muted-foreground px-2">
              Password reset links expire after a short time for account security.
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default ResetPassword;
