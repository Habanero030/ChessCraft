// File helpers shared by the analysis/database workspace.
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export function downloadPgn(text, filename = 'game.pgn') {
  const blob = new Blob([text], { type: 'application/x-chess-pgn' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Prefer a real Save dialog where the browser supports it; otherwise fall
// back to a normal download so the feature still works everywhere.
export async function savePgnFile(text, filename = 'game.pgn') {
  if (typeof window.showSaveFilePicker === 'function') {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: filename,
        types: [{
          description: 'Portable Game Notation',
          accept: { 'application/x-chess-pgn': ['.pgn'], 'text/plain': ['.pgn'] },
        }],
      });
      const writable = await handle.createWritable();
      await writable.write(text);
      await writable.close();
      return { saved: true, name: handle.name, handle };
    } catch (error) {
      if (error && error.name === 'AbortError') return { saved: false, cancelled: true };
      // Some browsers expose the API but deny it in insecure contexts.
    }
  }
  downloadPgn(text, filename);
  return { saved: true, name: filename, downloaded: true };
}

export function readFileText(file) {
  return new Promise((resolve, reject) => {
    if (!file) { reject(new Error('No file chosen.')); return; }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read that file.'));
    reader.readAsText(file);
  });
}

export function filesFromInput(input) {
  return input && input.files ? Array.from(input.files) : [];
}

export function fileExtension(file) {
  const name = String(file?.name || '');
  const at = name.lastIndexOf('.');
  return at >= 0 ? name.slice(at + 1).toLowerCase() : '';
}

export function isPgnFile(file) {
  return fileExtension(file) === 'pgn';
}

export function baseName(file) {
  return String(file?.name || '').replace(/\.[^.]+$/, '') || 'database';
}
