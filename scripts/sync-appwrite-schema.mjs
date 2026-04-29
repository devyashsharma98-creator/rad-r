import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const DATABASE_ID = process.env.APPWRITE_DATABASE_ID || "arcade_os";
const DEFAULT_CLI_PATH = path.join(
  process.env.APPDATA || "",
  "npm",
  "node_modules",
  "appwrite-cli",
  "dist",
  "cli.cjs"
);

const cliPath = process.env.APPWRITE_CLI_PATH || (existsSync(DEFAULT_CLI_PATH) ? DEFAULT_CLI_PATH : null);

if (!cliPath) {
  console.error("Unable to locate Appwrite CLI. Set APPWRITE_CLI_PATH and try again.");
  process.exit(1);
}

const schema = {
  profiles: [
    { key: "created_at", type: "datetime" },
    { key: "updated_at", type: "datetime" },
  ],
  user_roles: [{ key: "created_at", type: "datetime" }],
  stations: [
    { key: "created_at", type: "datetime" },
    { key: "updated_at", type: "datetime" },
  ],
  devices: [
    { key: "last_heartbeat", type: "datetime" },
    { key: "firmware_version", type: "string", size: 64 },
    { key: "signal_strength", type: "integer" },
    { key: "created_at", type: "datetime" },
    { key: "updated_at", type: "datetime" },
  ],
  sessions: [
    { key: "started_at", type: "datetime" },
    { key: "ended_at", type: "datetime" },
    { key: "paused_at", type: "datetime" },
    { key: "notes", type: "string", size: 512 },
    { key: "created_at", type: "datetime" },
    { key: "updated_at", type: "datetime" },
  ],
  rewards: [
    { key: "created_at", type: "datetime" },
    { key: "updated_at", type: "datetime" },
  ],
  redemptions: [
    { key: "approved_by", type: "string", size: 128 },
    { key: "approved_at", type: "datetime" },
    { key: "fulfilled_at", type: "datetime" },
    { key: "notes", type: "string", size: 512 },
    { key: "created_at", type: "datetime" },
    { key: "updated_at", type: "datetime" },
  ],
  achievements: [{ key: "created_at", type: "datetime" }],
  user_achievements: [
    { key: "progress", type: "integer" },
    { key: "unlocked_at", type: "datetime" },
    { key: "created_at", type: "datetime" },
  ],
  transactions: [
    { key: "created_by", type: "string", size: 128 },
    { key: "created_at", type: "datetime" },
  ],
  bills: [
    { key: "paid_at", type: "datetime" },
    { key: "created_at", type: "datetime" },
  ],
  daily_missions: [{ key: "created_at", type: "datetime" }],
  user_missions: [{ key: "created_at", type: "datetime" }],
  bookings: [{ key: "created_at", type: "datetime" }],
  cafe_settings: [{ key: "updated_at", type: "datetime" }],
  pre_registrations: [
    { key: "email", type: "string", size: 255 },
    { key: "name", type: "string", size: 128 },
    { key: "phone", type: "string", size: 32 },
    { key: "position", type: "integer" },
    { key: "referral_code", type: "string", size: 64 },
    { key: "referral_count", type: "integer" },
    { key: "referred_by", type: "string", size: 64 },
    { key: "bonus_coins", type: "integer" },
    { key: "social_shares", type: "integer" },
    { key: "challenge_count", type: "integer" },
    { key: "total_coins_earned", type: "integer" },
    { key: "status", type: "string", size: 32 },
    { key: "source", type: "string", size: 64 },
    { key: "created_at", type: "datetime" },
    { key: "updated_at", type: "datetime" },
  ],
  pre_launch_challenges: [
    { key: "title", type: "string", size: 128 },
    { key: "description", type: "string", size: 512 },
    { key: "type", type: "string", size: 64 },
    { key: "reward_coins", type: "integer" },
    { key: "reward_xp", type: "integer" },
    { key: "difficulty", type: "string", size: 32 },
    { key: "requirement_type", type: "string", size: 64 },
    { key: "requirement_count", type: "integer" },
    { key: "icon_name", type: "string", size: 64 },
    { key: "is_active", type: "boolean" },
    { key: "sort_order", type: "integer" },
  ],
  user_challenges: [
    { key: "user_id", type: "string", size: 128 },
    { key: "challenge_id", type: "string", size: 128 },
    { key: "completed", type: "boolean" },
    { key: "progress", type: "integer" },
    { key: "target", type: "integer" },
    { key: "completed_at", type: "datetime" },
    { key: "reward_claimed", type: "boolean" },
    { key: "reward_claimed_at", type: "datetime" },
    { key: "created_at", type: "datetime" },
    { key: "updated_at", type: "datetime" },
  ],
  social_shares: [
    { key: "user_id", type: "string", size: 128 },
    { key: "platform", type: "string", size: 64 },
    { key: "shared_url", type: "string", size: 2048 },
    { key: "referrer_code", type: "string", size: 64 },
    { key: "conversions", type: "integer" },
    { key: "clicked", type: "boolean" },
    { key: "clicked_at", type: "datetime" },
    { key: "created_at", type: "datetime" },
  ],
  home_reviews: [
    { key: "name", type: "string", size: 128 },
    { key: "email", type: "string", size: 255 },
    { key: "rating", type: "integer" },
    { key: "review_text", type: "string", size: 2000 },
    { key: "location", type: "string", size: 128 },
    { key: "status", type: "string", size: 32 },
    { key: "source", type: "string", size: 64 },
    { key: "created_at", type: "datetime" },
    { key: "updated_at", type: "datetime" },
  ],
  survey_responses: [
    { key: "email", type: "string", size: 255 },
    { key: "coffee_preference", type: "string", size: 255 },
    { key: "coffee_styles", type: "string", size: 255 },
    { key: "playstation_genres", type: "string", size: 255 },
    { key: "cafe_games", type: "string", size: 255 },
    { key: "dj_interest", type: "string", size: 255 },
    { key: "answers_json", type: "string", size: 10000 },
    { key: "source", type: "string", size: 64 },
    { key: "created_at", type: "datetime" },
  ],
};

