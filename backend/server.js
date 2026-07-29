const express = require('express');
const cors = require('cors');
const { MongoClient } = require('mongodb');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { Resend } = require('resend');
require('dotenv').config();

// Environment variables
const MONGO_URL = process.env.MONGO_URL;
const DB_NAME = process.env.DB_NAME;
const CORS_ORIGINS = process.env.CORS_ORIGINS || '*';
const RESEND_API_KEY = process.env.RESEND_API_KEY;
const SENDER_EMAIL = process.env.SENDER_EMAIL || 'onboarding@resend.dev';
const RECIPIENT_EMAIL = process.env.RECIPIENT_EMAIL || 'wedding@example.com';
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const JWT_SECRET = process.env.JWT_SECRET;
const PORT = 8001;

// Initialize Resend
const resend = new Resend(RESEND_API_KEY);

// Initialize MongoDB
const mongoClient = new MongoClient(MONGO_URL);
let db;

async function connectDB() {
  await mongoClient.connect();
  db = mongoClient.db(DB_NAME);
  console.log('✓ Connected to MongoDB');
}

// Express setup
const app = express();
app.use(express.json({ limit: '10mb' }));
app.use(cors({
  origin: CORS_ORIGINS === '*' ? '*' : CORS_ORIGINS.split(','),
  credentials: true
}));

// Logger middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// ==================== AUTH MIDDLEWARE ====================
function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ detail: 'Authorization required' });
  }
  
  try {
    const token = authHeader.replace('Bearer ', '');
    const decoded = jwt.verify(token, JWT_SECRET);
    req.username = decoded.username;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ detail: 'Token expired' });
    }
    return res.status(401).json({ detail: 'Invalid token' });
  }
}

// ==================== HELPERS ====================
function createAccessToken(username) {
  return jwt.sign(
    { username },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function validateEmail(email) {
  return /\S+@\S+\.\S+/.test(email);
}

// ==================== ROUTES ====================

// Root
app.get('/api/', (req, res) => {
  res.json({ message: 'Wedding Website API - Node.js' });
});

// Admin Login
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  
  if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
    return res.status(401).json({ detail: 'Invalid credentials' });
  }
  
  const token = createAccessToken(username);
  res.json({ access_token: token, token_type: 'bearer' });
});

// Get Invite (Public) - for personalized landing page
app.get('/api/invites/:id', async (req, res) => {
  try {
    const invite = await db.collection('invites').findOne(
      { id: req.params.id },
      { projection: { _id: 0 } }
    );
    
    if (!invite) {
      return res.status(404).json({ detail: 'Invite not found' });
    }
    
    // Track invite opened
    await db.collection('invites').updateOne(
      { id: req.params.id },
      {
        $inc: { opened_count: 1 },
        $set: { last_opened: new Date().toISOString() }
      }
    );
    
    res.json(invite);
  } catch (err) {
    console.error('Error getting invite:', err);
    res.status(500).json({ detail: err.message });
  }
});

// List all invites (Admin)
app.get('/api/admin/invites', verifyToken, async (req, res) => {
  try {
    const invites = await db.collection('invites')
      .find({}, { projection: { _id: 0 } })
      .toArray();
    res.json(invites);
  } catch (err) {
    console.error('Error listing invites:', err);
    res.status(500).json({ detail: err.message });
  }
});

// Create invite (Admin)
app.post('/api/admin/invites', verifyToken, async (req, res) => {
  try {
    const { name, email, contact, number_of_guests, notes } = req.body;
    
    if (!name) {
      return res.status(400).json({ detail: 'Name is required' });
    }
    
    const invite = {
      id: uuidv4(),
      name,
      email: email || null,
      contact: contact || null,
      number_of_guests: number_of_guests || 1,
      notes: notes || '',
      has_responded: false,
      opened_count: 0,
      last_opened: null,
      email_sent: false,
      email_sent_at: null,
      created_at: new Date().toISOString()
    };
    
    await db.collection('invites').insertOne(invite);
    console.log(`✓ Invite created for ${invite.name}`);
    
    delete invite._id;
    res.json(invite);
  } catch (err) {
    console.error('Error creating invite:', err);
    res.status(500).json({ detail: err.message });
  }
});

