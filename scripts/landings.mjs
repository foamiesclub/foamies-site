#!/usr/bin/env node
// Builds the "for pros" pages of foamiesclub.com from scripts/landings-texts.mjs:
//
//   for-pros/index.html               fr/pour-les-pros/index.html          the hub
//   for-pros/<trade>/index.html       fr/pour-les-pros/<trade>/index.html  one page per trade
//   find-surf-buddies/index.html      fr/trouver-des-potes-de-surf/index.html  for surfers (scripts/buddies-texts.mjs)
//
// and their part of sitemap.xml, between the landings:start / landings:end
// markers (scripts/blog.mjs only rewrites its own markers, so both live
// together). Plain static HTML: no Supabase, no build step. The only script
// is the form, which posts to the same Google Sheet as the home page's form.
//
//   node scripts/landings.mjs            writes the pages into the site
//   node scripts/landings.mjs --admin <file>  also writes the dashboard preview (see the end of this file)
//
// Run it again after changing a text, then commit the pages it wrote.

import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { COMMON, HUB, SHARED_FAQ, TRADES } from "./landings-texts.mjs";
import { BUDDIES } from "./buddies-texts.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://foamiesclub.com";
const LANGS = ["en", "fr"];
const DIR = { en: "for-pros", fr: "fr/pour-les-pros" };
// The home page's pro form (assets/home.js): a Google Apps Script that fills a sheet.
const FORM_URL =
  "https://script.google.com/macros/s/AKfycbzKZaZtH5FPbTI2bImTeti2GnVFkNI0tKO1lSIs4s0fN0zSUT1AoUbq_0lxpVtI3sov/exec";

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// The path of a page: the hub (trade = null) or a trade.
function path(lang, trade) {
  return trade ? `/${DIR[lang]}/${trade.slug[lang]}/` : `/${DIR[lang]}/`;
}

function write(rel, content) {
  const f = join(ROOT, rel);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, content);
}

