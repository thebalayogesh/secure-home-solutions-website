import fs from "node:fs";
import path from "node:path";

const SITE_URL = "https://www.homelockers.in";
const OUT_DIR = path.resolve("out");
const PRODUCTS_PATH = path.resolve("data/products.json"); // update if stored elsewhere
const LASTMOD = new Date().toISOString().split("T")[0];

// Static & category routes (match your trailingSlash setting in next.config)
const STATIC_ROUTES = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/products", changefreq: "weekly", priority: "0.9" },
  { path: "/products/300x", changefreq: "weekly", priority: "0.8" },
  { path: "/products/200x", changefreq: "weekly", priority: "0.8" },
  { path: "/products/10x", changefreq: "weekly", priority: "0.8" },
  { path: "/products/fire-resistant", changefreq: "weekly", priority: "0.8" },
  { path: "/products/hotel", changefreq: "weekly", priority: "0.8" },
  { path: "/products/locks", changefreq: "weekly", priority: "0.8" },
  { path: "/products/cctv", changefreq: "weekly", priority: "0.8" },
  { path: "/products/gift", changefreq: "weekly", priority: "0.8" },
  { path: "/about", changefreq: "monthly", priority: "0.6" },
  { path: "/contact", changefreq: "monthly", priority: "0.7" },
];

const escapeXml = (str) =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

function buildUrlSet(entries) {
  const urls = entries
    .map((entry) => {
      const imagesXml = (entry.images || [])
        .map(
          (img) => `
    <image:image>
      <image:loc>${escapeXml(`${SITE_URL}${img}`)}</image:loc>
      <image:title>${escapeXml(entry.title || "")}</image:title>
    </image:image>`
        )
        .join("");

      return `  <url>
    <loc>${escapeXml(`${SITE_URL}${entry.path}`)}</loc>
    <lastmod>${LASTMOD}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>${imagesXml}
  </url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls}
</urlset>
`;
}

function buildSitemapIndex(sitemapFiles) {
  const sitemaps = sitemapFiles
    .map(
      (file) => `  <sitemap>
    <loc>${escapeXml(`${SITE_URL}/${file}`)}</loc>
    <lastmod>${LASTMOD}</lastmod>
  </sitemap>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemaps}
</sitemapindex>
`;
}

// 1. Read products.json and canonicalize to category[0]
const products = JSON.parse(fs.readFileSync(PRODUCTS_PATH, "utf-8"));
const seenUrls = new Set();
const productEntries = [];

for (const product of products) {
  const primaryCategory = Array.isArray(product.category)
    ? product.category[0]
    : product.category;
  if (!primaryCategory || !product.slug) continue;

  const routePath = `/products/${primaryCategory}/${product.slug}`;
  if (seenUrls.has(routePath)) continue;
  seenUrls.add(routePath);

  productEntries.push({
    path: routePath,
    changefreq: "weekly",
    priority: "0.8",
    title: product.name,
    images: product.images || [],
  });
}

// 2. Ensure out/ exists (in case script is tested before next build)
fs.mkdirSync(OUT_DIR, { recursive: true });

// 3. Write child sitemaps + sitemap-index.xml + robots.txt
const pagesXml = buildUrlSet(STATIC_ROUTES);
const productsXml = buildUrlSet(productEntries);
const indexXml = buildSitemapIndex(["sitemap-pages.xml", "sitemap-products.xml"]);

fs.writeFileSync(path.join(OUT_DIR, "sitemap-pages.xml"), pagesXml, "utf-8");
fs.writeFileSync(path.join(OUT_DIR, "sitemap-products.xml"), productsXml, "utf-8");
fs.writeFileSync(path.join(OUT_DIR, "sitemap-index.xml"), indexXml, "utf-8");

// Optional: also write sitemap.xml as an alias or keep robots.txt pointing to sitemap-index.xml
const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap-index.xml
`;
fs.writeFileSync(path.join(OUT_DIR, "robots.txt"), robotsTxt, "utf-8");

console.log(
  `Generated sitemap-index.xml (${STATIC_ROUTES.length} static + ${productEntries.length} product URLs)`
);