// Bulk create invites (Admin)
app.post('/api/admin/invites/bulk', verifyToken, async (req, res) => {
  try {
    const requests = req.body;
    
    if (!Array.isArray(requests) || requests.length === 0) {
      return res.status(400).json({ detail: 'Expected array of invites' });
    }
    
    const invites = requests.map(r => ({
      id: uuidv4(),
      name: r.name,
      email: r.email || null,
      contact: r.contact || null,
      number_of_guests: r.number_of_guests || 1,
      notes: r.notes || '',
      has_responded: false,
      opened_count: 0,
      last_opened: null,
      email_sent: false,
      email_sent_at: null,
      created_at: new Date().toISOString()
    })).filter(i => i.name);
    
    if (invites.length === 0) {
      return res.status(400).json({ detail: 'No valid invites to create' });
    }
    
    await db.collection('invites').insertMany(invites);
    console.log(`✓ Bulk created ${invites.length} invites`);
    
    res.json(invites);
  } catch (err) {
    console.error('Error bulk creating invites:', err);
    res.status(500).json({ detail: err.message });
  }
});

// Delete invite (Admin)
app.delete('/api/admin/invites/:id', verifyToken, async (req, res) => {
  try {
    const result = await db.collection('invites').deleteOne({ id: req.params.id });
    if (result.deletedCount === 0) {
      return res.status(404).json({ detail: 'Invite not found' });
    }
    res.json({ success: true });
  } catch (err) {
    console.error('Error deleting invite:', err);
    res.status(500).json({ detail: err.message });
  }
});

// Toggle mark as sent (Admin) - for manually-sent invites
app.patch('/api/admin/invites/:id/mark-sent', verifyToken, async (req, res) => {
  try {
    const invite = await db.collection('invites').findOne(
      { id: req.params.id },
      { projection: { _id: 0 } }
    );
    if (!invite) {
      return res.status(404).json({ detail: 'Invite not found' });
    }
    
    const newStatus = !invite.email_sent;
    const updateFields = {
      email_sent: newStatus,
      manually_marked: newStatus  // Track that this was manually marked (not sent via email)
    };
    
    if (newStatus) {
      updateFields.email_sent_at = new Date().toISOString();
    } else {
      updateFields.email_sent_at = null;
    }
    
    await db.collection('invites').updateOne(
      { id: req.params.id },
      { $set: updateFields }
    );
    
    console.log(`✓ Invite ${req.params.id} marked as ${newStatus ? 'sent' : 'not sent'}`);
    res.json({ success: true, email_sent: newStatus });
  } catch (err) {
    console.error('Error toggling mark as sent:', err);
    res.status(500).json({ detail: err.message });
  }
});

// Generate invite email HTML
function generateInviteEmailHTML(guestName, inviteUrl) {
  return `
    <!DOCTYPE html>
    <html>
    <head><style>
      body { font-family: Georgia, serif; line-height: 1.6; color: #4A5D45; background: #FAF9F6; margin: 0; padding: 0; }
      .container { max-width: 600px; margin: 0 auto; padding: 20px; }
      .card { background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
      .header { background: #6B7F63; color: white; padding: 50px 30px; text-align: center; }
      .header h1 { margin: 0; font-size: 42px; font-style: italic; font-weight: 300; }
      .header p { margin: 10px 0 0 0; font-size: 14px; letter-spacing: 3px; text-transform: uppercase; opacity: 0.9; }
      .content { padding: 40px 30px; text-align: center; }
      .greeting { font-size: 28px; color: #4A5D45; margin-bottom: 20px; font-style: italic; }
      .message { font-size: 16px; color: #6B7F63; line-height: 1.8; margin-bottom: 30px; }
      .details { background: #F5F5F0; padding: 25px; border-radius: 8px; margin: 30px 0; }
      .details p { margin: 8px 0; color: #4A5D45; }
      .label { font-size: 12px; text-transform: uppercase; letter-spacing: 2px; color: #8B9D83; margin-bottom: 5px; }
      .value { font-size: 18px; font-weight: 600; }
      .btn { display: inline-block; background: #8B9D83; color: white !important; padding: 15px 40px; text-decoration: none; border-radius: 30px; font-weight: 500; letter-spacing: 1px; margin: 20px 0; }
      .footer { padding: 20px 30px; text-align: center; color: #9BAA92; font-size: 12px; }
    </style></head>
    <body>
      <div class="container">
        <div class="card">
          <div class="header">
            <h1>You're Invited</h1>
            <p>Save the Date</p>
          </div>
          <div class="content">
            <p class="greeting">Dear ${guestName},</p>
            <p class="message">
              With joyful hearts, we invite you to celebrate our wedding day.
              Your presence would mean the world to us as we begin this new chapter together.
            </p>
            <div class="details">
              <div style="margin-bottom: 15px;">
                <div class="label">Date</div>
                <div class="value">Saturday, June 15, 2024</div>
              </div>
              <div style="margin-bottom: 15px;">
                <div class="label">Time</div>
                <div class="value">4:00 PM</div>
              </div>
              <div>
                <div class="label">Venue</div>
                <div class="value">The Garden Estate</div>
                <p style="margin: 5px 0; font-size: 14px; color: #8B9D83;">123 Celebration Lane, Beverly Hills, CA</p>
              </div>
            </div>
            <p class="message">Please RSVP at your earliest convenience.</p>
            <a href="${inviteUrl}" class="btn">View Invitation & RSVP</a>
          </div>
          <div class="footer">
            <p>With love,<br/>The Couple</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
}

// Send single invite email (Admin)
app.post('/api/admin/invites/:id/send-email', verifyToken, async (req, res) => {
  try {
    const invite = await db.collection('invites').findOne(
      { id: req.params.id },
      { projection: { _id: 0 } }
    );
    
    if (!invite) {
      return res.status(404).json({ detail: 'Invite not found' });
    }
    if (!invite.email) {
      return res.status(400).json({ detail: 'Guest has no email address' });
    }
    
    const frontendUrl = req.body.frontend_url || 'https://your-wedding-site.com';
    const inviteUrl = `${frontendUrl}/${invite.id}`;
    
    await resend.emails.send({
      from: SENDER_EMAIL,
      to: [invite.email],
      subject: `You're Invited to Our Wedding, ${invite.name}!`,
      html: generateInviteEmailHTML(invite.name, inviteUrl)
    });
    
    // Update invite with email sent status
    await db.collection('invites').updateOne(
      { id: req.params.id },
      { $set: { email_sent: true, email_sent_at: new Date().toISOString(), manually_marked: false } }
    );
    
    console.log(`✓ Invite email sent to ${invite.email}`);
    res.json({ success: true, message: `Invitation sent to ${invite.email}` });
  } catch (err) {
    console.error('Error sending invite email:', err);
    res.status(500).json({ detail: `Failed to send email: ${err.message}` });
  }
});

