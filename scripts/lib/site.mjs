export function normalizeSiteUrl(siteUrl) {
    const value = siteUrl.trim();

    if (!value) {
        throw new Error("Site URL is empty.");
    }

    const withProtocol = /^https?:\/\//.test(value) ? value : `https://${value}`;

    return withProtocol.replace(/\/+$/, "");
}

export function assertCnameMatches(cname, siteUrl) {
    const normalizedCname = normalizeSiteUrl(cname);

    if (normalizedCname !== siteUrl) {
        throw new Error(`public/CNAME (${normalizedCname}) does not match SITE_URL (${siteUrl}); update both.`);
    }

    return normalizedCname;
}
