import express from 'express';
import cors from 'cors';
import db from './database.js';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { Resend } from 'resend';

// ⚠️ YOUR CLOUDINARY KEYS HERE
cloudinary.config({ 
  cloud_name: 'hkxr0xbl', 
  api_key: '224682935568315', 
  api_secret: 'k5RpP9cgGtp7Uq6w3cFrzx2etrY' 
});

const upload = multer({ storage: multer.memoryStorage() });
const app = express();
const resend = new Resend(process.env.RESEND_API_KEY);
app.use(cors());
app.use(express.json());

// 1. Get all posts
app.get('/api/posts', async (req, res) => {
  try {
    const result = await db.execute('SELECT * FROM posts ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. Create a new post
app.post('/api/posts', upload.single('file'), async (req, res) => {
  const { title, category, content, password, link_url } = req.body;
  
  if (password !== 'SamsAcademy2026!') { 
    return res.status(401).json({ error: 'Wrong password' });
  }

  let uploadedFileUrl = null;

  if (req.file) {
    try {
      const b64 = Buffer.from(req.file.buffer).toString("base64");
      const dataURI = "data:" + req.file.mimetype + ";base64," + b64;
      const result = await cloudinary.uploader.upload(dataURI, { resource_type: "auto" });
      uploadedFileUrl = result.secure_url;
    } catch (error) {
      return res.status(500).json({ error: 'File upload failed' });
    }
  }

  try {
    await db.execute({
      sql: 'INSERT INTO posts (title, category, content, link_url, file_url) VALUES (?, ?, ?, ?, ?)',
      args: [title, category, content, link_url || null, uploadedFileUrl]
    });
    res.json({ success: true, message: 'Post created!' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. Delete a post
app.delete('/api/posts/:id', async (req, res) => {
  const { password } = req.body;
  
  if (password !== 'SamsAcademy2026!') {
    return res.status(401).json({ error: 'Wrong password' });
  }

  try {
    const result = await db.execute({
      sql: 'DELETE FROM posts WHERE id = ?',
      args: [req.params.id]
    });

    if (result.rowsAffected > 0) {
      res.json({ success: true, message: 'Post deleted!' });
    } else {
      res.status(404).json({ error: 'Post not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
// 4. Save a test result
app.post('/api/results', async (req, res) => {
  const { email, name, testTitle, score, total } = req.body;

  try {
    await db.execute({
      sql: 'INSERT INTO results (student_email, student_name, test_title, score, total_questions) VALUES (?, ?, ?, ?, ?)',
      args: [email, name, testTitle, score, total]
    });
    res.json({ success: true, message: 'Score saved!' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to save score' });
  }
});
// 5. Get test results
app.get('/api/results', async (req, res) => {
  try {
    const result = await db.execute('SELECT * FROM results ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
// 6. Save student email when they log in
app.post('/api/students/sync', async (req, res) => {
  const { email, name } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required' });

  try {
    await db.execute({
      sql: `INSERT INTO students (email, name) VALUES (?, ?)
            ON CONFLICT(email) DO UPDATE SET name = excluded.name`,
      args: [email, name || null]
    });
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});
// 7. Send email notification to all students
app.post('/api/notify', async (req, res) => {
  const { title, category, password } = req.body;

  if (password !== 'SamsAcademy2026!') {
    return res.status(401).json({ error: 'Wrong password' });
  }

  try {
    const result = await db.execute('SELECT email, name FROM students');
    const students = result.rows;
const validStudents = students.filter(s => 
  s.email && s.email.includes('@') && s.email.trim() === s.email
);
    if (students.length === 0) {
      return res.json({ success: true, sent: 0, message: 'No students to notify' });
    }

    const htmlEmail = `
      <!DOCTYPE html>
      <html>
      <body style="margin:0;padding:0;background:#f6f7fb;font-family:Inter,Arial,sans-serif;">
        <div style="max-width:600px;margin:0 auto;padding:30px 20px;">
          <div style="background:linear-gradient(90deg,#4f6df5,#ff6b9a);padding:30px;border-radius:16px 16px 0 0;text-align:center;">
            <h1 style="color:#fff;margin:0;font-size:24px;">Dr. SAMS Academy</h1>
          </div>
          <div style="background:#fff;padding:30px;border-radius:0 0 16px 16px;box-shadow:0 2px 10px rgba(0,0,0,0.05);">
            <p style="color:#374151;font-size:16px;">Hello Aspirant,</p>
            <p style="color:#374151;font-size:16px;">New material has been uploaded on Dr. SAMS Academy:</p>
            <div style="background:#f9fafb;border-left:4px solid #4f6df5;padding:16px;margin:20px 0;border-radius:8px;">
              <p style="margin:0;font-size:13px;color:#6b7280;text-transform:uppercase;font-weight:600;">${category}</p>
              <p style="margin:8px 0 0;font-size:18px;font-weight:700;color:#111827;">${title}</p>
            </div>
            <div style="text-align:center;margin:30px 0;">
              <a href="https://drsamsacademy.in/materials" 
                 style="display:inline-block;background:linear-gradient(90deg,#4f6df5,#ff6b9a);color:#fff;padding:14px 32px;border-radius:30px;text-decoration:none;font-weight:700;font-size:16px;">
                Read Now →
              </a>
            </div>
            <p style="color:#6b7280;font-size:14px;text-align:center;margin-top:30px;">
              Visit <a href="https://drsamsacademy.in" style="color:#4f6df5;">drsamsacademy.in</a> for daily MCQs, current affairs, mock tests, and more.
            </p>
          </div>
          <p style="text-align:center;color:#9ca3af;font-size:12px;margin-top:20px;">
            © ${new Date().getFullYear()} Dr. SAMS Academy
          </p>
        </div>
      </body>
      </html>
    `;

    let sent = 0;
    for (let i = 0; i < students.length; i += 100) {
      const batch = students.slice(i, i + 100);
      await resend.batch.send(
        batch.map(s => ({
          from: 'Dr. SAMS Academy <notifications@drsamsacademy.in>',
          to: s.email,
          subject: `New Material: ${title}`,
          html: htmlEmail
        }))
      );
      sent += batch.length;
    }

    res.json({ success: true, sent });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});
app.listen(4000, () => {
  console.log('✅ Server running on http://localhost:4000');
});