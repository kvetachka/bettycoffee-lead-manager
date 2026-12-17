require("dotenv").config();

const crypto = require("node:crypto");

async function testWebhook() {
  const payload = {
    object: "page",
    entry: [
      {
        id: "1466704993201529",
        changes: [
          {
            field: "leadgen",
            value: {
              leadgen_id: "1518531196823168",
              form_id: "2721670231586111",
              page_id: "1466704993201529",
              created_time: Math.floor(Date.now() / 1000)
            }
          }
        ]
      }
    ]
  };

  const body = JSON.stringify(payload);

  const signature = "sha256=" + crypto
    .createHmac("sha256", process.env.META_APP_SECRET)
    .update(body)
    .digest("hex");

  const response = await fetch(
    `http://localhost:${process.env.PORT || 5000}/webhook`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Hub-Signature-256": signature
      },
      body
    }
  );

  console.log("Status:", response.status);
  console.log("Response:", await response.text());
}

testWebhook().catch(console.error);