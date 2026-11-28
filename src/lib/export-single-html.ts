import type { OrderField, PageSection, SiteConfig } from "./site-schema";

function escapeHtml(raw: string): string {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function sanitizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("tel:") || trimmed.startsWith("mailto:")) {
    return trimmed;
  }
  return "#";
}

function buildWhatsAppUrl(raw: string): string {
  const trimmed = raw.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const digits = trimmed.replace(/\D/g, "");
  if (!digits) return "#";
  const normalized = digits.startsWith("01") ? `88${digits}` : digits;
  return `https://wa.me/${normalized}`;
}

function safeJsonForScript(data: unknown): string {
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}

const SVG_STAR_FILLED =
  '<svg class="ic ic-star-on" aria-hidden="true"><use href="#ic-star"/></svg>';
const SVG_STAR_EMPTY =
  '<svg class="ic ic-star-off" aria-hidden="true"><use href="#ic-star"/></svg>';
const SVG_CHECK =
  '<svg class="ic" aria-hidden="true"><use href="#ic-chk"/></svg>';
const SVG_SPRITE =
  '<svg style="display:none" aria-hidden="true"><symbol id="ic-star" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></symbol><symbol id="ic-chk" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></symbol></svg>';
const SVG_PHONE =
  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';
const SVG_MSG =
  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>';
const SVG_GLOBE =
  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>';
const SVG_CLOCK =
  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
const SVG_SHIELD =
  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>';

function renderOrderFieldHtml(field: OrderField, index: number): string {
  const fieldId = `f_${index}_${escapeHtml(field.id)}`;
  const reqMark = field.required ? '<span class="req">*</span>' : "";
  const labelHtml = `<label class="lbl" for="${fieldId}">${escapeHtml(field.label)} ${reqMark}</label>`;
  const nameAttr = escapeHtml(field.name);
  const phAttr = escapeHtml(field.placeholder);
  let controlHtml = "";

  if (field.type === "textarea") {
    controlHtml = `<textarea id="${fieldId}" name="${nameAttr}" rows="3" class="inp" placeholder="${phAttr}"></textarea>`;
  } else if (field.type === "select") {
    const opts = (field.options ?? [])
      .map(
        (opt) =>
          `<option value="${escapeHtml(opt)}">${escapeHtml(opt)}</option>`,
      )
      .join("");
    controlHtml = `<select id="${fieldId}" name="${nameAttr}" class="inp"><option value="">${phAttr || "নির্বাচন করুন"}</option>${opts}</select>`;
  } else if (field.type === "radio") {
    const chips = (field.options ?? [])
      .map(
        (opt) =>
          `<label class="chip"><input type="radio" name="${nameAttr}" value="${escapeHtml(opt)}"><span>${escapeHtml(opt)}</span></label>`,
      )
      .join("");
    controlHtml = `<div class="chips" role="radiogroup">${chips}</div>`;
  } else {
    const inputType = field.type === "tel" ? "tel" : "text";
    const inputMode = field.type === "tel" ? ' inputmode="tel"' : "";
    controlHtml = `<input id="${fieldId}" name="${nameAttr}" type="${inputType}"${inputMode} class="inp" placeholder="${phAttr}">`;
  }

  return `<div class="fg">${labelHtml}${controlHtml}<p class="err" data-err="${nameAttr}"></p></div>`;
}

