import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle, XCircle, Clock, User, Gift, Coins, Check, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import {
  getAllRedemptions,
  updateRedemptionStatus,
  type Redemption,
  type RedemptionWithInfo
} from "@/services";

const statusConfig = {
  pending: { icon: Clock, color: "text-yellow-400", bg: "bg-yellow-500/10", border: "border-yellow-500/30" },
  approved: { icon: CheckCircle, color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/30" },
  fulfilled: { icon: CheckCircle, color: "text-green-400", bg: "bg-green-500/10", border: "border-green-500/30" },
  rejected: { icon: XCircle, color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/30" },
};

const AdminRedemptions = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [redemptions, setRedemptions] = useState<RedemptionWithInfo[]>([]);

  const fetchRedemptionsData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllRedemptions();
      setRedemptions(data);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load redemptions.";
      toast({ title: "Error", description: message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchRedemptionsData();
  }, [fetchRedemptionsData]);

  const handleStatusUpdate = async (redemption: RedemptionWithInfo, status: Redemption["status"]) => {
    try {
      await updateRedemptionStatus(redemption.id, status);
      toast({
        title: `Redemption ${status}`,
        description: `${redemption.rewards?.name} for ${redemption.profiles?.display_name || redemption.profiles?.username}`,
      });
      fetchRedemptionsData();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to update redemption.";
      toast({ title: "Error", description: message, variant: "destructive" });
    }
  };

  const pendingCount = redemptions.filter(r => r.status === "pending").length;
  const approvedCount = redemptions.filter(r => r.status === "approved").length;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Redemptions Queue</h1>
          <p className="text-muted-foreground">Approve and fulfill reward redemptions</p>
        </div>
        <div className="flex gap-2">
          {pendingCount > 0 && (
            <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
              {pendingCount} Pending
            </Badge>
          )}
          {approvedCount > 0 && (
            <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">
              {approvedCount} To Fulfill
            </Badge>
          )}
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="pending">
        <TabsList className="bg-secondary">
          <TabsTrigger value="pending">
            Pending ({pendingCount})
          </TabsTrigger>
          <TabsTrigger value="approved">
            Approved ({approvedCount})
          </TabsTrigger>
          <TabsTrigger value="all">All</TabsTrigger>
        </TabsList>

        {/* Pending */}
        <TabsContent value="pending" className="mt-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-yellow-400" />
                Awaiting Approval
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {redemptions.filter(r => r.status === "pending").map((redemption) => (
                <div
                  key={redemption.id}
                  className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-xl bg-secondary/30"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <div className="font-medium">{redemption.profiles?.display_name || redemption.profiles?.username}</div>
                      <div className="text-sm text-muted-foreground">{new Date(redemption.created_at).toLocaleTimeString()}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Gift className="w-5 h-5 text-accent" />
                    <span className="font-medium">{redemption.rewards?.name}</span>
                  </div>

                  <div className="flex items-center gap-1 text-primary">
                    <Coins className="w-4 h-4" />
                    <span className="font-bold">{redemption.rewards?.coin_cost}</span>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleStatusUpdate(redemption, "approved")}
                    >
                      <Check className="w-4 h-4 mr-1" />
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive"
                      onClick={() => handleStatusUpdate(redemption, "rejected")}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}

              {redemptions.filter(r => r.status === "pending").length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No pending redemptions
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Approved */}
        <TabsContent value="approved" className="mt-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-blue-400" />
                Ready to Fulfill
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {redemptions.filter(r => r.status === "approved").map((redemption) => (
                <div
                  key={redemption.id}
                  className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-xl bg-secondary/30"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                      <User className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <div className="font-medium">{redemption.profiles?.display_name || redemption.profiles?.username}</div>
                      <div className="text-sm text-muted-foreground">{new Date(redemption.created_at).toLocaleTimeString()}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Gift className="w-5 h-5 text-accent" />
                    <span className="font-medium">{redemption.rewards?.name}</span>
                  </div>

                  <Button
                    size="sm"
                    className="bg-green-600 hover:bg-green-700"
                    onClick={() => handleStatusUpdate(redemption, "fulfilled")}
                  >
                    <Check className="w-4 h-4 mr-1" />
                    Mark Fulfilled
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* All */}
        <TabsContent value="all" className="mt-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>All Redemptions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {redemptions.map((redemption) => {
                const status = statusConfig[redemption.status as keyof typeof statusConfig];
                return (
                  <div
                    key={redemption.id}
                    className="flex items-center gap-4 p-4 rounded-xl bg-secondary/30"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <div className="font-medium">{redemption.profiles?.display_name || redemption.profiles?.username}</div>
                        <div className="text-sm text-muted-foreground">{new Date(redemption.created_at).toLocaleDateString()}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Gift className="w-4 h-4 text-muted-foreground" />
                      <span>{redemption.rewards?.name}</span>
                    </div>

                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Coins className="w-4 h-4" />
                      <span>{redemption.rewards?.coin_cost}</span>
                    </div>

                    <Badge
                      variant="outline"
                      className={cn("capitalize", status.color, status.border)}
                    >
                      <status.icon className="w-3 h-3 mr-1" />
                      {redemption.status}
                    </Badge>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminRedemptions;
