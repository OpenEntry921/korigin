import { renderToStaticMarkup } from "react-dom/server";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { products } from "../src/data/products";
import { manufacturers, type Language } from "../src/data/manufacturers";
import { locales } from "../src/locales";
const lang = { ja: "JP", en: "EN", ko: "KR" };
const languages = Object.keys(lang) as Language[];
const base =
  "/" +
  (process.env.BASE_PATH || "")
    .split("/")
    .filter(Boolean)
    .map((x) => x + "/")
    .join("");
const site = new URL(process.env.SITE_ORIGIN || "http://localhost:4173").origin;
const email = process.env.CONTACT_EMAIL || "";
if (email && !/^[\w.+-]+@[\w.-]+\.[a-z]+$/i.test(email))
  throw Error("Invalid CONTACT_EMAIL");
const assets = Object.values(
  JSON.parse(readFileSync("dist/.vite/manifest.json", "utf8")),
) as { isEntry: boolean; file: string; css: string[] }[];
const entry = assets.find((x) => x.isEntry)!;
const home = (l: Language) => base + (l === "ja" ? "" : l + "/");
const urls: string[] = [];
const nav = ["home", "about", "business", "products", "partnership", "contact"];
const labels = [
  "Home",
  "About Us",
  "Our Business",
  "Our Products",
  "Partnership",
  "Contact",
];
for (const l of languages) {
  const t = locales[l],
    root = home(l);
  for (const p of [undefined, ...products]) {
    const suffix = p ? "products/" + p.slug + "/" : "";
    const path = root + suffix;
    urls.push(path);
    const title = (p ? p.copy[l][0] : t.title) + " | KOrigin";
    const desc = p ? p.copy[l][1] : t.lead;
    const asset = (s: string) => base + "images/" + s + ".webp";
    const contact = root + (p ? "?product=" + p.slug : "") + "#contact";
    const doc = (
      <html lang={l}>
        <head>
          <meta charSet="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          {!process.env.SITE_ORIGIN && <meta name="robots" content="noindex" />}
          <title>{title}</title>
          <meta name="description" content={desc} />
          <link rel="icon" href={base + "icon.svg"} />
          <link rel="canonical" href={site + path} />
          {languages.map((k) => (
            <link
              key={k}
              rel="alternate"
              hrefLang={k}
              href={site + home(k) + suffix}
            />
          ))}
          <link
            rel="alternate"
            hrefLang="x-default"
            href={site + home("ja") + suffix}
          />
          <meta property="og:title" content={title} />
          <meta property="og:description" content={desc} />
          <meta property="og:type" content="website" />
          <meta property="og:url" content={site + path} />
          <meta
            property="og:image"
            content={site + base + "images/brand/share.jpg"}
          />
          {entry.css.map((css) => (
            <link key={css} rel="stylesheet" href={base + css} />
          ))}
          <script type="module" src={base + entry.file} />
        </head>
        <body id="home">
          <a href="#main" className="skip">
            {t.skip}
          </a>
          <header>
            <div className="wrap bar">
              <a className="logo" href={root}>
                KOrigin
              </a>
              <button
                id="toggle"
                aria-controls="nav"
                aria-label={t.menu}
                aria-expanded="false"
              >
                ☰
              </button>
              <nav id="nav">
                {nav.map((n, i) => (
                  <a key={n} href={root + "#" + n}>
                    {labels[i]}
                  </a>
                ))}
              </nav>
              <div className="languages">
                {languages.map((k) => (
                  <a
                    key={k}
                    aria-current={k === l ? "page" : undefined}
                    href={home(k) + suffix}
                  >
                    {lang[k]}
                  </a>
                ))}
              </div>
            </div>
          </header>
          <main id="main">
            {p ? (
              <article className="wrap space">
                <a className="link" href={root + "#products"}>
                  ← {t.back}
                </a>
                <div className="detail">
                  <div>
                    <small>
                      {manufacturers[p.maker][l]} / {t.category}
                    </small>
                    <h1>{p.copy[l][0]}</h1>
                    <p>{p.copy[l][1]}</p>
                    <p className="spec">
                      {p.ml} mL　/　{p.abv}% ABV
                    </p>
                    <a className="btn" href={contact}>
                      {t.inquire} ↗
                    </a>
                  </div>
                  {p.photo ? (
                    <img src={base + p.photo} alt={p.copy[l][0]} />
                  ) : (
                    <figure>
                      <img
                        src={asset(
                          "food-pairing/" +
                            (p.slug.endsWith("mulberry") ? "steak" : "sushi"),
                        )}
                        alt={p.slug.endsWith("mulberry") ? t.steak : t.sushi}
                      />
                      <figcaption>{t.image}</figcaption>
                    </figure>
                  )}
                </div>
                <dl>
                  {[
                    t.concept + " " + p.ml + " mL · " + p.abv + "% ABV",
                    p.copy[l][2],
                    p.copy[l][3],
                    [p.ingredients?.[l], t.label].join(" "),
                    t.cold,
                    t.serve,
                  ].map((v, i) => (
                    <div key={i}>
                      <dt>{t.details[i]}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            ) : (
              <>
                <section className="hero">
                  <img
                    src={asset("brand/table")}
                    alt={t.food}
                    fetchPriority="high"
                  />
                  <div className="wrap">
                    <small>Food &amp; Beverage Trading</small>
                    <h1>
                      From Korea
                      <br />
                      to the World<span>.</span>
                    </h1>
                    <p>{t.intro}</p>
                    <p className="lead">{t.lead}</p>
                    <div className="actions">
                      <a className="btn light" href="#products">
                        {t.explore} ↗
                      </a>
                      <a className="link" href="#partnership">
                        {t.partner} ↗
                      </a>
                    </div>
                  </div>
                </section>
                <section className="wrap space split" id="about">
                  <div>
                    <small>01 / About KOrigin</small>
                    <h2>
                      Connecting Korea
                      <br />
                      with Global Markets
                    </h2>
                  </div>
                  <p>{t.about}</p>
                </section>
                <section id="business" className="forest">
                  <div className="wrap space">
                    <small>02 / Our Business</small>
                    <div className="roles">
                      {t.roles.map((role, i) => (
                        <div key={role}>
                          <h3>
                            {role} {i < 2 && <span aria-hidden="true">→</span>}
                          </h3>
                          <p>{t.tasks[i]}</p>
                        </div>
                      ))}
                    </div>
                    <p className="note">{t.terms}</p>
                  </div>
                </section>
                <section id="products" className="wrap space">
                  <small>03 / Our Products</small>
                  <div className="categories">
                    <a href="#collection">
                      {t.categories[0]} · {t.category} ↓
                    </a>
                    <div>
                      {t.categories[1]}
                      <p>{t.future}</p>
                    </div>
                  </div>
                  <div id="collection">
                    <small>Featured Collection</small>
                    <h2>BYEOLSAN PREMIUM MAKGEOLLI</h2>
                    <p>Korean Traditional Fermentation, Reimagined.</p>
                    <p>{t.concept}</p>
                    <div className="lineup">
                      {products.map((item, i) => (
                        <a
                          key={item.slug}
                          className="row"
                          href={root + "products/" + item.slug + "/"}
                        >
                          {item.photo ? (
                            <img
                              src={base + item.photo}
                              loading="lazy"
                              alt={item.copy[l][0]}
                            />
                          ) : (
                            <b>0{i + 1}</b>
                          )}
                          <strong>{item.copy[l][0]}</strong>
                          <span>
                            {item.ml} mL　/　{item.abv}% ABV
                          </span>
                          <u>{t.view} ↗</u>
                        </a>
                      ))}
                    </div>
                  </div>
                </section>
                <section className="maker">
                  <div className="wrap space split">
                    <div>
                      <small>04 / The Maker</small>
                      <h2>Tradition Meets Modern Fermentation</h2>
                    </div>
                    <p>{t.maker}</p>
                    <img
                      width="780"
                      height="602"
                      loading="lazy"
                      src={asset("manufacturers/yangju")}
                      alt={t.brewery}
                    />
                    <img
                      width="780"
                      height="616"
                      loading="lazy"
                      src={asset("manufacturers/brewing")}
                      alt={t.process}
                    />
                  </div>
                </section>
                <section className="wrap space pair">
                  <div>
                    <small>05 / Food Pairing</small>
                    <h2>At the Table</h2>
                    <p>{t.pair}</p>
                  </div>
                  {(["korean", "sushi", "steak"] as const).map((food) => (
                    <figure key={food}>
                      <img
                        loading="lazy"
                        width="450"
                        height="315"
                        src={asset("food-pairing/" + food)}
                        alt={t[food]}
                      />
                      <figcaption>{t[food]}</figcaption>
                    </figure>
                  ))}
                </section>
                <section className="forest" id="partnership">
                  <div className="wrap space split">
                    <div>
                      <small>06 / Global Partnership</small>
                      <h2>Growing Together Across Borders</h2>
                    </div>
                    <div>
                      <p>{t.partners}</p>
                      <a className="link" href="#contact">
                        {t.partner} ↗
                      </a>
                    </div>
                  </div>
                </section>
                <section className="wrap space split" id="contact">
                  <div>
                    <small>07 / Contact</small>
                    <h2>Let's Build Our Next Opportunity Together</h2>
                  </div>
                  <form data-email={email}>
                    <fieldset disabled>
                      <legend>B2B</legend>
                      {t.fields.map((f, i) => (
                        <label key={f}>
                          {f}
                          {i === 4 ? (
                            <select name={f}>
                              <option value="general">{t.other}</option>
                              {products.map((item) => (
                                <option key={item.slug} value={item.slug}>
                                  {item.copy[l][0]}
                                </option>
                              ))}
                            </select>
                          ) : i === 6 ? (
                            <textarea
                              required
                              name={f}
                              rows={4}
                              maxLength={800}
                            />
                          ) : (
                            <input
                              required
                              name={f}
                              maxLength={100}
                              type={i === 3 ? "email" : "text"}
                            />
                          )}
                        </label>
                      ))}
                      <p className="note">{email ? t.mail : t.note}</p>
                      <button className="btn" type="submit">
                        {email ? t.send : t.save} ↗
                      </button>
                    </fieldset>
                  </form>
                </section>
              </>
            )}
          </main>
          <footer>
            <div className="wrap bar">
              <a className="logo" href={root}>
                KOrigin
              </a>
              <a href="#home">Back to top ↑</a>
            </div>
          </footer>
        </body>
      </html>
    );
    mkdirSync("dist/" + path.slice(base.length), { recursive: true });
    writeFileSync(
      "dist/" + path.slice(base.length) + "index.html",
      "<!doctype html>" + renderToStaticMarkup(doc),
    );
  }
}
writeFileSync(
  "dist/robots.txt",
  "User-agent: *\nAllow: /\n" +
    (process.env.SITE_ORIGIN
      ? "Sitemap: " + site + base + "sitemap.xml\n"
      : ""),
);
writeFileSync(
  "dist/sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.map((u) => "<url><loc>" + site + u + "</loc></url>").join("") +
    "</urlset>",
);
