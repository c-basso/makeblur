/**
 * This site for the shared `website-deploy` tool: page generation, sitemap, validators, previews,
 * IndexNow, Google Indexing API, Search Console. Site URL, languages, sitemap entries and the pages
 * to validate all come from the site constants (build/site.js).
 * Templates, partials and locale JSON live in build/; what this site adds to the generator is in build/hooks.js.
 */
const site = require('./build/site');
const { hooks } = require('./build/hooks');

module.exports = {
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
        // Online editor page of each language: build/editor-template.html → /<lang>/<editor.page_slug>
        extraPages: [{ name: 'editor', template: 'editor-template.html', slug: (data) => data.editor.page_slug }],
        hooks
    }
};