// Send invite emails to all guests with emails (Admin) - "Send to All"
app.post('/api/admin/invites/send-all', verifyToken, async (req, res) => {
  try {
    const frontendUrl = req.body.frontend_url || 'https://your-wedding-site.com';
    const onlyUnsent = req.body.only_unsent !== false; // default true
    
    const filter = { email: { $ne: null, $exists: true } };
    if (onlyUnsent) {
      filter.email_sent = { $ne: true };
    }
    
    const invites = await db.collection('invites')
      .find(filter, { projection: { _id: 0 } })
      .toArray();
    
    const results = { sent: 0, failed: 0, errors: [] };
    
    for (const invite of invites) {
      try {
        const inviteUrl = `${frontendUrl}/${invite.id}`;
        await resend.emails.send({
          from: SENDER_EMAIL,
          to: [invite.email],
          subject: `You're Invited to Our Wedding, ${invite.name}!`,
          html: generateInviteEmailHTML(invite.name, inviteUrl)
        });
        
        await db.collection('invites').updateOne(
          { id: invite.id },
          { $set: { email_sent: true, email_sent_at: new Date().toISOString() } }
        );
        
        results.sent++;
        // Small delay to avoid rate limiting
        await new Promise(r => setTimeout(r, 500));
      } catch (err) {
        results.failed++;
        results.errors.push(`${invite.name}: ${err.message}`);
        console.error(`Failed to send to ${invite.email}:`, err.message);
      }
    }
    
    console.log(`✓ Send to All: ${results.sent} sent, ${results.failed} failed`);
    res.json(results);
  } catch (err) {
    console.error('Error in send-all:', err);
    res.status(500).json({ detail: err.message });
  }
});

