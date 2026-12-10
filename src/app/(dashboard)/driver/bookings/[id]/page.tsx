"use client";
import { use, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import Container from "@/components/Container/Container";
import Typography from "@/components/Typography/Typography";
import Button from "@/components/Button/Button";
import Spinner from "@/components/Spinner/Spinner";
import ProtectedRoute from "@/components/ProtectedRoute/ProtectedRoute";
import { useGetBookingByIdQuery, useCancelBookingMutation } from "@/store/services/bookingApi";
import toast from "react-hot-toast";
// import { useDriverBookingRealtime } from "@/hooks/useBookingRealtime";
import { markAsSelfMutated } from "@/lib/realtimeUtils";
import { useCreateChargerReviewMutation } from "@/store/services/reviewApi";
import type { Review } from "@/types/review";

interface PageProps {
  params: Promise<{ id: string }>;
}

function getReviewErrorMessage(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "data" in error &&
    typeof error.data === "object" &&
    error.data !== null &&
    "error" in error.data &&
    typeof error.data.error === "string"
  ) {
    return error.data.error;
  }

  return "Could not submit your review. Please try again.";
}

export default function BookingDetailsPage({ params }: PageProps) {
  const { id } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const isNew = searchParams.get("new") === "true";
  const [reviewContent, setReviewContent] = useState("");
  const [submittedReview, setSubmittedReview] = useState<Review | null>(null);

  const { data: booking, isLoading, isError } = useGetBookingByIdQuery(id, {
    pollingInterval: 60_000,
    refetchOnMountOrArgChange: true,
  });
  const [cancelBooking, { isLoading: isCancelling }] = useCancelBookingMutation();
  const [createReview, { isLoading: isSubmittingReview }] =
    useCreateChargerReviewMutation();

  const handleReviewSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!booking?.charger_id) return;

    try {
      const result = await createReview({
        chargerId: booking.charger_id,
        bookingId: booking.id,
        content: reviewContent,
      }).unwrap();
      setSubmittedReview(result.review);
      setReviewContent("");
      toast.success("Your review was submitted");
    } catch (error) {
      toast.error(getReviewErrorMessage(error));
    }
  };

  const handleCancel = async () => {
  if (!confirm("Are you sure you want to cancel this booking?")) return;

  try {
    markAsSelfMutated(id);
    await cancelBooking(id).unwrap();
    toast.success("Booking cancelled");
    router.push("/driver/bookings");
  } catch (error) {
    toast.error("Failed to cancel booking");
  }
};

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" color="#365314" />
      </div>
    );
  }

  if (isError || !booking) {
    return (
      <section className="min-h-screen py-20 bg-[#FAFAFA]">
        <Container>
          <div className="max-w-xl mx-auto text-center">
            <div className="bg-white rounded-2xl p-12 border border-[#E5E5E5]">
              <div className="text-6xl mb-4">😕</div>
              <Typography variant="h3" weight={600} className="text-black-900 mb-2">
                Booking Not Found
              </Typography>
              <Link href="/driver/bookings">
                <Button
                  text="View All Bookings"
                  bg="#d9f99d"
                  color="#101010"
                  hoverBg="#bef264"
                  variant="lg"
                />
              </Link>
            </div>
          </div>
        </Container>
      </section>
    );
  }

  const bookingDate = new Date(booking.booking_date).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const statusColors = {
    pending: "bg-yellow-100 text-yellow-700",
    confirmed: "bg-green-100 text-green-700",
    completed: "bg-blue-100 text-blue-700",
    cancelled: "bg-red-100 text-red-700",
  };

  const canCancel = ["pending", "confirmed"].includes(booking.status);
  const review = booking.review ?? submittedReview;

  return (
    <ProtectedRoute allowedRole="driver">
      <section className="min-h-screen py-20 bg-[#FAFAFA]">
        <Container>
          <div className="max-w-2xl mx-auto">
            {/* Success Banner (for new bookings) */}
            {isNew && booking.status === "confirmed" && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6 flex items-center gap-3">
                <span className="text-2xl">✅</span>
                <div>
                  <Typography variant="para" weight={600} className="text-green-700">
                    Booking Confirmed!
                  </Typography>
                  <Typography variant="chip" className="text-green-600">
                    Your charging session has been booked successfully.
                  </Typography>
                </div>
              </div>
            )}

            {/* Header */}
            <div className="flex justify-between items-start mb-6">
              <div>
                <Typography variant="h2" weight={600} className="text-black-900">
                  Booking Details
                </Typography>
                <Typography variant="chip" className="text-black-500 mt-1">
                  Booking ID: {booking.id.slice(0, 8)}...
                </Typography>
              </div>
              <span className={`px-3 py-1 text-sm font-medium rounded-full capitalize ${statusColors[booking.status]}`}>
                {booking.status}
              </span>
            </div>

            {/* Charger Card */}
            {booking.charger && (
              <div className="bg-white rounded-xl p-4 border border-[#E5E5E5] mb-6">
                <div className="flex gap-4">
                  <div className="relative w-24 h-24 rounded-lg overflow-hidden bg-[#F9F9F9] shrink-0">
                    {booking.charger.photo_url ? (
                      <Image
                        src={booking.charger.photo_url}
                        alt={booking.charger.title}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-3xl">🔌</span>
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <Typography variant="h4" weight={600} className="text-black-900">
                      {booking.charger.title}
                    </Typography>
                    <Typography variant="chip" className="text-black-500 mt-1">
                      {booking.charger.address}
                    </Typography>
                    {booking.charger.host && (
                      <Typography variant="chip" className="text-black-400 mt-1">
                        Hosted by {booking.charger.host.name}
                      </Typography>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Booking Details Card */}
            <div className="bg-white rounded-2xl p-6 md:p-8 border border-[#E5E5E5] mb-6">
              <Typography variant="h4" weight={600} className="text-black-900 mb-4">
                Session Details
              </Typography>

              <div className="space-y-4">
                <div className="flex justify-between items-center pb-4 border-b border-[#E5E5E5]">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">📅</span>
                    <Typography variant="para" className="text-black-600">
                      Date
                    </Typography>
                  </div>
                  <Typography variant="para" weight={600} className="text-black-900">
                    {bookingDate}
                  </Typography>
                </div>

                <div className="flex justify-between items-center pb-4 border-b border-[#E5E5E5]">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">⏰</span>
                    <Typography variant="para" className="text-black-600">
                      Time
                    </Typography>
                  </div>
                  <Typography variant="para" weight={600} className="text-black-900">
                    {booking.start_time} - {booking.end_time}
                  </Typography>
                </div>

                <div className="flex justify-between items-center pb-4 border-b border-[#E5E5E5]">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">⚡</span>
                    <Typography variant="para" className="text-black-600">
                      Duration
                    </Typography>
                  </div>
                  <Typography variant="para" weight={600} className="text-black-900">
                    {parseInt(booking.end_time) - parseInt(booking.start_time)} hour(s)
                  </Typography>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <Typography variant="h4" weight={600} className="text-black-900">
                    Total Amount
                  </Typography>
                  <Typography variant="h3" weight={600} className="text-[#365314]">
                    ₹{booking.total_price}
                  </Typography>
                </div>
              </div>
            </div>

            {booking.status === "completed" && (
              <div className="bg-white rounded-2xl p-6 md:p-8 border border-[#E5E5E5] mb-6">
                <Typography variant="h4" weight={600} className="text-black-900 mb-2">
                  Charger Review
                </Typography>
                {review ? (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${
                          review.sentiment === "positive"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {review.sentiment} feedback
                      </span>
                      <Typography variant="chip" className="text-black-500">
                        AI sentiment
                      </Typography>
                    </div>
                    <Typography variant="para" className="text-black-700 whitespace-pre-wrap">
                      {review.content}
                    </Typography>
                  </div>
                ) : (
                  <form onSubmit={handleReviewSubmit}>
                    <Typography variant="para" className="text-black-600 mb-4">
                      How was your charging experience? AI will classify your feedback as positive or negative.
                    </Typography>
                    <label htmlFor="charger-review" className="sr-only">
                      Your charger experience
                    </label>
                    <textarea
                      id="charger-review"
                      value={reviewContent}
                      onChange={(event) => setReviewContent(event.target.value)}
                      minLength={10}
                      maxLength={2000}
                      required
                      rows={4}
                      placeholder="Share details about your charging experience (10–2000 characters)"
                      className="w-full resize-y rounded-xl border border-[#D4D4D4] p-3 text-black-900 outline-none focus:border-[#65A30D]"
                    />
                    <div className="mt-3 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
                      <Typography variant="chip" className="text-black-500">
                        {reviewContent.length}/2000 characters
                      </Typography>
                      <Button
                        text={isSubmittingReview ? "Analyzing..." : "Submit Review"}
                        type="submit"
                        bg="#d9f99d"
                        color="#101010"
                        hoverBg="#bef264"
                        variant="sm"
                        disabled={
                          isSubmittingReview || reviewContent.trim().length < 10
                        }
                        icon={
                          isSubmittingReview ? (
                            <Spinner size="sm" color="#365314" />
                          ) : undefined
                        }
                      />
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/driver/bookings" className="flex-1">
                <Button
                  text="View All Bookings"
                  bg="#FFFFFF"
                  color="#365314"
                  hoverBg="#F9F9F9"
                  boxShadow="inset 0 0 0 1px #E5E5E5"
                  variant="lg"
                  className="w-full"
                />
              </Link>

              {canCancel && (
                <Button
                  text={isCancelling ? "Cancelling..." : "Cancel Booking"}
                  bg="#FFFFFF"
                  color="#DC2626"
                  hoverBg="#FEE2E2"
                  boxShadow="inset 0 0 0 1px #E5E5E5"
                  variant="lg"
                  className="flex-1"
                  onClick={handleCancel}
                  icon={isCancelling ? <Spinner size="sm" color="#DC2626" /> : undefined}
                />
              )}
            </div>
          </div>
        </Container>
      </section>
    </ProtectedRoute>
  );
}