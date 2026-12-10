import { prisma } from "@/lib/prisma/client";
import { getBookingInstant, getDateKeyInTimeZone } from "@/lib/bookingTime";

export async function completeExpiredBookings(now: Date = new Date()) {
  const todayKey = getDateKeyInTimeZone(now);
  const todayUtc = new Date(`${todayKey}T00:00:00.000Z`);
  const confirmedBookings = await prisma.booking.findMany({
    where: {
      status: "confirmed",
      booking_date: { lte: todayUtc },
    },
    select: {
      id: true,
      booking_date: true,
      end_time: true,
    },
  });

  const dueBookingIds = confirmedBookings
    .filter((booking) => {
      const dateKey = booking.booking_date.toISOString().slice(0, 10);
      const end = getBookingInstant(dateKey, booking.end_time);
      return end !== null && end.getTime() <= now.getTime();
    })
    .map((booking) => booking.id);

  if (dueBookingIds.length === 0) return 0;

  const result = await prisma.booking.updateMany({
    where: {
      id: { in: dueBookingIds },
      status: "confirmed",
    },
    data: { status: "completed" },
  });

  return result.count;
}
