const express = require('express');
const app = express();
const fs = require('fs');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const multer = require('multer');
const path = require('path');
const mysql = require('mysql');
const session = require('express-session');
const cors = require('cors');

// MySQL Configuration
// Database settings come from environment variables (see .env.example); the defaults match local development
const con = mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "Nichada",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "final"
});

con.connect(err => {
    if (err) throw err;
    console.log("MySQL connected");
});

// Set up session middleware
app.use(session({
    secret: process.env.SESSION_SECRET || 'dev-only-secret', // set SESSION_SECRET to a long random string in production
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false } // Set to true if using HTTPS in production
}));

// File upload configuration using multer
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage });

// Helper function to query the DB
const queryDB = (sql, params) => {
    return new Promise((resolve, reject) => {
        con.query(sql, params, (err, result) => {
            if (err) reject(err);
            else resolve(result);
        });
    });
};

// CORS configuration
app.use(cors({ origin: '*' }));

// Body Parser middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(cookieParser());

// Serve Static files
app.use(express.static('public'));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Login Endpoint
app.post('/checkLogin', async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.redirect('/login.html?error=1');

    const sql = 'SELECT * FROM users WHERE username = ? AND password = ?';
    try {
        const result = await queryDB(sql, [username, password]);
        if (result.length > 0) {
            req.session.username = username;
            console.log("Session username set to:", req.session.username);  // ตรวจสอบค่าของ session
            res.cookie('username', username);
            res.cookie('img', result[0].avatar || 'default-avatar.png');
            return res.redirect('event.html');
        } else {
            return res.redirect('/login.html?error=1');
        }
    } catch (err) {
        console.error('Database error:', err);
        return res.status(500).send('Database error');
    }
});


app.post('/regisDB', async (req, res) => {
    const { username, password, email } = req.body; // ไม่รับ avatar ตอนลงทะเบียน
    if (!username || !password || !email) {
        return res.redirect('/register.html?error=1');
    }

    try {
        const existingUser = await queryDB('SELECT * FROM users WHERE username = ?', [username]);
        if (existingUser.length > 0) {
            return res.redirect('/register.html?error=1');
        }

        const avatarPath = 'default-avatar.png'; // รูปโปรไฟล์เริ่มต้น

        const sql = 'INSERT INTO users (username, password, email, avatar) VALUES (?, ?, ?, ?)';
        await queryDB(sql, [username, password, email, avatarPath]);

        res.redirect('/login.html');
    } catch (err) {
        console.error('Database error:', err);
        return res.status(500).send('Database error');
    }
});

// Endpoint สำหรับอัปเดตรูปโปรไฟล์
app.post('/update-avatar', upload.single('avatar'), async (req, res) => {
    const username = req.session.username;
    if (!username) {
        return res.status(401).json({ error: 'User not logged in' });
    }

    try {
        const avatarPath = req.file ? req.file.path : 'default-avatar.png';

        // อัปเดตรูปโปรไฟล์ในฐานข้อมูล
        const sql = 'UPDATE users SET avatar = ? WHERE username = ?';
        await queryDB(sql, [avatarPath, username]);

        res.json({ message: 'Avatar updated successfully!', avatar: avatarPath });
    } catch (err) {
        console.error('Error updating avatar:', err);
        res.status(500).json({ error: 'Failed to update avatar' });
    }
});


app.post('/post-event', upload.single('file'), async (req, res) => {
    const { topic, details, university, faculty } = req.body;
    const postedBy = req.session.username;  // ใช้ session ในการระบุผู้โพสต์
    const filePath = req.file ? req.file.path : null;

    if (!postedBy) {
        console.log("User not logged in");
        return res.status(401).send('User not logged in');  // ถ้าไม่ได้ล็อกอินจะส่ง error
    }

    console.log("Posting event by", postedBy);  // ตรวจสอบว่า session username ถูกต้อง

    try {
        // เพิ่มกิจกรรมลงในฐานข้อมูล
        const insertEvent = `
            INSERT INTO events (topic, details, university, faculty, filePath, postedBy)
            VALUES (?, ?, ?, ?, ?, ?)
        `;
        const result = await queryDB(insertEvent, [topic, details, university, faculty, filePath, postedBy]);

        res.status(200).json({ message: 'Event posted successfully!', eventID: result.insertId });
    } catch (err) {
        console.error('Error posting event:', err);
        res.status(500).send('Failed to post event');
    }
});

// Endpoint for getting joined events
app.get('/profile/joined-events', async (req, res) => {
    const username = req.session.username;
    if (!username) {
        return res.status(401).send('User not logged in');
    }

    try {
        const sql = `
            SELECT eventID, topic
            FROM event_members
            INNER JOIN events ON event_members.eventID = events.eventID
            WHERE event_members.username = ?
        `;
        const joinedEvents = await queryDB(sql, [username]);
        if (joinedEvents.length === 0) {
            return res.status(404).send('No joined events found');
        }

        res.json(joinedEvents);
    } catch (err) {
        console.error('Error fetching joined events:', err);
        res.status(500).send('Error fetching joined events');
    }
});
app.get('/profile/posted-events', async (req, res) => {
    const username = req.session.username;  // ดึง username จาก session

    if (!username) {
        return res.status(401).send('User not logged in');  // หากไม่พบผู้ใช้จะส่ง error
    }

    try {
        const sql = `
            SELECT id, topic, details, university, faculty, filePath
            FROM events
            WHERE postedBy = ?
        `;
        const postedEvents = await queryDB(sql, [username]);

        if (postedEvents.length === 0) {
            return res.status(404).send('No posted events found');  // ถ้าไม่พบข้อมูล
        }

        res.json(postedEvents);  // ส่งข้อมูลกิจกรรมที่โพสต์ออกมา
    } catch (err) {
        console.error('Error fetching posted events:', err);
        res.status(500).send('Error fetching posted events');
    }
});

// Endpoint for joining an event
app.post('/api/join-event', async (req, res) => {
    const { eventId } = req.body;
    const username = req.session.username;

    if (!username) {
        return res.status(401).send({ message: 'User not logged in' });
    }

    if (!eventId) {
        return res.status(400).send({ message: 'Event ID is required' });
    }

    try {
        // ตรวจสอบว่า user ได้เข้าร่วมกิจกรรมนี้แล้วหรือยัง
        const existingMember = await queryDB('SELECT * FROM event_members WHERE eventID = ? AND username = ?', [eventId, username]);
        if (existingMember.length > 0) {
            return res.status(400).send({ message: 'You have already joined this event' });
        }

        // เพิ่มสมาชิกในตาราง event_members
        const sql = 'INSERT INTO event_members (eventID, username) VALUES (?, ?)';
        await queryDB(sql, [eventId, username]);

        res.status(200).send({ message: 'Successfully joined the event', eventName: eventId });
    } catch (err) {
        console.error('Error joining event:', err);
        res.status(500).send({ message: 'Failed to join event' });
    }
});


// Endpoint to get all events
app.get('/get-events', async (req, res) => {
    try {
        const sql = 'SELECT * FROM events';
        const events = await queryDB(sql);
        res.json(events);
    } catch (err) {
        console.error('Error fetching events:', err);
        res.status(500).send('Error fetching events');
    }
});



// Routes to serve HTML files
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/event-detail', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'event-detail.html'));
});

app.get('/event', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'event.html'));
});

app.get('/post', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'post.html'));
});

app.get('/profile', (req, res) => {
    const username = req.session.username;
    if (!username) {
        return res.redirect('/login.html');
    }
    res.sendFile(path.join(__dirname, 'public', 'profile.html'));
});

// Start the server
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