function renderSectionHtml(section: PageSection, site: SiteConfig): string {
  switch (section.type) {
    case "hero": {
      const pkg = site.packages[0];
      const offer = pkg?.offerPrice ?? site.product.offerPrice;
      const regular = pkg?.regularPrice ?? site.product.regularPrice;
      const unitLabel = pkg?.label ?? site.product.unitLabel;
      const savings = regular - offer;
      return `<section class="wrap hero"><div class="hero-copy"><span class="badge">${escapeHtml(section.props.badge)}</span><h1>${escapeHtml(section.props.headline)}</h1><p class="lead">${escapeHtml(section.props.subheadline)}</p><div class="price-row"><span class="price-now">&#2547;${offer}</span>${regular > offer ? `<span class="price-old">&#2547;${regular}</span>` : ""}${savings > 0 ? `<span class="save-pill">সাশ্রয় &#2547;${savings}</span>` : ""}${unitLabel ? `<span class="unit-txt">&bull; ${escapeHtml(unitLabel)}</span>` : ""}</div><a href="#order-section" class="btn-primary">${escapeHtml(section.props.ctaText)}</a></div><div class="hero-img"><img src="${escapeHtml(sanitizeUrl(section.props.imageUrl))}" alt="${escapeHtml(site.product.name)}" loading="eager"></div></section>`;
    }

    case "features": {
      const cards = section.props.items
        .map(
          (item, i) =>
            `<article class="card"><span class="num">${String(i + 1).padStart(2, "0")}</span><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.description)}</p></article>`,
        )
        .join("");
      return `<section class="band-white"><div class="wrap"><h2 class="sec-title">${escapeHtml(section.props.heading)}</h2><div class="grid-3">${cards}</div></div></section>`;
    }

    case "reviews": {
      const avg =
        section.props.reviews.length > 0
          ? (
              section.props.reviews.reduce((s, r) => s + r.rating, 0) /
              section.props.reviews.length
            ).toFixed(1)
          : "5.0";
      const cards = section.props.reviews
        .map((rev) => {
          const stars = [1, 2, 3, 4, 5]
            .map((n) => (n <= rev.rating ? SVG_STAR_FILLED : SVG_STAR_EMPTY))
            .join("");
          const verified = rev.verified
            ? '<span class="verified">ভেরিফায়েড</span>'
            : "";
          return `<article class="rev-card"><div><div class="rev-top"><div class="stars">${stars}</div>${verified}</div><p class="rev-txt">&ldquo;${escapeHtml(rev.comment)}&rdquo;</p></div><div class="rev-foot"><strong>${escapeHtml(rev.author)}</strong><span>${escapeHtml(rev.location)}</span></div></article>`;
        })
        .join("");
      return `<section class="band-surf"><div class="wrap"><div class="sec-head"><span class="rating-pill">${SVG_STAR_FILLED} ${avg} / 5.0 (${section.props.reviews.length} রিভিউ)</span><h2 class="sec-title">${escapeHtml(section.props.heading)}</h2><p class="sec-sub">${escapeHtml(section.props.subheading)}</p></div><div class="grid-3">${cards}</div></div></section>`;
    }

    case "order_form": {
      const pkgButtons = site.packages
        .map(
          (pkg, idx) =>
            `<button type="button" class="pkg-btn${idx === 0 ? " active" : ""}" data-pkg="${escapeHtml(pkg.id)}">${pkg.badge ? `<span class="pkg-badge">${escapeHtml(pkg.badge)}</span>` : ""}<span class="pkg-lbl">${escapeHtml(pkg.label)}</span><span class="pkg-prices"><strong>&#2547;${pkg.offerPrice}</strong>${pkg.regularPrice > pkg.offerPrice ? `<s>&#2547;${pkg.regularPrice}</s>` : ""}</span></button>`,
        )
        .join("");

      const fieldsHtml = section.props.fields
        .map((f, i) => renderOrderFieldHtml(f, i))
        .join("");

      const zonesHtml = site.deliveryZones
        .map(
          (zone, idx) =>
            `<label class="zone-row${idx === 0 ? " active" : ""}" data-zone-row="${escapeHtml(zone.id)}"><span><input type="radio" name="__delivery_zone" value="${escapeHtml(zone.id)}"${idx === 0 ? " checked" : ""}> ${escapeHtml(zone.label)}</span><strong>&#2547;${zone.charge}</strong></label>`,
        )
        .join("");

      const showPayToggle =
        site.payment.codEnabled && site.payment.onlinePaymentEnabled;
      const defaultPay = site.payment.codEnabled ? "cod" : "online";
      const payToggleHtml = showPayToggle
        ? `<div class="pay-grid"><button type="button" class="pay-btn active" data-pay="cod">ক্যাশ অন ডেলিভারি</button><button type="button" class="pay-btn" data-pay="online">${escapeHtml(site.payment.onlinePaymentLabel)}</button></div>`
        : `<div class="pay-static">${defaultPay === "cod" ? "ক্যাশ অন ডেলিভারি (পণ্য হাতে পেয়ে পেমেন্ট)" : escapeHtml(site.payment.onlinePaymentLabel)}</div>`;

      const onlineBoxHtml = site.payment.onlinePaymentEnabled
        ? `<div id="online-box" class="online-box${defaultPay === "online" ? "" : " hidden"}"><div class="online-top"><span>${escapeHtml(site.payment.onlinePaymentLabel)}</span><code>${escapeHtml(site.payment.onlinePaymentNumber)}</code></div><p>${escapeHtml(site.payment.onlinePaymentInstructions)}</p>${site.payment.requireTransactionId ? `<div class="fg"><label class="lbl" for="f_trx">Transaction ID <span class="req">*</span></label><input id="f_trx" name="__trx" type="text" class="inp" placeholder="যেমন: 9G7H2K1L0P"><p class="err" data-err="transactionId"></p></div>` : ""}</div>`
        : "";

      const firstPkg = site.packages[0];
      const firstZone = site.deliveryZones[0];
      const initSubtotal = firstPkg?.offerPrice ?? site.product.offerPrice;
      const initDelivery =
        firstZone?.charge ?? site.product.deliveryInsideDhaka;
      const initTotal = initSubtotal + initDelivery;

      return `<section id="order-section" class="wrap order-wrap"><div class="order-box"><h2>${escapeHtml(section.props.heading)}</h2><p class="sec-sub">${escapeHtml(section.props.subtext)}</p><div id="order-done" class="done-box hidden"><h3>অর্ডার সফলভাবে রিসিভ হয়েছে!</h3><p>আপনার অর্ডারের তথ্য নিচে দেখানো হলো:</p><pre id="order-json"></pre><button type="button" id="order-reset" class="btn-dark">আরেকটি অর্ডার দিন</button></div><form id="order-form" novalidate><div class="pkg-sec"><p class="sub-ttl">প্যাকেজ নির্বাচন করুন</p><div class="pkg-grid">${pkgButtons}</div></div><div class="order-grid"><div class="fields-col">${fieldsHtml}</div><div class="sum-col"><div><p class="prod-nm">${escapeHtml(site.product.name)}</p><p class="prod-unit" id="sum-pkg">${escapeHtml(firstPkg?.label ?? site.product.unitLabel)} — &#2547;${initSubtotal}</p><div class="qty-row"><span>পরিমাণ</span><div class="qty-ctrl"><button type="button" id="qty-dec" aria-label="Decrease">&minus;</button><span id="qty-val">1</span><button type="button" id="qty-inc" aria-label="Increase">+</button></div></div><div class="zones"><p class="mini-ttl">ডেলিভারি এরিয়া</p>${zonesHtml}</div><div class="pay-sec"><p class="mini-ttl">পেমেন্ট মেথড</p>${payToggleHtml}${onlineBoxHtml}</div><div class="totals"><div><span>সাবটোটাল</span><span id="sum-sub">&#2547;${initSubtotal}</span></div><div><span>ডেলিভারি চার্জ</span><span id="sum-del">&#2547;${initDelivery}</span></div><div class="grand"><span>সর্বমোট (<span id="sum-pay">${defaultPay === "cod" ? "COD" : "Online"}</span>)</span><span id="sum-total">&#2547;${initTotal}</span></div></div></div><button type="submit" id="submit-btn" class="btn-submit">${escapeHtml(section.props.submitLabel)} — &#2547;${initTotal}</button></div></div></form></div></section>`;
    }

    case "contact_delivery": {
      const telHref = `tel:${section.props.phone.replace(/[^\d+]/g, "")}`;
      const waHref = buildWhatsAppUrl(section.props.whatsappNumber);
      const fbHref = sanitizeUrl(section.props.facebookUrl);
      const bullets = section.props.deliveryTimeline
        .map((line) => `<li>${SVG_CHECK}<span>${escapeHtml(line)}</span></li>`)
        .join("");

      return `<section class="band-white border-top"><div class="wrap"><h2 class="sec-title">${escapeHtml(section.props.heading)}</h2><div class="grid-2"><div class="panel"><h3>সরাসরি যোগাযোগ</h3><div class="contact-list"><a class="c-row" href="${escapeHtml(telHref)}"><span class="c-ic brand-bg">${SVG_PHONE}</span><span><small>হটলাইন নম্বর</small><strong>${escapeHtml(section.props.phone)}</strong></span></a><a class="c-row" href="${escapeHtml(waHref)}" target="_blank" rel="noreferrer"><span class="c-ic wa-bg">${SVG_MSG}</span><span><small>WhatsApp সাপোর্ট</small><strong>${escapeHtml(section.props.whatsappNumber)}</strong></span></a><a class="c-row" href="${escapeHtml(fbHref)}" target="_blank" rel="noreferrer"><span class="c-ic dark-bg">${SVG_GLOBE}</span><span><small>Facebook পেজ</small><strong>${escapeHtml(section.props.facebookUrl)}</strong></span></a><div class="c-row"><span class="c-ic light-bg">${SVG_CLOCK}</span><span><small>সাপোর্ট সময়</small><strong>${escapeHtml(section.props.businessHours)}</strong></span></div></div></div><div class="panel"><h3>ডেলিভারি সময়সূচি</h3><ul class="tl-list">${bullets}</ul><div class="policy-box"><h4>${SVG_SHIELD} ${escapeHtml(section.props.returnPolicyTitle)}</h4><p>${escapeHtml(section.props.returnPolicy)}</p></div></div></div></div></section>`;
    }

    default: {
      const _exhaustive: never = section;
      return _exhaustive;
    }
  }
}

