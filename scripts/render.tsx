import { slides, controls } from "../src/data/showcase";
import { portfolio } from "../src/locales/portfolio";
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
const featured = products.find((x) => x.featured)!;
for (const l of languages) {
  const u = portfolio[l],
    labels = u.nav;
  const kind = (item: typeof featured) =>
    item.category === "makgeolli"
      ? locales[l].category
      : u.types[item.category];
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
    const productUrl = (item: typeof featured) =>
      root + "products/" + item.slug + "/";
    const sol = p?.maker === "solraewon";
    const doc = (
      <html lang={l}>
        <head>
          <meta charSet="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          {!process.env.SITE_ORIGIN && <meta name="robots" content="noindex" />}
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": p ? "Product" : "Organization",
                name: p ? p.copy[l][0] : "KOrigin",
                description: desc,
                url: site + path,
                ...(p
                  ? {
                      manufacturer: {
                        "@type": "Organization",
                        name: manufacturers[p.maker][l],
                      },
                      category: kind(p),
                      image: p.photo ? site + base + p.photo : undefined,
                    }
                  : {}),
              }),
            }}
          />
          <title>{title}</title>
          <meta name="description" content={desc} />
          <link rel="icon" href={base + "favicon.png"} />
          <link rel="apple-touch-icon" href={base + "apple-touch-icon.png"} />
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
                <img
                  src={asset("brand/korigin")}
                  width="732"
                  height="216"
                  alt="KOrigin"
                />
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
                      {manufacturers[p.maker][l]} / {kind(p)}
                    </small>
                    <h1>{p.copy[l][0]}</h1>
                    {sol && l !== "ko" && p.copy.ko[0] !== p.copy[l][0] && (
                      <p lang="ko">{p.copy.ko[0]}</p>
                    )}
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
                {p.featured && (
                  <div className="split story">
                    <img
                      src={asset("solraewon/pine")}
                      width="648"
                      height="432"
                      alt={u.pine}
                    />
                    <div>
                      <small>SOLRAEWON</small>
                      <h2>{u.tag}</h2>
                      <p>{u.maker}</p>
                    </div>
                  </div>
                )}
                <dl>
                  {sol
                    ? [
                        [
                          t.details[0],
                          kind(p) + " · " + p.ml + " mL · " + p.abv + "% ABV",
                        ],
                        [u.origin, u.country],
                        [t.details[1], p.copy[l][2]],
                        ["KOrigin · " + t.details[2], p.copy[l][3]],
                        [t.makerTitle, manufacturers[p.maker][l]],
                      ].map(([key, v]) => (
                        <div key={key}>
                          <dt>{key}</dt>
                          <dd>{v}</dd>
                        </div>
                      ))
                    : [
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
                {sol && (
                  <>
                    <a className="btn" href={contact}>
                      {t.inquire} ↗
                    </a>
                    <h2>{u.related}</h2>
                    <div className="actions">
                      {products
                        .filter((x) => x.maker === p.maker && x !== p)
                        .map((x) => (
                          <a className="link" key={x.slug} href={productUrl(x)}>
                            {x.copy[l][0]} ↗
                          </a>
                        ))}
                    </div>
                    <p>
                      <a className="link" href={root + "#products"}>
                        ← {t.back}
                      </a>
                    </p>
                  </>
                )}
              </article>
            ) : (
              <>
                <section className="showcase" aria-label={u.all}>
                  <h1 className="wrap">{u.hero}</h1>
                  {slides.map(
                    ({ item, scene, photo, tone, ms, ...copy }, i) => {
                      const name = item.copy[l][0],
                        url = productUrl(item),
                        src = scene ? asset(scene) : base + photo;
                      return (
                        <div
                          key={item.slug}
                          className="slide"
                          data-ms={ms ?? 5000}
                          inert={i !== 0}
                          style={{ backgroundColor: tone }}
                        >
                          <a
                            className={
                              "visual" +
                              (scene?.startsWith("hero/")
                                ? " scene portrait"
                                : scene
                                  ? " scene"
                                  : "")
                            }
                            href={url}
                            style={{ color: tone }}
                          >
                            <img
                              src={i === 0 ? src : undefined}
                              data-src={src}
                              data-fallback={base + photo}
                              alt={name}
                              fetchPriority={i === 0 ? "high" : "low"}
                            />
                          </a>
                          <div className="wrap pitch">
                            <small>
                              {manufacturers[item.maker][l]}　 /　{kind(item)}
                            </small>
                            <h2>
                              <a href={url}>{name}</a>
                            </h2>
                            <p>{copy[l]}</p>
                            <div className="actions">
                              <a className="btn light" href={url}>
                                {t.view} ↗
                              </a>
                              <a
                                className="link"
                                href={
                                  root + "?product=" + item.slug + "#contact"
                                }
                              >
                                {labels[5]} ↗
                              </a>
                              <a className="link" href="#products">
                                {u.all} ↓
                              </a>
                            </div>
                          </div>
                        </div>
                      );
                    },
                  )}
                  <div className="wrap deck" hidden>
                    <div className="rail">
                      <span className="counter" aria-live="off">
                        01 / {String(slides.length).padStart(2, "0")}
                      </span>
                      <div className="track">
                        <div />
                      </div>
                      <button aria-label={controls[l][0]}>←</button>
                      <button
                        aria-label={controls[l][2]}
                        data-play={controls[l][3]}
                        data-pause={controls[l][2]}
                      >
                        Ⅱ
                      </button>
                      <button aria-label={controls[l][1]}>→</button>
                    </div>
                  </div>
                </section>
                <section className="wrap split space focus">
                  <img
                    src={base + featured.photo}
                    alt={featured.copy[l][0]}
                    width="177"
                    height="578"
                  />
                  <div>
                    <small>01 / {u.feature}</small>
                    <h2>{featured.copy[l][0]}</h2>
                    <h3>{u.tag}</h3>
                    <p>{featured.copy[l][1]}</p>
                    <p className="spec">
                      SOLRAEWON · {kind(featured)} · {featured.ml} mL ·{" "}
                      {featured.abv}% ABV
                    </p>
                    <div className="actions">
                      <a className="btn" href={productUrl(featured)}>
                        {t.view} ↗
                      </a>
                      <a
                        className="link"
                        href={root + "?product=" + featured.slug + "#contact"}
                      >
                        {t.inquire} ↗
                      </a>
                    </div>
                  </div>
                </section>
                <section id="products" className="wrap space">
                  <small>02 / {t.categories[0]}</small>
                  <div id="collection">
                    <h2>{u.all}</h2>
                    <div className="filters">
                      {(["all", "solraewon", "yangju"] as const).map((key) => (
                        <button
                          type="button"
                          key={key}
                          data-filter={key}
                          aria-pressed={key === "all"}
                        >
                          {key === "all" ? u.all : manufacturers[key][l]}
                        </button>
                      ))}
                    </div>
                    <div className="lineup">
                      {products.map((item, i) => (
                        <a
                          key={item.slug}
                          className="row"
                          data-maker={item.maker}
                          href={root + "products/" + item.slug + "/"}
                        >
                          {item.photo ? (
                            <img
                              width="240"
                              height="360"
                              src={base + item.photo}
                              loading="lazy"
                              alt={item.copy[l][0]}
                            />
                          ) : (
                            <b>0{i + 1}</b>
                          )}
                          <span>
                            {manufacturers[item.maker][l]} · {kind(item)}
                          </span>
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
                <section className="maker" id="producers">
                  <div className="wrap space split">
                    <div>
                      <small>03 / {t.makerTitle}</small>
                      <h2>SOLRAEWON</h2>
                      <p>{u.maker}</p>
                      <a
                        href="#collection"
                        data-show="solraewon"
                        className="link"
                      >
                        {t.explore} ↑
                      </a>
                    </div>
                    <img
                      loading="lazy"
                      src={asset("solraewon/house")}
                      width="1181"
                      height="787"
                      alt={manufacturers.solraewon[l]}
                    />
                  </div>
                  <div className="wrap space split">
                    <div>
                      <small>YANGJU DOGA</small>
                      <h2>BYEOLSAN PREMIUM MAKGEOLLI</h2>
                    </div>
                    <div>
                      <p>{t.maker}</p>
                      <p>{t.concept}</p>
                      <a href="#collection" data-show="yangju" className="link">
                        {t.explore} ↑
                      </a>
                    </div>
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
                <section className="wrap space split" id="about">
                  <div>
                    <small>04 / KOrigin</small>
                    <h2>{labels[1]}</h2>
                  </div>
                  <div>
                    <p>{t.about}</p>
                    <h3>{t.categories[1]}</h3>
                    <p>{t.future}</p>
                  </div>
                </section>
                <section id="business" className="forest">
                  <div className="wrap space">
                    <small>05 / {labels[2]}</small>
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
                <section className="wrap space pair">
                  <div>
                    <small>06 / Food Pairing</small>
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
                      <small>07 / Global Partnership</small>
                      <h2>{labels[4]}</h2>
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
                    <small>08 / {labels[5]}</small>
                    <h2>{t.partner}</h2>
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
                              <option value="multiple">{u.multi}</option>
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
                <img
                  src={asset("brand/korigin")}
                  width="732"
                  height="216"
                  alt="KOrigin"
                />
              </a>
              <a href="#home">{u.top} ↑</a>
            </div>
            <div className="wrap foot">
              <div>
                {[1, 2].map((i) => (
                  <p key={i}>
                    {u.people[0]}: {u.people[i]}
                  </p>
                ))}
                <p>{u.people[3]}</p>
              </div>
              <div>
                {nav.map((n, i) => (
                  <a key={n} href={root + "#" + n}>
                    {labels[i]}
                  </a>
                ))}
                <br />
                <span className="footLanguages">
                  {languages.map((k) => (
                    <a key={k} href={home(k) + suffix}>
                      {lang[k]}
                    </a>
                  ))}
                </span>
              </div>
              <p>© {new Date().getFullYear()} KOrigin. All rights reserved.</p>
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