// ---- look ------------------------------------------------------------------
// The home page's colours and fonts (assets/home.css), on their own here so
// these pages load one small stylesheet inline and nothing else.
const CSS = `
@font-face{font-family:'Fjalla One';font-style:normal;font-weight:400;font-display:swap;src:url("/assets/fonts/fjalla-one-latin.woff2") format('woff2')}
@font-face{font-family:'Quicksand';font-style:normal;font-weight:400 700;font-display:swap;src:url("/assets/fonts/quicksand-latin.woff2") format('woff2')}
*{margin:0;padding:0;box-sizing:border-box}
html{scroll-behavior:smooth}
body{font:500 17px/1.6 'Quicksand',system-ui,sans-serif;color:#0D3D47;background:#fff}
a{color:#C43A08;text-decoration:none}a:hover{color:#0D3D47}
img{max-width:100%;height:auto;display:block}
.wrap{max-width:1180px;margin:0 auto;padding:0 40px}
.eyebrow{font:700 13px 'Quicksand',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#C43A08}
h1,h2,h3{font-family:'Fjalla One','Quicksand',sans-serif;font-weight:400;line-height:1.08;text-wrap:balance}
h1{font-size:clamp(40px,5.6vw,66px)}
h2{font-size:clamp(30px,3.8vw,44px)}
.lead{font-size:19px;line-height:1.6;color:#3c5860;text-wrap:pretty}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:0 26px;border-radius:999px;font:700 16px 'Quicksand',sans-serif;border:2px solid #0D3D47;cursor:pointer;transition:filter .15s}
.btn:hover{filter:brightness(.9)}
.btn-dark{background:#0D3D47;color:#fff}.btn-dark:hover{color:#fff}
.btn-ghost{background:transparent;color:#0D3D47}
.tag{display:inline-flex;align-items:center;padding:5px 13px;border-radius:999px;font:700 13px 'Quicksand',sans-serif;background:#fff;color:#8A5F00}
/* header: the home page's, white */
header{position:sticky;top:0;z-index:50;background:rgba(255,255,255,.92);backdrop-filter:blur(10px);border-bottom:1px solid #eef0ee}
.bar{max-width:1180px;margin:0 auto;padding:14px 40px;display:flex;align-items:center;justify-content:space-between;gap:24px}
.bar>a img{height:38px;width:auto}
.hnav{display:flex;align-items:center;gap:30px;font:600 15px 'Fjalla One','Quicksand',sans-serif}
.htext{display:flex;align-items:center;gap:26px;white-space:nowrap}.htext a{color:#0D3D47;padding-bottom:3px;border-bottom:2px solid transparent}
.htext a:hover,.htext a.cur{color:#C43A08;border-bottom-color:#C43A08}
.hdiv{width:1px;height:20px;background:#c9d1d2;margin:0 -14px}
.hlang{display:inline-flex;gap:14px;font:700 14px 'Fjalla One','Quicksand',sans-serif;line-height:1}
.hlang a{color:#6B7882;padding-bottom:3px}.hlang a.cur{color:#0D3D47;border-bottom:2px solid #C43A08}
.hcta{background:#0D3D47;color:#fff!important;border-radius:999px;padding:10px 22px;white-space:nowrap;font:600 15px 'Quicksand',sans-serif}
.burger{display:none;flex-direction:column;justify-content:center;align-items:center;gap:5px;width:44px;height:44px;background:none;border:0;cursor:pointer}
.burger span{display:block;width:24px;height:2.5px;border-radius:2px;background:#0D3D47;transition:transform .22s,opacity .18s}
.mmenu{border-top:1px solid #eef0ee;background:#fff}.mmenu[hidden]{display:none}
.mmenu .in{padding:6px 24px 22px;display:flex;flex-direction:column}
.mmenu a{padding:14px 2px;font:600 17px 'Fjalla One','Quicksand',sans-serif;color:#0D3D47;border-bottom:1px solid #f0f2f1}
.mmenu .mcta{margin-top:16px;text-align:center;border:0;background:#0D3D47;color:#fff;border-radius:999px}
/* breadcrumb */
.crumbs{display:flex;flex-wrap:wrap;gap:8px;font:600 14px 'Quicksand',sans-serif;color:#5a7077;margin-bottom:28px}
.crumbs a{color:#5a7077}.crumbs a:hover{color:#C43A08}
/* hero */
.hero{padding:40px 0 88px}
.hero .wrap{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:56px;align-items:center}
.hero .txt{display:flex;flex-direction:column;gap:24px}
.hero .ctas{display:flex;flex-wrap:wrap;gap:12px}
.hero .tags{display:flex;flex-wrap:wrap;gap:8px}
.phone{justify-self:center;width:min(300px,100%);height:auto;filter:drop-shadow(0 24px 40px rgba(13,61,71,.18))}
/* sections */
.sec{padding:88px 0}
.head{display:flex;flex-direction:column;gap:12px;max-width:760px;margin-bottom:44px}
.grid4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}
.card{background:#fff;border:1px solid #d7e6ea;border-radius:16px;padding:26px;display:flex;flex-direction:column;gap:10px}
.card .n{font:400 15px 'Fjalla One',sans-serif;color:#C43A08}
.card h3{font:700 19px/1.3 'Quicksand',sans-serif}
.card p{color:#5a7077;font-size:16px}
.sky{background:#D4F4FB}
.grid3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:36px}
.step{display:flex;flex-direction:column;gap:10px}
.step .n{font:400 56px/1 'Fjalla One',sans-serif;color:#7fcfdf}
.step h3{font:700 19px/1.3 'Quicksand',sans-serif}.step p{color:#3c5860;font-size:16px}
.soon{background:#F7D6F1}
.soon .wrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:56px;align-items:center}
.soon ul{list-style:none;display:flex;flex-direction:column;gap:12px}
.soon li{display:flex;gap:12px;align-items:flex-start;font-weight:600}
.soon li::before{content:"";width:9px;height:9px;border-radius:999px;background:#8A2A72;flex-shrink:0;margin-top:9px}
.soon .eyebrow{color:#8A2A72}
/* founder + form */
.deep{background:#0D3D47;color:#fff}
.deep .wrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:56px;align-items:start}
.deep .eyebrow{color:#FFCB47}
.deep .lead{color:#bfe0e6}
.deep .txt{display:flex;flex-direction:column;gap:20px}
form{background:#fff;color:#0D3D47;border-radius:18px;padding:28px;display:flex;flex-direction:column;gap:16px}
form[hidden]{display:none}
form h3{font:700 21px 'Quicksand',sans-serif}
label{display:flex;flex-direction:column;gap:6px;font:600 14px 'Quicksand',sans-serif}
input,select{min-height:50px;border:1.5px solid #bfe0e6;border-radius:12px;padding:0 14px;font:500 16px 'Quicksand',sans-serif;color:#0D3D47;background:#fff;width:100%}
input:focus,select:focus{outline:2px solid #A8E6F1;outline-offset:1px}
form .btn{width:100%}
.note{font-size:13px;color:#5a7077}
.err{display:none;color:#c0392b;font:600 14px 'Quicksand',sans-serif}
.done{background:#fff;color:#0D3D47;border-radius:18px;padding:28px;display:flex;flex-direction:column;gap:8px}
.done[hidden]{display:none}
/* trades */
.trades{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:16px}
a.trade{display:flex;flex-direction:column;gap:8px;padding:24px;border-radius:16px;border:1px solid #d7e6ea;background:#fff;color:#0D3D47;transition:border-color .15s,transform .15s}
a.trade:hover{border-color:#C43A08;transform:translateY(-2px)}
a.trade strong{font:400 22px/1.15 'Fjalla One',sans-serif}
a.trade span{color:#5a7077;font-size:15px}
a.trade em{font-style:normal;font-weight:700;color:#C43A08;font-size:15px;margin-top:auto}
/* faq */
.faq{max-width:860px}
details{border-top:1px solid #d7e6ea;padding:20px 0}
details:last-child{border-bottom:1px solid #d7e6ea}
summary{cursor:pointer;font:700 18px/1.4 'Quicksand',sans-serif;list-style:none;display:flex;justify-content:space-between;gap:16px}
summary::-webkit-details-marker{display:none}
summary::after{content:"+";font:400 26px/1 'Fjalla One',sans-serif;color:#C43A08}
details[open] summary::after{content:"\\2212"}
details p{margin-top:10px;color:#5a7077}
footer{background:#08403c;color:#bfe0e6}
.foot{max-width:1180px;margin:0 auto;padding:28px 40px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;font:600 13px 'Quicksand',sans-serif}
.foot a{color:#fff}
@media(max-width:980px){.wrap,.bar,.foot{padding-left:24px;padding-right:24px}.htext,.hdiv{display:none}.burger{display:flex}.hcta{display:none}
.grid4{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:820px){.hero .wrap,.soon .wrap,.deep .wrap{grid-template-columns:minmax(0,1fr);gap:40px}
.hero{padding:24px 0 64px}.sec{padding:64px 0}.grid3{grid-template-columns:minmax(0,1fr);gap:28px}.phone{width:min(240px,70%)}}
@media(max-width:560px){.grid4{grid-template-columns:minmax(0,1fr)}.lead{font-size:17px}.hero .ctas .btn{width:100%}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}a.trade{transition:none}}
`.trim();

