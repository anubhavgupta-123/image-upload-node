const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 5000;

app.use(cors());

// Upload folder path
const uploadDir = path.join(__dirname, 'uploads');

// Create uploads folder if not exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log('Created uploads folder');
}

// Make uploads folder accessible in browser
app.use('/uploads', express.static(uploadDir));

// Multer storage config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + '-' + file.originalname;
    cb(null, uniqueName);
  }
});

// Only allow image files
function fileFilter(req, file, cb) {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
}

const upload = multer({
  storage: storage,
  fileFilter: fileFilter
});

// Health check route
app.get('/', function (req, res) {
  res.json({ message: 'Image Upload Server is running!' });
});

// Upload route
app.post('/upload', upload.single('image'), function (req, res) {
  if (!req.file) {
    return res.status(400).json({ error: 'No image file provided.' });
  }

  res.status(200).json({
    message: 'Image uploaded successfully!',
    filename: req.file.filename,
    size: req.file.size,
    imageUrl: `http://localhost:${PORT}/uploads/${req.file.filename}`
  });
});

// Global error handler
app.use(function (err, req, res, next) {
  console.error(err.message);
  res.status(400).json({ error: err.message });
});

app.listen(PORT, function () {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Uploads saved in: ${uploadDir}`);
});