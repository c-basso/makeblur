/**
 * The site as the shared page generator sees it: build/constants.js plus the guide index
 * (which guides exist in which language, their URLs and output files).
 * Guides live next to the home page: /<slug> and /<lang>/<slug>; there is no separate guides hub page.
 */
const path = require('path');
const constants = require('./constants');
const { readMergedGuides, hasGuides } = require('./merge-guides');

const { SITE_URL, URLS, LANGUAGES, DEFAULT_LANGUAGE, APP_STORE_ID, SITE_LAST_UPDATED_AT } = constants;

const ROOT_DIR = path.join(__dirname, '..');
const HOME_BY_CODE = new Map(URLS.map((entry) => [entry.code, entry]));

function homeUrl(lang = DEFAULT_LANGUAGE) {
    return HOME_BY_CODE.get(lang)?.url || SITE_URL;
}

/** Languages that have guides (build/guides/hub.json, build/guides/<lang>/hub.json). */
const GUIDE_LANGUAGES = LANGUAGES.filter((lang) => hasGuides(lang));

const slugsCache = new Map();
function getGuideSlugs(lang = DEFAULT_LANGUAGE) {
    if (!slugsCache.has(lang)) {
        slugsCache.set(lang, hasGuides(lang) ? readMergedGuides(lang).items.map((guide) => guide.slug) : []);
    }
    return slugsCache.get(lang);
}

function guideUrlForSlug(slug, lang = DEFAULT_LANGUAGE) {
    return `${homeUrl(lang)}${slug}`;
}

function guideOutputPathFor(slug, lang = DEFAULT_LANGUAGE) {
    return path.join(ROOT_DIR, lang === DEFAULT_LANGUAGE ? '' : lang, slug);
}

/** No hub page: the guide list is the #guides section of the home page. */
function guideHubUrl(lang = DEFAULT_LANGUAGE) {
    return `${homeUrl(lang)}#guides`;
}

function guideHubOutputPath(lang = DEFAULT_LANGUAGE) {
    return path.join(ROOT_DIR, lang === DEFAULT_LANGUAGE ? '' : lang, 'index.html');
}

/** Guides are not paired between languages, so each one is its own only alternate. */
function getGuideAlternates(slug, lang = DEFAULT_LANGUAGE) {
    return [{ lang, hreflang: HOME_BY_CODE.get(lang)?.hreflang || lang, url: guideUrlForSlug(slug, lang) }];
}

function getGuideHubAlternates() {
    return [];
}

const GUIDE_URLS = GUIDE_LANGUAGES.flatMap((lang) =>
    getGuideSlugs(lang).map((slug) => ({
        slug,
        lang,
        url: guideUrlForSlug(slug, lang),
        outputPath: guideOutputPathFor(slug, lang)
    }))
);

module.exports = {
    ...constants,
    APP_ID: APP_STORE_ID,
    SITE_CONTENT_UPDATED_ISO: SITE_LAST_UPDATED_AT,
    GUIDES_DIR: path.join(__dirname, 'guides'),
    GUIDES_HUB_URL: guideHubUrl(),
    GUIDE_LANGUAGES,
    GUIDE_URLS,
    GUIDE_HUBS: [],
    homeUrl,
    getGuideSlugs,
    guideUrlForSlug,
    guideOutputPathFor,
    guideHubUrl,
    guideHubOutputPath,
    getGuideAlternates,
    getGuideHubAlternates
};
