import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { updateProfile } from "@/services";

const ANIME_AVATARS = [
  { emoji: "🥷", label: "Ninja" },
  { emoji: "🧙", label: "Wizard" },
  { emoji: "🦸", label: "Hero" },
  { emoji: "🦹", label: "Villain" },
  { emoji: "🧛", label: "Vampire" },
  { emoji: "👹", label: "Oni" },
  { emoji: "👺", label: "Tengu" },
  { emoji: "🦊", label: "Kitsune" },
  { emoji: "🐉", label: "Dragon" },
  { emoji: "🐺", label: "Wolf" },
  { emoji: "🦁", label: "Lion" },
  { emoji: "🦂", label: "Scorpion" },
  { emoji: "⚔️", label: "Swordsman" },
  { emoji: "🗡️", label: "Assassin" },
  { emoji: "🔮", label: "Sorcerer" },
  { emoji: "🌙", label: "Moon Spirit" },
  { emoji: "⚡", label: "Lightning" },
  { emoji: "🔥", label: "Flame" },
  { emoji: "🌊", label: "Water" },
  { emoji: "🌸", label: "Sakura" },
  { emoji: "🎭", label: "Mask" },
  { emoji: "👾", label: "Pixel" },
  { emoji: "🤖", label: "Mech" },
  { emoji: "👽", label: "Alien" },
];

interface EditProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  currentDisplayName: string | null;
  currentAvatar: string | null;
  onSaved: (displayName: string, avatar: string) => void;
}

export function EditProfileDialog({
  open,
  onOpenChange,
  userId,
  currentDisplayName,
  currentAvatar,
  onSaved,
}: EditProfileDialogProps) {
  const { toast } = useToast();
  const [displayName, setDisplayName] = useState(currentDisplayName || "");
  const [selectedAvatar, setSelectedAvatar] = useState(currentAvatar || "");
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!displayName.trim()) {
      toast({ title: "Username required", variant: "destructive" });
      return;
    }
    setIsSaving(true);
    try {
      await updateProfile(userId, {
        display_name: displayName.trim(),
        avatar_url: selectedAvatar || undefined,
      });
      onSaved(displayName.trim(), selectedAvatar);
      toast({ title: "Profile updated!" });
      onOpenChange(false);
    } catch {
      toast({ title: "Failed to save profile", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-background border-border">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold">Edit Profile</DialogTitle>
        </DialogHeader>

        <div className="space-y-5 pt-2">
          {/* Preview */}
          <div className="flex items-center gap-3 p-3 rounded-xl bg-red-950/30 border border-border">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/30 flex items-center justify-center text-3xl">
              {selectedAvatar || "🎮"}
            </div>
            <div>
              <p className="font-semibold">{displayName || "Your Name"}</p>
              <p className="text-xs text-muted-foreground">Preview</p>
            </div>
          </div>

          {/* Username */}
          <div className="space-y-2">
            <Label htmlFor="display-name">Display Name</Label>
            <Input
              id="display-name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={24}
              placeholder="Enter your gamer tag"
              className="bg-red-950/30 border-2 border-red-900/50 hover:border-primary/70 focus:border-primary text-white"
            />
          </div>

          {/* Avatar grid */}
          <div className="space-y-2">
            <Label>Choose Avatar</Label>
            <div className="grid grid-cols-6 gap-2 max-h-52 overflow-y-auto pr-1">
              {ANIME_AVATARS.map(({ emoji, label }) => (
                <button
                  key={emoji}
                  type="button"
                  title={label}
                  onClick={() => setSelectedAvatar(emoji)}
                  className={`
                    w-full aspect-square text-2xl rounded-xl border-2 transition-all
                    flex items-center justify-center
                    ${selectedAvatar === emoji
                      ? "border-primary bg-primary/20 scale-110"
                      : "border-border bg-red-950/20 hover:border-primary/50 hover:bg-primary/10"
                    }
                  `}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <Button
            className="w-full neon-glow"
            onClick={handleSave}
            disabled={isSaving || !displayName.trim()}
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <Check className="w-4 h-4 mr-2" />
            )}
            Save Profile
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
