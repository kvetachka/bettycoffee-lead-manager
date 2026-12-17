
require("dotenv").config();

const { fetchMetaLead } = require("./utils/metaApi");
const { verifySignature } = require("./utils/signature");

const {
    readLeadsFromJson,
    formatMetaLead,
    appendLeadToJson
} = require("./utils/leadsStorage");

const express = require("express");
const cors = require("cors");

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// DEVELOPMENT-ONLY CONFIGURATION
// Replace this with the dummy leadgen_id received from
// Meta's official webhook subscription test.
const META_WEBHOOK_TEST_LEAD_ID = "444444444444";

app.use(cors());

// Preserve the original request body for signature verification
app.use(express.json({
    verify: (req, res, buf) => {
        req.rawBody = Buffer.from(buf);
    }
}));

// Main endpoint
app.get("/", (req, res) => {
    res.send("Betty Coffee Leads API läuft.");
});

// Webhook verification
app.get("/webhook", (req, res) => {
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    if (
        mode === "subscribe" &&
        process.env.VERIFY_TOKEN &&
        token === process.env.VERIFY_TOKEN &&
        typeof challenge === "string"
    ) {
        console.log("Webhook verified!");
        return res.status(200).send(challenge);
    }

    return res.sendStatus(403);
});

// Receive webhook notifications
app.post("/webhook", async (req, res) => {
    console.log("Incoming webhook request!");

    const signature = req.get("X-Hub-Signature-256") || "";
    const appSecret = process.env.META_APP_SECRET;

    console.log("Signature received:", Boolean(signature));
    console.log("Raw body received:", Boolean(req.rawBody));
    console.log("App Secret loaded:", Boolean(appSecret));

    // Verify webhook signature
    const signaturesMatch = verifySignature(
        req.rawBody,
        signature,
        appSecret
    );

    console.log("Signatures match:", signaturesMatch);

    // Reject invalid signatures
    if (!signaturesMatch) {
        console.log("Invalid signature!");
        return res.sendStatus(403);
    }

    console.log("Webhook POST received!");

    // Process lead notifications
    try {
        for (const entry of req.body?.entry || []) {
            for (const change of entry.changes || []) {

                if (change.field === "leadgen" && change.value) {
                    const value = change.value;

                    if (!value.leadgen_id) {
                        console.error("Missing Lead ID!");
                        continue;
                    }

                    let leadId = String(value.leadgen_id);

                    // DEVELOPMENT-ONLY WORKAROUND:
                    //
                    // Meta's dashboard subscription test sends a
                    // dummy leadgen_id that cannot be retrieved
                    // through the Graph API.
                    //
                    // In this development environment, test leads
                    // created via /{FORM_ID}/test_leads do not
                    // trigger webhook notifications.
                    //
                    // To demonstrate the full backend processing
                    // pipeline, substitute the dummy ID with an
                    // existing Graph API test lead ID.
                    //
                    // This is NOT automatic delivery of a newly
                    // created test lead. Remove before production.

                    if (
                        process.env.NODE_ENV !== "production" &&
                        process.env.ENABLE_TEST_LEAD_FALLBACK === "true" &&
                        process.env.TEST_LEAD_ID &&
                        leadId === META_WEBHOOK_TEST_LEAD_ID
                    ) {
                        console.log(
                            "[DEMO] Replacing Meta dashboard dummy ID"
                        );

                        leadId = process.env.TEST_LEAD_ID;
                        console.log("leadId", leadId)
                    }

                    console.log("New lead received!");
                    console.log("Lead ID:", leadId);
                    console.log("Form ID:", value.form_id);

                    // Fetch complete lead data from Meta
                    const leadData = await fetchMetaLead(leadId);

                    // Use the effective ID in the metadata as well,
                    // so formatMetaLead receives consistent data.
                    const effectiveValue = {
                        ...value,
                        leadgen_id: leadId
                    };

                    // Format the lead
                    const leadRecord = formatMetaLead(
                        effectiveValue,
                        leadData
                    );

                    console.log(
                        "Formatted Lead ID:",
                        leadRecord.id
                    );

                    // Save lead and prevent duplicates
                    await appendLeadToJson(leadRecord);
                }
            }
        }

        return res.sendStatus(200);

    } catch (error) {
        console.error(
            "Lead processing failed:",
            error.message
        );

        return res.status(502).json({
            error: "Failed to process lead"
        });
    }
});

// Return all stored leads
app.get("/api/leads", async (_req, res) => {
    try {
        const leads = await readLeadsFromJson();

        leads.sort(
            (a, b) =>
                new Date(b.created_time) - new Date(a.created_time)
        );

        return res.json(leads);

    } catch (error) {
        console.error(
            "Failed to read leads:",
            error.message
        );

        return res.status(500).json({
            error: "Failed to load leads"
        });
    }
});

// Start server
app.listen(PORT, "127.0.0.1", () => {
    console.log(
        `Server running at http://localhost:${PORT}`
    );
});