const collectionPermissions = {
  profiles: ['read("users")', 'create("users")', 'update("users")', 'delete("users")'],
  user_roles: ['read("users")'],
  stations: ['read("users")', 'create("users")', 'update("users")', 'delete("users")'],
  devices: ['read("users")', 'create("users")', 'update("users")', 'delete("users")'],
  sessions: ['read("users")', 'create("users")', 'update("users")', 'delete("users")'],
  rewards: ['read("users")', 'create("users")', 'update("users")', 'delete("users")'],
  redemptions: ['read("users")', 'create("users")', 'update("users")', 'delete("users")'],
  achievements: ['read("users")', 'create("users")', 'update("users")', 'delete("users")'],
  user_achievements: ['read("users")', 'create("users")', 'update("users")', 'delete("users")'],
  transactions: ['read("users")', 'create("users")', 'update("users")', 'delete("users")'],
  bills: ['read("users")', 'create("users")', 'update("users")', 'delete("users")'],
  daily_missions: ['read("users")', 'create("users")', 'update("users")', 'delete("users")'],
  user_missions: ['read("users")', 'create("users")', 'update("users")', 'delete("users")'],
  bookings: ['read("users")', 'create("users")', 'update("users")', 'delete("users")'],
  cafe_settings: ['read("users")', 'create("users")', 'update("users")', 'delete("users")'],
  launch_config: ['read("any")', 'create("users")', 'update("users")', 'delete("users")'],
  coin_purchases: ['read("users")', 'create("users")', 'update("users")', 'delete("users")'],
  event_subscribers: ['read("any")', 'create("any")', 'update("users")', 'delete("users")'],
  pre_registrations: ['read("any")', 'create("any")', 'update("any")'],
  user_challenges: ['read("any")', 'create("any")', 'update("any")'],
  pre_launch_challenges: ['read("any")'],
  social_shares: ['read("any")', 'create("any")'],
  home_reviews: ['create("any")'],
  survey_responses: ['create("any")'],
};

const collectionNames = {
  home_reviews: "Home Reviews",
  survey_responses: "Survey Responses",
};

