// File Server Script - Upload, Delete, Preview

function getToastHost() {
  let host = document.querySelector('.toast-host');
  if (!host) {
    host = document.createElement('div');
    host.className = 'toast-host';
    document.body.appendChild(host);
  }
  return host;
}

function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  getToastHost().appendChild(toast);
  setTimeout(() => toast.remove(), 2800);
}

document.getElementById('uploadForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const files = document.getElementById('fileInput').files;

  if (!files || files.length === 0) {
    showToast('Select at least one file to upload.', 'error');
    return;
  }

  const submitBtn = e.target.querySelector('button[type="submit"]');
  const originalLabel = submitBtn ? submitBtn.textContent : '';
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Uploading...';
  }

  const urlParams = new URLSearchParams(window.location.search);
  const dir = urlParams.get('dir') || '.';

  let failed = 0;
  for (const file of files) {
    try {
      const response = await fetch(`/upload?dir=${encodeURIComponent(dir)}`, {
        method: 'POST',
        headers: {
          'X-Filename': file.name
        },
        body: file
      });

      if (!response.ok) {
        failed += 1;
      }
    } catch (err) {
      failed += 1;
    }
  }

  if (submitBtn) {
    submitBtn.disabled = false;
    submitBtn.textContent = originalLabel;
  }

  if (failed > 0) {
    showToast(`Uploaded ${files.length - failed}/${files.length}. ${failed} failed.`, 'error');
    return;
  }

  showToast(`Uploaded ${files.length} file(s) successfully.`, 'success');
  setTimeout(() => location.reload(), 450);
});

async function deleteItem(itemPath, isFolder) {
  const targetLabel = isFolder ? 'folder' : 'file';
  if (!confirm(`Delete this ${targetLabel}? This action cannot be undone.`)) {
    return;
  }

  try {
    const response = await fetch('/delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `path=${encodeURIComponent(itemPath)}`
    });

    const result = await response.json();

    if (result.success) {
      showToast(`${targetLabel[0].toUpperCase() + targetLabel.slice(1)} removed.`, 'success');
      setTimeout(() => location.reload(), 320);
      return;
    }

    showToast(`Delete failed: ${result.error}`, 'error');
  } catch (err) {
    showToast(`Delete failed: ${err.message}`, 'error');
  }
}

window.deleteItem = deleteItem;
