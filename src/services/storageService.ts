import { ID, Permission, Role, storage } from "@/integrations/appwrite/client";
import { APPWRITE_CONFIG } from "@/integrations/appwrite/types";

const PROFILE_AVATAR_BUCKET_ID = APPWRITE_CONFIG.BUCKETS.profile_avatars;

function extractAppwriteFileId(url: string): string | null {
  try {
    const parsed = new URL(url);
    const match = parsed.pathname.match(/\/storage\/buckets\/([^/]+)\/files\/([^/]+)/);

    if (!match) {
      return null;
    }

    const [, bucketId, fileId] = match;
    if (bucketId !== PROFILE_AVATAR_BUCKET_ID) {
      return null;
    }

    return fileId;
  } catch {
    return null;
  }
}

export function getProfileAvatarUrl(fileId: string): string {
  return storage.getFileView({
    bucketId: PROFILE_AVATAR_BUCKET_ID,
    fileId,
  });
}

export async function replaceProfileAvatar(
  userId: string,
  file: File,
  previousAvatarUrl?: string | null
): Promise<string> {
  const uploaded = await storage.createFile({
    bucketId: PROFILE_AVATAR_BUCKET_ID,
    fileId: ID.unique(),
    file,
    permissions: [
      Permission.read(Role.any()),
      Permission.update(Role.user(userId)),
      Permission.delete(Role.user(userId)),
    ],
  });

  const nextAvatarUrl = getProfileAvatarUrl(uploaded.$id);
  const previousFileId = previousAvatarUrl ? extractAppwriteFileId(previousAvatarUrl) : null;

  if (previousFileId) {
    try {
      await storage.deleteFile({
        bucketId: PROFILE_AVATAR_BUCKET_ID,
        fileId: previousFileId,
      });
    } catch (error) {
      console.warn("Failed to remove previous avatar file", error);
    }
  }

  return nextAvatarUrl;
}
