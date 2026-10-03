const codeInput = document.querySelector('#codeInput');
const lineNumbers = document.querySelector('#lineNumbers');
const charCount = document.querySelector('#charCount');
const explainButton = document.querySelector('#explainButton');
const buttonLabel = document.querySelector('#buttonLabel');
const resultContent = document.querySelector('#resultContent');
const copyButton = document.querySelector('#copyButton');
let selectedMode = 'overview';
let latestExplanation = '';

const examples = {
  python: { language: 'Python', code: 'def fibonacci(n):\n    """Return the first n Fibonacci numbers."""\n    sequence = [0, 1]\n\n    while len(sequence) < n:\n        next_number = sequence[-1] + sequence[-2]\n        sequence.append(next_number)\n\n    return sequence[:n]\n\nprint(fibonacci(8))' },
  javascript: { language: 'JavaScript', code: 'const products = [\n  { name: "Notebook", price: 8, inStock: true },\n  { name: "Pen", price: 2, inStock: false },\n  { name: "Backpack", price: 32, inStock: true },\n];\n\nconst affordableItems = products\n  .filter((product) => product.inStock)\n  .filter((product) => product.price < 20)\n  .map((product) => product.name);\n\nconsole.log(affordableItems);' },
  sql: { language: 'SQL', code: 'SELECT\n  customers.name,\n  COUNT(orders.id) AS order_count,\n  SUM(orders.total) AS lifetime_value\nFROM customers\nLEFT JOIN orders\n  ON customers.id = orders.customer_id\nWHERE customers.created_at >= DATE \'2024-01-01\'\nGROUP BY customers.id, customers.name\nORDER BY lifetime_value DESC;' }
};

function syncEditor() {
  const lines = Math.max(1, codeInput.value.split('\n').length);
  lineNumbers.textContent = Array.from({ length: lines }, (_, i) => i + 1).join('\n');
  charCount.textContent = `${codeInput.value.length.toLocaleString()} character${codeInput.value.length === 1 ? '' : 's'}`;
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

function renderMarkdown(text) {
  const escaped = escapeHtml(text);
  const blocks = escaped.split(/```([\w+#.-]*)\n?([\s\S]*?)```/g);
  let html = '';
  for (let i = 0; i < blocks.length; i++) {
    if (i % 3 === 2) { html += `<pre><code>${blocks[i].replace(/^\n|\n$/g, '')}</code></pre>`; continue; }
    if (i % 3 === 1) continue;
    let part = blocks[i].replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/^### (.+)$/gm, '<h3>$1</h3>').replace(/^## (.+)$/gm, '<h2>$1</h2>').replace(/^> (.+)$/gm, '<blockquote>$1</blockquote>');
    part = part.split(/\n{2,}/).map(chunk => {
      if (/^<(h2|h3|blockquote)/.test(chunk)) return chunk.replace(/\n/g, '');
      const lines = chunk.split('\n');
      if (lines.every(line => /^\s*[-*] /.test(line))) return `<ul>${lines.map(line => `<li>${line.replace(/^\s*[-*] /, '')}</li>`).join('')}</ul>`;
      if (lines.every(line => /^\s*\d+[.)] /.test(line))) return `<ol>${lines.map(line => `<li>${line.replace(/^\s*\d+[.)] /, '')}</li>`).join('')}</ol>`;
      return `<p>${chunk.replace(/\n/g, '<br>')}</p>`;
    }).join('');
    html += part;
  }
  return html;
}

codeInput.addEventListener('input', syncEditor);
codeInput.addEventListener('scroll', () => { lineNumbers.scrollTop = codeInput.scrollTop; });
document.querySelector('#clearButton').addEventListener('click', () => { codeInput.value = ''; syncEditor(); codeInput.focus(); });
document.querySelectorAll('.mode-chip').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.mode-chip').forEach(item => item.classList.remove('active'));
  button.classList.add('active'); selectedMode = button.dataset.mode;
}));
document.querySelectorAll('.example-chip').forEach(button => button.addEventListener('click', () => {
  const example = examples[button.dataset.example];
  codeInput.value = example.code;
  document.querySelector('#language').value = example.language;
  syncEditor(); codeInput.focus();
}));

explainButton.addEventListener('click', async () => {
  if (!codeInput.value.trim()) {
    resultContent.innerHTML = '<div class="error-box"><strong>Add some code to get started.</strong>Paste a snippet above or load one of the examples.</div>';
    codeInput.focus(); return;
  }
  explainButton.disabled = true;
  buttonLabel.textContent = 'Thinking...';
  explainButton.querySelector('.button-icon').innerHTML = '<span class="spinner"></span>';
  resultContent.innerHTML = '<div class="empty-state"><div class="spinner"></div><div><strong>Reading through your code...</strong><span>Gemini is putting together your explanation.</span></div></div>';
  copyButton.classList.add('hidden');
  try {
    const response = await fetch('/api/explain', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: codeInput.value, language: document.querySelector('#language').value, mode: selectedMode })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
    latestExplanation = data.explanation;
    resultContent.innerHTML = `<article class="markdown">${renderMarkdown(data.explanation)}</article>`;
    copyButton.classList.remove('hidden');
  } catch (error) {
    resultContent.innerHTML = `<div class="error-box"><strong>Could not explain that code.</strong>${escapeHtml(error.message)}</div>`;
  } finally {
    explainButton.disabled = false;
    buttonLabel.textContent = 'Explain this code';
    explainButton.querySelector('.button-icon').textContent = '✦';
  }
});

copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(latestExplanation);
    copyButton.innerHTML = 'Copied <span>✓</span>';
    setTimeout(() => { copyButton.innerHTML = 'Copy <span>▢</span>'; }, 1400);
  } catch { copyButton.textContent = 'Clipboard unavailable'; }
});

syncEditor();
