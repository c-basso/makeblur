/**
 * Site description for the shared `website-deploy` pipeline: page generation, validate, sitemap,
 * previews, IndexNow, Google Indexing API, Search Console.
 * Templates and locale JSON live in build/; what this site adds to the generator is in build/hooks.js.
 */
const fs = require('fs');
const path = require('path');

const site = require('./build/site');
const { hooks, editorPage } = require('./build/hooks');

const {
    SITE_URL,
    URLS,
    LANGUAGES,
    DEFAULT_LANGUAGE,
    EXPECTED_JSON_LD_TYPES,
    INDEX_NOW_KEY,
    INDEX_NOW_ENGINES,
    ADDITIONAL_URLS,
    SITE_LAST_UPDATED_AT,
    GUIDE_URLS
} = site;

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

    // Guide pages (build/guides/): not paired between languages
    for (const { url, lang } of GUIDE_URLS) {
        add(url, [{ hreflang: langUrlByCode.get(lang)?.hreflang || lang, url }], url);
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
    build: {
        site,
        siteName: 'Make Blur',
        htmlLangByCode: { jp: 'ja', cn: 'zh-CN' },
        ogLocaleByLanguage: { pt: 'pt_BR', jp: 'ja_JP', cn: 'zh_CN' },
        // This site prepares its page data in build/hooks.js (prepareHome / prepareGuide), not with the standard steps.
        skipHomeSteps: ['meta', 'footer', 'appStore', 'lastUpdated', 'webpage', 'organization', 'softwareApplication', 'website', 'howto', 'faq', 'breadcrumb'],
        localeFallback: false,
        requireGuideLabels: false,
        // og:image width/height are read from the real site_preview.png of each language.
        previewDimensionsFromFile: true,
        // site.webmanifest and llms.txt are maintained by hand.
        webManifest: false,
        llms: false,
        extraPages: [editorPage],
        hooks
    },
    deploy: {
        commitMessage: 'wip',
        branch: 'main'
    }
};
