const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const Papa = require('papaparse');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Multer setup for file uploads
const upload = multer({ storage: multer.memoryStorage() });

// AI Setup
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Routes
const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboards');

app.use('/api/auth', authRoutes);
app.use('/api/dashboards', dashboardRoutes);

app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).send('No file uploaded.');
  }

  const csvData = req.file.buffer.toString();
  Papa.parse(csvData, {
    header: true,
    dynamicTyping: true,
    complete: (results) => {
      res.json({
        data: results.data.slice(0, 1000), // Limit for now
        columns: results.meta.fields,
        totalRows: results.data.length
      });
    },
    error: (error) => {
      res.status(500).json({ error: error.message });
    }
  });
});

app.post('/api/query', async (req, res) => {
  const { query, data, columns } = req.body;

  if (!query || !data) {
    return res.status(400).send('Query and data are required.');
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
      You are a data analyst. Given the following CSV columns and a sample of the data, answer the user's query.
      
      Columns: ${JSON.stringify(columns)}
      Sample Data (first 5 rows): ${JSON.stringify(data.slice(0, 5))}
      
      User Query: "${query}"
      
      Instructions:
      1. Analyze the query and the data.
      2. If the query asks for a trend, comparison, or distribution, suggest a chart.
      3. Process the data to answer the query. If you need to aggregate (sum, average, count), do so.
      4. Return ONLY a valid JSON object with the following structure:
      {
        "answer": "A brief text summary of the answer",
        "chartData": [ { "name": "label", "value": 123 }, ... ],
        "chartType": "bar" | "line" | "pie" | "none",
        "xAxis": "column_name",
        "yAxis": "column_name",
        "insight": "A deeper insight or observation"
      }
      
      Important: Ensure the chartData is an array of objects suitable for Recharts.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();
    
    // Clean JSON response
    text = text.replace(/```json|```/gi, '').trim();
    
    const jsonResponse = JSON.parse(text);
    res.json(jsonResponse);
  } catch (error) {
    console.error('AI Error:', error);
    res.status(500).json({ error: 'Failed to process query with AI' });
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
