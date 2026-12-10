"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Typography from "@/components/Typography/Typography";
import Button from "@/components/Button/Button";
import { CHARGER_TYPES, POWER_OUTPUTS } from "@/schemas/chargerSchema";
import type { Charger } from "@/types/charger";
import LocationMap from "@/components/LocationMap/LocationMap";
import { useGetChargerReviewsQuery } from "@/store/services/reviewApi";
import {
  addDaysToDateKey,
  BOOKING_TIME_ZONE,
  getDateKeyInTimeZone,
} from "@/lib/bookingTime";

interface ChargerDetailsClientProps {
  charger: Charger;
}

export default function ChargerDetailsClient({ charger }: ChargerDetailsClientProps) {
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState("");
  const {
    data: reviews = [],
    isLoading: areReviewsLoading,
    isError: reviewsFailed,
    refetch: refetchReviews,
  } = useGetChargerReviewsQuery(charger.id);

  const chargerTypeLabel =
    CHARGER_TYPES.find((t) => t.value === charger.charger_type)?.label ||
    charger.charger_type;

  const powerOutputLabel =
    POWER_OUTPUTS.find((p) => p.value === charger.power_output)?.label ||
    `${charger.power_output} kW`;

  // Generate next 7 days for booking
  const getNextDays = () => {
    const days = [];
    const today = getDateKeyInTimeZone();
    for (let i = 0; i < 7; i++) {
      const value = addDaysToDateKey(today, i);
      const date = new Date(`${value}T12:00:00.000Z`);
      days.push({
        value,
        label: i === 0 ? "Today" : i === 1 ? "Tomorrow" : date.toLocaleDateString("en-IN", {
          weekday: "short",
          day: "numeric",
          month: "short",
          timeZone: BOOKING_TIME_ZONE,
        }),
      });
    }
    return days;
  };

  const nextDays = getNextDays();

  return (
    <div className="max-w-5xl mx-auto">
      {/* Back Button */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-black-600 hover:text-black-900 mb-6"
      >
        <span>←</span>
        <span>Back to Search</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Image */}
          <div className="relative w-full h-64 md:h-80 rounded-2xl overflow-hidden bg-[#F9F9F9]">
            {charger.photo_url ? (
              <Image
                src={charger.photo_url}
                alt={charger.title}
                fill
                className="object-cover"
                priority
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-8xl">🔌</span>
              </div>
            )}
          </div>

          {/* Details Card */}
          <div className="bg-white rounded-2xl p-6 md:p-8 border border-[#E5E5E5]">
            <div className="flex justify-between items-start mb-4">
              <div>
                <Typography variant="h2" weight={600} className="text-black-900">
                  {charger.title}
                </Typography>
                {charger.host && (
                  <Typography variant="para" className="text-black-500 mt-1">
                    Hosted by {charger.host.name}
                  </Typography>
                )}
              </div>
              <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                charger.status === "active"
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-100 text-gray-600"
              }`}>
                {charger.status === "active" ? "Available" : "Unavailable"}
              </span>
            </div>

            {/* Specs Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-[#F9F9F9] rounded-xl p-4">
                <Typography variant="chip" className="text-black-500">
                  Charger Type
                </Typography>
                <Typography variant="para" weight={600} className="text-black-900 mt-1">
                  {chargerTypeLabel}
                </Typography>
              </div>
              <div className="bg-[#F9F9F9] rounded-xl p-4">
                <Typography variant="chip" className="text-black-500">
                  Power Output
                </Typography>
                <Typography variant="para" weight={600} className="text-black-900 mt-1">
                  {powerOutputLabel}
                </Typography>
              </div>
              <div className="bg-[#F9F9F9] rounded-xl p-4">
                <Typography variant="chip" className="text-black-500">
                  Available
                </Typography>
                <Typography variant="para" weight={600} className="text-black-900 mt-1">
                  {charger.available_start} - {charger.available_end}
                </Typography>
              </div>
              <div className="bg-[#F9F9F9] rounded-xl p-4">
                <Typography variant="chip" className="text-black-500">
                  Price
                </Typography>
                <Typography variant="para" weight={600} className="text-[#365314] mt-1">
                  ₹{charger.price_per_hour}/hr
                </Typography>
              </div>

            </div>

            {/* Location */}
<div className="border-t border-[#E5E5E5] pt-6">
  <Typography variant="h4" weight={600} className="text-black-900 mb-3">
    Location
  </Typography>

  {charger.latitude && charger.longitude && (
    <div className="mb-3">
      <LocationMap
        latitude={charger.latitude}
        longitude={charger.longitude}
        title={charger.title}
      />
    </div>
  )}

  <div className="flex items-start gap-3">
    <span className="text-xl">📍</span>
    <div className="flex-1">
      <Typography variant="para" className="text-black-800">
        {charger.address}
      </Typography>
      <Typography variant="chip" className="text-black-500 mt-1">
        Pincode: {charger.pincode}
      </Typography>
    </div>
    {charger.latitude && charger.longitude && (
      <a
        href={`https://www.google.com/maps/dir/?api=1&destination=${charger.latitude},${charger.longitude}`}
        target="_blank"
        rel="noopener noreferrer"
        className="shrink-0 px-3 py-2 bg-[#ECF5FF] text-[#2C7FFF] text-sm font-medium rounded-lg hover:bg-[#d9e8ff] transition-colors"
      >
        Get Directions ↗
      </a>
    )}
  </div>
