import authService from '../services/AuthService.js';

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    const result = await authService.login(email, password);
    res.json(result);
  } catch (err) {
    res.status(401).json({ message: err.message });
  }
}

export async function register(req, res) {
  try {
    const { fullName, email, password, role } = req.body;
    if (!fullName || !email || !password || !role) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    if (!['L1', 'L2'].includes(role)) {
      return res.status(400).json({ message: 'Role must be L1 or L2' });
    }
    const user = await authService.register(fullName, email, password, role);
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}
