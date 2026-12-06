import { execFileSync } from 'node:child_process';

const EXCLUDED_PATHS = [
  ':(exclude)index.html',
  ':(exclude)package-lock.json',
  ':(exclude)_headers'
];
const MAX_DIFF_CHARS = 8000;

function runGit(cwd, args) {
  return execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    maxBuffer: 10 * 1024 * 1024
  });
}

function readGitDiff(cwd) {
  const status = runGit(cwd, ['status', '--short']).trim();
  const stagedStat = runGit(cwd, ['diff', '--cached', '--stat']).trim();
  const hasStaged = stagedStat.length > 0;
  const scopeArgs = hasStaged ? ['diff', '--cached'] : ['diff'];
  const stat = hasStaged ? stagedStat : runGit(cwd, ['diff', '--stat']).trim();
  const rawDiff = runGit(cwd, [...scopeArgs, '--unified=2', '--', ...EXCLUDED_PATHS]).trim();
  const truncated = rawDiff.length > MAX_DIFF_CHARS;
  const diff = truncated ? `${rawDiff.slice(0, MAX_DIFF_CHARS)}\n\n... (diff truncated)` : rawDiff;

  return {
    status,
    stat,
    diff,
    hasStaged,
    scope: hasStaged ? 'staged' : 'unstaged',
    truncated
  };
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 64 * 1024) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function renderHelperHtml() {
  return `<!doctype html>
<html lang="zh-Hant-TW">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Chrome AI Commit 助手 (Dev Only)</title>
  <style>
    :root {
      color-scheme: light dark;
      --bg: #f6f8fa;
      --card: #ffffff;
      --text: #1f2328;
      --muted: #656d76;
      --border: #d0d7de;
      --accent: #0969da;
      --ok: #1a7f37;
      --warn: #9a6700;
      --err: #cf222e;
      --code-bg: #f0f3f6;
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #0d1117;
        --card: #161b22;
        --text: #e6edf3;
        --muted: #8b949e;
        --border: #30363d;
        --accent: #2f81f7;
        --ok: #3fb950;
        --warn: #d29922;
        --err: #f85149;
        --code-bg: #0d1117;
      }
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 1.5rem 1rem 2.5rem;
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans TC", sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.6;
    }
    .wrap { max-width: 900px; margin: 0 auto; display: grid; gap: 1rem; }
    .card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 1.1rem 1.25rem;
    }
    .row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.6rem; }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }
    h1 { margin: 0; font-size: 1.25rem; }
    h2 { margin: 0 0 0.5rem; font-size: 1rem; }
    .badge {
      display: inline-block;
      padding: 0.15rem 0.55rem;
      border-radius: 999px;
      font-size: 0.8rem;
      border: 1px solid var(--border);
      color: var(--muted);
    }
    .badge.ok { color: var(--ok); border-color: var(--ok); }
    .badge.warn { color: var(--warn); border-color: var(--warn); }
    .badge.err { color: var(--err); border-color: var(--err); }
    select, button, textarea {
      font: inherit;
      border-radius: 6px;
      border: 1px solid var(--border);
      background: var(--card);
      color: var(--text);
    }
    select, button { padding: 0.4rem 0.75rem; cursor: pointer; }
    button.primary { background: var(--accent); border-color: var(--accent); color: #fff; }
    button.danger { background: var(--ok); border-color: var(--ok); color: #fff; }
    button:disabled { opacity: 0.5; cursor: not-allowed; }
    textarea {
      width: 100%;
      min-height: 120px;
      padding: 0.7rem;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 0.92rem;
      resize: vertical;
    }
    pre {
      margin: 0.4rem 0 0;
      padding: 0.75rem;
      border-radius: 6px;
      background: var(--code-bg);
      border: 1px solid var(--border);
      overflow: auto;
      max-height: 280px;
      font-size: 0.82rem;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .hint { font-size: 0.86rem; color: var(--muted); margin: 0.35rem 0 0; }
    .log { font-size: 0.88rem; margin-top: 0.5rem; white-space: pre-wrap; }
    .log.ok { color: var(--ok); }
    .log.err { color: var(--err); }
  </style>
</head>
<body>
  <main class="wrap">
    <section class="card">
      <div class="row">
        <h1>Chrome 內建 AI Commit 助手</h1>
        <span id="ai-status" class="badge">檢查 Chrome AI 中…</span>
      </div>
      <p id="ai-hint" class="hint">僅限 <code>vite dev</code> 本機開發使用，不會打包進正式版。</p>
    </section>

    <section class="card">
      <div class="row">
        <h2>Commit Message</h2>
        <div class="controls">
          <select id="lang">
            <option value="en" selected>English</option>
            <option value="zh">繁體中文</option>
          </select>
          <select id="style">
            <option value="oneline" selected>精簡單行</option>
            <option value="conventional">Conventional Commits</option>
          </select>
          <button id="btn-gen" class="primary" type="button">產生 Commit Message</button>
          <button id="btn-copy" type="button">複製</button>
          <button id="btn-commit" class="danger" type="button">執行 git commit</button>
        </div>
      </div>
      <textarea id="msg" placeholder="點選「產生 Commit Message」由 Chrome 內建 AI 生成，可手動微調後再複製或直接 commit…"></textarea>
      <div id="action-log" class="log"></div>
    </section>

    <section class="card">
      <div class="row">
        <h2>Git 變更內容 <span id="diff-scope" class="badge">載入中…</span></h2>
        <button id="btn-refresh" type="button">重新整理 Diff</button>
      </div>
      <p id="diff-note" class="hint"></p>
      <pre id="diff-preview">載入中…</pre>
    </section>
  </main>

  <script>
    const aiStatusEl = document.getElementById('ai-status');
    const aiHintEl = document.getElementById('ai-hint');
    const diffScopeEl = document.getElementById('diff-scope');
    const diffNoteEl = document.getElementById('diff-note');
    const diffPreviewEl = document.getElementById('diff-preview');
    const msgEl = document.getElementById('msg');
    const langEl = document.getElementById('lang');
    const styleEl = document.getElementById('style');
    const btnGen = document.getElementById('btn-gen');
    const btnCopy = document.getElementById('btn-copy');
    const btnCommit = document.getElementById('btn-commit');
    const btnRefresh = document.getElementById('btn-refresh');
    const actionLogEl = document.getElementById('action-log');

    let latestGit = null;
    let aiMode = null;

    function setLog(text, type) {
      actionLogEl.textContent = text || '';
      actionLogEl.className = 'log' + (type ? ' ' + type : '');
    }

    async function detectChromeAi() {
      try {
        if ('LanguageModel' in globalThis && typeof LanguageModel.availability === 'function') {
          const state = await LanguageModel.availability();
          if (state === 'available' || state === 'downloadable' || state === 'downloading') {
            aiMode = 'LanguageModel';
            aiStatusEl.textContent = 'Chrome AI: ' + state;
            aiStatusEl.className = 'badge ' + (state === 'available' ? 'ok' : 'warn');
            return;
          }
        }
        if (globalThis.ai?.languageModel?.capabilities) {
          const cap = await globalThis.ai.languageModel.capabilities();
          if (cap?.available && cap.available !== 'no') {
            aiMode = 'window.ai';
            aiStatusEl.textContent = 'Chrome AI (legacy): ' + cap.available;
            aiStatusEl.className = 'badge ' + (cap.available === 'readily' ? 'ok' : 'warn');
            return;
          }
        }
      } catch (err) {
        aiHintEl.textContent = '偵測 Chrome AI 時發生錯誤：' + err.message;
      }
      aiMode = null;
      aiStatusEl.textContent = 'Chrome AI 不可用';
      aiStatusEl.className = 'badge err';
      aiHintEl.innerHTML = '請使用最新版 Chrome，並確認 <code>chrome://flags/#prompt-api-for-gemini-nano</code> 與 <code>chrome://on-device-internals</code> 模型已就緒。';
      btnGen.disabled = true;
    }

    async function loadDiff() {
      setLog('');
      const res = await fetch('/__commit/diff');
      const data = await res.json();
      latestGit = data;
      diffScopeEl.textContent = data.hasStaged ? 'Staged（已暫存）' : 'Unstaged（尚未 git add）';
      diffScopeEl.className = 'badge ' + (data.hasStaged ? 'ok' : 'warn');
      btnCommit.disabled = !data.hasStaged;
      diffNoteEl.textContent = data.hasStaged
        ? '已自動排除 index.html、package-lock.json、_headers 以節省 token。' + (data.truncated ? '（diff 已截斷至 8000 字元）' : '')
        : '目前沒有 staged 變更，以下顯示 unstaged diff 供參考；若要直接執行 git commit 請先 git add。';
      diffPreviewEl.textContent = [data.stat, data.diff].filter(Boolean).join('\\n\\n') || '（目前沒有任何變更）';
    }

    async function generateMessage() {
      if (!aiMode) return;
      if (!latestGit || (!latestGit.stat && !latestGit.diff)) {
        setLog('目前沒有可供分析的變更內容。', 'err');
        return;
      }

      btnGen.disabled = true;
      setLog('正在透過 Chrome 內建 AI 生成…');

      const isEn = langEl.value === 'en';
      const styleText = styleEl.value === 'conventional'
        ? 'Use Conventional Commits format (e.g. feat:, fix:, refactor:, docs:, chore:). Keep subject line under 72 chars.'
        : 'Output a single concise commit subject line under 72 chars.';
      const diffInput = 'Git diff stat:\\n' + (latestGit.stat || '(none)') + '\\n\\nGit diff:\\n' + (latestGit.diff || '(none)');

      async function createSession(systemPrompt) {
        if (aiMode === 'LanguageModel') {
          return LanguageModel.create({
            initialPrompts: [{ role: 'system', content: systemPrompt }],
            monitor(m) {
              m.addEventListener('downloadprogress', (e) => {
                const pct = Math.round((e.loaded || 0) * 100);
                aiStatusEl.textContent = '模型下載中 ' + pct + '%';
              });
            }
          });
        }
        return globalThis.ai.languageModel.create({ systemPrompt });
      }

      async function runPrompt(session, promptText, onProgress) {
        if (typeof session.promptStreaming === 'function') {
          const stream = session.promptStreaming(promptText);
          let acc = '';
          for await (const chunk of stream) {
            acc = chunk.startsWith(acc) ? chunk : acc + chunk;
            if (onProgress) onProgress(acc.trim());
          }
          return acc.trim();
        }
        const result = String((await session.prompt(promptText)) || '').trim();
        if (onProgress) onProgress(result);
        return result;
      }

      function stripFences(text) {
        return text.replace(/^\`\`\`[a-z]*\\n?/i, '').replace(/\\n?\`\`\`$/i, '').trim();
      }

      let session1 = null;
      let session2 = null;
      try {
        if (isEn) {
          const enSystem = [
            'You are a git commit message generator.',
            'Return ONLY one single English commit subject line without quotes, markdown, or extra lines.',
            styleText
          ].join(' ');
          session1 = await createSession(enSystem);
          msgEl.value = '';
          const rawSubject = await runPrompt(session1, diffInput, (partial) => {
            msgEl.value = stripFences(partial).split('\\n')[0].trim();
          });
          const subject = stripFences(rawSubject).split('\\n')[0].trim();
          msgEl.value = subject;

          setLog('正在生成繁體中文註解說明…');
          const zhSystem = [
            '你是 Git 變更摘要助手。',
            '請嚴格使用「台灣繁體中文（正體中文）」簡短說明這次的程式碼變更（1 到 3 行）。',
            '禁止使用英文句子，禁止使用簡體中文，不要加 Markdown 程式碼區塊。',
            '每一行都必須以 "# " 開頭。',
            '輸出範例：',
            '# 新增首次進入頁面的操作導覽功能',
            '# 調整 Vite 建置輸出目錄以消除警告'
          ].join('\\n');
          const zhUser = '請根據以下 Git 變更，用台灣繁體中文輸出 1~3 行以 "# " 開頭的說明：\\n\\n' + diffInput;
          session2 = await createSession(zhSystem);
          const rawZh = await runPrompt(session2, zhUser, (partial) => {
            const cleaned = stripFences(partial);
            msgEl.value = subject + '\\n\\n' + cleaned;
          });
          const zhLines = stripFences(rawZh)
            .split('\\n')
            .map((line) => line.trim())
            .filter(Boolean)
            .map((line) => (line.startsWith('#') ? line : '# ' + line.replace(/^[-*•]\\s*/, '')));
          msgEl.value = zhLines.length ? subject + '\\n\\n' + zhLines.join('\\n') : subject;
        } else {
          const zhOnlySystem = [
            '你是 Git commit message 產生器。',
            '請嚴格使用「台灣繁體中文（正體中文）」撰寫，禁止使用簡體中文，不要加 Markdown 程式碼區塊或引號。',
            styleEl.value === 'conventional'
              ? '請使用 Conventional Commits 格式（如 feat:、fix:、refactor:、docs:、chore:），標題控制在 50 字內。'
              : '請只輸出一行簡潔的繁體中文 commit 標題。'
          ].join('\\n');
          session1 = await createSession(zhOnlySystem);
          msgEl.value = '';
          const result = await runPrompt(session1, diffInput, (partial) => {
            msgEl.value = stripFences(partial);
          });
          msgEl.value = stripFences(result);
        }
        setLog('已生成 Commit Message，可微調後複製或直接 commit。', 'ok');
      } catch (err) {
        setLog('生成失敗：' + err.message, 'err');
      } finally {
        session1?.destroy?.();
        session2?.destroy?.();
        btnGen.disabled = false;
      }
    }

    btnRefresh.addEventListener('click', loadDiff);
    btnGen.addEventListener('click', generateMessage);
    btnCopy.addEventListener('click', async () => {
      if (!msgEl.value.trim()) return;
      await navigator.clipboard.writeText(msgEl.value.trim());
      setLog('已複製到剪貼簿。', 'ok');
    });
    btnCommit.addEventListener('click', async () => {
      const message = msgEl.value.trim();
      if (!message) {
        setLog('請先輸入或產生 Commit Message。', 'err');
        return;
      }
      btnCommit.disabled = true;
      setLog('正在執行 git commit…');
      try {
        const res = await fetch('/__commit/run', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'git commit 失敗');
        setLog(data.output || 'Commit 成功！', 'ok');
        msgEl.value = '';
        await loadDiff();
      } catch (err) {
        setLog('Commit 失敗：' + err.message, 'err');
        btnCommit.disabled = !latestGit?.hasStaged;
      }
    });

    detectChromeAi();
    loadDiff();
  </script>
</body>
</html>`;
}

export function chromeAiCommitPlugin(rootDir) {
  return {
    name: 'chrome-ai-commit-helper',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const urlPath = (req.url || '').split('?')[0];

        if (req.method === 'GET' && urlPath === '/__commit') {
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(renderHelperHtml());
          return;
        }

        if (req.method === 'GET' && urlPath === '/__commit/diff') {
          try {
            const payload = readGitDiff(rootDir);
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify(payload));
          } catch (err) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ error: err.message }));
          }
          return;
        }

        if (req.method === 'POST' && urlPath === '/__commit/run') {
          try {
            const body = await readJsonBody(req);
            const message = String(body.message || '').trim();
            if (!message) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify({ error: 'Commit message cannot be empty' }));
              return;
            }
            const output = runGit(rootDir, ['commit', '-m', message]);
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ ok: true, output: output.trim() }));
          } catch (err) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ error: err.stderr?.toString() || err.message }));
          }
          return;
        }

        next();
      });
    }
  };
}