export function compileSiteToSingleHtml(site: SiteConfig, year = 2026): string {
  const orderSection = site.sections.find((s) => s.type === "order_form");
  const runtimeConfig = {
    shop: site.subdomain,
    productId: site.product.id,
    productName: site.product.name,
    submitLabel: orderSection?.props.submitLabel ?? "অর্ডার কনফার্ম করুন",
    packages: site.packages,
    deliveryZones: site.deliveryZones,
    payment: site.payment,
    fields: orderSection?.props.fields ?? [],
  };

  const sectionsHtml = site.sections
    .map((sec) => renderSectionHtml(sec, site))
    .join("\n");

  const css = `
:root{--brand-primary:${site.theme.primaryColor};--brand-surface:${site.theme.surfaceColor};--ink:#09090b;--muted:#52525b;--line:#e4e4e7;--card:#ffffff;--soft:#fafafa}
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:var(--brand-surface);color:var(--ink);line-height:1.55;-webkit-font-smoothing:antialiased}
a{color:inherit;text-decoration:none}
.wrap{max-width:1024px;margin:0 auto;padding:0 16px}
.hdr{background:var(--card);border-bottom:1px solid var(--line)}
.hdr-in{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;max-width:1024px;margin:0 auto}
.brand-nm{font-weight:800;font-size:18px;letter-spacing:-.02em}
.btn-sm{background:var(--brand-primary);color:#fff;font-size:13px;font-weight:700;padding:8px 16px;border-radius:8px}
.hero{display:grid;gap:32px;align-items:center;padding:48px 16px}
@media(min-width:768px){.hero{grid-template-columns:1fr 1fr;padding:64px 16px}}
.badge{display:inline-block;background:#18181b;color:#fff;font-size:12px;font-weight:700;padding:5px 12px;border-radius:6px}
h1{margin-top:14px;font-size:32px;line-height:1.2;font-weight:800}
@media(min-width:768px){h1{font-size:38px}}
.lead{margin-top:14px;color:var(--muted);font-size:16px}
.price-row{margin-top:22px;display:flex;flex-wrap:wrap;align-items:baseline;gap:10px}
.price-now{font-size:30px;font-weight:800;color:var(--brand-primary)}
.price-old{font-size:18px;color:#a1a1aa;text-decoration:line-through}
.save-pill{background:#e4e4e7;color:#18181b;font-size:12px;font-weight:700;padding:3px 8px;border-radius:5px}
.unit-txt{font-size:12px;color:var(--muted)}
.btn-primary{display:inline-block;margin-top:22px;background:var(--brand-primary);color:#fff;font-weight:700;padding:14px 28px;border-radius:9px}
.hero-img{border:1px solid var(--line);border-radius:14px;overflow:hidden;background:#f4f4f5}
.hero-img img{width:100%;height:340px;object-fit:cover;display:block}
.band-white{background:var(--card);border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:56px 0}
.band-surf{background:var(--brand-surface);border-bottom:1px solid var(--line);padding:56px 0}
.border-top{border-bottom:none}
.sec-head{text-align:center;max-width:640px;margin:0 auto}
.sec-title{text-align:center;font-size:26px;font-weight:800}
.sec-sub{margin-top:6px;font-size:14px;color:var(--muted)}
.rating-pill{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);background:var(--card);padding:4px 12px;border-radius:6px;font-size:12px;font-weight:700;margin-bottom:10px}
.grid-3{margin-top:32px;display:grid;gap:20px}
.grid-2{margin-top:32px;display:grid;gap:20px}
@media(min-width:768px){.grid-3{grid-template-columns:repeat(3,1fr)}.grid-2{grid-template-columns:repeat(2,1fr)}}
.card{border:1px solid var(--line);background:var(--soft);border-radius:12px;padding:22px}
.num{display:inline-flex;width:32px;height:32px;align-items:center;justify-content:center;border-radius:6px;background:var(--brand-primary);color:#fff;font-size:13px;font-weight:800}
.card h3{margin-top:14px;font-size:17px;font-weight:700}
.card p{margin-top:8px;font-size:14px;color:var(--muted)}
.rev-card{border:1px solid var(--line);background:var(--card);border-radius:12px;padding:20px;display:flex;flex-direction:column;justify-content:space-between}
.rev-top{display:flex;align-items:center;justify-content:space-between;gap:8px}
.stars{display:flex;gap:2px}
.verified{background:#ecfdf5;color:#065f46;font-size:11px;font-weight:700;padding:2px 8px;border-radius:5px}
.rev-txt{margin-top:12px;font-size:14px;color:#3f3f46}
.rev-foot{margin-top:14px;padding-top:12px;border-top:1px solid #f4f4f5;display:flex;flex-direction:column;font-size:13px}
.rev-foot span{font-size:12px;color:#71717a}
.ic{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0}
.ic-star-on{fill:var(--brand-primary);stroke:var(--brand-primary)}
.ic-star-off{stroke:#d4d4d8}
.order-wrap{max-width:860px;padding:56px 16px}
.order-box{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:28px}
.order-box h2{font-size:24px;font-weight:800}
.sub-ttl{font-size:14px;font-weight:700;margin-top:22px}
.pkg-grid{margin-top:10px;display:grid;gap:10px}
@media(min-width:640px){.pkg-grid{grid-template-columns:repeat(3,1fr)}}
.pkg-btn{display:flex;flex-direction:column;align-items:flex-start;border:2px solid var(--line);background:var(--card);border-radius:10px;padding:12px;cursor:pointer;text-align:left;font-family:inherit}
.pkg-btn.active{border-color:var(--brand-primary);background:var(--soft)}
.pkg-badge{background:var(--brand-primary);color:#fff;font-size:10px;font-weight:700;padding:2px 7px;border-radius:4px;margin-bottom:5px}
.pkg-lbl{font-size:14px;font-weight:700;color:var(--ink)}
.pkg-prices{margin-top:4px;display:flex;gap:8px;align-items:baseline}
.pkg-prices strong{font-size:16px;color:var(--brand-primary)}
.pkg-prices s{font-size:12px;color:#a1a1aa}
.order-grid{margin-top:22px;display:grid;gap:24px}
@media(min-width:768px){.order-grid{grid-template-columns:1fr 1fr}}
.fields-col{display:flex;flex-direction:column;gap:14px}
.lbl{display:block;font-size:13px;font-weight:700;color:#27272a;margin-bottom:5px}
.req{color:#dc2626}
.inp{width:100%;border:1px solid #d4d4d8;border-radius:8px;padding:10px 12px;font-size:14px;font-family:inherit;background:#fff;outline:none}
.inp:focus{border-color:#18181b}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.chip{display:inline-flex;align-items:center;border:1px solid #d4d4d8;border-radius:8px;padding:7px 12px;font-size:12px;font-weight:700;cursor:pointer;background:#fff}
.chip input{display:none}
.chip.active{background:#18181b;color:#fff;border-color:var(--brand-primary)}
.err{color:#dc2626;font-size:12px;margin-top:4px;min-height:0}
.sum-col{border:1px solid var(--line);background:var(--soft);border-radius:10px;padding:20px;display:flex;flex-direction:column;justify-content:space-between;gap:18px}
.prod-nm{font-size:14px;font-weight:800}
.prod-unit{font-size:12px;color:var(--muted);margin-top:2px}
.qty-row{display:flex;align-items:center;justify-content:space-between;margin-top:14px;padding-top:14px;border-top:1px solid var(--line);font-size:14px}
.qty-ctrl{display:flex;align-items:center;gap:8px}
.qty-ctrl button{width:32px;height:32px;border:1px solid #d4d4d8;background:#fff;border-radius:6px;font-weight:700;cursor:pointer}
.qty-ctrl span{width:28px;text-align:center;font-weight:700}
.zones,.pay-sec{margin-top:14px;padding-top:14px;border-top:1px solid var(--line)}
.mini-ttl{font-size:11px;font-weight:800;text-transform:uppercase;color:var(--muted);margin-bottom:8px;letter-spacing:.04em}
.zone-row{display:flex;align-items:center;justify-content:space-between;border:1px solid #d4d4d8;background:#fff;border-radius:8px;padding:9px 12px;font-size:13px;cursor:pointer;margin-bottom:8px}
.zone-row.active{border-color:var(--brand-primary)}
.pay-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.pay-btn{border:1px solid #d4d4d8;background:#f4f4f5;color:#52525b;border-radius:8px;padding:9px;font-size:12px;font-weight:700;cursor:pointer;font-family:inherit}
.pay-btn.active{border-color:var(--brand-primary);background:#fff;color:var(--ink)}
.pay-static{border:1px solid var(--line);background:#fff;border-radius:8px;padding:9px 12px;font-size:12px;font-weight:700}
.online-box{margin-top:10px;border:1px solid #d4d4d8;background:#fff;border-radius:8px;padding:12px;font-size:12px}
.online-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;font-weight:700}
.online-top code{background:#18181b;color:#fff;padding:2px 7px;border-radius:4px;font-weight:700}
.online-box p{color:var(--muted);margin-bottom:8px}
.totals{margin-top:14px;padding-top:14px;border-top:1px solid var(--line);font-size:14px;display:flex;flex-direction:column;gap:6px}
.totals>div{display:flex;justify-content:space-between;color:var(--muted)}
.totals .grand{margin-top:6px;font-size:16px;font-weight:800;color:var(--ink)}
.btn-submit{width:100%;border:none;background:var(--brand-primary);color:#fff;padding:13px;border-radius:9px;font-size:14px;font-weight:800;cursor:pointer;font-family:inherit}
.done-box{margin-top:20px;border:1px solid #86efac;background:#ecfdf5;border-radius:10px;padding:18px}
.done-box h3{color:#065f46;font-size:18px}
.done-box p{color:#047857;font-size:13px;margin-top:4px}
.done-box pre{margin-top:12px;background:#09090b;color:#f4f4f5;padding:12px;border-radius:8px;overflow:auto;font-size:12px}
.btn-dark{margin-top:12px;border:none;background:#18181b;color:#fff;padding:9px 16px;border-radius:7px;font-size:12px;font-weight:700;cursor:pointer}
.panel{border:1px solid var(--line);background:var(--soft);border-radius:12px;padding:22px}
.panel h3{font-size:16px;font-weight:800}
.contact-list{margin-top:14px;display:flex;flex-direction:column;gap:10px}
.c-row{display:flex;align-items:center;gap:12px;border:1px solid var(--line);background:#fff;border-radius:9px;padding:11px;font-size:13px}
.c-row small{display:block;font-size:11px;color:#71717a}
.c-ic{width:34px;height:34px;border-radius:7px;display:inline-flex;align-items:center;justify-content:center;color:#fff;flex-shrink:0}
.brand-bg{background:var(--brand-primary)}.wa-bg{background:#047857}.dark-bg{background:#18181b}.light-bg{background:#e4e4e7;color:#18181b}
.tl-list{list-style:none;margin-top:14px;display:flex;flex-direction:column;gap:10px;font-size:14px;color:#3f3f46}
.tl-list li{display:flex;align-items:flex-start;gap:9px}
.tl-list .ic{color:var(--brand-primary);margin-top:3px}
.policy-box{margin-top:18px;border:1px solid var(--line);background:#fff;border-radius:9px;padding:14px}
.policy-box h4{display:flex;align-items:center;gap:6px;font-size:14px;font-weight:800}
.policy-box h4 .ic{color:var(--brand-primary)}
.policy-box p{margin-top:6px;font-size:12px;color:var(--muted)}
.ftr{background:#09090b;color:#a1a1aa;text-align:center;padding:28px 16px;font-size:13px;border-top:1px solid #27272a}
.hidden{display:none!important}
`.trim();

  const script = `
(function(){
  var C=${safeJsonForScript(runtimeConfig)};
  var form=document.getElementById("order-form");
  if(!form)return;
  var state={
    pkgId:(C.packages[0]&&C.packages[0].id)||"",
    zoneId:(C.deliveryZones[0]&&C.deliveryZones[0].id)||"",
    qty:1,
    pay:C.payment.codEnabled?"cod":"online"
  };
  var phoneRe=/^01[3-9]\\d{8}$/;
  function getPkg(){return C.packages.find(function(p){return p.id===state.pkgId})||C.packages[0]||{id:"default",label:"",offerPrice:0}}
  function getZone(){return C.deliveryZones.find(function(z){return z.id===state.zoneId})||C.deliveryZones[0]||{id:"default",label:"",charge:0}}
  function sync(){
    var pkg=getPkg(),zone=getZone();
    var sub=pkg.offerPrice*state.qty,del=zone.charge,tot=sub+del;
    var elPkg=document.getElementById("sum-pkg");
    var elQty=document.getElementById("qty-val");
    var elSub=document.getElementById("sum-sub");
    var elDel=document.getElementById("sum-del");
    var elTot=document.getElementById("sum-total");
    var elPay=document.getElementById("sum-pay");
    var elBtn=document.getElementById("submit-btn");
    var elBox=document.getElementById("online-box");
    if(elPkg)elPkg.textContent=pkg.label+" — \\u09F3"+pkg.offerPrice;
    if(elQty)elQty.textContent=String(state.qty);
    if(elSub)elSub.textContent="\\u09F3"+sub;
    if(elDel)elDel.textContent="\\u09F3"+del;
    if(elTot)elTot.textContent="\\u09F3"+tot;
    if(elPay)elPay.textContent=state.pay==="cod"?"COD":"Online";
    if(elBtn)elBtn.textContent=C.submitLabel+" — \\u09F3"+tot;
    if(elBox)elBox.classList.toggle("hidden",state.pay!=="online");
  }
  form.querySelectorAll("[data-pkg]").forEach(function(btn){
    btn.addEventListener("click",function(){
      state.pkgId=btn.getAttribute("data-pkg")||"";
      form.querySelectorAll("[data-pkg]").forEach(function(b){b.classList.toggle("active",b===btn)});
      sync();
    });
  });
  form.querySelectorAll('input[name="__delivery_zone"]').forEach(function(inp){
    inp.addEventListener("change",function(){
      state.zoneId=inp.value;
      form.querySelectorAll("[data-zone-row]").forEach(function(r){r.classList.toggle("active",r.getAttribute("data-zone-row")===state.zoneId)});
      sync();
    });
  });
  form.querySelectorAll("[data-pay]").forEach(function(btn){
    btn.addEventListener("click",function(){
      state.pay=btn.getAttribute("data-pay")==="online"?"online":"cod";
      form.querySelectorAll("[data-pay]").forEach(function(b){b.classList.toggle("active",b===btn)});
      sync();
    });
  });
  form.querySelectorAll(".chip input").forEach(function(inp){
    inp.addEventListener("change",function(){
      var wrap=inp.closest(".chips");
      if(!wrap)return;
      wrap.querySelectorAll(".chip").forEach(function(c){
        var r=c.querySelector("input");
        c.classList.toggle("active",Boolean(r&&r.checked));
      });
    });
  });
  var dec=document.getElementById("qty-dec"),inc=document.getElementById("qty-inc");
  if(dec)dec.addEventListener("click",function(){state.qty=Math.max(1,state.qty-1);sync()});
  if(inc)inc.addEventListener("click",function(){state.qty=Math.min(20,state.qty+1);sync()});
  form.addEventListener("submit",function(e){
    e.preventDefault();
    form.querySelectorAll(".err").forEach(function(el){el.textContent=""});
    var fd=new FormData(form),values={},hasErr=false;
    function setErr(k,m){hasErr=true;var el=form.querySelector('[data-err="'+k+'"]');if(el)el.textContent=m}
    C.fields.forEach(function(f){
      var v=String(fd.get(f.name)||"").trim();
      values[f.name]=v;
      var isTel=f.type==="tel"||f.systemRole==="phone";
      if(isTel){
        if(f.required&&!phoneRe.test(v))setErr(f.name,"সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (017XXXXXXXX)");
        else if(!f.required&&v&&!phoneRe.test(v))setErr(f.name,"সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন");
      }else if(f.required){
        if(!v)setErr(f.name,f.label+" পূরণ করুন");
        else if(f.systemRole==="name"&&v.length<2)setErr(f.name,f.label+" সঠিকভাবে লিখুন");
        else if(f.systemRole==="address"&&v.length<6)setErr(f.name,f.label+" বিস্তারিত লিখুন");
      }
    });
    var trx=String(fd.get("__trx")||"").trim();
    if(state.pay==="online"&&C.payment.requireTransactionId&&trx.length<4){
      setErr("transactionId","সঠিক Transaction ID লিখুন");
    }
    if(hasErr)return;
    var pkg=getPkg(),zone=getZone(),sub=pkg.offerPrice*state.qty,tot=sub+zone.charge;
    var payload={shop:C.shop,productId:C.productId,package:pkg.label,quantity:state.qty,deliveryZone:zone.label,paymentMethod:state.pay,customer:values,subtotal:sub,deliveryFee:zone.charge,grandTotal:tot};
    if(state.pay==="online"&&trx)payload.transactionId=trx;
    var done=document.getElementById("order-done"),pre=document.getElementById("order-json");
    if(pre)pre.textContent=JSON.stringify(payload,null,2);
    form.classList.add("hidden");
    if(done)done.classList.remove("hidden");
  });
  var reset=document.getElementById("order-reset");
  if(reset)reset.addEventListener("click",function(){
    form.reset();
    var done=document.getElementById("order-done");
    if(done)done.classList.add("hidden");
    form.classList.remove("hidden");
    sync();
  });
  sync();
})();
`.trim();

  return `<!doctype html>
<html lang="bn">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(site.seo.title)}</title>
<meta name="description" content="${escapeHtml(site.seo.description)}">
<meta property="og:title" content="${escapeHtml(site.seo.title)}">
<meta property="og:description" content="${escapeHtml(site.seo.description)}">
<meta property="og:type" content="website">
<style>${css}</style>
</head>
<body>
${SVG_SPRITE}
<header class="hdr"><div class="hdr-in"><span class="brand-nm">${escapeHtml(site.shopName)}</span><a href="#order-section" class="btn-sm">অর্ডার করুন</a></div></header>
<main>${sectionsHtml}</main>
<footer class="ftr">&copy; ${year} ${escapeHtml(site.shopName)}. All rights reserved.</footer>
<script>${script}</script>
</body>
</html>`;
}
