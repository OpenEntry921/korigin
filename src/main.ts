import "@fontsource-variable/inter/index.css";
import "@fontsource/noto-sans-jp/400.css";
import "@fontsource/noto-sans-kr/400.css";
import "./styles/site.css";
const toggle = document.querySelector<HTMLButtonElement>("#toggle")!;
const nav = document.querySelector("nav")!;
function menu(open: boolean) {
  toggle.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
}
toggle.onclick = () => menu(!nav.classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!toggle.contains(e.target as Node)) menu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    menu(false);
    toggle.focus();
  }
});
const form = document.querySelector("form");
if (form) {
  form.querySelector("fieldset")!.disabled = false;
  const select = form.querySelector("select")!;
  const slug = new URLSearchParams(location.search).get("product");
  if (slug && [...select.options].some((o) => o.value === slug))
    select.value = slug;
  form.onsubmit = (e) => {
    e.preventDefault();
    const data = new FormData(form);
    data.set(select.name, select.selectedOptions[0].text);
    const body = Array.from(data, ([k, v]) => k + " — " + v).join("\n");
    if (form.dataset.email) {
      location.href =
        "mailto:" +
        form.dataset.email +
        "?subject=KOrigin%20B2B&body=" +
        encodeURIComponent(body);
      return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(["\ufeff", body], { type: "text/plain;charset=utf-8" }),
    );
    a.download = "KOrigin-inquiry.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
}
function syncLanguageLinks() {
  for (const link of document.querySelectorAll<HTMLAnchorElement>(
    ".languages a, .footLanguages a",
  )) {
    link.hash = location.hash;
    link.search = "";
    if (slugForContact() && slugForContact() !== "general")
      link.search = new URLSearchParams({
        product: slugForContact(),
      }).toString();
  }
}
function slugForContact() {
  return form?.querySelector("select")?.value || "";
}
window.addEventListener("hashchange", syncLanguageLinks);
form?.querySelector("select")?.addEventListener("change", syncLanguageLinks);
syncLanguageLinks();
const filters = document.querySelectorAll<HTMLButtonElement>("[data-filter]");
function filterByMaker(key: string) {
  filters.forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.filter === key)),
  );
  document
    .querySelectorAll<HTMLElement>("[data-maker]")
    .forEach(
      (item) => (item.hidden = key !== "all" && key !== item.dataset.maker),
    );
}
filters.forEach((b) => (b.onclick = () => filterByMaker(b.dataset.filter!)));
document
  .querySelectorAll<HTMLElement>("[data-show]")
  .forEach((a) => (a.onclick = () => filterByMaker(a.dataset.show!)));
import { start } from "./showcase";
const showcase = document.querySelector<HTMLElement>(".showcase");
if (showcase) start(showcase);
