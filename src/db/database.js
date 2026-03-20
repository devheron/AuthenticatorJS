const express = require('express');
const mysql = require('mysql');

const app = express();
const port = 3005;

const dbConfig = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'root',
    database: 'auth_nodejs'
});

dbConfig.connect((err) => {
    if (err) {
        console.error('Error connecting to the database:', err);
        return;
    }
    // or use if(err) throw err;
    //console.error('Error connecting to the database:', err);
    console.log('Connected to the database');
});

// Middleware to parse JSON bodies
app.use(express.json());

app.get('/register', (req, res) => {
    const { email, password } = req.body;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;
    const hashedPassword = password; // This is just for demonstration, do not store plain text passwords
    const insertUserQuery = 'INSERT INTO users (email, password) VALUES (?, ?)';

    dbConfig.query(insertUserQuery, [email, hashedPassword], (err, results) => {
    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }
    if(password.length < 8) {
        return res.status(400).json({ error: 'Password must be at least 8 characters long' });
    }if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
        return res.status(400).json({ error: 'Password must contain both letters and numbers' });
    }if(results.length > 0) {
        return res.status(400).json({ error: 'Email already exists' });
    }
    if (!emailRegex.test(email)) {
        return res.status(400).json({ error: 'Invalid email format' });
    }
    if (!passwordRegex.test(password)) {
        return res.status(400).json({ error: 'Password must be at least 8 characters long and contain both letters and numbers' });
    }
    if (err) {
        console.error('Error executing query:', err);
        return res.status(500).json({ error: 'Database query error' });
    }else{
        return res.status(201).json({ message: 'User registered successfully' });
    }
});
    res.send('Register endpoint');
});

app.get('/login', (req, res) => {
    // Validate email and password com 8 caracteres, letras e números
    const { email, password } = req.body;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ error: 'Invalid email format' });
    }
    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;
    if (!passwordRegex.test(password)) {
        return res.status(400).json({ error: 'Password must be at least 8 characters long and contain both letters and numbers' });
    }
    // Check if email exists in the database
    const emailExistsQuery = 'SELECT * FROM users WHERE email = ?';
    dbConfig.query(emailExistsQuery, [email], (err, results) => {
        if (err) { 
            console.error('Error executing query:', err);
            return res.status(500).json({ error: 'Database query error' });
        } // If email does not exist, return error
        if (results.length === 0) {
            return res.status(401).json({ error: 'Invalid email or password' });
        } // If email exists, check if password matches
        const user = results[0];
        // In a real application, you should hash the password and compare the hashes instead of storing plain text passwords
        const hashedPassword = user.password; // This is just for demonstration, do not store plain text passwords
        if (hashedPassword !== password) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }
        return res.status(200).json({ message: 'Login successful' });
    });
    res.send('Login endpoint');
}); 

app.get('/refreshtoken', (req, res) => {
    const refreshToken = req.body.refreshToken;
    if (!refreshToken) {
        return res.status(400).json({ error: 'Refresh token is required' });
    }else{
        return res.status(200).json({ message: 'Refresh token is valid' });
    }
    res.send('Refresh token endpoint');
});

app.get('/acesstoken', (req, res) => {
    const accessToken = req.body.accessToken;
    if (!accessToken) {
        return res.status(400).json({ error: 'Access token is required' });
    }else{
        return res.status(200).json({ message: 'Access token is valid' });
    }
    res.send('Access token endpoint');
});

app.get('/logout', (req, res) => {
    res.send('Logout endpoint');
});

app.get('/me', (req, res) => {
    res.send('Profile endpoint');
});

app.get('/logout', (req, res) => {
    res.send('Logout endpoint');
});

app.get('/users', (req, res) => {
    dbConfig.query('SELECT * FROM users', (err, results) => {
        if (err) {
            console.error('Error executing query:', err);
            res.status(500).json({ error: 'Database query error' });
            return;
        }
        res.json(results);
    });
});

app.get('/users/:id', (req, res) => {
    const userId = req.params.id;
    dbConfig.query('SELECT * FROM users WHERE id = ?', [userId], (err, results) => {
        if (err) {
            console.error('Error executing query:', err);
            res.status(500).json({ error: 'Database query error' });
            return;
        }
        if (results.length === 0) {
            res.status(404).json({ error: 'User not found' });
            return;
        }
        res.json(results[0]);
    });
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});

/*
dbConfig.query('SELECT * FROM users', (err, results) => {
    if (err) {
        console.error('Error executing query:', err);
        return;
    }
    console.log('Query results:', results);
});*/