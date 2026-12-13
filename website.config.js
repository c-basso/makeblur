/**
 * This site for the shared `website-deploy` tool: page generation, sitemap, validators, previews,
 * IndexNow, Google Indexing API, Search Console. Everything is derived from build/constants.js;
 * templates, partials, locale JSON and guides live in build/.
 */
module.exports = {
    build: {
        site: require('./build/constants'),
        siteName: 'Make Blur',
        // Who writes the guides: shown in the guide header and used as Article.author in JSON-LD.
        author: { name: 'Vladimir Ivakhnenko', url: 'https://apps.apple.com/developer/id1239180595' },
        // Guides in Japanese, Chinese, Korean and Thai have no spaces between words: count characters.
        readingTime: { cjkCharsPerMinute: 500, thaiCharsPerMinute: 900, minMinutes: 2 },
        // Every locale JSON is complete: a key missing in a locale means "not on this page", not "use English".
        localeFallback: false,
        // Short prepositions never hang at the end of a line (ru, uk, pl).
        typography: { nbsp: true },
        // Online editor page of each language: build/editor-template.html → /<lang>/<editor.page_slug>
        extraPages: [{ name: 'editor', template: 'editor-template.html', slug: (data) => data.editor.page_slug }]
    }
};
