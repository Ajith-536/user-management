const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '../data/users.json');

// Helper functions
const readUsers = () => {
    const data = fs.readFileSync(filePath);
    return JSON.parse(data);
};

const writeUsers = (data) => {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
};

// GET /users
exports.getUsers = (req, res) => {
    let users = readUsers();

    const { search, sort, order } = req.query;

    // Search
    if (search) {
        users = users.filter(user =>
            user.name.toLowerCase().includes(search.toLowerCase())
        );
    }

    // Sort
    if (sort) {
        users.sort((a, b) => {
            if (order === 'desc') {
                return b[sort].localeCompare(a[sort]);
            }
            return a[sort].localeCompare(b[sort]);
        });
    }

    res.json(users);
};

// GET /users/:id
exports.getUserById = (req, res) => {
    const users = readUsers();
    const user = users.find(u => u.id == req.params.id);

    if (!user) {
        return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
};

// POST /users
exports.createUser = (req, res) => {
    const users = readUsers();

    const newUser = {
        id: Date.now(),
        name: req.body.name,
        email: req.body.email
    };

    users.push(newUser);
    writeUsers(users);

    res.status(201).json(newUser);
};

// PUT /users/:id
exports.updateUser = (req, res) => {
    const users = readUsers();
    const index = users.findIndex(u => u.id == req.params.id);

    if (index === -1) {
        return res.status(404).json({ message: 'User not found' });
    }

    users[index] = {
        ...users[index],
        ...req.body
    };

    writeUsers(users);

    res.json(users[index]);
};

// DELETE /users/:id
exports.deleteUser = (req, res) => {
    let users = readUsers();
    const filteredUsers = users.filter(u => u.id != req.params.id);

    if (users.length === filteredUsers.length) {
        return res.status(404).json({ message: 'User not found' });
    }

    writeUsers(filteredUsers);

    res.json({ message: 'User deleted successfully' });
};