// ---- pieces ----------------------------------------------------------------
// `current` is the menu link to underline: "pros" on the pro pages, nothing elsewhere.
function header(lang, alternate, current = "pros") {
  const c = COMMON[lang];
  const links = [
    [`${c.home}#features`, c.navFeatures, false],
    [c.hub, c.navPros, current === "pros"],
    [`${c.home}#founders`, c.navFounders, false],
    [lang === "fr" ? "/fr/blog/" : "/blog/", "blog", false],
    [`${c.home}#faq`, "faq", false],
  ];
  const langs = lang === "fr"
    ? `<a href="${alternate}" hreflang="en" lang="en">EN</a><a class="cur" aria-current="page" href="#top">FR</a>`
    : `<a class="cur" aria-current="page" href="#top">EN</a><a href="${alternate}" hreflang="fr" lang="fr">FR</a>`;
  return `<header id="top">
  <div class="bar">
    <a href="${c.home}"><img width="600" height="207" src="/assets/logo.png" alt="Foamies Club"></a>
    <nav class="hnav" aria-label="Foamies Club">
      <span class="htext">${links.map(([h, l, cur]) => `<a href="${h}"${cur ? ' class="cur"' : ""}>${esc(l)}</a>`).join("")}</span>
      <span class="hdiv" aria-hidden="true"></span><span class="hlang">${langs}</span><a class="hcta" href="/app/">${esc(c.navApp)}</a>
      <button type="button" class="burger" aria-label="Menu" aria-expanded="false" aria-controls="fm-menu"><span></span><span></span><span></span></button>
    </nav>
  </div>
  <div id="fm-menu" class="mmenu" hidden><div class="in">
    ${links.map(([h, l]) => `<a href="${h}">${esc(l)}</a>`).join("\n    ")}
    <a class="mcta" href="/app/">${esc(c.navApp)}</a>
  </div></div>
</header>`;
}

function crumbs(lang, trade) {
  const c = COMMON[lang];
  const items = [`<a href="${c.home}">${esc(c.crumbHome)}</a>`];
  if (trade) items.push(`<a href="${c.hub}">${esc(c.crumbHub)}</a>`, `<span aria-current="page">${esc(trade[lang].card)}</span>`);
  else items.push(`<span aria-current="page">${esc(c.crumbHub)}</span>`);
  return `<nav class="crumbs" aria-label="${lang === "fr" ? "Fil d'Ariane" : "Breadcrumb"}">${items.join('<span aria-hidden="true">/</span>')}</nav>`;
}