</div>
</div>
{/* Driver Reviews */}
<div className="bg-white rounded-2xl p-6 md:p-8 border border-[#E5E5E5]">
  <div className="flex items-center justify-between gap-3 mb-5">
    <Typography variant="h4" weight={600} className="text-black-900">
      Driver Reviews
    </Typography>
    <span className="text-sm text-black-500">
      {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
    </span>
  </div>

  {areReviewsLoading ? (
    <div className="flex justify-center py-6">
      <span className="text-sm text-black-500">Loading reviews...</span>
    </div>
  ) : reviewsFailed ? (
    <div className="text-center py-5">
      <Typography variant="para" className="text-black-600 mb-2">
        Reviews could not be loaded.
      </Typography>
      <button
        type="button"
        onClick={() => refetchReviews()}
        className="text-sm font-medium text-[#365314] hover:underline"
      >
        Try again
      </button>
    </div>
  ) : reviews.length === 0 ? (
    <Typography variant="para" className="text-black-500">
      No reviews yet. Complete a charging session to share your experience.
    </Typography>
  ) : (
    <div className="divide-y divide-[#E5E5E5]">
      {reviews.map((review) => (
        <article key={review.id} className="py-5 first:pt-0 last:pb-0">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <Typography variant="para" weight={600} className="text-black-900">
              {review.driver.name}
            </Typography>
            <div className="flex items-center gap-2">
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${
                  review.sentiment === "positive"
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {review.sentiment}
              </span>
              <time className="text-xs text-black-500">
                {new Date(review.created_at).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </time>
            </div>
          </div>
          <Typography variant="para" className="text-black-700 whitespace-pre-wrap">
            {review.content}
          </Typography>
        </article>
      ))}
    </div>
  )}
</div>
        </div>

        {/* Booking Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl p-6 border border-[#E5E5E5] sticky top-24">
            <div className="flex items-baseline gap-2 mb-6">
              <Typography variant="h2" weight={600} className="text-[#365314]">
                ₹{charger.price_per_hour}
              </Typography>
              <Typography variant="para" className="text-black-500">
                / hour
              </Typography>
            </div>

            {/* Date Selection */}
            <div className="mb-4">
              <Typography variant="chip" weight={500} className="text-black-900 mb-2 block">
                Select Date
              </Typography>
              <div className="grid grid-cols-3 gap-2">
                {nextDays.slice(0, 6).map((day) => (
                  <button
                    key={day.value}
                    onClick={() => setSelectedDate(day.value)}
                    className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                      selectedDate === day.value
                        ? "bg-[#d9f99d] text-[#365314]"
                        : "bg-[#F9F9F9] text-black-700 hover:bg-[#ECF5FF]"
                    }`}
                  >
                    {day.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Book Button */}
            <Link
              href={selectedDate ? `/driver/charger/${charger.id}/book?date=${selectedDate}` : "#"}
              className={!selectedDate ? "pointer-events-none" : ""}
            >
              <Button
                text={selectedDate ? "Continue to Book" : "Select a Date"}
                bg={selectedDate ? "#d9f99d" : "#E5E5E5"}
                color={selectedDate ? "#101010" : "#888888"}
                hoverBg={selectedDate ? "#bef264" : "#E5E5E5"}
                variant="lg"
                className="w-full"
              />
            </Link>

            {/* Info */}
            <div className="mt-4 pt-4 border-t border-[#E5E5E5]">
              <div className="flex items-center gap-2 text-black-500">
                <span>⚡</span>
                <Typography variant="chip">
                  Free cancellation up to 1 hour before
                </Typography>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}