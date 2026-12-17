const API_BASE = 'https://scholaraudio-saas.vercel.app';

document.addEventListener('DOMContentLoaded', async () => {
  const input = document.getElementById('query');
  const btn = document.getElementById('save-btn');
  const status = document.getElementById('status');

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab && tab.url) {
    input.value = tab.url;
    try {
      const [{ result }] = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          const doiMeta = document.querySelector('meta[name="citation_doi"], meta[name="dc.identifier"], meta[name="DC.Identifier"]');
          const pdfMeta = document.querySelector('meta[name="citation_pdf_url"]');
          return {
            doi: doiMeta ? doiMeta.content : null,
            pdf: pdfMeta ? pdfMeta.content : null,
            title: document.title
          };
        }
      });
      if (result?.pdf) input.value = result.pdf;
      else if (result?.doi) input.value = result.doi;
    } catch (_) {}
  }

  btn.addEventListener('click', async () => {
    const query = input.value.trim();
    if (!query) return;
    btn.disabled = true;
    btn.textContent = 'Saving...';
    status.textContent = 'Resolving PDF & metadata...';
    try {
      const res = await fetch(`${API_BASE}/api/papers/fetch-pdf`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, auto_process: false })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Failed to save paper');
      status.textContent = 'Saved: ' + (data.paper?.title || 'Paper added to ProfFeb!');
    } catch (err) {
      status.textContent = 'Error: ' + err.message;
    } finally {
      btn.disabled = false;
      btn.textContent = 'Save & Download to ProfFeb';
    }
  });
});
