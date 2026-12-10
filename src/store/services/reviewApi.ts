import { createApi } from "@reduxjs/toolkit/query/react";
import { authBaseQuery } from "./baseQuery";
import type { CreateReviewInput, Review } from "@/types/review";

export const reviewApi = createApi({
  reducerPath: "reviewApi",
  baseQuery: authBaseQuery,
  tagTypes: ["ReviewList"],
  endpoints: (builder) => ({
    getChargerReviews: builder.query<Review[], string>({
      query: (chargerId) => `/chargers/${chargerId}/reviews`,
      transformResponse: (response: { reviews: Review[] }) => response.reviews,
      providesTags: (result, error, chargerId) => [
        { type: "ReviewList", id: chargerId },
      ],
    }),
    createChargerReview: builder.mutation<
      { success: boolean; review: Review },
      CreateReviewInput
    >({
      query: ({ chargerId, ...body }) => ({
        url: `/chargers/${chargerId}/reviews`,
        method: "POST",
        body,
      }),
      invalidatesTags: (result, error, { chargerId }) => [
        { type: "ReviewList", id: chargerId },
      ],
    }),
  }),
});

export const {
  useGetChargerReviewsQuery,
  useCreateChargerReviewMutation,
} = reviewApi;
