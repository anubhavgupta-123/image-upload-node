const imageInput = document.getElementById('imageInput');
const uploadBtn = document.getElementById('uploadBtn');
const message = document.getElementById('message');
const fileName = document.getElementById('fileName');
const preview = document.getElementById('preview');

// Show selected file name
imageInput.addEventListener('change', function () {
  if (imageInput.files && imageInput.files.length > 0) {
    fileName.textContent = imageInput.files[0].name;
    preview.style.display = 'none';
    preview.src = '';
  } else {
    fileName.textContent = 'No file chosen';
  }
});

// Upload image
uploadBtn.addEventListener('click', async function () {
  if (!imageInput.files || imageInput.files.length === 0) {
    message.textContent = '⚠️ Please select an image first.';
    message.className = 'error';
    preview.style.display = 'none';
    return;
  }

  const formData = new FormData();
  formData.append('image', imageInput.files[0]);

  message.textContent = 'Uploading...';
  message.className = '';
  uploadBtn.disabled = true;

  try {
    const response = await fetch('http://localhost:5000/upload', {
      method: 'POST',
      body: formData
    });

    const data = await response.json();

    if (response.ok) {
      message.textContent = '✅ Image uploaded successfully!';
      message.className = 'success';

      if (data.imageUrl) {
        preview.src = data.imageUrl;
        preview.style.display = 'block';
      }
    } else {
      message.textContent = '❌ ' + (data.error || 'Upload failed.');
      message.className = 'error';
      preview.style.display = 'none';
    }
  } catch (err) {
    message.textContent = '❌ Could not connect to the server.';
    message.className = 'error';
    preview.style.display = 'none';
  } finally {
    uploadBtn.disabled = false;
  }
});