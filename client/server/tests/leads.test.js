
const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

// Temporary storage for tests
const testDir = fs.mkdtempSync(
    path.join(os.tmpdir(), "betty-leads-")
);

process.env.LEADS_FILE_PATH = path.join(
    testDir,
    "leads.json"
);

// Test configuration
process.env.META_PAGE_ID = "page123";
process.env.BARISTA_FORM_ID = "formA";
process.env.TASTING_FORM_ID = "formB";
process.env.BARISTA_CAMPAIGN_NAME = "Barista Workshop";
process.env.TASTING_CAMPAIGN_NAME = "Coffee Tasting Experience";

const { verifySignature } = require("../utils/signature");

const {
    appendLeadToJson,
    readLeadsFromJson,
    resolveCampaign
} = require("../utils/leadsStorage");


// TEST 1: Valid signature
test("Accepts valid signature", () => {
    const body = Buffer.from('{"test":true}');
    const secret = "test-secret";

    const signature = "sha256=" + crypto
        .createHmac("sha256", secret)
        .update(body)
        .digest("hex");

    assert.equal(
        verifySignature(body, signature, secret),
        true
    );
});


// TEST 2: Invalid signature
test("Rejects invalid signature", () => {
    assert.equal(
        verifySignature(
            Buffer.from('{"test":true}'),
            "sha256=invalid",
            "test-secret"
        ),
        false
    );
});


// TEST 3: Missing signature
test("Rejects missing signature", () => {
    assert.equal(
        verifySignature(
            Buffer.from('{"test":true}'),
            "",
            "test-secret"
        ),
        false
    );
});


// TEST 4: Duplicate leads
test("Stores duplicate lead only once", async () => {
    const lead = {
        id: "lead123",
        name: "Test User"
    };

    await Promise.all([
        appendLeadToJson(lead),
        appendLeadToJson(lead)
    ]);

    const leads = await readLeadsFromJson();

    assert.equal(leads.length, 1);
    assert.equal(leads[0].id, "lead123");
});


// TEST 5: Campaign A
test("Assigns form A to Barista Workshop", () => {
    assert.equal(
        resolveCampaign({
            page_id: "page123",
            form_id: "formA"
        }),
        "Barista Workshop"
    );
});


// TEST 6: Campaign B
test("Assigns form B to Coffee Tasting Experience", () => {
    assert.equal(
        resolveCampaign({
            page_id: "page123",
            form_id: "formB"
        }),
        "Coffee Tasting Experience"
    );
});


// TEST 7: Unknown form
test("Does not assign unknown form", () => {
    assert.equal(
        resolveCampaign({
            page_id: "page123",
            form_id: "unknownForm"
        }),
        null
    );
});


// TEST 8: Unknown page
test("Does not assign unknown page", () => {
    assert.equal(
        resolveCampaign({
            page_id: "unknownPage",
            form_id: "formA"
        }),
        null
    );
});


// Remove temporary test files
after(() => {
    fs.rmSync(testDir, {
        recursive: true,
        force: true
    });
});