function hero(lang, t, img, bg, trade) {
  const c = COMMON[lang];
  return `<section class="hero" style="background:${bg}">
  <div class="wrap">
    <div class="txt">
      ${crumbs(lang, trade)}
      <div class="eyebrow">${esc(t.eyebrow)}</div>
      <h1>${esc(t.h1)}</h1>
      <p class="lead">${esc(t.lead)}</p>
      <div class="ctas"><a class="btn btn-dark" href="#listing">${esc(t.cta)}</a><a class="btn btn-ghost" href="#how">${esc(c.stepsEyebrow)}</a></div>
      <div class="tags"><span class="tag">${esc(c.freeBadge)}</span></div>
    </div>
    <img class="phone" src="/assets/${img}_${lang}.webp?v=20261029" width="600" height="1219" alt="${esc(lang === "fr" ? `${t.eyebrow} dans l'app Foamies Club` : `${t.eyebrow} in the Foamies Club app`)}" fetchpriority="high">
  </div>
</section>`;
}

function features(t) {
  return `<section class="sec" id="features">
  <div class="wrap">
    <div class="head"><h2>${esc(t.featuresTitle)}</h2></div>
    <div class="grid4">
      ${t.features.map((f, i) => `<div class="card"><span class="n">0${i + 1}</span><h3>${esc(f.t)}</h3><p>${esc(f.d)}</p></div>`).join("\n      ")}
    </div>
  </div>
</section>`;
}

function steps(lang) {
  const c = COMMON[lang];
  return `<section class="sec sky" id="how">
  <div class="wrap">
    <div class="head"><div class="eyebrow">${esc(c.stepsEyebrow)}</div><h2>${esc(c.stepsTitle)}</h2></div>
    <ol class="grid3" role="list" style="list-style:none">
      ${c.steps.map((s, i) => `<li class="step"><span class="n" aria-hidden="true">${i + 1}</span><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></li>`).join("\n      ")}
    </ol>
  </div>
</section>`;
}

function soon(s) {
  if (!s) return "";
  return `<section class="sec soon">
  <div class="wrap">
    <div class="head" style="margin:0"><div class="eyebrow">${esc(s.eyebrow)}</div><h2>${esc(s.title)}</h2><p class="lead">${esc(s.text)}</p></div>
    <ul>${s.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
  </div>
</section>`;
}

// The form. On a trade page the trade is already known; on the hub the pro picks it.
function form(lang, t, page, onHub) {
  const c = COMMON[lang];
  const choose = onHub
    ? `<label>${esc(c.formCategory)}<select id="pro-category">${TRADES.map((x) => `<option>${esc(x[lang].category)}</option>`).join("")}<option>${esc(HUB[lang].category)}</option></select></label>`
    : `<input type="hidden" id="pro-category" value="${esc(t.category)}">`;
  return `<section class="sec deep" id="listing">
  <div class="wrap">
    <div class="txt">
      <div class="eyebrow">${esc(c.founderEyebrow)}</div>
      <h2>${esc(c.founderTitle)}</h2>
      <p class="lead">${esc(c.founderText)}</p>
    </div>
    <div>
      <form id="pro-form" novalidate data-page="${esc(page)}" data-err-name="${esc(c.errName)}" data-err-email="${esc(c.errEmail)}" data-err-net="${esc(c.errNet)}">
        <h3>${esc(t.formTitle || t.cta)}</h3>
        <label>${esc(c.formName)}<input id="pro-business" autocomplete="organization" required></label>
        ${choose}
        <label>${esc(c.formCity)}<input id="pro-city" autocomplete="address-level2"></label>
        <label>${esc(c.formLink)}<input id="pro-link" inputmode="url"></label>
        <label>${esc(c.formEmail)}<input id="pro-email" type="email" autocomplete="email" required></label>
        <p class="err" id="pro-error" role="alert"></p>
        <button class="btn btn-dark" type="submit">${esc(c.formSend)}</button>
        <p class="note">${esc(c.formNote)}</p>
      </form>
      <div class="done" id="pro-done" hidden role="status"><h3>${esc(c.formDoneTitle)}</h3><p>${esc(c.formDone)}</p></div>
    </div>
  </div>
</section>`;
}

function tradesGrid(lang, current, title) {
  const list = TRADES.filter((x) => x !== current);
  const more = lang === "fr" ? "Voir la page" : "See the page";
  return `<section class="sec" id="trades">
  <div class="wrap">
    <div class="head"><h2>${esc(title)}</h2></div>
    <div class="trades">
      ${list.map((x) => `<a class="trade" href="${path(lang, x)}"><strong>${esc(x[lang].card)}</strong><span>${esc(x[lang].cardText)}</span><em>${more}</em></a>`).join("\n      ")}
    </div>
  </div>
</section>`;
}

function faq(lang, items) {
  return `<section class="sec sky" id="faq">
  <div class="wrap faq">
    <div class="head"><h2>${esc(COMMON[lang].faqTitle)}</h2></div>
    ${items.map((q) => `<details><summary>${esc(q.q)}</summary><p>${esc(q.a)}</p></details>`).join("\n    ")}
  </div>
</section>`;
}

// The form and the phone menu: the only script on these pages.
const SCRIPT = `<script>
(function(){
  var b=document.querySelector(".burger"),m=document.getElementById("fm-menu");
  if(b&&m){var set=function(o){m.hidden=!o;b.setAttribute("aria-expanded",o?"true":"false");var s=b.querySelectorAll("span");s[0].style.transform=o?"translateY(7.5px) rotate(45deg)":"";s[1].style.opacity=o?"0":"";s[2].style.transform=o?"translateY(-7.5px) rotate(-45deg)":"";};
  b.addEventListener("click",function(){set(m.hidden);});m.addEventListener("click",function(e){if(e.target.closest("a"))set(false);});}
  var f=document.getElementById("pro-form");if(!f)return;
  var v=function(id){return document.getElementById(id).value.trim();};
  var okEmail=function(e){var a=e.indexOf("@"),d=e.lastIndexOf(".");return a>0&&d>a+1&&d<e.length-1&&e.indexOf(" ")<0;};
  f.addEventListener("submit",function(ev){
    ev.preventDefault();
    var err=document.getElementById("pro-error"),name=v("pro-business"),email=v("pro-email");
    if(!name||!okEmail(email)){err.textContent=name?f.dataset.errEmail:f.dataset.errName;err.style.display="block";document.getElementById(name?"pro-email":"pro-business").focus();return;}
    err.style.display="none";
    fetch(${JSON.stringify(FORM_URL)},{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},
      body:JSON.stringify({business:name,category:v("pro-category"),email:email,lang:document.documentElement.lang,city:v("pro-city"),link:v("pro-link"),page:f.dataset.page})})
      .then(function(){f.hidden=true;document.getElementById("pro-done").hidden=false;})
      .catch(function(){err.textContent=f.dataset.errNet;err.style.display="block";});
  });
})();
</script>`;

function jsonLd(lang, t, trade, url, faqItems) {
  const c = COMMON[lang];
  const crumbList = [{ name: c.crumbHome, item: SITE + c.home }, { name: c.crumbHub, item: SITE + c.hub }];
  if (trade) crumbList.push({ name: trade[lang].card, item: url });
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", "@id": url, url, name: t.title, description: t.description, inLanguage: lang, isPartOf: { "@type": "WebSite", name: "Foamies Club", url: SITE + "/" }, publisher: { "@id": `${SITE}/#organization` } },
      { "@type": "BreadcrumbList", itemListElement: crumbList.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.name, item: x.item })) },
      { "@type": "FAQPage", mainEntity: faqItems.map((q) => ({ "@type": "Question", name: q.q, acceptedAnswer: { "@type": "Answer", text: q.a } })) },
      { "@type": "Organization", "@id": `${SITE}/#organization`, name: "Foamies Club", url: SITE + "/", logo: `${SITE}/assets/logo.png`, sameAs: ["https://instagram.com/foamiesclub"] },
    ],
  };
}

