/* ============================================
   Contact Form Validation + Formspree
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ---- File Upload Handler ---- */
  const MAX_FILES = 5;
  const MAX_SIZE = 10 * 1024 * 1024; // 10 MB
  const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/heic', 'image/heif', 'image/webp', 'application/pdf'];
  let uploadedFiles = [];

  const fileInput = document.getElementById('projectImages');
  const dropzone = document.getElementById('dropzone');
  const previewContainer = document.getElementById('filePreview');

  if (dropzone && fileInput) {
    // Click to browse
    dropzone.addEventListener('click', () => fileInput.click());

    // Drag events
    ['dragenter', 'dragover'].forEach(evt => {
      dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.add('file-upload__dropzone--active');
      });
    });

    ['dragleave', 'drop'].forEach(evt => {
      dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.remove('file-upload__dropzone--active');
      });
    });

    dropzone.addEventListener('drop', (e) => {
      const files = Array.from(e.dataTransfer.files);
      handleFiles(files);
    });

    // File input change
    fileInput.addEventListener('change', () => {
      const files = Array.from(fileInput.files);
      handleFiles(files);
      fileInput.value = ''; // reset so same file can be re-added
    });
  }

  function handleFiles(files) {
    clearFileError();

    for (const file of files) {
      if (uploadedFiles.length >= MAX_FILES) {
        showFileError('Maximum ' + MAX_FILES + ' files allowed.');
        break;
      }
      if (!ALLOWED_TYPES.includes(file.type)) {
        showFileError(file.name + ' is not a supported file type.');
        continue;
      }
      if (file.size > MAX_SIZE) {
        showFileError(file.name + ' exceeds the 10 MB limit.');
        continue;
      }
      uploadedFiles.push(file);
      renderPreview(file, uploadedFiles.length - 1);
    }
  }

  function renderPreview(file, index) {
    if (!previewContainer) return;
    const item = document.createElement('div');
    item.classList.add('file-preview-item');
    item.dataset.index = index;

    if (file.type === 'application/pdf') {
      item.innerHTML = '<div class="file-preview-item__pdf">' + file.name + '</div>';
    } else {
      const img = document.createElement('img');
      img.alt = file.name;
      const reader = new FileReader();
      reader.onload = (e) => { img.src = e.target.result; };
      reader.readAsDataURL(file);
      item.appendChild(img);
    }

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.classList.add('file-preview-item__remove');
    removeBtn.innerHTML = '&times;';
    removeBtn.setAttribute('aria-label', 'Remove ' + file.name);
    removeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      uploadedFiles[index] = null;
      item.remove();
    });

    item.appendChild(removeBtn);
    previewContainer.appendChild(item);
  }

  function showFileError(msg) {
    if (!dropzone) return;
    clearFileError();
    const el = document.createElement('p');
    el.classList.add('file-upload__error');
    el.textContent = msg;
    dropzone.parentNode.appendChild(el);
  }

  function clearFileError() {
    const existing = document.querySelector('.file-upload__error');
    if (existing) existing.remove();
  }

  /* ---- Form Submission ---- */
  document.querySelectorAll('form[data-formspree]').forEach(form => {
    const submitBtn = form.querySelector('button[type="submit"]');
    const successMsg = form.querySelector('.form-success');
    const btnText = submitBtn?.textContent;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Clear previous errors
      form.querySelectorAll('.form-input--error').forEach(el => {
        el.classList.remove('form-input--error');
      });
      form.querySelectorAll('.form-error').forEach(el => el.remove());

      // Validate
      if (!validateForm(form)) return;

      // Submit
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner"></span> Sending...';
      }

      try {
        const formData = new FormData(form);

        // Remove the empty file input and append actual files
        formData.delete('attachments');
        uploadedFiles.filter(Boolean).forEach((file, i) => {
          formData.append('attachments', file, file.name);
        });

        const response = await fetch(form.action, {
          method: 'POST',
          body: formData,
          headers: { 'Accept': 'application/json' }
        });

        if (response.ok) {
          form.reset();
          uploadedFiles = [];
          if (previewContainer) previewContainer.innerHTML = '';

          if (successMsg) {
            successMsg.style.display = 'block';
            successMsg.textContent = 'Thank you! We\'ll be in touch within 24 hours.';
          }

          // Track conversion
          if (typeof gtag === 'function') {
            gtag('event', 'conversion', {
              send_to: 'AW-XXXXXXXXX/XXXXX' // Replace with actual conversion ID
            });
          }
          if (typeof fbq === 'function') {
            fbq('track', 'Lead');
          }

          setTimeout(() => {
            if (successMsg) successMsg.style.display = 'none';
          }, 8000);
        } else {
          throw new Error('Submission failed');
        }
      } catch (err) {
        showError(form, 'Something went wrong. Please call us at (480) 907-7696.');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = btnText;
        }
      }
    });
  });

  function validateForm(form) {
    let valid = true;
    const required = form.querySelectorAll('[required]');

    required.forEach(field => {
      if (!field.value.trim()) {
        markError(field, 'This field is required');
        valid = false;
      } else if (field.type === 'email' && !isValidEmail(field.value)) {
        markError(field, 'Please enter a valid email address');
        valid = false;
      } else if (field.type === 'tel' && field.value && !isValidPhone(field.value)) {
        markError(field, 'Please enter a valid phone number');
        valid = false;
      }
    });

    return valid;
  }

  function markError(field, message) {
    field.classList.add('form-input--error');
    const error = document.createElement('span');
    error.classList.add('form-error');
    error.textContent = message;
    field.parentNode.appendChild(error);
    field.focus();
  }

  function showError(form, message) {
    const existing = form.querySelector('.form-error--general');
    if (existing) existing.remove();

    const error = document.createElement('div');
    error.classList.add('form-error', 'form-error--general');
    error.style.textAlign = 'center';
    error.style.marginTop = '1rem';
    error.textContent = message;
    form.appendChild(error);
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function isValidPhone(phone) {
    return /^[\d\s\-\(\)\+\.]{7,}$/.test(phone);
  }
});
