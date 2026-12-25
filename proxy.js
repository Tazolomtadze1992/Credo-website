// One password for the whole site (his word, 25 Dec 2026): pages, pictures and code files all wait for it.
// The password is not here: it is SITE_PASSWORD in the project's settings on Vercel. Without one the online site stays closed.
// While developing (next dev) there is no password.
// Once it is right, a cookie opens the site for 30 days. It is made from the password, so a new password closes it for everyone.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';

const COOKIE = 'site-pass', DAYS = 30;
// the letters of the password page itself
const OPEN = ['/assets/georgian.woff2', '/assets/georgian-caps.woff2', '/assets/inter/InterVariable.woff2'];

const seal = password => createHmac('sha256', password).update('credo-website').digest('hex');
const same = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export async function proxy(request) {
  if (process.env.NODE_ENV !== 'production' || OPEN.includes(request.nextUrl.pathname)) return NextResponse.next();
  const password = process.env.SITE_PASSWORD?.trim();
  if (!password) return page('closed');
  const right = seal(password);
  if (same(request.cookies.get(COOKIE)?.value ?? '', right)) return NextResponse.next();
  if (request.method !== 'POST') return page();

  const typed = await request.formData().then(form => form.get('password'), () => null);
  if (typeof typed !== 'string' || !same(seal(typed.trim() || ' '), right)) {
    await new Promise(done => setTimeout(done, 700)); // guessing takes time
    return page('wrong');
  }
  const response = NextResponse.redirect(request.nextUrl, 303);
  response.cookies.set(COOKIE, right, { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: DAYS * 24 * 60 * 60 });
  response.headers.set('Cache-Control', 'no-store');
  return response;
}

function page(state) {
  const wrong = state === 'wrong';
  const form = state === 'closed' ? '<p>საიტი დროებით დახურულია</p>' : `<form method="post">
  <label for="password">პაროლი</label>
  <input id="password" name="password" type="password" autocomplete="current-password" required autofocus${wrong ? ' aria-invalid="true" aria-describedby="wrong"' : ''}>
  ${wrong ? '<p id="wrong" role="alert">პაროლი არასწორია</p>' : ''}
  <button>შესვლა</button>
</form>`;
  return new NextResponse(`<!doctype html>
<html lang="ka"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>პაროლი</title><style>${STYLE}</style></head>
<body><main>${form}</main></body></html>`, { status: state === 'closed' ? 503 : 401, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } });
}

// The site's field and main button (globals.css), written out: nothing else may load before the password
const STYLE = `
@font-face{font-family:Inter;src:url(/assets/inter/InterVariable.woff2) format('woff2');font-weight:100 900;font-display:swap}
@font-face{font-family:Georgian;src:url(/assets/georgian.woff2) format('woff2');font-weight:100 900;font-display:swap;unicode-range:U+10A0-10FF,U+1C90-1CBF}
@font-face{font-family:'Georgian Caps';src:url(/assets/georgian-caps.woff2) format('woff2');font-weight:100 900;font-display:swap;unicode-range:U+10D0-10FF,U+1C90-1CBF}
*{box-sizing:border-box;margin:0}
body{min-height:100svh;display:grid;place-items:center;padding:16px;background:#fff;color:oklch(.32 .002 232);font:450 14px/1.45 Inter,Georgian,'Helvetica Neue',Arial,sans-serif;-webkit-font-smoothing:antialiased}
main,form{width:100%;max-width:320px}
form{display:grid}
main>p{text-align:center}
label{margin-bottom:8px;color:oklch(.52 .002 232)}
input{width:100%;height:52px;padding:0 16px;border:0;outline:0;border-radius:16px;background:oklch(.97 .002 232);color:inherit;font:inherit;font-size:16px;transition:box-shadow 150ms ease}
input:focus{background:#fff;box-shadow:inset 0 0 0 1.5px oklch(.64 .002 232)}
input[aria-invalid]{box-shadow:inset 0 0 0 1.5px oklch(.582 .151 31.1)}
#wrong{margin-top:8px;color:oklch(.582 .151 31.1)}
button{height:44px;margin-top:24px;border:0;border-radius:999px;background:linear-gradient(110deg,oklch(.587 .19 30),oklch(.57 .1 14));color:#fff;font:600 14px/1.4 'Georgian Caps',Inter,Georgian,sans-serif;cursor:pointer;transition:filter 150ms ease}
button:focus-visible{outline:3px solid oklch(.508 .092 232.09);outline-offset:2px}
@media(hover:hover){button:hover{filter:brightness(.94)}}
`;
