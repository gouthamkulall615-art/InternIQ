import * as pdfjsLib from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import mammoth from 'mammoth';

// Configure PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

function getPageLines(items) {
  const positioned = items
    .filter((item) => typeof item.str === 'string' && item.str.trim())
    .map((item, index) => ({
      text: item.str,
      x: item.transform?.[4] ?? index,
      y: item.transform?.[5] ?? 0,
      index,
    }))
    .sort((a, b) => b.y - a.y || a.x - b.x);

  const lines = [];
  for (const item of positioned) {
    let line = lines.find((candidate) => Math.abs(candidate.y - item.y) <= 2);
    if (!line) {
      line = { y: item.y, items: [] };
      lines.push(line);
    }
    line.items.push(item);
  }

  return lines
    .sort((a, b) => b.y - a.y)
    .map((line) => line.items.sort((a, b) => a.x - b.x || a.index - b.index).map((item) => item.text).join(' ').trim())
    .filter(Boolean);
}

function throwIfAborted(signal) {
  if (!signal?.aborted) return;
  const error = new Error('Analysis cancelled.');
  error.name = 'AbortError';
  throw error;
}

/** Extract readable text and HTTP(S) annotations from a PDF. */
export async function extractPdfContent(file, { signal } = {}) {
  const arrayBuffer = await file.arrayBuffer();
  throwIfAborted(signal);
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const destroyLoadingTask = () => { void loadingTask.destroy().catch(() => {}); };
  signal?.addEventListener('abort', destroyLoadingTask, { once: true });

  try {
    const pdf = await loadingTask.promise;

    const pageTexts = [];
    const links = new Set();
    for (let i = 1; i <= pdf.numPages; i++) {
      throwIfAborted(signal);
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      pageTexts.push(getPageLines(content.items).join('\n'));

      const annotations = await page.getAnnotations({ intent: 'display' });
      for (const annotation of annotations) {
        const url = annotation.url || annotation.unsafeUrl;
        if (typeof url === 'string' && /^(https?:\/\/|mailto:)/i.test(url)) links.add(url);
      }
    }

    return { text: pageTexts.join('\n\n'), links: [...links] };
  } catch (error) {
    if (signal?.aborted) throwIfAborted(signal);
    throw error;
  } finally {
    signal?.removeEventListener('abort', destroyLoadingTask);
  }
}

export async function extractTextFromPdf(file, options) {
  return (await extractPdfContent(file, options)).text;
}

/**
 * Extract plain text from a DOCX file.
 */
export async function extractTextFromDocx(file, { signal } = {}) {
  throwIfAborted(signal);
  const arrayBuffer = await file.arrayBuffer();
  throwIfAborted(signal);
  const result = await mammoth.extractRawText({ arrayBuffer });
  throwIfAborted(signal);
  return result.value;
}

/** Extract analyzer input from either supported resume format. */
export async function extractResumeContent(file, options) {
  const name = file.name.toLowerCase();
  if (name.endsWith('.pdf')) return extractPdfContent(file, options);
  if (name.endsWith('.docx')) return { text: await extractTextFromDocx(file, options), links: [] };
  throw new Error(`Unsupported file type: "${name.split('.').pop()}". Please upload a PDF or DOCX file.`);
}

/**
 * Dispatch to the correct parser based on file extension.
 * Throws on unsupported types.
 */
export async function extractResumeText(file, options) {
  return (await extractResumeContent(file, options)).text;
}
