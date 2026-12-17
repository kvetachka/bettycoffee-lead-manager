const fs = require("fs/promises");
const path = require("path");

// Points to server/data/leads.json
const leadsFilePath = process.env.LEADS_FILE_PATH ||
    path.resolve(__dirname, "..", "data", "leads.json");
    
let writeQueue = Promise.resolve();

function resolveCampaign(value) {
    // Reject unknown Facebook pages
    if (String(value.page_id) !== process.env.META_PAGE_ID) {
        return null;
    }

    // Barista Workshop
    if (String(value.form_id) === process.env.BARISTA_FORM_ID) {
        return process.env.BARISTA_CAMPAIGN_NAME;
    }

    // Coffee Tasting Experience
    if (String(value.form_id) === process.env.TASTING_FORM_ID) {
        return process.env.TASTING_CAMPAIGN_NAME;
    }

    // Unknown form
    return null;
}

function formatMetaLead(value, leadData) {
    const fields = Object.fromEntries(
        leadData.field_data.map(field => [
            field.name,
            field.values
        ])
    );

    return {
        id: String(leadData.id),
        name: fields.full_name?.[0] || "",
        email: fields.email?.[0] || "",
        phone: fields.phone_number?.[0] || "",
        country: fields.country?.[0] || "",
        created_time: leadData.created_time,
        form_id: value.form_id ?? null,
        page_id: value.page_id ?? null,
        ad_id: value.ad_id ?? null,
        campaign: resolveCampaign(value),
        source: "unknown",
        field_data: leadData.field_data
    };
}

async function appendLeadToJson(leadRecord) {
    console.log("Storage function entered:", leadRecord.id);
    console.log("Storage file:", leadsFilePath);
    writeQueue = writeQueue.catch(() => { }).then(async () => {
        await fs.mkdir(
            path.dirname(leadsFilePath),
            { recursive: true }
        );

        let existingLeads = [];

        try {
            const content = await fs.readFile(
                leadsFilePath,
                "utf8"
            );
            const parsed = JSON.parse(content);

            if (Array.isArray(parsed)) {
                existingLeads = parsed;
            }
        } catch (error) {
            if (error.code !== "ENOENT") {
                throw error;
            }
        }
        // Check for duplicates
        const alreadyExists = existingLeads.some(
            lead => lead.id === leadRecord.id
        );

        if (alreadyExists) {
            console.log("Duplicate lead ignored:", leadRecord.id);
            return;
        }

        // Add new lead
        existingLeads.push(leadRecord);

        // Save updated leads
        await fs.writeFile(
            leadsFilePath,
            JSON.stringify(existingLeads, null, 2),
            "utf8"
        );

        console.log("Lead saved:", leadRecord.id);
    });

    return writeQueue;
}
async function readLeadsFromJson() {
    try {
        const content = await fs.readFile(leadsFilePath, "utf8");
        if (!content.trim()) return [];
        const parsed = JSON.parse(content);
        return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
        if (err.code === "ENOENT") return [];
        throw err;
    }
}


module.exports = {
    formatMetaLead,
    appendLeadToJson,
    readLeadsFromJson,
    resolveCampaign
};