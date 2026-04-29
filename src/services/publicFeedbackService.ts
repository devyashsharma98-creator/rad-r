import { ID, databases } from "@/integrations/appwrite/client";
import {
  APPWRITE_CONFIG,
  type HomeReview,
  type SurveyResponse,
} from "@/integrations/appwrite/types";

const DB_ID = APPWRITE_CONFIG.DATABASE_ID;
const COLLECTIONS = APPWRITE_CONFIG.COLLECTIONS;

export interface SubmitHomeReviewInput {
  name: string;
  email: string;
  rating: number;
  reviewText: string;
  location?: string;
  source?: string;
}

export interface SubmitSurveyResponseInput {
  email: string;
  answers: Record<string, string | number | boolean | string[] | null>;
  source?: string;
}

const clampRating = (rating: number) => Math.min(5, Math.max(1, Math.round(rating)));

export async function submitHomeReview(input: SubmitHomeReviewInput): Promise<HomeReview> {
  const now = new Date().toISOString();

  return databases.createDocument<HomeReview>(DB_ID, COLLECTIONS.home_reviews, ID.unique(), {
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    rating: clampRating(input.rating),
    review_text: input.reviewText.trim(),
    location: input.location?.trim() || null,
    status: "pending",
    source: input.source || "cafe-landing",
    created_at: now,
    updated_at: now,
  });
}

export async function submitSurveyResponse(input: SubmitSurveyResponseInput): Promise<SurveyResponse> {
  return databases.createDocument<SurveyResponse>(DB_ID, COLLECTIONS.survey_responses, ID.unique(), {
    email: input.email.trim().toLowerCase(),
    answers_json: JSON.stringify(input.answers),
    source: input.source || "web",
    created_at: new Date().toISOString(),
  });
}
