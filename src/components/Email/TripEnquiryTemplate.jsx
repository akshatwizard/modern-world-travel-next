import React from "react";

/** Office email for enquiries from package, city, destination and day pages. */
export function TripEnquiryTemplate({ about, name, phone, email, month, travellers, message, pageUrl }) {
  const rows = [
    ["Name", name],
    ["Phone", phone],
    ["Email", email || "Not given"],
    ["Travel month", month || "Not sure yet"],
    ["Travellers", travellers || "Not given"],
  ];
  return (
    <div style={{ fontFamily: "Arial, sans-serif", fontSize: "15px", lineHeight: 1.6, color: "#1d2b3a", maxWidth: "600px" }}>
      <h2 style={{ color: "#004d91", margin: "0 0 4px" }}>New enquiry: {about}</h2>
      {pageUrl && <p style={{ margin: "0 0 16px" }}>Page: <a href={pageUrl}>{pageUrl}</a></p>}
      <table cellPadding="0" cellSpacing="0" style={{ borderCollapse: "collapse", width: "100%" }}>
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label}>
              <td style={{ padding: "8px 12px 8px 0", borderBottom: "1px solid #e2e8f0", fontWeight: "bold", width: "35%" }}>{label}</td>
              <td style={{ padding: "8px 0", borderBottom: "1px solid #e2e8f0" }}>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {message && <p style={{ whiteSpace: "pre-wrap" }}><strong>Message</strong><br />{message}</p>}
    </div>
  );
}
