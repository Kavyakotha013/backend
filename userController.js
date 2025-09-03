const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { findUserByEmail, addUser } = require('../models/user');

const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secure_jwt_secret_key';

// Handles new user registration
exports.signup = async (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }

  const existingUser = findUserByEmail(email);
  if (existingUser) {
    return res.status(400).json({ error: 'A user with this email already exists.' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = { id: Date.now(), email, name, password: hashedPassword };
  addUser(newUser);

  res.status(201).json({ message: 'User registered successfully.' });
};

// Handles user login and issues a JWT
exports.signin = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const user = findUserByEmail(email);
  if (!user) {
    return res.status(400).json({ error: 'Invalid email or password.' });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(400).json({ error: 'Invalid email or password.' });
  }

  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '1h' });

  res.json({ message: 'Sign in successful.', token, user: { email: user.email, name: user.name } });
};

// Handles user logout
exports.logout = (req, res) => {
  res.json({ message: 'Logged out successfully.' });
};