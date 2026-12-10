import { NextRequest, NextResponse } from "next/server";
import { completeExpiredBookings } from "@/lib/bookings/completeExpiredBookings";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) {
    return NextResponse.json(
      { error: "Booking completion job is not configured" },
      { status: 503 }
    );
  }

  if (request.headers.get("authorization") !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const completed = await completeExpiredBookings();
    return NextResponse.json({ completed });
  } catch (error) {
    console.error("Complete scheduled bookings error:", error);
    return NextResponse.json(
      { error: "Failed to complete scheduled bookings" },
      { status: 500 }
    );
  }
}
