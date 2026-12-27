import markdownIt from "markdown-it";
import footnote from "markdown-it-footnote";

export default function (eleventyConfig) {
  // Soubory, které se jen kopírují
  eleventyConfig.addPassthroughCopy("src/obrazky");
  eleventyConfig.addPassthroughCopy("src/fonty");
  eleventyConfig.addPassthroughCopy("src/favicon.svg");

  // Markdown s poznámkami pod čarou
  const md = markdownIt({ html: true, linkify: false }).use(footnote);
  const r = md.renderer.rules;
  r.footnote_ref = (t, i) => {
    const n = t[i].meta.id + 1;
    const sub = t[i].meta.subId > 0 ? `-${t[i].meta.subId}` : "";
    return `<sup><a href="#pozn-${n}" id="odkaz-${n}${sub}">${n}</a></sup>`;
  };
  r.footnote_block_open = () =>
    '<section class="fn" aria-label="Poznámky">\n<ol>\n';
  r.footnote_block_close = () => "</ol>\n</section>\n";
  r.footnote_open = (t, i) => `<li id="pozn-${t[i].meta.id + 1}">`;
  r.footnote_anchor = (t, i) =>
    ` <a href="#odkaz-${t[i].meta.id + 1}" aria-label="Zpět do textu">↩</a>`;
  r.table_open = () => '<div class="tw"><table>\n';
  r.table_close = () => "</table></div>\n";
  // odkaz „Ozvěte se mi“ na kontakt
  const linkOpen = r.link_open || ((t, i, o, e, s) => s.renderToken(t, i, o));
  r.link_open = (t, i, o, e, s) => {
    const href = t[i].attrGet("href");
    if (href === "/kontakt") t[i].attrSet("href", "/#kontakt");
    return linkOpen(t, i, o, e, s);
  };
  eleventyConfig.setLibrary("md", md);

  // Datum česky: 27. 12. 2026
  eleventyConfig.addFilter("datum", (d) => {
    const x = d instanceof Date ? d : new Date(d);
    return `${x.getUTCDate()}. ${x.getUTCMonth() + 1}. ${x.getUTCFullYear()}`;
  });

  // Články seřazené od nejnovějšího
  eleventyConfig.addCollection("clanky", (api) =>
    api.getFilteredByGlob("src/clanky/*.md").sort((a, b) => b.date - a.date)
  );

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    markdownTemplateEngine: false,
    htmlTemplateEngine: "njk",
  };
}
