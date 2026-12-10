CREATE TYPE "ReviewSentiment" AS ENUM ('positive', 'negative');

CREATE TABLE "Review" (
    "id" TEXT NOT NULL,
    "charger_id" TEXT NOT NULL,
    "booking_id" TEXT NOT NULL,
    "driver_id" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "sentiment" "ReviewSentiment" NOT NULL,
    "sentiment_model" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Review_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Review_booking_id_key" ON "Review"("booking_id");
CREATE INDEX "Review_charger_id_created_at_idx" ON "Review"("charger_id", "created_at");

ALTER TABLE "Review" ADD CONSTRAINT "Review_charger_id_fkey"
    FOREIGN KEY ("charger_id") REFERENCES "Charger"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Review" ADD CONSTRAINT "Review_booking_id_fkey"
    FOREIGN KEY ("booking_id") REFERENCES "Booking"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Review" ADD CONSTRAINT "Review_driver_id_fkey"
    FOREIGN KEY ("driver_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
