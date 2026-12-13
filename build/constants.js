const fs = require('fs');
const path = require('path');

const SITE_URL = "https://makeblur.com/";
// const SITE_URL = "http://127.0.0.1:8080/";
const DEFAULT_LANGUAGE = 'en';

const LANGUAGES = [
    DEFAULT_LANGUAGE,
    'ru',
    'es',
    'fr',
    'de',
    'it',
    'pt',
    'jp',
    'ko',
    'nl',
    'pl',
    'ro',
    'th',
    'tr',
    'uk',
    'vi',
    'cn',
    'id'
];

/** BCP 47 hreflang values (URL path stays short: jp, cn, …). */
const HREFLANG_BY_CODE = {
    jp: 'ja',
    cn: 'zh-CN'
};

const URLS = LANGUAGES.map((code) => ({
    code,
    hreflang: HREFLANG_BY_CODE[code] || code,
    url: code === DEFAULT_LANGUAGE ? SITE_URL : `${SITE_URL}${code}/`
}));

const ADDITIONAL_URLS = [
    `${SITE_URL}llms.txt`
];

// Expected JSON-LD types that should be present on each generated page.
// Keep this list in sync with `build/template.html` structured data scripts.
const EXPECTED_JSON_LD_TYPES = [
    'SoftwareApplication',
    'Organization',
    'WebSite',
    'HowTo',
    'FAQPage',
    'BreadcrumbList'
];

// The same for guide pages (`build/guide-template.html`).
const EXPECTED_GUIDE_JSON_LD_TYPES = [
    'Article',
    'HowTo',
    'FAQPage',
    'WebPage',
    'BreadcrumbList'
];

const INDEX_NOW_KEY = 'Q8IPzEDH72muy5mKoXE2j5il';
/** @see https://apps.apple.com/app/id6749166426 */
const APP_ID = '6749166426';
const APP_STORE_URL = `https://apps.apple.com/app/id${APP_ID}`;

/**
 * Date shown as "last updated" on the pages and written to JSON-LD `dateModified` and sitemap `lastmod`.
 * This site stamps every build with the build date.
 */
const SITE_CONTENT_UPDATED_ISO = new Date().toISOString().slice(0, 10);

/** Relative paths from site root; merged into every locale `footer`. */
const FOOTER_PRIVACY_URL = '/privacy.html';
const FOOTER_TERMS_URL = '/terms.html';

/** JSON-LD `aggregateRating` of the app; null until the App Store listing has enough ratings to show. */
const SOFTWARE_APPLICATION_AGGREGATE_RATING = null;

/** Merged into `meta` of every page (`{{meta.app_store_id}}`, og:image size, og:type of the home page). */
const SHARED_SITE_META = {
    app_store_id: APP_ID,
    og_type: 'website',
    og_image_width: '1200',
    og_image_height: '630',
    twitter_image_width: '1200',
    twitter_image_height: '630'
};

/* ------------------------------------------------------------------ */
/* Guides: build/guides/<slug>.json (English), build/guides/<lang>/<slug>.json */
/* A guide lives next to the home page of its language: /<slug>.html, /<lang>/<slug>.html. */
/* There is no separate hub page: the guide list is the #guides section of the home page. */
/* ------------------------------------------------------------------ */

const PROJECT_ROOT_DIR = path.join(__dirname, '..');
const GUIDES_DIR = path.join(__dirname, 'guides');
const HOME_BY_CODE = new Map(URLS.map((entry) => [entry.code, entry]));

function guidesDirFor(lang = DEFAULT_LANGUAGE) {
    return lang === DEFAULT_LANGUAGE ? GUIDES_DIR : path.join(GUIDES_DIR, lang);
}

function homeUrl(lang = DEFAULT_LANGUAGE) {
    return HOME_BY_CODE.get(lang)?.url || SITE_URL;
}

function getGuideSlugs(lang = DEFAULT_LANGUAGE) {
    const dir = guidesDirFor(lang);
    if (!fs.existsSync(dir)) {
        return [];
    }
    return fs
        .readdirSync(dir)
        .filter((file) => file.endsWith('.json'))
        .map((file) => file.replace(/\.json$/, ''))
        .sort();
}

/** Languages that have at least one guide. */
const GUIDE_LANGUAGES = LANGUAGES.filter((lang) => getGuideSlugs(lang).length > 0);

function guideHubUrl(lang = DEFAULT_LANGUAGE) {
    return `${homeUrl(lang)}#guides`;
}

function guideUrlForSlug(slug, lang = DEFAULT_LANGUAGE) {
    return `${homeUrl(lang)}${slug}.html`;
}

function guideOutputPathFor(slug, lang = DEFAULT_LANGUAGE) {
    return path.join(PROJECT_ROOT_DIR, lang === DEFAULT_LANGUAGE ? '' : lang, `${slug}.html`);
}

function guideHubOutputPath(lang = DEFAULT_LANGUAGE) {
    return path.join(PROJECT_ROOT_DIR, lang === DEFAULT_LANGUAGE ? '' : lang, 'index.html');
}

/** Guides are not paired between languages, so each one is its own only hreflang alternate. */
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

const GUIDE_HUBS = [];

module.exports = {
    SITE_URL,
    URLS,
    DEFAULT_LANGUAGE,
    LANGUAGES,
    EXPECTED_JSON_LD_TYPES,
    EXPECTED_GUIDE_JSON_LD_TYPES,
    INDEX_NOW_KEY,
    ADDITIONAL_URLS,
    APP_ID,
    APP_STORE_URL,
    SHARED_SITE_META,
    FOOTER_PRIVACY_URL,
    FOOTER_TERMS_URL,
    SOFTWARE_APPLICATION_AGGREGATE_RATING,
    SITE_CONTENT_UPDATED_ISO,
    GUIDES_DIR,
    GUIDES_HUB_URL: guideHubUrl(),
    GUIDE_LANGUAGES,
    GUIDE_URLS,
    GUIDE_HUBS,
    getGuideSlugs,
    guideHubUrl,
    guideUrlForSlug,
    guideOutputPathFor,
    guideHubOutputPath,
    getGuideAlternates,
    getGuideHubAlternates
};
