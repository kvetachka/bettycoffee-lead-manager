async function fetchMetaLead(leadId) {
    const version = process.env.META_GRAPH_VERSION;
    const token = process.env.PAGE_ACCESS_TOKEN;
    const url = new URL(
        `https://graph.facebook.com/${version}/${leadId}`
    );

    url.searchParams.set(
        "fields",
        "id,created_time,field_data"
    );

    const response = await fetch(url, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    const data = await response.json();

    if (!response.ok || data.error) {
        throw new Error(
            data.error?.message || `Meta API HTTP ${response.status}`
        );
    }

    return data;
}

module.exports = { fetchMetaLead };