function page(lang, trade) {
  const c = COMMON[lang];
  const data = trade || HUB;
  const t = data[lang];
  const other = lang === "en" ? "fr" : "en";
  const url = SITE + path(lang, trade);
  const alt = { en: SITE + path("en", trade), fr: SITE + path("fr", trade) };
  const faqItems = [...t.faq, ...SHARED_FAQ[lang]];
  const body = trade
    ? [hero(lang, t, data.img, data.bg, trade), features(t), soon(t.soon), steps(lang), form(lang, t, path(lang, trade), false), faq(lang, faqItems), tradesGrid(lang, trade, c.othersTitle)]
    : [hero(lang, t, data.img, data.bg, null), tradesGrid(lang, null, t.tradesTitle), steps(lang), form(lang, t, path(lang, null), true), faq(lang, faqItems)];
  return shell(lang, {
    title: t.title, description: t.description, url, alt,
    ld: jsonLd(lang, t, trade, url, faqItems),
    top: header(lang, path(other, trade)),
    body: body.filter(Boolean).join("\n"),
  });
}

// What every page has around its content: the <head>, the header, the footer, the script.
function shell(lang, { title, description, url, alt, ld, top, body, css = "" }) {
  const c = COMMON[lang];
  const other = lang === "en" ? "fr" : "en";
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="robots" content="index,follow,max-image-preview:large">
  <link rel="canonical" href="${url}">
  <link rel="alternate" hreflang="en" href="${alt.en}">
  <link rel="alternate" hreflang="fr" href="${alt.fr}">
  <link rel="alternate" hreflang="x-default" href="${alt.en}">
  <link rel="icon" type="image/png" href="/assets/favicon.png">
  <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
  <meta name="theme-color" content="#E8450A">
  <meta name="apple-itunes-app" content="app-id=6788300215">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Foamies Club">
  <meta property="og:locale" content="${c.locale}">
  <meta property="og:locale:alternate" content="${COMMON[other].locale}">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${SITE}/assets/share-${lang}.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${SITE}/assets/share-${lang}.jpg">
  <link rel="preload" as="font" type="font/woff2" href="/assets/fonts/fjalla-one-latin.woff2" crossorigin>
  <link rel="preload" as="font" type="font/woff2" href="/assets/fonts/quicksand-latin.woff2" crossorigin>
  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
  <style>${CSS}${css}</style>
  <script src="/assets/consent.js" defer></script>
</head>
<body>
${top}
<main>
${body}
</main>
<footer>
  <div class="foot">
    <span>© ${new Date().getFullYear()} Foamies Club · foamiesclub.com</span>
    <span><a href="${c.hub}">${esc(c.crumbHub)}</a> · <a href="${c.privacyUrl}">${esc(c.privacy)}</a> · <a href="${c.termsUrl}">${esc(c.terms)}</a> · <a href="https://instagram.com/foamiesclub" rel="noopener">Instagram</a></span>
  </div>
</footer>
${SCRIPT}
</body>
</html>
`;
}

// ---- the "find surf buddies" page ---------------------------------------------
// One page for surfers (not pros), in the same look: texts in buddies-texts.mjs.
// Its few extra styles, added after CSS on this page only.
const BUDDIES_CSS = `
.stores{display:flex;flex-wrap:wrap;align-items:center;gap:12px}
.stores a{display:inline-block}.stores img{width:auto;display:block}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(250px,100%),1fr));gap:18px}
.nums{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}
.num{background:#fff;border-radius:16px;padding:22px;display:flex;flex-direction:column;gap:6px}
.num strong{font:400 clamp(34px,4vw,46px)/1 'Fjalla One',sans-serif;color:#C43A08;white-space:nowrap}
.num span{color:#3c5860;font-size:16px;font-weight:600}
.yellow{background:#FFF3CC}.yellow .eyebrow{color:#A07000}
.small{margin-top:18px;font-size:14px;color:#5a7077}
.deep .center{display:flex;flex-direction:column;align-items:center;text-align:center;gap:20px;grid-column:1/-1}
.center .stores{justify-content:center}
@media(max-width:980px){.nums{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:560px){.nums{grid-template-columns:minmax(0,1fr);gap:12px}.num{padding:18px 22px}}
`.trim();

function stores(t, size) {
  const s = t.stores;
  return `<div class="stores">
        <a href="${esc(s.apple)}" target="_blank" rel="noopener noreferrer"><img src="/assets/${s.appleImg}" alt="${esc(t.storesAlt.apple)}" width="120" height="40" style="height:${size}px"></a>
        <a href="${esc(s.google)}" target="_blank" rel="noopener noreferrer"><img src="/assets/${s.googleImg}" alt="${esc(t.storesAlt.google)}" width="646" height="250" style="${s.googleStyle}"></a>
      </div>`;
}

function cards(items, cls = "card") {
  return items.map((f, i) => `<div class="${cls}"><span class="n">0${i + 1}</span><h3>${esc(f.t)}</h3><p>${esc(f.d)}</p></div>`).join("\n      ");
}

function buddiesBody(lang, t) {
  const c = COMMON[lang];
  return `<section class="hero" style="background:${BUDDIES.bg}">
  <div class="wrap">
    <div class="txt">
      <nav class="crumbs" aria-label="${lang === "fr" ? "Fil d'Ariane" : "Breadcrumb"}"><a href="${c.home}">${esc(c.crumbHome)}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(t.crumb)}</span></nav>
      <div class="eyebrow">${esc(t.eyebrow)}</div>
      <h1>${esc(t.h1)}</h1>
      <p class="lead">${esc(t.lead)}</p>
      ${stores(t, 54)}
      <div class="tags">${t.tags.map((x) => `<span class="tag">${esc(x)}</span>`).join("")}</div>
    </div>
    <img class="phone" src="/assets/${BUDDIES.img}_${lang}.webp?v=20261029" width="600" height="1219" alt="${esc(t.imgAlt)}" fetchpriority="high">
  </div>
</section>
<section class="sec" id="why">
  <div class="wrap">
    <div class="head"><div class="eyebrow">${esc(t.problemEyebrow)}</div><h2>${esc(t.problemTitle)}</h2></div>
    <div class="cards">
      ${cards(t.problems)}
    </div>
  </div>
</section>
<section class="sec sky" id="features">
  <div class="wrap">
    <div class="head"><h2>${esc(t.featuresTitle)}</h2></div>
    <div class="cards">
      ${cards(t.features)}
    </div>
  </div>
</section>
<section class="sec" id="how">
  <div class="wrap">
    <div class="head"><div class="eyebrow">${esc(t.stepsEyebrow)}</div><h2>${esc(t.stepsTitle)}</h2></div>
    <ol class="grid3" role="list" style="list-style:none">
      ${t.steps.map((s, i) => `<li class="step"><span class="n" aria-hidden="true">${i + 1}</span><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></li>`).join("\n      ")}
    </ol>
  </div>
</section>
<section class="sec yellow" id="numbers">
  <div class="wrap">
    <div class="head"><div class="eyebrow">${esc(t.numbersEyebrow)}</div><h2>${esc(t.numbersTitle)}</h2></div>
    <div class="nums">
      ${t.numbers.map((x) => `<div class="num"><strong>${esc(x.n)}</strong><span>${esc(x.t)}</span></div>`).join("\n      ")}
    </div>
    <p class="small">${esc(t.numbersDate)}</p>
  </div>
</section>
<section class="sec soon" id="not-dating">
  <div class="wrap">
    <div class="head" style="margin:0"><div class="eyebrow">${esc(t.datingEyebrow)}</div><h2>${esc(t.datingTitle)}</h2><p class="lead">${esc(t.datingText)}</p></div>
    <ul>${t.datingPoints.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
  </div>
</section>
<section class="sec" id="read">
  <div class="wrap">
    <div class="head"><div class="eyebrow">${esc(t.readEyebrow)}</div><h2>${esc(t.readTitle)}</h2></div>
    <div class="trades">
      ${t.reads.map((x) => `<a class="trade" href="${x.href}"><strong>${esc(x.t)}</strong><span>${esc(x.d)}</span><em>${esc(t.readMore)}</em></a>`).join("\n      ")}
    </div>
  </div>
</section>
<section class="sec sky" id="faq">
  <div class="wrap faq">
    <div class="head"><h2>${esc(t.faqTitle)}</h2></div>
    ${t.faq.map((q) => `<details><summary>${esc(q.q)}</summary><p>${esc(q.a)}</p></details>`).join("\n    ")}
  </div>
</section>
<section class="sec deep" id="download">
  <div class="wrap">
    <div class="center">
      <h2>${esc(t.ctaTitle)}</h2>
      <p class="lead">${esc(t.ctaText)}</p>
      ${stores(t, 54)}
    </div>
  </div>
</section>`;
}

function buddiesPage(lang) {
  const t = BUDDIES[lang];
  const other = lang === "en" ? "fr" : "en";
  const url = SITE + t.slug;
  const alt = { en: SITE + BUDDIES.en.slug, fr: SITE + BUDDIES.fr.slug };
  const c = COMMON[lang];
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", "@id": url, url, name: t.title, description: t.description, inLanguage: lang, isPartOf: { "@type": "WebSite", name: "Foamies Club", url: SITE + "/" }, publisher: { "@id": `${SITE}/#organization` }, about: { "@id": `${SITE}/#app` } },
      { "@type": "BreadcrumbList", itemListElement: [{ name: c.crumbHome, item: SITE + c.home }, { name: t.crumb, item: url }].map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.name, item: x.item })) },
      { "@type": "FAQPage", mainEntity: t.faq.map((q) => ({ "@type": "Question", name: q.q, acceptedAnswer: { "@type": "Answer", text: q.a } })) },
      { "@type": "MobileApplication", "@id": `${SITE}/#app`, name: "Foamies Club", url, description: t.description, operatingSystem: "iOS, Android", applicationCategory: "SportsApplication", offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" }, publisher: { "@id": `${SITE}/#organization` }, sameAs: ["https://apps.apple.com/app/id6788300215", "https://play.google.com/store/apps/details?id=com.foamiesclub.dev"] },
      { "@type": "Organization", "@id": `${SITE}/#organization`, name: "Foamies Club", url: SITE + "/", logo: `${SITE}/assets/logo.png`, sameAs: ["https://instagram.com/foamiesclub"] },
    ],
  };
  return shell(lang, { title: t.title, description: t.description, url, alt, ld, top: header(lang, BUDDIES[other].slug, null), body: buddiesBody(lang, t), css: BUDDIES_CSS });
}

// ---- write -----------------------------------------------------------------
for (const lang of LANGS) rmSync(join(ROOT, DIR[lang]), { recursive: true, force: true });
const pages = [null, ...TRADES];
for (const lang of LANGS) for (const trade of pages) write(join(path(lang, trade), "index.html"), page(lang, trade));
for (const lang of LANGS) write(join(BUDDIES[lang].slug, "index.html"), buddiesPage(lang));
console.log(`Wrote ${pages.length * LANGS.length + LANGS.length} pages.`);

// ---- preview for the admin dashboard ------------------------------------------
// `--admin <file>` also writes the 12 pages into a JSON file that the admin
// dashboard (foamiesapp/admin, page « Site preview ») shows behind its login,
// so Théa and Lorène can check them before they go live. In that copy the
// site's files load from foamiesclub.com, the cookie banner is left out, the
// form sends nothing (a test must not land in the Google Sheet), and a click
// on another page of the set asks the dashboard to open it. Not secret: the
// file ships with the dashboard's code.
const ADMIN = process.argv.includes("--admin") ? resolve(process.argv[process.argv.indexOf("--admin") + 1]) : null;
const OURS = new Set(pages.flatMap((trade) => LANGS.map((lang) => path(lang, trade))));
const PREVIEW_SCRIPT = `<script>
document.addEventListener("submit",function(e){
  e.preventDefault();e.stopImmediatePropagation();
  var f=e.target;f.hidden=true;var d=document.getElementById("pro-done");if(d)d.hidden=false;
},true);
document.addEventListener("click",function(e){
  var a=e.target.closest("a");if(!a)return;var h=a.getAttribute("href")||"";
  if(h.indexOf("#go:")===0){e.preventDefault();parent.postMessage({sitePreview:h.slice(4)},"*");return;}
  if(h.charAt(0)==="#"){e.preventDefault();var t=h==="#top"?document.body:document.getElementById(h.slice(1));if(t)window.scrollTo({top:t.getBoundingClientRect().top+window.scrollY-80,behavior:"smooth"});return;}
  e.preventDefault();window.open(a.href,"_blank","noopener");
});
</script>`;
function forAdmin(html) {
  return html
    .replace(/<script src="\/assets\/consent\.js" defer><\/script>/, "")
    .replace(/<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex">')
    .replace(/(href|src)="\/(?!\/)([^"]*)"/g, (m, attr, rest) =>
      attr === "href" && OURS.has("/" + rest) ? `href="#go:/${rest}"` : `${attr}="${SITE}/${rest}"`)
    .replace(/url\("\/assets\//g, `url("${SITE}/assets/`)
    .replace("</body>", `${PREVIEW_SCRIPT}\n</body>`);
}
if (ADMIN) {
  const list = pages.flatMap((trade) => LANGS.map((lang) => ({
    path: path(lang, trade),
    lang,
    label: trade ? trade[lang].card : COMMON[lang].crumbHub,
    html: forAdmin(page(lang, trade)),
  })));
  mkdirSync(dirname(ADMIN), { recursive: true });
  writeFileSync(ADMIN, JSON.stringify({ builtAt: new Date().toISOString(), pages: list }));
  console.log(`Wrote the dashboard preview to ${ADMIN}.`);
}

{
  const today = new Date().toISOString().slice(0, 10);
  const urls = pages.flatMap((trade) => LANGS.map((lang) => `  <url>
    <loc>${SITE}${path(lang, trade)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${trade ? "0.8" : "0.9"}</priority>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE}${path("en", trade)}"/>
    <xhtml:link rel="alternate" hreflang="fr" href="${SITE}${path("fr", trade)}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${path("en", trade)}"/>
  </url>`));
  for (const lang of LANGS) urls.push(`  <url>
    <loc>${SITE}${BUDDIES[lang].slug}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.9</priority>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE}${BUDDIES.en.slug}"/>
    <xhtml:link rel="alternate" hreflang="fr" href="${SITE}${BUDDIES.fr.slug}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${BUDDIES.en.slug}"/>
  </url>`);
  const START = "  <!-- landings:start -->";
  const END = "  <!-- landings:end -->";
  const smPath = join(ROOT, "sitemap.xml");
  let sm = readFileSync(smPath, "utf8");
  const block = `${START}\n${urls.join("\n")}\n${END}`;
  sm = sm.includes(START)
    ? sm.slice(0, sm.indexOf(START)) + block + sm.slice(sm.indexOf(END) + END.length)
    : sm.replace("</urlset>", `${block}\n</urlset>`);
  writeFileSync(smPath, sm);
  console.log("Updated sitemap.xml.");
}