// Submit RSVP
app.post('/api/rsvp', async (req, res) => {
  try {
    const { invite_id, primary_guest, additional_guests = [] } = req.body;
    
    if (!primary_guest || !primary_guest.name || !primary_guest.email || !primary_guest.contact) {
      return res.status(400).json({ detail: 'Primary guest information is required' });
    }
    
    if (!validateEmail(primary_guest.email)) {
      return res.status(400).json({ detail: 'Invalid primary guest email' });
    }
    
    for (const guest of additional_guests) {
      if (!guest.name || !guest.email || !guest.contact) {
        return res.status(400).json({ detail: 'All guest fields are required' });
      }
      if (!validateEmail(guest.email)) {
        return res.status(400).json({ detail: `Invalid email for guest: ${guest.name}` });
      }
    }
    
    const rsvp = {
      id: uuidv4(),
      invite_id: invite_id || null,
      primary_guest,
      additional_guests,
      timestamp: new Date().toISOString()
    };
    
    await db.collection('rsvp_submissions').insertOne(rsvp);
    console.log(`✓ RSVP saved for ${primary_guest.name}`);
    
    // Mark invite as responded
    if (invite_id) {
      await db.collection('invites').updateOne(
        { id: invite_id },
        { $set: { has_responded: true } }
      );
    }
    
    // Send email notification to couple
    const totalGuests = 1 + additional_guests.length;
    const comingCount = [primary_guest, ...additional_guests]
      .filter(g => g.status === 'coming').length;
    
    let guestsHtml = `
      <div style="margin: 20px 0; padding: 15px; background: #F5F5F0; border-radius: 8px;">
        <h3 style="color: #4A5D45; margin: 0 0 10px 0;">Primary Guest</h3>
        <p style="margin: 5px 0;"><strong>Name:</strong> ${primary_guest.name}</p>
        <p style="margin: 5px 0;"><strong>Email:</strong> ${primary_guest.email}</p>
        <p style="margin: 5px 0;"><strong>Contact:</strong> ${primary_guest.contact}</p>
        <p style="margin: 5px 0;"><strong>Status:</strong> ${primary_guest.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</p>
      </div>
    `;
    
    additional_guests.forEach((guest, idx) => {
      guestsHtml += `
        <div style="margin: 20px 0; padding: 15px; background: #F5F5F0; border-radius: 8px;">
          <h3 style="color: #4A5D45; margin: 0 0 10px 0;">Additional Guest ${idx + 1}</h3>
          <p style="margin: 5px 0;"><strong>Name:</strong> ${guest.name}</p>
          <p style="margin: 5px 0;"><strong>Email:</strong> ${guest.email}</p>
          <p style="margin: 5px 0;"><strong>Contact:</strong> ${guest.contact}</p>
          <p style="margin: 5px 0;"><strong>Status:</strong> ${guest.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</p>
        </div>
      `;
    });
    
    const htmlContent = `
      <!DOCTYPE html>
      <html><head><style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #4A5D45; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #6B7F63; color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: white; padding: 30px; border: 1px solid #E8E6DC; border-radius: 0 0 8px 8px; }
        .summary { background: #8B9D83; color: white; padding: 15px; border-radius: 8px; margin: 20px 0; text-align: center; }
      </style></head>
      <body><div class="container">
        <div class="header"><h1 style="margin: 0; font-size: 28px;">New RSVP Submission</h1></div>
        <div class="content">
          <div class="summary"><h2 style="margin: 0; font-size: 20px;">${comingCount} of ${totalGuests} guest(s) attending</h2></div>
          ${guestsHtml}
          <p style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #E8E6DC; color: #9BAA92; font-size: 14px;">
            Submitted on ${new Date().toLocaleString('en-US', { dateStyle: 'long', timeStyle: 'short' })}
          </p>
        </div>
      </div></body></html>
    `;
    
    try {
      await resend.emails.send({
        from: SENDER_EMAIL,
        to: [RECIPIENT_EMAIL],
        subject: `New RSVP: ${primary_guest.name} + ${additional_guests.length} guest(s)`,
        html: htmlContent
      });
      console.log(`✓ RSVP notification sent to ${RECIPIENT_EMAIL}`);
    } catch (emailErr) {
      console.error('Failed to send RSVP notification:', emailErr.message);
    }
    
    res.json(rsvp);
  } catch (err) {
    console.error('Error submitting RSVP:', err);
    res.status(500).json({ detail: err.message });
  }
});

// Get all RSVP submissions (Admin)
app.get('/api/admin/rsvp', verifyToken, async (req, res) => {
  try {
    const submissions = await db.collection('rsvp_submissions')
      .find({}, { projection: { _id: 0 } })
      .toArray();
    res.json(submissions);
  } catch (err) {
    console.error('Error fetching RSVPs:', err);
    res.status(500).json({ detail: err.message });
  }
});

// Stats endpoint (Admin) - for tracking overview
app.get('/api/admin/stats', verifyToken, async (req, res) => {
  try {
    const totalInvites = await db.collection('invites').countDocuments();
    const respondedInvites = await db.collection('invites').countDocuments({ has_responded: true });
    const totalOpened = await db.collection('invites').countDocuments({ opened_count: { $gt: 0 } });
    const emailsSent = await db.collection('invites').countDocuments({ email_sent: true });
    const totalRsvps = await db.collection('rsvp_submissions').countDocuments();
    
    res.json({
      total_invites: totalInvites,
      responded: respondedInvites,
      opened: totalOpened,
      emails_sent: emailsSent,
      total_rsvps: totalRsvps
    });
  } catch (err) {
    console.error('Error fetching stats:', err);
    res.status(500).json({ detail: err.message });
  }
});

// Start server
async function start() {
  try {
    await connectDB();
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`✓ Wedding API (Node.js) running on http://0.0.0.0:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down...');
  await mongoClient.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down...');
  await mongoClient.close();
  process.exit(0);
});

start();
