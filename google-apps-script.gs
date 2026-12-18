/**
 * Upper Cumberland Central Vac — Google Sheets Lead Router + Free Phone Push Alerts
 *
 * SETUP (2 minutes, 100% free):
 * 1. Create a Google Sheet in YOUR Google account (e.g. "Upper Cumberland Central Vac Leads").
 * 2. Share that Sheet with cookevillevacuum@gmail.com (Viewer or Editor) so both you and Sean have live access.
 * 3. In the Sheet menu, click: Extensions -> Apps Script.
 * 4. Delete any starter code, paste this entire file, and click Save.
 * 5. Click Deploy -> New deployment -> Type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 6. Copy the Web App URL and add it in Vercel -> Settings -> Environment Variables as:
 *    VITE_WEBHOOK_URL = <that Web App URL>
 *    Then redeploy in Vercel.
 *
 * FREE INSTANT PHONE PUSH (ntfy):
 * - Install the free "ntfy" app on Sean's phone (and yours), subscribe to NTFY_TOPIC below,
 *   and every qualified lead pops up on his lock screen with a tap-to-call button.
 */

const SEAN_EMAIL = "cookevillevacuum@gmail.com";
const OWNER_COPY_EMAIL = ""; // Optional: add your own Gmail here to get email copies too
const NTFY_TOPIC = "uccv-leads-931-349-6621"; // Change to any private hard-to-guess topic name you subscribe to in ntfy

const HEADERS = [
  "Timestamp",
  "Priority",
  "Job Type",
  "Name",
  "Phone",
  "Town",
  "Home Size / Stage",
  "Contact Pref",
  "Notes",
  "Source",
  "Status",
];

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
    const data = JSON.parse(raw);

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheets()[0];

    // Auto-create header row on first lead
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
      sheet.setFrozenRows(1);
    }

    const timestamp = data.timestamp || new Date().toISOString();
    const jobType = data.jobType || data.projectType || "Inquiry";
    const priority =
      data.priority ||
      (data.priorityTag === "REPAIR_GOODWILL"
        ? "Standard - Repair / Service"
        : "HIGH VALUE - INSTALL (10% Track)");
    const name = data.name || "";
    const phone = data.phone || "";
    const town = data.town || "";
    const homeSizeOrStage =
      data.homeSizeOrStage ||
      [data.homeSize, data.timeline].filter(Boolean).join(" | ") ||
      "";
    const contactPref = data.contactPref || data.bestTime || "Call";
    const notes = data.notes || data.email || "";
    const source = data.source || "Website Form";

    sheet.appendRow([
      timestamp,
      priority,
      jobType,
      name,
      phone,
      town,
      homeSizeOrStage,
      contactPref,
      notes,
      source,
      "New",
    ]);

    const digitsOnly = String(phone).replace(/\D/g, "");
    const isHighValue = priority.indexOf("HIGH VALUE") !== -1;

    // 1) Send clean email copy to Sean (and optional owner copy)
    const recipients = [SEAN_EMAIL, OWNER_COPY_EMAIL].filter(Boolean).join(",");
    if (recipients) {
      const subject = `${isHighValue ? "[HIGH VALUE INSTALL]" : "[REPAIR]"} ${name} - ${town} (${jobType})`;
      const body = [
        `New Qualified Lead from Upper Cumberland Central Vac`,
        `--------------------------------------------------`,
        `Priority: ${priority}`,
        `Job Type: ${jobType}`,
        `Name: ${name}`,
        `Phone: ${phone} (Prefers: ${contactPref})`,
        `Town: ${town}`,
        `Home Size / Stage: ${homeSizeOrStage}`,
        `Notes: ${notes || "None"}`,
        `Source: ${source}`,
        `Sheet Link: ${ss.getUrl()}`,
      ].join("\n");

      MailApp.sendEmail({
        to: recipients,
        subject: subject,
        body: body,
      });
    }

    // 2) Send FREE instant lock-screen push alert via ntfy.sh
    if (NTFY_TOPIC) {
      const pushTitle = `${isHighValue ? "HIGH VALUE INSTALL" : "Central Vac Repair"}: ${name} (${town})`;
      const pushMessage = `${jobType} | ${homeSizeOrStage || "Details in sheet"}\nCall/Text (${contactPref}): ${phone}`;

      const headers = {
        Title: pushTitle,
        Priority: isHighValue ? "5" : "3",
        Tags: isHighValue ? "rotating_light,telephone_receiver" : "wrench,telephone_receiver",
      };

      if (digitsOnly.length >= 10) {
        headers.Actions = `view, Call ${name}, tel:${digitsOnly}`;
      }

      UrlFetchApp.fetch(`https://ntfy.sh/${encodeURIComponent(NTFY_TOPIC)}`, {
        method: "post",
        contentType: "text/plain; charset=utf-8",
        headers: headers,
        payload: pushMessage,
        muteHttpExceptions: true,
      });
    }

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}
