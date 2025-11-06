// Import required packages
const express = require('express');
const cors = require('cors');
const axios = require('axios');

// **FIX:** This line is essential. It loads all variables from your .env file
// into 'process.env'
require('dotenv').config();

// --- Configuration ---
const app = express();
const PORT = process.env.PORT || 3001;

// --- Middleware ---
// Allow requests from your React app
app.use(cors());
// Allow the server to understand JSON
app.use(express.json());

// --- API Endpoints ---

/**
 * 1. QUOTE API
 */
app.get('/api/quote', async (req, res) => {
  try {
    // **FIX:** Changed 'http...' to 'https://'
    const response = await axios.get('https://api.quotable.io/random');

    // Send the data back to our React app
    res.json({
      content: response.data.content,
      author: response.data.author,
    });
  } catch (error) {
    // This will log network errors (like CERT_HAS_EXPIRED from your log)
    console.error('Error fetching quote:', error.message);
    res.status(500).json({ error: 'Failed to fetch quote.' });
  }
});

/**
 * 2. WEATHER API
 */
app.get('/api/weather', async (req, res) => {
  try {
    const city = 'London'; // Hardcode for testing
    
    // **FIX:** This reads the key from your .env file
    const API_KEY = process.env.WEATHER_API_KEY;

    // This check helps you debug your .env file
    if (!API_KEY) {
      throw new Error('WEATHER_API_KEY is not defined. Check your .env file and restart the server.');
    }

    // **FIX:** Changed 'http...' to 'https://' and used the ${API_KEY} variable
    const API_URL = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;
    
    const response = await axios.get(API_URL);

    // Simplify the response as required
    const simplifiedData = {
      temp: response.data.main.temp,
      condition: response.data.weather[0].description,
      location: response.data.name,
    };

    res.json(simplifiedData);
  } catch (error) {
    console.error('Error fetching weather:', error.message);
    res.status(500).json({ error: 'Failed to fetch weather data.' });
  }
});

/**
 * 3. CURRENCY API
 */
app.get('/api/currency', async (req, res) => {
  try {
    const { amount } = req.query;

    if (!amount) {
      return res.status(400).json({ error: 'Amount query parameter is required.' });
    }

    // **FIX:** This reads the key from your .env file
    const API_KEY = process.env.CURRENCY_API_KEY;

    // This check helps you debug your .env file
    if (!API_KEY) {
      throw new Error('CURRENCY_API_KEY is not defined. Check your .env file and restart the server.');
    }

    // **FIX:** Changed 'http...' to 'https://' and replaced the placeholder 'YOUR_API_KEY'
    // with the actual ${API_KEY} variable.
    const API_URL = `https://v6.exchangerate-api.com/v6/${API_KEY}/latest/INR`;
    
    const response = await axios.get(API_URL);

    const rates = response.data.conversion_rates;
    const inrAmount = parseFloat(amount);

    // Perform the calculation
    const converted = {
      usd: (inrAmount * rates.USD).toFixed(2),
      eur: (inrAmount * rates.EUR).toFixed(2),
    };

    res.json(converted);
  } catch (error) {
    console.error('Error fetching currency rates:', error.message);
    res.status(500).json({ error: 'Failed to fetch currency data.' });
  }
});

// --- Start the Server ---
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});