// 「使い方と料金」のページ（/about）。検索エンジンや AI が読めるよう、JS なしの HTML をワーカーで返す。ルートは guide.ts。
// 最初の画面には説明文を置かない決まり（CLAUDE.md）なので、説明はこのページにまとめ、メニューから開く。
// 地域・運営者・行政書士の受け手は service.ts、消防署は stations.ts から読む。全版で同じ内容にし、地域名をここに直接書かない。
import { SERVICE } from "../config/service.ts";
import { STATIONS, STATIONS_SOURCE } from "../config/stations.ts";
import { publishedScenarios } from "./guide-pages.ts";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const { name, seller, theme } = SERVICE;
const AREA: string = SERVICE.area;
const NATIONWIDE = AREA === "全国";
const RECEIVER: string = SERVICE.gyoseiReceiver;
const UTM = "utm_source=todokede_ai&utm_medium=about";

export const ABOUT_TITLE = `${name}の使い方と料金`;
const DESCRIPTION = `${name}で相談できること、使い方、料金（相談は無料）、回答の根拠、向かない場合、運営会社をまとめています。`;

const TOPICS: [string, string][] = [
  ["届出", "店舗や事務所の使用開始、火を使う設備の設置、催物・露店の開設などで必要になる届出と、期限・提出先の目安。"],
  ["防火管理と消防計画", "防火管理者が必要になる条件、選任の届出、消防計画に関する手続。"],
  ["消防用設備等", "消火器、自動火災報知設備などの設置の目安と、工事のときの届出。"],
  ["点検と報告", "消防用設備等の点検の頻度と、点検結果の報告の周期。"],
  ["危険物", "灯油やガソリンなどを保管するときの数量の目安と届出。"],
];

const STEPS: [string, string][] = [
  ["相談を入力する", `${NATIONWIDE ? "所在地の市町村と、" : ""}建物の用途、延べ面積、階数、収容人員、火を使うかどうかを書くと、状況に合った案内になります。`],
  ["足りない条件を選ぶ", "判断に必要な条件が足りないときは、質問と選択肢を出します。分からない項目は「わからない」を選べます。"],
  ["回答を読む", "関係する届出、消防用設備等、期限の目安を、確認できた根拠の条文とあわせて示します。"],
  ["所轄の消防署に確認する", "AIの回答は目安です。届出の要否と内容の最終確認は、所轄の消防署へお願いします。"],
];

const BASIS = NATIONWIDE
  ? "消防法、消防法施行令、消防法施行規則などの国の法令をもとに答えます。届出の期限や対象は市町村の火災予防条例で変わるため、条文を確認済みの政令指定都市などの違いを目安として示します。所在地の条例は、所轄の消防本部にご確認ください。"
  : `消防法、消防法施行令、消防法施行規則などの国の法令と、${AREA}の火災予防条例をもとに答えます。${AREA}の手続や提出先は、消防局の公式ページで確認した内容を使います。`;

const WRITING = [
  "書類を作成し、提出するのは、事業者ご自身か、依頼を受けた行政書士です。このサービスは調べるためのもので、書類は作りません。",
  ...(RECEIVER === "なし"
    ? []
    : [`行政書士に依頼したいときは、回答の下の「行政書士に依頼する」から申し込めます。書類の作成・提出は行政書士が行い、ご契約・お支払いは行政書士と直接です。${RECEIVER === "要確認" ? "対応できるかは、依頼をいただいた後に確認してご連絡します。" : ""}`]),
];

const NOT_FOR = [
  "届出が要るかどうかを、その場で確定させたい場合。回答は目安で、最終確認は所轄の消防署へお願いします。",
  "火災・救急などの緊急時。すぐに119番へ通報してください。",
  ...(NATIONWIDE ? [] : [`${AREA}の外にある建物の相談。条例は市町村で違うため、建物のある市の地域版か、トドケデ AI（全国）をお使いください。`]),
];

