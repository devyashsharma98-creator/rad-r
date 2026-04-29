import { beforeEach, describe, expect, it, vi } from "vitest";
import { databases, ID } from "@/integrations/appwrite/client";
import { submitHomeReview, submitSurveyResponse } from "../publicFeedbackService";

vi.mock("@/integrations/appwrite/client", () => ({
  databases: {
    createDocument: vi.fn(),
  },
  ID: {
    unique: vi.fn(() => "generated-id"),
  },
}));

describe("public feedback submissions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(databases.createDocument).mockResolvedValue({ $id: "generated-id" });
  });

  it("stores homepage reviews as pending public submissions", async () => {
    await submitHomeReview({
      name: "Mohnish",
      email: "mohnish@example.com",
      rating: 5,
      reviewText: "Great cafe and gaming setup.",
      location: "Indore",
    });

    expect(ID.unique).toHaveBeenCalled();
    expect(databases.createDocument).toHaveBeenCalledWith(
      "arcade_os",
      "home_reviews",
      "generated-id",
      expect.objectContaining({
        name: "Mohnish",
        email: "mohnish@example.com",
        rating: 5,
        review_text: "Great cafe and gaming setup.",
        location: "Indore",
        status: "pending",
        source: "cafe-landing",
      })
    );
  });

  it("stores survey answers as JSON against the submitted email", async () => {
    await submitSurveyResponse({
      email: "guest@example.com",
      answers: {
        "Favorite zone": "PC",
        "Visit frequency": "Weekly",
      },
      source: "homepage-survey",
    });

    expect(databases.createDocument).toHaveBeenCalledWith(
      "arcade_os",
      "survey_responses",
      "generated-id",
      expect.objectContaining({
        email: "guest@example.com",
        answers_json: JSON.stringify({
          "Favorite zone": "PC",
          "Visit frequency": "Weekly",
        }),
        source: "homepage-survey",
      })
    );
  });
});
