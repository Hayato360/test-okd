const express = require('express');
const app = express();
const port = process.env.PORT || 8080;

app.use(express.json());

// In-memory data store
let items = [
    { id: 1, name: 'Item 1', description: 'This is the first item' },
    { id: 2, name: 'Item 2', description: 'This is the second item' }
];

// Helper to generate IDs
const generateId = () => {
    return items.length > 0 ? Math.max(...items.map(i => i.id)) + 1 : 1;
};

// --- Routes ---

// Health check
app.get('/', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'Welcome to the OKD Test CRUD API' });
});

// Create (POST)
app.post('/items', (req, res) => {
    const { name, description } = req.body;
    if (!name) {
        return res.status(400).json({ error: 'Name is required' });
    }
    
    const newItem = {
        id: generateId(),
        name,
        description: description || ''
    };
    
    items.push(newItem);
    res.status(201).json(newItem);
});

// Read All (GET)
app.get('/items', (req, res) => {
    res.status(200).json(items);
});

// Read One (GET)
app.get('/items/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const item = items.find(i => i.id === id);
    
    if (!item) {
        return res.status(404).json({ error: 'Item not found' });
    }
    
    res.status(200).json(item);
});

// Update (PUT)
app.put('/items/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const itemIndex = items.findIndex(i => i.id === id);
    
    if (itemIndex === -1) {
        return res.status(404).json({ error: 'Item not found' });
    }
    
    const { name, description } = req.body;
    
    items[itemIndex] = {
        id,
        name: name !== undefined ? name : items[itemIndex].name,
        description: description !== undefined ? description : items[itemIndex].description
    };
    
    res.status(200).json(items[itemIndex]);
});

// Delete (DELETE)
app.delete('/items/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const itemIndex = items.findIndex(i => i.id === id);
    
    if (itemIndex === -1) {
        return res.status(404).json({ error: 'Item not found' });
    }
    
    items.splice(itemIndex, 1);
    res.status(204).send(); // No content
});

// Start server
app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
