import { functions } from "@/integrations/appwrite/client";
import { APPWRITE_CONFIG } from "@/integrations/appwrite/types";

interface ExecuteRadroomOpsInput {
  action: string;
  payload?: Record<string, unknown>;
}

export async function executeRadroomOps(input: ExecuteRadroomOpsInput) {
  return functions.createExecution({
    functionId: APPWRITE_CONFIG.FUNCTIONS.radroom_ops,
    body: JSON.stringify(input),
    async: true,
  });
}
