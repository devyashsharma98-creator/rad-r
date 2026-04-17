import { cn } from "@/lib/utils";

interface ProfileAvatarProps {
  avatar?: string | null;
  name?: string | null;
  className?: string;
  imageClassName?: string;
  fallbackClassName?: string;
}

function isImageAvatar(value?: string | null): boolean {
  if (!value) {
    return false;
  }

  return (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("data:image/") ||
    value.startsWith("blob:")
  );
}

function getFallbackLabel(name?: string | null): string {
  const trimmed = name?.trim();
  if (!trimmed) {
    return "P";
  }

  return trimmed.charAt(0).toUpperCase();
}

export function ProfileAvatar({
  avatar,
  name,
  className,
  imageClassName,
  fallbackClassName,
}: ProfileAvatarProps) {
  if (isImageAvatar(avatar)) {
    return (
      <img
        src={avatar}
        alt={`${name || "Player"} avatar`}
        className={cn("object-cover", className, imageClassName)}
      />
    );
  }

  return (
    <div className={cn("flex items-center justify-center", className, fallbackClassName)}>
      {avatar || getFallbackLabel(name)}
    </div>
  );
}
