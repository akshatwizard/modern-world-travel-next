import { Body, Container, Head, Html, Img, Link, Preview, Section, Text } from "@react-email/components";
import { SITE } from "./collect";

const BLUE = "#004d91";
const INK = "#1d2b3a";
const MUTED = "#4a5866";
const LINE = "#dfe6ee";
const MOOD = { "-1": "#b3261e", 0: MUTED, 1: "#1d6b2f" };
const FONT = "Arial, Helvetica, sans-serif";
const table = { width: "100%", borderCollapse: "collapse" };
const props = { role: "presentation", cellPadding: 0, cellSpacing: 0, border: 0 };

const heading = { margin: "0 0 6px", fontSize: 20, lineHeight: "26px", fontWeight: 700, color: BLUE };
const small = { margin: "0 0 8px", fontSize: 13, lineHeight: "19px", color: MUTED };
const body = { margin: "0 0 10px", fontSize: 15, lineHeight: "23px", color: INK };

// Table styles stand here and not on every cell: Gmail cuts emails off after
// about 100 KB, and the report has several hundred cells.
const CSS = `.t{width:100%;border-collapse:collapse}
.t th{padding:6px 8px 6px 0;border-bottom:2px solid ${BLUE};font-size:12px;line-height:16px;color:${MUTED};text-align:left;vertical-align:bottom}
.t td{padding:7px 8px 7px 0;border-bottom:1px solid ${LINE};font-size:13px;line-height:18px;color:${INK};vertical-align:top;overflow-wrap:break-word}
.t .r{padding:7px 0 7px 8px;text-align:right}
.t td.r{white-space:nowrap}
.t a{color:${BLUE}}
.t .up{color:${MOOD[1]}}
.t .down{color:${MOOD["-1"]}}
.bar{height:12px;background:${BLUE};font-size:1px}`;
const ROWS = 10;

function Cell({ cell, column }) {
  const { text, link, mood, bar } = typeof cell === "object" ? cell : { text: cell };
  const name = [column.right && "r", mood === 1 && "up", mood === -1 && "down"].filter(Boolean).join(" ") || undefined;
  return (
    <td className={name} align={column.right ? "right" : undefined}>
      {bar !== undefined ? <div className="bar" style={{ width: `${Math.max(1, Math.round(bar * 100))}%` }} /> : link ? <a href={link}>{text}</a> : text}
    </td>
  );
}

function Table({ title, note, columns, rows, empty }) {
  return (
    <div style={{ margin: "0 0 26px" }}>
      <Text style={{ margin: "0 0 4px", fontSize: 15, lineHeight: "21px", fontWeight: 700, color: INK }}>{title}</Text>
      {note && <Text style={small}>{note}</Text>}
      {rows.length ? (
        <table className="t" width="100%" cellPadding={0} cellSpacing={0} border={0}>
          <thead><tr>{columns.map((column, i) => <th key={i} className={column.right ? "r" : undefined} align={column.right ? "right" : "left"}>{column.name}</th>)}</tr></thead>
          <tbody>{rows.slice(0, ROWS).map((row, r) => <tr key={r}>{row.map((cell, i) => <Cell key={i} cell={cell} column={columns[i]} />)}</tr>)}</tbody>
        </table>
      ) : <Text style={small}>{empty || "No figures this week."}</Text>}
      {rows.length > ROWS && <Text style={{ ...small, margin: "6px 0 0" }}>{rows.length - ROWS} more in the PDF.</Text>}
    </div>
  );
}

/** The weekly report as an email: a short summary for the owner, then all details. */
export default function ReportEmail({ report }) {
  const box = { background: "#ffffff", padding: "24px 20px 8px", margin: "0 0 12px", borderRadius: 8 };
  return (
    <Html lang="en">
      <Head><meta name="color-scheme" content="light" /><style>{CSS}</style></Head>
      <Preview>{report.sentences.slice(0, 2).join(" ")}</Preview>
      <Body style={{ margin: 0, padding: "16px 0", background: "#eef3f8", fontFamily: FONT }}>
        <Container style={{ maxWidth: 680, width: "100%", padding: "0 8px" }}>
          <Section style={{ ...box, background: BLUE, padding: "20px" }}>
            <Img src={`${SITE}/assets/img/report-logo.png`} width={64} height={64} alt="Modern World Travel" style={{ marginBottom: 12 }} />
            <Text style={{ margin: 0, fontSize: 24, lineHeight: "30px", fontWeight: 700, color: "#ffffff" }}>{report.title}</Text>
            <Text style={{ margin: "4px 0 0", fontSize: 15, lineHeight: "22px", color: "#ffffff" }}>{report.site}, {report.period}</Text>
            <Text style={{ margin: 0, fontSize: 13, lineHeight: "20px", color: "#d6e4f2" }}>{report.compared}</Text>
          </Section>

          <Section style={box}>
            <Text style={heading}>In short</Text>
            <table {...props} style={{ ...table, margin: "8px 0 14px" }}><tbody>
              {[0, 2].map((from) => report.summary.length > from && (
                <tr key={from}>{report.summary.slice(from, from + 2).map((item) => (
                  <td key={item.label} style={{ width: "50%", padding: "10px 8px 10px 0", borderTop: `1px solid ${LINE}`, verticalAlign: "top" }}>
                    <span style={{ display: "block", fontSize: 13, lineHeight: "18px", color: MUTED }}>{item.label}</span>
                    <span style={{ fontSize: 28, lineHeight: "36px", fontWeight: 700, color: INK }}>{item.value}</span>
                    <span style={{ fontSize: 14, fontWeight: 700, color: MOOD[item.mood], paddingLeft: 8 }}>{item.change}</span>
                  </td>
                ))}</tr>
              ))}
            </tbody></table>
            {report.sentences.map((sentence) => <Text key={sentence} style={body}>{sentence}</Text>)}
            {report.notes.map((note) => <Text key={note} style={{ ...body, padding: "10px 12px", background: "#fff4e5", borderRadius: 6 }}>{note}</Text>)}
          </Section>

          <Section style={box}>
            <Text style={heading}>What to do next week</Text>
            {report.advice.length ? report.advice.map((point, i) => (
              <Section key={point.title} style={{ margin: "0 0 14px" }}>
                <Text style={{ ...body, margin: "6px 0 2px", fontWeight: 700 }}>{i + 1}. {point.link ? <Link href={point.link} style={{ color: BLUE, textDecoration: "underline" }}>{point.title}</Link> : point.title}</Text>
                <Text style={{ ...body, margin: "0 0 2px", fontSize: 14, color: MUTED }}>{point.why}</Text>
                <Text style={{ ...body, margin: 0, fontSize: 14 }}>{point.todo}</Text>
              </Section>
            )) : <Text style={body}>There are still too few figures for good advice. This part fills up as more people find the website.</Text>}
          </Section>

          {report.sections.map((section) => (
            <Section key={section.title} style={box}>
              <Text style={heading}>{section.title}</Text>
              {section.note && <Text style={small}>{section.note}</Text>}
              <div style={{ paddingTop: 10 }}>{section.tables.map((item) => <Table key={item.title} {...item} />)}</div>
            </Section>
          ))}
          <Text style={{ ...small, padding: "0 20px" }}>Figures from Google Search Console and Google Analytics. Sent every Wednesday. The full report is attached as a PDF.</Text>
        </Container>
      </Body>
    </Html>
  );
}
