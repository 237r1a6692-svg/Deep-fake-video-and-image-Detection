// Drag-and-drop, preview, and AJAX upload
(function(){
  const fileElem = document.getElementById('fileElem');
  const fileSelectBtn = document.getElementById('fileSelectBtn');
  const dropArea = document.getElementById('drop-area');
  const previewContainer = document.getElementById('previewContainer');
  const submitBtn = document.getElementById('submitBtn');
  const resultCard = document.getElementById('resultCard');

  let currentFile = null;

  fileSelectBtn.addEventListener('click', ()=> fileElem.click());

  ;['dragenter','dragover'].forEach(evt => {
    dropArea.addEventListener(evt, (e)=>{ e.preventDefault(); e.stopPropagation(); dropArea.classList.add('dragover'); });
  });
  ;['dragleave','drop'].forEach(evt => {
    dropArea.addEventListener(evt, (e)=>{ e.preventDefault(); e.stopPropagation(); dropArea.classList.remove('dragover'); });
  });

  dropArea.addEventListener('drop', (e)=>{
    const dt = e.dataTransfer;
    if(!dt) return;
    const files = dt.files;
    if(files && files[0]) handleFile(files[0]);
  });

  fileElem.addEventListener('change', (e)=>{
    if(e.target.files && e.target.files[0]) handleFile(e.target.files[0]);
  });

  function handleFile(file){
    if(!file.type.startsWith('image/')){ alert('Please upload an image file'); return; }
    currentFile = file;
    previewContainer.innerHTML = '';
    const img = document.createElement('img');
    img.className = 'preview-img';
    img.alt = 'preview';
    img.src = URL.createObjectURL(file);
    previewContainer.appendChild(img);
  }

  submitBtn.addEventListener('click', ()=>{
    if(!currentFile){ alert('Please choose an image first'); return; }
    uploadFile(currentFile);
  });

  function uploadFile(file){
    const fd = new FormData();
    fd.append('image', file, file.name);
    // show loading state
    submitBtn.disabled = true; submitBtn.textContent = 'Analyzing...';
    const loader = document.getElementById('loaderOverlay');
    if(loader) loader.setAttribute('aria-hidden','false');
    fetch('/api/predict', { method: 'POST', body: fd })
      .then(res => res.json())
      .then(data => {
        renderResult(data);
      })
      .catch(err => {
        console.error(err);
        alert('Upload failed');
      })
      .finally(()=>{ if(loader) loader.setAttribute('aria-hidden','true'); submitBtn.disabled = false; submitBtn.textContent = 'Upload & Classify'; });
  }

  function renderResult(data){
    // build small result UI
    const html = [];
    if(data.error){ html.push(`<div class="alert alert-warning">${data.error}</div>`); }
    else {
      const label = (data.label||'unknown').toUpperCase();
      const score = (typeof data.score === 'number') ? data.score : 0;
      const scorePct = (score*100).toFixed(1);
      const model = data.model || 'unknown';
      const badgeClass = (data.label==='fake') ? 'fake-badge' : 'real-badge';
      html.push(`<div class="d-flex align-items-center gap-3"><div class="flex-shrink-0"><span class="result-badge ${badgeClass}">${data.label==='fake'?'⚠️':'✅'}</span></div><div class="flex-grow-1"><div class="d-flex justify-content-between"><div><h5 class="mb-0">${label}</h5><div class="text-muted small">Model: <strong>${model}</strong></div></div><div class="text-end"><div class="small text-muted">Confidence</div><div class="fw-bold">${scorePct}%</div></div></div><div class="progress mt-2" style="height:10px"><div id="confidenceBarLive" class="progress-bar" role="progressbar" style="width:0%"></div></div></div><div class="mt-3 text-end"><img src="${URL.createObjectURL(currentFile)}" class="img-fluid rounded preview-img"/></div>`);
      // animate bar after insert
    }
    resultCard.innerHTML = html.join('');
    const bar = document.getElementById('confidenceBarLive');
    if(bar){ setTimeout(()=>{ bar.style.width = ((data.score||0)*100) + '%'; }, 60); }
  }

})();
