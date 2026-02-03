import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Receipt, DollarSign, Clock, User, CreditCard, Banknote, Smartphone, Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import {
  getPendingBillsWithInfo,
  getPaidBillsToday,
  markBillAsPaid,
  getTodayRevenue,
  getDurationMinutes,
  type BillWithInfo
} from "@/services";

const AdminBilling = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [pendingBills, setPendingBills] = useState<BillWithInfo[]>([]);
  const [paidBills, setPaidBills] = useState<BillWithInfo[]>([]);
  const [todayRevenue, setTodayRevenue] = useState(0);

  const fetchBillingData = useCallback(async () => {
    setLoading(true);
    try {
      const [pending, paid, revenue] = await Promise.all([
        getPendingBillsWithInfo(),
        getPaidBillsToday(),
        getTodayRevenue()
      ]);
      setPendingBills(pending);
      setPaidBills(paid);
      setTodayRevenue(revenue);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load billing data.";
      toast({ title: "Error", description: message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchBillingData();
  }, [fetchBillingData]);

  const handleMarkPaid = async (billId: string, method: string) => {
    try {
      await markBillAsPaid(billId, method);
      toast({
        title: "Payment recorded",
        description: `Bill marked as paid via ${method}`,
      });
      fetchBillingData();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to record payment.";
      toast({ title: "Error", description: message, variant: "destructive" });
    }
  };

  const totalPending = pendingBills.reduce((acc, b) => acc + Number(b.amount), 0);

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
      <div>
        <h1 className="text-3xl font-bold">Billing Management</h1>
        <p className="text-muted-foreground">Track and manage customer payments</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="glass-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                <Receipt className="w-5 h-5 text-yellow-400" />
              </div>
              <div>
                <div className="text-2xl font-bold">{pendingBills.length}</div>
                <div className="text-sm text-muted-foreground">Pending</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <div className="text-2xl font-bold">₹{totalPending}</div>
                <div className="text-sm text-muted-foreground">To Collect</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                <Check className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <div className="text-2xl font-bold">{paidBills.length}</div>
                <div className="text-sm text-muted-foreground">Paid Today</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-primary" />
              </div>
              <div>
                <div className="text-2xl font-bold">₹{todayRevenue}</div>
                <div className="text-sm text-muted-foreground">Collected</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="pending">
        <TabsList className="bg-secondary">
          <TabsTrigger value="pending">
            Pending ({pendingBills.length})
          </TabsTrigger>
          <TabsTrigger value="paid">Paid Today</TabsTrigger>
        </TabsList>

        {/* Pending Bills */}
        <TabsContent value="pending" className="mt-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Pending Payments</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {pendingBills.map((bill) => {
                const duration = bill.sessions ? getDurationMinutes(new Date(bill.sessions.started_at), bill.sessions.ended_at ? new Date(bill.sessions.ended_at) : undefined) : 0;
                const hours = Math.floor(duration / 60);
                const mins = duration % 60;

                return (
                  <div
                    key={bill.id}
                    className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-xl bg-secondary/30"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <div className="font-medium">{bill.profiles?.display_name || bill.profiles?.username}</div>
                        <div className="text-sm text-muted-foreground flex items-center gap-2">
                          <span>{bill.sessions?.stations?.name || "Unknown Station"}</span>
                          <span>•</span>
                          <Clock className="w-3 h-3" />
                          <span>{hours}h {mins}m</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-2xl font-bold text-primary">₹{bill.amount}</div>

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleMarkPaid(bill.id, "Cash")}
                      >
                        <Banknote className="w-4 h-4 mr-1" />
                        Cash
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleMarkPaid(bill.id, "UPI")}
                      >
                        <Smartphone className="w-4 h-4 mr-1" />
                        UPI
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleMarkPaid(bill.id, "Card")}
                      >
                        <CreditCard className="w-4 h-4 mr-1" />
                        Card
                      </Button>
                    </div>
                  </div>
                );
              })}

              {pendingBills.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No pending bills
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Paid Bills */}
        <TabsContent value="paid" className="mt-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Payment History</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {paidBills.map((bill) => (
                <div
                  key={bill.id}
                  className="flex items-center gap-4 p-4 rounded-xl bg-secondary/30"
                >
                  <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">
                    <Check className="w-5 h-5 text-green-400" />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium">{bill.profiles?.display_name || bill.profiles?.username}</div>
                    <div className="text-sm text-muted-foreground">{bill.sessions?.stations?.name || "Unknown Station"}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">₹{bill.amount}</div>
                    <Badge variant="outline" className="text-xs">
                      {bill.payment_method}
                    </Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {bill.paid_at ? new Date(bill.paid_at).toLocaleTimeString() : "N/A"}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminBilling;
