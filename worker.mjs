const scopes = {
  admin: { binding: 'JADE_ADMIN_CODE', landing: '/access/admin' },
  vqa: { binding: 'JADE_VQA_CODE', landing: '/toeic/vqa/' },
  communication: { binding: 'JADE_COMMUNICATION_CODE', landing: '/communication/when-friends-click.html' },
  npl: { binding: 'JADE_NPL_CODE', landing: '/npl/' },
  studio: { binding: 'JADE_STUDIO_CODE', landing: '/studio/#/home' }
};
const sessionSeconds = 8 * 60 * 60;
const encoder = new TextEncoder();
const cookieName = scope => '__Host-study-' + scope;
const security = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow',
  'X-Content-Type-Options': 'nosniff'
};

function redirect(location, extra = {}) {
  return new Response(null, { status: 303, headers: { ...security, Location: location, ...extra } });
}

function failure(status, message) {
  return new Response(message, { status, headers: { ...security, 'Content-Type': 'text/plain; charset=utf-8' } });
}

function pathScope(path) {
  if (path === '/teacher-resources' || path.startsWith('/teacher-resources/')) return 'admin';
  if (path === '/npl' || path.startsWith('/npl/')) return 'npl';
  if (path === '/toeic/vqa' || path.startsWith('/toeic/vqa/')) return 'vqa';
  if (path === '/communication' || path.startsWith('/communication/')) return 'communication';
  return 'studio';
}

function sameBytes(left, right) {
  if (left.length !== right.length) return false;
  let mismatch = 0;
  for (let i = 0; i < left.length; i++) mismatch |= left[i] ^ right[i];
  return mismatch === 0;
}

async function codeMatches(value, configured) {
  if (!configured) return false;
  const hash = v => crypto.subtle.digest('SHA-256', encoder.encode(v));
  const [left, right] = await Promise.all([hash(value), hash(configured)]);
  return sameBytes(new Uint8Array(left), new Uint8Array(right));
}

async function signature(env, scope, expires) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(env.JADE_SESSION_SECRET),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const bytes = new Uint8Array(await crypto.subtle.sign('HMAC', key,
    encoder.encode(JSON.stringify([scope, expires, env[scopes[scope].binding]]))));
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

async function authorized(request, env, scope) {
  if (!env.JADE_SESSION_SECRET || !env[scopes[scope].binding]) return false;
  const prefix = cookieName(scope) + '=';
  const value = request.headers.get('Cookie')?.split(';').map(part => part.trim())
    .find(part => part.startsWith(prefix))?.slice(prefix.length);
  if (!value || !/^\d{10}\.[a-f0-9]{64}$/.test(value)) return false;
  const [expires, mac] = value.split('.');
  if (Number(expires) <= Math.floor(Date.now() / 1000)) return false;
  return sameBytes(encoder.encode(mac), encoder.encode(await signature(env, scope, expires)));
}

