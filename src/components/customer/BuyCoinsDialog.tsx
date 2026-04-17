import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { CheckCircle, Clock, Coins, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { createCoinPurchase, subscribeToCoinPurchases, type Profile } from "@/services";

type OutletContext = {
  profile: Profile | null;
};

type BuyCoinsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

type CoinPackage = {
  coins: number;
  amount: number;
  bonus: number;
  popular?: boolean;
};

type PurchaseStatus = "selecting" | "payment" | "pending" | "approved";

const coinPackages: CoinPackage[] = [
  { coins: 100, amount: 100, bonus: 0 },
  { coins: 500, amount: 450, bonus: 50, popular: true },
  { coins: 1000, amount: 850, bonus: 150 },
  { coins: 2500, amount: 2000, bonus: 500 },
];

export const BuyCoinsDialog = ({ open, onOpenChange }: BuyCoinsDialogProps) => {
  const { profile } = useOutletContext<OutletContext>();
  const { toast } = useToast();
  const [selectedPackage, setSelectedPackage] = useState<CoinPackage | null>(null);
  const [status, setStatus] = useState<PurchaseStatus>("selecting");
  const [currentPurchaseId, setCurrentPurchaseId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!currentPurchaseId) return;

    const unsubscribe = subscribeToCoinPurchases((purchase) => {
      if (purchase.$id !== currentPurchaseId) return;

      if (purchase.status === "approved") {
        setStatus("approved");
        window.dispatchEvent(new CustomEvent("profile:coin-balance-updated", {
          detail: (profile?.coin_balance || 0) + purchase.coins_to_add,
        }));
        toast({
          title: "Coins added!",
          description: `${purchase.coins_to_add} coins have been added to your account.`,
        });
        setTimeout(() => {
          onOpenChange(false);
          resetDialog();
        }, 2000);
      }

      if (purchase.status === "rejected") {
        toast({
          title: "Purchase rejected",
          description: purchase.rejection_reason || "Please contact support for assistance.",
          variant: "destructive",
        });
        resetDialog();
      }
    });

    return () => {
      unsubscribe();
    };
  }, [currentPurchaseId, onOpenChange, profile?.coin_balance, toast]);

  const resetDialog = () => {
    setSelectedPackage(null);
    setStatus("selecting");
    setCurrentPurchaseId(null);
    setIsSubmitting(false);
  };

  const handleClose = () => {
    if (status === "pending") {
      toast({
        title: "Purchase in progress",
        description: "Your purchase is being processed. We will update your balance once it is approved.",
      });
    }

    onOpenChange(false);
    if (status !== "pending") {
      resetDialog();
    }
  };

  const handleSubmitPurchase = async () => {
    if (!profile || !selectedPackage) return;

    setIsSubmitting(true);
    try {
      const purchase = await createCoinPurchase({
        userId: profile.user_id,
        amount: selectedPackage.amount,
        coinsToAdd: selectedPackage.coins + selectedPackage.bonus,
        paymentMethod: "counter",
      });

      setCurrentPurchaseId(purchase.$id);
      setStatus("pending");
      toast({
        title: "Purchase request created",
        description: "Pay at the counter and a staff member will approve your coins.",
      });
    } catch (error) {
      console.error("Coin purchase failed:", error);
      toast({
        title: "Purchase failed",
        description: "Could not create your purchase request. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px] bg-background border-red-900/30">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display text-white flex items-center gap-2">
            <Coins className="w-6 h-6 text-primary" />
            BUY <span className="text-primary">COINS</span>
          </DialogTitle>
          <DialogDescription>
            Purchase coins to redeem rewards and unlock exclusive perks
          </DialogDescription>
        </DialogHeader>

        {status === "selecting" && (
          <div className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-3">
              {coinPackages.map((pkg) => (
                <button
                  key={pkg.coins}
                  onClick={() => {
                    setSelectedPackage(pkg);
                    setStatus("payment");
                  }}
                  className={cn(
                    "relative p-4 rounded-xl border-2 transition-all text-left",
                    "hover:border-primary/50 hover:bg-red-950/30",
                    "border-red-900/30 bg-red-950/20",
                    pkg.popular && "border-primary/50 bg-red-950/40"
                  )}
                >
                  {pkg.popular && <Badge className="absolute -top-2 -right-2 bg-primary">Popular</Badge>}
                  <div className="flex items-center gap-2 mb-2">
                    <Coins className="w-5 h-5 text-primary" />
                    <span className="text-2xl font-bold text-white">{pkg.coins}</span>
                  </div>
                  {pkg.bonus > 0 && <div className="text-sm text-green-400 mb-2">+{pkg.bonus} bonus coins</div>}
                  <div className="text-lg font-bold text-primary">Rs. {pkg.amount}</div>
                  <div className="text-xs text-muted-foreground">Total: {pkg.coins + pkg.bonus} coins</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {status === "payment" && selectedPackage && (
          <div className="space-y-4 mt-4">
            <div className="p-4 rounded-xl bg-red-950/30 border border-red-900/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-muted-foreground">Selected Package</span>
                <Button variant="ghost" size="sm" onClick={() => setStatus("selecting")}>
                  Change
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <Coins className="w-5 h-5 text-primary" />
                <span className="text-xl font-bold">{selectedPackage.coins + selectedPackage.bonus} coins</span>
                <span className="text-lg text-primary">Rs. {selectedPackage.amount}</span>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/30 text-left">
              <Coins className="w-5 h-5 text-yellow-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium text-yellow-300">Pay at the counter</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Visit the counter and pay Rs. {selectedPackage.amount} via cash or UPI. Staff approval will add the
                  coins to your account.
                </p>
              </div>
            </div>

            <Button className="w-full neon-glow" onClick={handleSubmitPurchase} disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating Request...
                </>
              ) : (
                "I Will Pay at the Counter"
              )}
            </Button>
          </div>
        )}

        {status === "pending" && selectedPackage && (
          <div className="space-y-6 mt-4 text-center py-8">
            <div className="w-20 h-20 mx-auto rounded-full bg-yellow-500/10 flex items-center justify-center">
              <Clock className="w-10 h-10 text-yellow-400 animate-pulse" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Waiting for Approval</h3>
              <p className="text-muted-foreground mb-4">
                Your purchase of {selectedPackage.coins + selectedPackage.bonus} coins for Rs. {selectedPackage.amount}
                is being reviewed by staff.
              </p>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-500/10 border border-yellow-500/30">
                <Loader2 className="w-4 h-4 animate-spin text-yellow-400" />
                <span className="text-sm text-yellow-400">Processing...</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              This usually takes less than 5 minutes. You will see the updated balance automatically.
            </p>
          </div>
        )}

        {status === "approved" && selectedPackage && (
          <div className="space-y-6 mt-4 text-center py-8">
            <div className="w-20 h-20 mx-auto rounded-full bg-green-500/10 flex items-center justify-center">
              <CheckCircle className="w-10 h-10 text-green-400" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Purchase approved!</h3>
              <p className="text-muted-foreground">
                {selectedPackage.coins + selectedPackage.bonus} coins have been added to your account.
              </p>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
