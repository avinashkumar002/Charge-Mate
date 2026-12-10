export type ReviewSentiment = "positive" | "negative";

export interface Review {
  id: string;
  charger_id: string;
  booking_id: string;
  driver_id: string;
  content: string;
  sentiment: ReviewSentiment;
  sentiment_model: string;
  created_at: string;
  driver: {
    name: string;
  };
}

export interface CreateReviewInput {
  chargerId: string;
  bookingId: string;
  content: string;
}
