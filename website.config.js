/**
 * This site for the shared `website-deploy` tool: page generation, sitemap, validators, previews,
 * IndexNow, Google Indexing API, Search Console. Everything is derived from build/constants.js;
 * templates, partials, locale JSON and guides live in build/.
 */
module.exports = {
    build: {
        site: require('./build/constants'),
        siteName: 'Make Blur',
        // Guides in Japanese, Chinese, Korean and Thai have no spaces between words: count characters.
        readingTime: { cjkCharsPerMinute: 500, thaiCharsPerMinute: 900, minMinutes: 2 },
        // Every locale JSON is complete: a key missing in a locale means "not on this page", not "use English".
        localeFallback: false,
        // llms.txt is written by hand.
        llms: false,
        // Online editor page of each language: build/editor-template.html → /<lang>/<editor.page_slug>
        extraPages: [{ name: 'editor', template: 'editor-template.html', slug: (data) => data.editor.page_slug }]
    }
};
