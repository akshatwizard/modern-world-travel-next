import { sendWeeklyReport } from "@/lib/weekly-report/send";

/**
 * The weekly report about Google and the visitors, by email with a PDF.
 *
 * Vercel calls it every Wednesday at 8:00 in India (vercel.json, in UTC) and
 * sends CRON_SECRET along. To send it at any other time: Vercel > project >
 * Settings > Cron Jobs > Run.
 */
export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return Response.json({ ok: false, error: "CRON_SECRET is not set." }, { status: 503 });
  if (request.headers.get("authorization") !== `Bearer ${secret}`) return Response.json({ ok: false, error: "Not allowed." }, { status: 401 });
  try {
    return Response.json({ ok: true, ...(await sendWeeklyReport()) });
  } catch (error) {
    console.error("Weekly report failed:", error);
    return Response.json({ ok: false, error: error.message }, { status: 500 });
  }
}
