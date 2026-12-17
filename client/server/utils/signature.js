const crypto = require("node:crypto");

function verifySignature(rawBody, signature, appSecret) {
    if (!rawBody || !signature || !appSecret) {
        return false;
    }

    const expected = "sha256=" + crypto
        .createHmac("sha256", appSecret)
        .update(rawBody)
        .digest("hex");

    const receivedBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expected);

    return (
        receivedBuffer.length === expectedBuffer.length &&
        crypto.timingSafeEqual(receivedBuffer, expectedBuffer)
    );
}

module.exports = { verifySignature };