async function readForm(request) {
  if (!request.headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded')) return null;
  const decoder = new TextDecoder();
  let size = 0;
  let data = '';
  for await (const chunk of request.body || []) {
    size += chunk.byteLength;
    if (size > 4096) return null;
    data += decoder.decode(chunk, { stream: true });
  }
  return new URLSearchParams(data + decoder.decode());
}

function validatedPath(raw) {
  try {
    const value = decodeURIComponent(raw);
    if (!value.startsWith('/') || value.includes('//') || /[%\\\u0000-\u001f\u007f]/u.test(value)
      || value.split('/').some(part => part === '.' || part === '..')) return null;
    return value;
  } catch {
    return null;
  }
}

function scopedNext(value, scope, url) {
  if (!value?.startsWith('/') || value.startsWith('//')) return scopes[scope].landing;
  const next = new URL(value, url);
  const path = validatedPath(next.pathname);
  if (next.origin !== url.origin || !path || path === '/' || path.startsWith('/entry/')
    || path.startsWith('/access/') || (scope !== 'admin' && pathScope(path) !== scope)) return scopes[scope].landing;
  return next.pathname + next.search + next.hash;
}

function setCookie(scope, value, maxAge) {
  return cookieName(scope) + '=' + value + '; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=' + maxAge;
}

async function unlock(request, env, url) {
  if (request.headers.get('Origin') !== url.origin) return failure(403, 'Open the access page to continue.');
  const form = await readForm(request);
  const value = form?.get('code')?.trim();
  if (!value || value.length > 128) return redirect('/?error=invalid');
  if (!env.JADE_SESSION_SECRET) return failure(503, 'Access is temporarily unavailable.');
  if (env.ACCESS_LIMIT && !(await env.ACCESS_LIMIT.limit({key:request.headers.get('CF-Connecting-IP') || 'unknown'})).success) {
    return failure(429, 'Too many attempts. Wait one minute and try again.');
  }
  const pairs = await Promise.all(Object.entries(scopes).map(async ([scope, spec]) =>
    [scope, await codeMatches(value, scope === 'communication'
      ? env[spec.binding]?.replace(/^[a-z]/, initial => initial.toUpperCase())
      : env[spec.binding])]));
  const matched = pairs.filter(([, match]) => match).map(([scope]) => scope);
  // If a learner code accidentally duplicates the admin code, never elevate it.
  const scope = matched.find(scope => scope !== 'admin') || matched[0];
  if (!scope) {
    const next = form.get('next');
    const safelyEncoded = next?.startsWith('/') && !next.startsWith('//') ? '&next=' + encodeURIComponent(next) : '';
    return redirect('/?error=invalid' + safelyEncoded);
  }
  const expires = String(Math.floor(Date.now() / 1000) + sessionSeconds);
  const mac = await signature(env, scope, expires);
  return redirect(scopedNext(form.get('next'), scope, url),
    { 'Set-Cookie': setCookie(scope, expires + '.' + mac, sessionSeconds) });
}

async function asset(request, env, path, privateAsset) {
  const url = new URL(request.url);
  url.pathname = path.split('/').map(encodeURIComponent).join('/');
  const response = await env.ASSETS.fetch(new Request(url, request));
  const headers = new Headers(response.headers);
  headers.set('X-Content-Type-Options','nosniff');
  if (privateAsset) {
    Object.entries(security).forEach(([key, value]) => headers.set(key, value));
    headers.append('Vary', 'Cookie');
  }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

function adminMenu(request) {
  const html = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Quản trị | Ms Jade</title><style>
  *{box-sizing:border-box}body{background:#edf5fd;color:#24384f;font:16px system-ui,sans-serif;margin:0;min-height:100vh;display:grid;place-items:center;padding:24px}main{width:min(100%,520px);background:white;border-radius:24px;padding:32px;box-shadow:0 12px 40px #315c8320}h1{font-size:28px;margin:0 0 20px}nav{display:grid;gap:12px}a{display:block;padding:16px;background:#edf5fd;border-radius:12px;color:#244c70;font-weight:600;text-decoration:none}a:hover,a:focus-visible{background:#dcecff}button{margin-top:24px;border:1px solid #bdd0e2;border-radius:10px;background:white;color:#244c70;padding:12px 18px;font:inherit;cursor:pointer}
  </style></head><body><main><h1>Quản trị · Ms Jade</h1><nav aria-label="Khu vực học tập"><a href="/studio/#/home">Jade Studio</a><a href="/toeic/vqa/">VQA – TOEIC</a><a href="/communication/when-friends-click.html">Communication</a><a href="/npl/">NPL Classroom</a><a href="/npl/review/">Pre-Starters</a><a href="/npl/starters/">Starters</a><a href="/flashcards/grade-10/">Grade 10 – Flashcards</a><a href="/teacher-resources/">Teacher Resource Library</a></nav><form method="post" action="/access/lock"><button type="submit">Đăng xuất</button></form></main></body></html>`;
  return new Response(request.method === 'HEAD' ? null : html, { headers: { ...security, 'Content-Type': 'text/html; charset=utf-8' } });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = validatedPath(url.pathname);
    if (!path) return failure(400, 'Invalid path.');
    if (path === '/access/unlock' && request.method === 'POST') return unlock(request, env, url);
    if (path === '/access/lock' && request.method === 'POST') {
      if (request.headers.get('Origin') !== url.origin) return failure(403, 'Open the access page to continue.');
      const headers = new Headers({ ...security, Location: '/' });
      for (const scope of Object.keys(scopes)) headers.append('Set-Cookie', setCookie(scope, '', 0));
      return new Response(null, { status: 303, headers });
    }
    if (path === '/teacher-resources/catalog.json') {
      if (!await authorized(request, env, 'admin')) return failure(403,'Admin access required.');
      const kv=env.TEACHER_LIBRARY;
      if(!kv) return failure(503,'Library storage unavailable.');
      const key='global-success-v2';
      if(request.method==='POST'){
        if(request.headers.get('Origin')!==url.origin||request.headers.get('X-Teacher-Import')!=='v2')return failure(403,'Invalid origin.');
        if(Number(request.headers.get('Content-Length'))!==212267)return failure(400,'Unexpected file size.');
        const bytes=await request.arrayBuffer();
        const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
        if(digest!=='101828a8bbe6b74636382080c1285651d665c9590e0284997bfafea263b1c5b8')return failure(400,'Invalid catalog.');
        if(await kv.get(key)===null)await kv.put(key,bytes);
        return new Response(null,{status:204,headers:security});
      }
      if(!['GET','HEAD'].includes(request.method))return failure(405,'Method not allowed.');
      const body=await kv.get(key);
      if(body===null)return failure(404,'Not initialized.');
      return new Response(request.method==='HEAD'?null:body,{headers:{...security,'Content-Type':'application/json; charset=utf-8','Vary':'Cookie'}});
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') return failure(405, 'Method not allowed.');
    if (path === '/access/home') {
      if (await authorized(request,env,'admin') || await authorized(request,env,'studio')) return redirect('/studio/#/home');
      return redirect('/');
    }
    if (path === '/access/admin') {
      if (!await authorized(request, env, 'admin')) return redirect('/');
      return adminMenu(request);
    }
    if (path === '/' || path === '/entry' || path === '/entry/' || path === '/entry/index.html') {
      const entry = new URL(request.url);
      entry.pathname = '/';
      const gate=await asset(new Request(entry, request), env, '/', true);
      if(path!=='/' || request.method!=='GET' || url.searchParams.has('next')) return gate;
      const admin=await authorized(request,env,'admin');
      const studio=admin || await authorized(request,env,'studio');
      const npl=admin || await authorized(request,env,'npl');
      if(!studio&&!npl)return gate;
      const links=[...(admin?[['/access/admin','Quản trị']]:[]),...(studio?[['/studio/#/home','Jade Studio']]:[]),...(npl?[['/npl/','NPL Classroom'],['/npl/review/','Pre-Starters'],['/npl/starters/','Starters']]:[])];
      const nav='<nav style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:0 0 20px">'+links.map(([href,title])=>'<a style="background:#e2f1ff;color:#193e84;padding:12px;border-radius:15px;font-weight:700" href="'+href+'">'+title+'</a>').join('')+'</nav>';
      return new Response((await gate.text()).replace('<h1>',nav+'<h1>'),{headers:{...security,'Content-Type':'text/html; charset=utf-8','Vary':'Cookie'}});

    }
    if (path === '/entry/gate.css' || path === '/entry/gate.js') return asset(request, env, path, false);
    if (path.startsWith('/entry/') || path.startsWith('/access/')) return failure(404, 'Not found.');
    // This exact learning page is public; all other scopes remain gated.
    if (path === '/flashcards/grade-10' || path === '/flashcards/grade-10/index.html') return redirect('/flashcards/grade-10/' + url.search);
    if (path === '/flashcards/grade-10/') return asset(request, env, path, false);
    const scope = pathScope(path);
    if (!await authorized(request, env, 'admin') && !await authorized(request, env, scope)) {
      if (request.headers.get('Sec-Fetch-Dest') === 'document' || request.headers.get('Accept')?.includes('text/html')) {
        return redirect('/?next=' + encodeURIComponent(url.pathname + url.search));
      }
      return failure(403, 'Access code required.');
    }
    const sectionPath = { '/teacher-resources':'/teacher-resources/', '/npl':'/npl/', '/npl/starters':'/npl/starters/', '/npl/review':'/npl/review/', '/toeic/vqa':'/toeic/vqa/', '/communication':'/communication/', '/studio':'/studio/' }[path];
    if (sectionPath) return redirect(sectionPath + url.search);
    const target = path === '/toeic/vqa/shared.css' ? '/styles.css'
      : path === '/studio/index.html' || path === '/studio/' || path === '/index.html'
      ? '/jade-studio.html'
      : path.startsWith('/studio/') ? path.slice('/studio'.length) : path;
    if (scope === 'studio' && pathScope(target) !== 'studio') return failure(404, 'Not found.');
    return asset(request, env, target, true);
  }
};
