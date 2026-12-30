import { createHash } from "node:crypto";
import { createElement } from "react";
import { render } from "@react-email/components";
import { Resend } from "resend";
import { connect } from "./google";
import { indexData, periods, searchData, visitData } from "./collect";
import { buildReport } from "./report";
import { reportPdf } from "./ReportPdf";
import ReportEmail from "./ReportEmail";

const FROM = "Modern World Travel website <mwt@modernworldtravel.com>";

/** WEEKLY_REPORT_TO (Vercel): addresses with commas. The first one also gets the faults. */
const receivers = () => (process.env.WEEKLY_REPORT_TO || "").split(/[,;\s]+/).filter((address) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(address));

async function mail(message, key) {
  const { data, error } = await new Resend(process.env.RESEND_API_KEY).emails.send({ from: FROM, ...message }, { idempotencyKey: key });
  if (error) throw new Error(`The email was not sent: ${error.message}`);
  return data?.id;
}

/** Collects the figures, writes the report and sends it. */
export async function sendWeeklyReport() {
  const to = receivers();
  if (!to.length) throw new Error("The setting WEEKLY_REPORT_TO is missing in Vercel.");
  const range = periods();
  const problems = [];
  const part = async (name, work) => {
    try {
      return await work();
    } catch (error) {
      console.error(`Weekly report, ${name}:`, error);
      problems.push(`${name} could not be read this time. Reason: ${error.message}`);
      return null;
    }
  };

  let search = null, visits = null, index = null;
  const call = await part("Google", connect);
  if (call) {
    [search, visits] = await Promise.all([
      part("Google Search Console", () => searchData(call, range)),
      part("Google Analytics", () => visitData(call, range)),
    ]);
    // Up to 200 of the 300 seconds this function may run.
    if (search) index = await part("The check of our pages in Google", () => indexData(call, search.site, Date.now() + 200000));
  }

  if (!search && !visits) {
    // Nothing to report: tell the team only, not the owner.
    const id = await mail({
      to: [to[0]],
      subject: "The weekly website report could not be made",
      text: `The weekly report for modernworldtravel.com has no figures this time.\n\n${problems.join("\n")}\n\nAfter the correction: Vercel > project > Settings > Cron Jobs > Run.`,
    }, `weekly-report-fault/${new Date().toISOString().slice(0, 16)}`);
    return { sent: "fault note", id, problems };
  }

  const report = buildReport({ range, search, visits, index, problems });
  const element = createElement(ReportEmail, { report });
  const [html, text] = await Promise.all([render(element), render(element, { plainText: true })]);
  let attachments = [];
  try {
    attachments = [{ filename: `Website-report-${range.week.to}.pdf`, content: (await reportPdf(report)).toString("base64") }];
  } catch (error) {
    console.error("Weekly report, PDF:", error);
    problems.push(`PDF: ${error.message}`);
  }
  // Vercel can start the same run twice: the same figures are sent only once.
  const key = `weekly-report/${range.week.to}/${createHash("sha256").update(JSON.stringify([report, to])).digest("hex").slice(0, 24)}`;
  const id = await mail({ to, subject: `Website report ${report.period}: ${headline(report)}`, html, text, attachments }, key);
  return { sent: "report", id, receivers: to.length, period: report.period, pdf: attachments.length === 1, problems };
}

const headline = (report) =>
  [["Visitors", "visitor"], ["Contacts", "contact"], ["Clicks from Google", "click from Google", "clicks from Google"]]
    .map(([label, one, many = `${one}s`]) => [report.summary.find((item) => item.label === label), one, many])
    .filter(([item]) => item).map(([item, one, many]) => `${item.value} ${item.value === "1" ? one : many}`).join(", ");