const FAQ: [string, string][] = [
  ["登録しなくても使えますか？", "ログインせずに使えます。Googleアカウントでログインすると、それまでの相談履歴を引き継ぎ、ほかの端末でも見られます。"],
  ["料金はかかりますか？", "相談は無料です。1日に送信できる相談の数には上限があります。"],
  ["相談した内容は消せますか？", "相談履歴は、メニューからいつでも削除できます。"],
  ["AIの回答だけで届出の要否を決めてよいですか？", "AIの回答は目安で、誤りを含む場合があります。最終確認は所轄の消防署へお願いします。"],
];

const list = (rows: [string, string][]) => `<dl>${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>`;

function stations(): string {
  if (!STATIONS.length) return "";
  const items = STATIONS.map((s) => `<li>${esc(s.name)}${s.ward && !s.ward.startsWith("要確認") ? `（${esc(s.ward)}）` : ""}</li>`).join("");
  return `<h2>${esc(AREA)}の消防署</h2><p>届出の提出先は、多くが建物のある区を管轄する消防署です。手続によって窓口が違う場合があります。</p><ul class="st">${items}</ul><p><a href="${esc(STATIONS_SOURCE)}">所在地と電話番号（消防局のページ）</a></p>`;
}

export function aboutHtml(origin: string, gsc?: string): string {
  const url = `${origin}/about`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      name: ABOUT_TITLE,
      url,
      description: DESCRIPTION,
      inLanguage: "ja",
      about: {
        "@type": "WebApplication",
        name,
        url: `${origin}/`,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        areaServed: { "@type": "AdministrativeArea", name: SERVICE.areaServed },
        offers: { "@type": "Offer", price: 0, priceCurrency: "JPY", description: "相談は無料" },
      },
      publisher: { "@type": "Organization", name: seller.name, url: "https://meher-inc.co.jp/" },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
  ];
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#ffffff">
<title>${esc(ABOUT_TITLE)}</title>
<meta name="description" content="${esc(DESCRIPTION)}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website"><meta property="og:url" content="${esc(url)}"><meta property="og:site_name" content="${esc(name)}"><meta property="og:locale" content="ja_JP">
<meta property="og:title" content="${esc(ABOUT_TITLE)}"><meta property="og:description" content="${esc(DESCRIPTION)}">
<link rel="icon" href="/icon.svg" type="image/svg+xml">${gsc ? `\n<meta name="google-site-verification" content="${esc(gsc)}">` : ""}
${jsonLd.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, "\\u003c")}</script>`).join("\n")}
<style>
:root{--accent:${theme.accent};--ink:#15171c;--ink-2:#4a4f5a;color-scheme:light}
*{box-sizing:border-box}
body{margin:0;color:var(--ink);font-family:"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP",system-ui,-apple-system,sans-serif;font-size:15px;line-height:1.8;background:radial-gradient(60vmax circle at 0 0,${theme.ambient[0]}55,transparent 65%),radial-gradient(60vmax circle at 100% 100%,${theme.ambient[2]}55,transparent 65%),#fff;background-attachment:fixed}
main{max-width:720px;margin:0 auto;padding:max(24px,env(safe-area-inset-top)) 16px max(60px,env(safe-area-inset-bottom))}
.glass{position:relative;isolation:isolate;border-radius:24px;padding:22px 20px;background:linear-gradient(160deg,rgba(255,255,255,.7),rgba(255,255,255,.38));-webkit-backdrop-filter:blur(22px) saturate(180%);backdrop-filter:blur(22px) saturate(180%);border:1px solid rgba(255,255,255,.85);box-shadow:inset 0 1px 0 rgba(255,255,255,.95),0 10px 40px rgba(30,36,60,.08),0 2px 8px rgba(30,36,60,.05);animation:in .5s cubic-bezier(.22,1,.36,1)}
@keyframes in{from{opacity:0;transform:scale(.985)}}
h1{font-size:20px;line-height:1.5;margin:0 0 14px}h2{font-size:16px;margin:28px 0 6px}
p{margin:0 0 8px;color:var(--ink-2)}dl,ol,ul{margin:0}ol,ul{padding-left:1.4em}
dt,li b{font-weight:700;color:var(--ink)}dt{margin-top:12px}dd{margin:2px 0 0;color:var(--ink-2)}li{margin-top:10px;color:var(--ink-2)}li b{display:block}
.st{list-style:none;padding:0;margin:0 0 8px;display:flex;flex-wrap:wrap;gap:2px 16px}.st li{margin:0;font-size:14px}
.topics a{display:inline-flex;align-items:center;min-height:44px}.topics li{margin-top:0}
a{color:var(--accent)}.back{display:inline-flex;align-items:center;min-height:44px;margin-bottom:6px;font-size:14px;color:var(--ink-2);text-decoration:none}
.go{display:flex;align-items:center;justify-content:center;min-height:50px;margin-top:28px;border-radius:8px;background:var(--accent);color:#fff;font-weight:700;text-decoration:none;transition:transform .35s cubic-bezier(.34,1.56,.64,1)}.go:active{transform:scale(.97)}
.links{display:flex;flex-wrap:wrap;gap:0 18px;margin-top:20px;font-size:13px}.links a{display:inline-flex;align-items:center;min-height:44px;color:var(--ink-2)}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
</style>
</head>
<body>
<main>
<a class="back" href="/">‹ ${esc(name)}に戻る</a>
<article class="glass">
<h1>${esc(ABOUT_TITLE)}</h1>
<p>${esc(name)}は、${NATIONWIDE ? "全国" : `${esc(AREA)}内`}の事業所・建物の消防の届出、防火管理、消防用設備等について、AIが法令をもとに答えるWebサービスです。${esc(seller.name)}が運営する民間のサービスです。スマートフォンとパソコンのブラウザで使えます。</p>
<h2>対象の方</h2>
<p>店舗・事務所・施設などを開く方、防火管理者、建物のオーナーや管理会社の方など、事業で消防の手続が必要な方のためのサービスです。</p>
<h2>相談できること</h2>
${list(TOPICS)}
<h2>使い方</h2>
<ol>${STEPS.map(([k, v]) => `<li><b>${esc(k)}</b>${esc(v)}</li>`).join("")}</ol>
<h2>料金</h2>
<p>相談は無料です。1日に送信できる相談の数には上限があります。</p>
<h2>回答の根拠</h2>
<p>${esc(BASIS)}</p>
${stations()}
<h2>書類を作るとき</h2>
${WRITING.map((t) => `<p>${esc(t)}</p>`).join("")}
<p>ご自身で作るときは、<a href="https://docs.todokede.jp/?${esc(UTM)}">トドケデ消防書類作成</a>で届出書類を、<a href="https://plan.todokede.jp/?${esc(UTM)}">トドケデ消防計画</a>で消防計画を作れます（どちらも有料です）。</p>
<h2>向かない場合</h2>
<ul>${NOT_FOR.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
<h2>よくある相談</h2>
<ul class="topics">${publishedScenarios().slice(0, 6).map((s) => `<li><a href="/soudan/${s.slug}">${esc(s.title)}</a></li>`).join("")}</ul>
<p><a href="/soudan">よくある相談の一覧</a></p>
<h2>よくある質問</h2>
${list(FAQ)}
<h2>運営会社</h2>
<p>${esc(seller.name)}（${esc(seller.representative)}）<br>${esc(seller.address)}<br>${esc(seller.email)}</p>
<p>代表は元京都市消防局 13年。予防課で届出の審査と立入検査を担当しました。</p>
<a class="go" href="/">相談する</a>
<nav class="links" aria-label="規約など"><a href="/legal/terms">利用規約</a><a href="/legal/privacy">プライバシーポリシー</a><a href="/legal/tokushoho">特定商取引法に基づく表記</a>${NATIONWIDE ? "" : `<a href="https://zenkoku.todokede.jp/">トドケデ AI（全国）</a>`}<a href="https://todokede.jp/about">トドケデとは</a></nav>
</article>
</main>
</body>
</html>`;
}
