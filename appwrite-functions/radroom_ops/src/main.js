import { Client, ID, Messaging } from "node-appwrite";

const FALLBACK_ENDPOINT = "https://fra.cloud.appwrite.io/v1";
const FALLBACK_TOPIC_ID = "radroom_updates";

function getEventName(req) {
  return req.headers["x-appwrite-event"] || "manual.execution";
}

function getPayload(req) {
  if (req.bodyJson && typeof req.bodyJson === "object") {
    return req.bodyJson;
  }

  return {};
}

function buildSubject(eventName) {
  if (eventName.includes("pre_registrations")) {
    return "New RAD ROOM pre-registration";
  }

  if (eventName.includes("event_subscribers")) {
    return "New RAD ROOM event subscriber";
  }

  if (eventName.includes("coin_purchases")) {
    return "New RAD ROOM coin purchase";
  }

  return "RAD ROOM Appwrite event";
}

function buildContent(eventName, payload) {
  const lines = [
    `Event: ${eventName}`,
    "",
    "Payload:",
    JSON.stringify(payload, null, 2),
  ];

  return lines.join("\n");
}

export default async ({ req, res, log, error }) => {
  const eventName = getEventName(req);
  const payload = getPayload(req);
  const projectId = process.env.APPWRITE_FUNCTION_PROJECT_ID;
  const apiKey = req.headers["x-appwrite-key"] || process.env.APPWRITE_FUNCTION_API_KEY;
  const endpoint = process.env.APPWRITE_FUNCTION_API_ENDPOINT || FALLBACK_ENDPOINT;
  const topicId = process.env.APPWRITE_TOPIC_UPDATES || FALLBACK_TOPIC_ID;

  log(`Processing ${eventName}`);

  if (!projectId || !apiKey) {
    error("Missing Appwrite runtime credentials for RAD ROOM ops function.");
    return res.json(
      {
        ok: false,
        reason: "missing_runtime_credentials",
        eventName,
      },
      500
    );
  }

  const client = new Client().setEndpoint(endpoint).setProject(projectId).setKey(apiKey);
  const messaging = new Messaging(client);

  try {
    const message = await messaging.createEmail({
      messageId: ID.unique(),
      subject: buildSubject(eventName),
      content: buildContent(eventName, payload),
      topics: [topicId],
      draft: false,
      html: false,
    });

    log(`Queued messaging event ${message.$id} for topic ${topicId}`);

    return res.json({
      ok: true,
      eventName,
      topicId,
      messageId: message.$id,
    });
  } catch (cause) {
    const reason = cause instanceof Error ? cause.message : String(cause);
    error(`RAD ROOM ops messaging fallback: ${reason}`);

    return res.json(
      {
        ok: false,
        eventName,
        topicId,
        reason: "messaging_not_ready",
        detail: reason,
      },
      202
    );
  }
};
