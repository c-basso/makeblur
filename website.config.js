/**
 * Site description for the shared `website-deploy` pipeline (validate, sitemap, previews,
 * IndexNow, Google Indexing API, Search Console). Page generation itself stays in build/build.js.
 */
const fs = require('fs');
const path = require('path');

const {
    SITE_URL,
    URLS,
    LANGUAGES,
    DEFAULT_LANGUAGE,
    EXPECTED_JSON_LD_TYPES,
    INDEX_NOW_KEY,
    INDEX_NOW_ENGINES,
    ADDITIONAL_URLS,
    SITE_LAST_UPDATED_AT
} = require('./build/constants');

const { hasGuides } = require('./build/merge-guides');

const BUILD_DIR = path.join(__dirname, 'build');

function readJson(file) {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
}

/** Pages the validators check: the home page of every language. */
function pages() {
    return LANGUAGES.map((lang) => ({
        id: lang,
        lang,
        kind: 'home',
        file: path.join(__dirname, lang === DEFAULT_LANGUAGE ? 'index.html' : `${lang}/index.html`),
        expectedJsonLdTypes: EXPECTED_JSON_LD_TYPES
    }));
}

/** sitemap.xml entries: home pages, online editor pages, guide pages. */
function sitemap() {
    const entries = [];
    const langUrlByCode = new Map(URLS.map((entry) => [entry.code, entry]));
    const add = (loc, alternates, xDefault) =>
        entries.push({ loc, lastmod: SITE_LAST_UPDATED_AT, priority: '1.0', alternates, xDefault });

    // Home pages
    const xDefaultUrl = langUrlByCode.get(DEFAULT_LANGUAGE)?.url || SITE_URL;
    const homeAlternates = URLS.map(({ hreflang, url }) => ({ hreflang, url }));
    for (const { url } of URLS) add(url, homeAlternates, xDefaultUrl);

    // Online editor pages: build/<lang>.json → editor.page_slug
    const editorPages = LANGUAGES.map((lang) => {
        const jsonPath = path.join(BUILD_DIR, `${lang}.json`);
        const pageSlug = readJson(jsonPath)?.editor?.page_slug;
        if (!pageSlug || typeof pageSlug !== 'string') {
            throw new Error(`Missing required editor.page_slug in ${jsonPath}`);
        }
        const home = langUrlByCode.get(lang);
        if (!home) throw new Error(`Missing URL mapping for locale: ${lang}`);
        return { code: lang, hreflang: home.hreflang, url: `${home.url}${pageSlug}` };
    });
    const editorAlternates = editorPages.map(({ hreflang, url }) => ({ hreflang, url }));
    const xDefaultEditorUrl =
        editorPages.find(({ code }) => code === DEFAULT_LANGUAGE)?.url || `${SITE_URL}photo-blur-editor-online.html`;
    for (const { url } of editorPages) add(url, editorAlternates, xDefaultEditorUrl);

    // Guide pages: build/guides-<lang>.json (one per locale that has guides)
    for (const lang of LANGUAGES) {
        if (!hasGuides(lang)) continue;
        const guidesFilePath = path.join(BUILD_DIR, `guides-${lang}.json`);
        if (!fs.existsSync(guidesFilePath)) {
            // Written by build/merge-guides.js during the build; without it the sitemap would silently lose every guide.
            throw new Error(`Missing ${guidesFilePath} — run \`npm run build\` before \`npm run sitemap\``);
        }
        const items = readJson(guidesFilePath).items;
        const base = langUrlByCode.get(lang)?.url || SITE_URL;
        const hreflang = langUrlByCode.get(lang)?.hreflang || lang;
        for (const item of Array.isArray(items) ? items : []) {
            if (!item?.slug) continue;
            const loc = `${base}${item.slug}`;
            add(loc, [{ hreflang, url: loc }], loc);
        }
    }

    return entries;
}

module.exports = {
    siteUrl: SITE_URL,
    defaultLanguage: DEFAULT_LANGUAGE,
    homes: URLS,
    additionalUrls: ADDITIONAL_URLS,
    indexNow: { key: INDEX_NOW_KEY, engines: INDEX_NOW_ENGINES },
    pages,
    sitemap,
    deploy: {
        buildCommand: 'node build/build.js',
        commitMessage: 'wip',
        branch: 'main'
    }
};
