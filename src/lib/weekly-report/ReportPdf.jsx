import path from "node:path";
import { Document, Font, Link, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";

// Noto Sans also for Hindi searches; the fonts lie beside this file and are
// sent along with the function (outputFileTracingIncludes in next.config.mjs).
const file = (name) => path.join(process.cwd(), "src/lib/weekly-report/fonts", name);
for (const [family, name] of [["Latin", "latin"], ["Hindi", "devanagari"]]) {
  Font.register({ family, fonts: [{ src: file(`${name}-400.ttf`), fontWeight: 400 }, { src: file(`${name}-600.ttf`), fontWeight: 600 }] });
}
Font.registerHyphenationCallback((word) => (word.length > 30 ? word.match(/.{1,20}/gu) : [word]));

const BLUE = "#004d91";
const INK = "#1d2b3a";
const MUTED = "#4a5866";
const LINE = "#dfe6ee";
const MOOD = { "-1": "#b3261e", 0: MUTED, 1: "#1d6b2f" };

const s = StyleSheet.create({
  page: { paddingTop: 36, paddingBottom: 44, paddingHorizontal: 40, fontFamily: ["Latin", "Hindi"], fontSize: 9.5, lineHeight: 1.45, color: INK },
  title: { fontSize: 22, fontWeight: 600, color: BLUE, lineHeight: 1.25 },
  period: { fontSize: 11, color: MUTED, marginBottom: 16 },
  h1: { fontSize: 15, fontWeight: 600, color: BLUE, marginTop: 14, marginBottom: 6, lineHeight: 1.3 },
  h2: { fontSize: 11, fontWeight: 600, marginBottom: 3 },
  note: { color: MUTED, marginBottom: 4 },
  tiles: { flexDirection: "row", borderTopWidth: 1, borderBottomWidth: 1, borderColor: LINE, paddingVertical: 8, marginBottom: 10 },
  tile: { flex: 1 },
  value: { fontSize: 20, fontWeight: 600, lineHeight: 1.3 },
  warn: { backgroundColor: "#fff4e5", padding: 7, marginBottom: 6 },
  table: { marginBottom: 14 },
  row: { flexDirection: "row", borderBottomWidth: 0.7, borderColor: LINE, paddingVertical: 3.5 },
  head: { borderBottomWidth: 1.2, borderColor: BLUE },
  footer: { position: "absolute", bottom: 20, left: 40, right: 40, fontSize: 8, color: MUTED, flexDirection: "row", justifyContent: "space-between" },
  link: { color: BLUE, textDecoration: "none" },
});

const widthOf = (column) => (column.wide ? { flexGrow: 3, flexShrink: 1, flexBasis: 0 } : column.right ? { width: 66 } : { width: 110 });

function Cell({ cell, column }) {
  const { text, link, mood, bar } = typeof cell === "object" ? cell : { text: cell };
  const style = [widthOf(column), { paddingRight: column.right ? 0 : 8, textAlign: column.right ? "right" : "left" }, mood ? { color: MOOD[mood] } : {}];
  if (bar !== undefined) return <View style={[style, { justifyContent: "center" }]}><View style={{ width: `${Math.max(1, Math.round(bar * 100))}%`, height: 7, backgroundColor: BLUE }} /></View>;
  return <View style={style}>{link ? <Link src={link} style={s.link}>{String(text)}</Link> : <Text>{String(text)}</Text>}</View>;
}

const Row = ({ row, columns }) => <View style={s.row} wrap={false}>{row.map((cell, i) => <Cell key={i} cell={cell} column={columns[i]} />)}</View>;

/** A table. Its heading stays on one page with the first two rows. */
function Table({ section, title, note, columns, rows, empty }) {
  return (
    <View style={s.table}>
      <View wrap={false}>
        {section ? <Text style={s.h1}>{section.title}</Text> : null}
        {section?.note ? <Text style={s.note}>{section.note}</Text> : null}
        <Text style={s.h2}>{title}</Text>
        {note ? <Text style={s.note}>{note}</Text> : null}
        {rows.length
          ? <View style={[s.row, s.head]}>{columns.map((column, i) => <Text key={i} style={[widthOf(column), { fontWeight: 600, color: MUTED, fontSize: 8.5, paddingRight: column.right ? 0 : 8, textAlign: column.right ? "right" : "left" }]}>{column.name}</Text>)}</View>
          : <Text style={s.note}>{empty || "No figures this week."}</Text>}
        {rows.slice(0, 2).map((row, r) => <Row key={r} row={row} columns={columns} />)}
      </View>
      {rows.slice(2).map((row, r) => <Row key={r} row={row} columns={columns} />)}
    </View>
  );
}

/** The weekly report as a PDF file, the same content as the email. */
export function reportPdf(report) {
  return renderToBuffer(
    <Document title={`${report.title}, ${report.period}`} author="Modern World Travel" language="en">
      <Page size="A4" style={s.page}>
        <Text style={s.title}>{report.title}</Text>
        <Text style={s.period}>{report.site}, {report.period}. {report.compared}.</Text>
        <Text style={[s.h1, { marginTop: 0 }]}>In short</Text>
        <View style={s.tiles}>
          {report.summary.map((item) => (
            <View key={item.label} style={s.tile}>
              <Text style={{ color: MUTED }}>{item.label}</Text>
              <Text style={s.value}>{item.value}</Text>
              <Text style={{ color: MOOD[item.mood], fontWeight: 600 }}>{item.change}</Text>
            </View>
          ))}
        </View>
        {report.sentences.map((sentence) => <Text key={sentence} style={{ marginBottom: 4 }}>{sentence}</Text>)}
        {report.notes.map((note) => <Text key={note} style={s.warn}>{note}</Text>)}
        <Text style={s.h1} minPresenceAhead={60}>What to do next week</Text>
        {report.advice.length ? report.advice.map((point, i) => (
          <View key={point.title} wrap={false} style={{ marginBottom: 8 }}>
            <Text style={{ fontWeight: 600 }}>{i + 1}. {point.title}</Text>
            <Text style={{ color: MUTED }}>{point.why}</Text>
            <Text>{point.todo}</Text>
          </View>
        )) : <Text>There are still too few figures for good advice. This part fills up as more people find the website.</Text>}
        {report.sections.map((section) => section.tables.map((table, i) => <Table key={section.title + table.title} section={i ? null : section} {...table} />))}
        <View style={s.footer} fixed>
          <Text>Figures from Google Search Console and Google Analytics</Text>
          <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}