function runCli(args, { expectJson = false } = {}) {
  const result = spawnSync("node", [cliPath, ...args], {
    cwd: process.cwd(),
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });

  if (result.status !== 0) {
    const message = (result.stderr || result.stdout || "").trim();
    throw new Error(message || `Appwrite CLI failed: ${args.join(" ")}`);
  }

  if (!expectJson) {
    return result.stdout.trim();
  }

  const stdout = result.stdout.trim();
  if (!stdout) {
    return null;
  }

  return JSON.parse(stdout);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildCreateArgs(collectionId, attribute) {
  switch (attribute.type) {
    case "string":
      return [
        "databases",
        "create-string-attribute",
        "--database-id",
        DATABASE_ID,
        "--collection-id",
        collectionId,
        "--key",
        attribute.key,
        "--size",
        String(attribute.size),
        "--required",
        "false",
      ];
    case "integer":
      return [
        "databases",
        "create-integer-attribute",
        "--database-id",
        DATABASE_ID,
        "--collection-id",
        collectionId,
        "--key",
        attribute.key,
        "--required",
        "false",
      ];
    case "float":
      return [
        "databases",
        "create-float-attribute",
        "--database-id",
        DATABASE_ID,
        "--collection-id",
        collectionId,
        "--key",
        attribute.key,
        "--required",
        "false",
      ];
    case "boolean":
      return [
        "databases",
        "create-boolean-attribute",
        "--database-id",
        DATABASE_ID,
        "--collection-id",
        collectionId,
        "--key",
        attribute.key,
        "--required",
        "false",
      ];
    case "datetime":
      return [
        "databases",
        "create-datetime-attribute",
        "--database-id",
        DATABASE_ID,
        "--collection-id",
        collectionId,
        "--key",
        attribute.key,
        "--required",
        "false",
      ];
    default:
      throw new Error(`Unsupported attribute type: ${attribute.type}`);
  }
}

async function ensureAttribute(collectionId, attribute) {
  const attributes = runCli(
    ["databases", "list-attributes", "--database-id", DATABASE_ID, "--collection-id", collectionId, "--json"],
    { expectJson: true }
  )?.attributes || [];
  const existing = attributes.find((item) => item.key === attribute.key);

  if (existing) {
    return existing;
  }

  console.log(`Creating ${collectionId}.${attribute.key} (${attribute.type})`);
  runCli(buildCreateArgs(collectionId, attribute));

  for (let attempt = 0; attempt < 20; attempt += 1) {
    await sleep(1000);
    const refreshed = runCli(
      ["databases", "list-attributes", "--database-id", DATABASE_ID, "--collection-id", collectionId, "--json"],
      { expectJson: true }
    )?.attributes || [];
    const created = refreshed.find((item) => item.key === attribute.key);
    if (created?.status === "available") {
      return created;
    }
  }

  throw new Error(`Timed out waiting for ${collectionId}.${attribute.key}`);
}

function getDocuments(collectionId) {
  return (
    runCli(
      ["databases", "list-documents", "--database-id", DATABASE_ID, "--collection-id", collectionId, "--json"],
      { expectJson: true }
    )?.documents || []
  );
}

function updateDocument(collectionId, documentId, data) {
  runCli([
    "databases",
    "update-document",
    "--database-id",
    DATABASE_ID,
    "--collection-id",
    collectionId,
    "--document-id",
    documentId,
    "--data",
    JSON.stringify(data),
  ]);
}

function samePermissions(current, desired) {
  return JSON.stringify([...current].sort()) === JSON.stringify([...desired].sort());
}

function getCollection(collectionId) {
  try {
    return runCli(
      ["databases", "get-collection", "--database-id", DATABASE_ID, "--collection-id", collectionId, "--json"],
      { expectJson: true }
    );
  } catch (error) {
    if (error.message.includes("Collection with the requested ID")) {
      return null;
    }
    throw error;
  }
}

function ensureCollection(collectionId) {
  const existing = getCollection(collectionId);
  if (existing) {
    return existing;
  }

  const name = collectionNames[collectionId] || collectionId.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
  const desiredPermissions = collectionPermissions[collectionId] || [];
  console.log(`Creating collection ${collectionId}`);
  runCli([
    "databases",
    "create-collection",
    "--database-id",
    DATABASE_ID,
    "--collection-id",
    collectionId,
    "--name",
    name,
    "--document-security",
    "false",
    "--enabled",
    "true",
    "--permissions",
    ...desiredPermissions,
  ]);

  return getCollection(collectionId);
}

function ensureCollectionPermissions(collectionId) {
  const desiredPermissions = collectionPermissions[collectionId];
  if (!desiredPermissions) {
    return;
  }

  const collection = ensureCollection(collectionId);

  if (samePermissions(collection.$permissions || [], desiredPermissions)) {
    return;
  }

  console.log(`Updating permissions for ${collectionId}`);
  runCli([
    "databases",
    "update-collection",
    "--database-id",
    DATABASE_ID,
    "--collection-id",
    collectionId,
    "--name",
    collection.name,
    "--document-security",
    String(collection.documentSecurity),
    "--enabled",
    String(collection.enabled),
    "--purge",
    "true",
    "--permissions",
    ...desiredPermissions,
  ]);
}

async function backfillTimestamps(collectionId) {
  const expectedKeys = new Set((schema[collectionId] || []).map((attribute) => attribute.key));
  const docs = getDocuments(collectionId);
  for (const doc of docs) {
    const patch = {};
    if (expectedKeys.has("created_at") && !doc.created_at && doc.$createdAt) {
      patch.created_at = doc.$createdAt;
    }
    if (expectedKeys.has("updated_at") && !doc.updated_at && doc.$updatedAt) {
      patch.updated_at = doc.$updatedAt;
    }
    if (collectionId === "bills" && doc.status === "paid" && !doc.paid_at && doc.$updatedAt) {
      patch.paid_at = doc.$updatedAt;
    }
    if (collectionId === "sessions" && !doc.started_at && doc.$createdAt) {
      patch.started_at = doc.$createdAt;
    }
    if (collectionId === "devices" && !doc.last_heartbeat && doc.$updatedAt) {
      patch.last_heartbeat = doc.$updatedAt;
    }

    if (Object.keys(patch).length > 0) {
      console.log(`Backfilling ${collectionId}/${doc.$id}`);
      updateDocument(collectionId, doc.$id, patch);
    }
  }
}

async function main() {
  for (const collectionId of Object.keys(collectionPermissions)) {
    ensureCollection(collectionId);
    ensureCollectionPermissions(collectionId);
  }

  for (const [collectionId, attributes] of Object.entries(schema)) {
    for (const attribute of attributes) {
      await ensureAttribute(collectionId, attribute);
    }
    await backfillTimestamps(collectionId);
  }

  console.log("Appwrite schema sync complete.");
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
