import { useEffect, useState, type ChangeEvent } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Check } from "lucide-react";
import { ProfileAvatar } from "@/components/shared/ProfileAvatar";
import { useToast } from "@/hooks/use-toast";
import { updateProfile } from "@/services";
import { replaceProfileAvatar } from "@/services/storageService";

const ANIME_AVATARS = [
  { emoji: "\u{1F977}", label: "Ninja" },
  { emoji: "\u{1F9D9}", label: "Wizard" },
  { emoji: "\u{1F9B8}", label: "Hero" },
  { emoji: "\u{1F9B9}", label: "Villain" },
  { emoji: "\u{1F9DB}", label: "Vampire" },
  { emoji: "\u{1F479}", label: "Oni" },
  { emoji: "\u{1F47A}", label: "Tengu" },
  { emoji: "\u{1F98A}", label: "Kitsune" },
  { emoji: "\u{1F409}", label: "Dragon" },
  { emoji: "\u{1F43A}", label: "Wolf" },
  { emoji: "\u{1F981}", label: "Lion" },
  { emoji: "\u{1F982}", label: "Scorpion" },
  { emoji: "\u{2694}\u{FE0F}", label: "Swordsman" },
  { emoji: "\u{1F5E1}\u{FE0F}", label: "Assassin" },
  { emoji: "\u{1F52E}", label: "Sorcerer" },
  { emoji: "\u{1F319}", label: "Moon Spirit" },
  { emoji: "\u{26A1}", label: "Lightning" },
  { emoji: "\u{1F525}", label: "Flame" },
  { emoji: "\u{1F30A}", label: "Water" },
  { emoji: "\u{1F338}", label: "Sakura" },
  { emoji: "\u{1F3AD}", label: "Mask" },
  { emoji: "\u{1F47E}", label: "Pixel" },
  { emoji: "\u{1F916}", label: "Mech" },
  { emoji: "\u{1F47D}", label: "Alien" },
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
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    setDisplayName(currentDisplayName || "");
    setSelectedAvatar(currentAvatar || "");
    setAvatarFile(null);
    setAvatarPreviewUrl(null);
  }, [open, currentAvatar, currentDisplayName]);

  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(avatarFile);
    setAvatarPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [avatarFile]);

  const handleSave = async () => {
    if (!displayName.trim()) {
      toast({ title: "Username required", variant: "destructive" });
      return;
    }

    setIsSaving(true);
    try {
      let nextAvatar = selectedAvatar || undefined;

      if (avatarFile) {
        nextAvatar = await replaceProfileAvatar(userId, avatarFile, currentAvatar);
      }

      await updateProfile(userId, {
        display_name: displayName.trim(),
        avatar_url: nextAvatar,
      });

      onSaved(displayName.trim(), nextAvatar || "");
      toast({ title: "Profile updated!" });
      onOpenChange(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to save profile";
      toast({ title: message, variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvatarUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      toast({ title: "Upload an image file", variant: "destructive" });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "Image must be 5 MB or smaller", variant: "destructive" });
      return;
    }

    setAvatarFile(file);
    setSelectedAvatar("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-background border-border">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold">Edit Profile</DialogTitle>
        </DialogHeader>

        <div className="space-y-5 pt-2">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-red-950/30 border border-border">
            <ProfileAvatar
              avatar={avatarPreviewUrl || selectedAvatar}
              name={displayName || currentDisplayName || "Player"}
              className="w-14 h-14 rounded-2xl border border-primary/30 bg-primary/10 text-2xl"
            />
            <div>
              <p className="font-semibold">{displayName || "Your Name"}</p>
              <p className="text-xs text-muted-foreground">Preview</p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="display-name">Display Name</Label>
            <Input
              id="display-name"
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              maxLength={24}
              placeholder="Enter your gamer tag"
              className="bg-red-950/30 border-2 border-red-900/50 hover:border-primary/70 focus:border-primary text-white"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="avatar-upload">Upload Avatar</Label>
            <Input
              id="avatar-upload"
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              className="bg-red-950/30 border-2 border-red-900/50 hover:border-primary/70 focus:border-primary text-white file:text-white"
            />
            <p className="text-xs text-muted-foreground">Stored in Appwrite Storage. Max size 5 MB.</p>
          </div>

          <div className="space-y-2">
            <Label>Choose Avatar</Label>
            <div className="grid grid-cols-6 gap-2 max-h-52 overflow-y-auto pr-1">
              {ANIME_AVATARS.map(({ emoji, label }) => (
                <button
                  key={emoji}
                  type="button"
                  title={label}
                  onClick={() => {
                    setAvatarFile(null);
                    setSelectedAvatar(emoji);
                  }}
                  className={`
                    w-full aspect-square text-2xl rounded-xl border-2 transition-all
                    flex items-center justify-center
                    ${
                      selectedAvatar === emoji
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
