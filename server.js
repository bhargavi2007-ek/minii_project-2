const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());        // parse JSON bodies
app.use(cors());
app.use(express.static('.'));   // serve frontend files (index.html, css, js)

// 🔗 MongoDB Connection
const MONGO_URI = "mongodb://localhost:27017/realestate";
mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch(err => console.error("❌ MongoDB connection error:", err.message));

// 📌 Schema & Model
const listingSchema = new mongoose.Schema({
  title: { type: String, required: true },
  location: { type: String, required: true },
  price: { type: Number, required: true },
  image: { type: String, required: true }
});
const Listing = mongoose.model('Listing', listingSchema);

// 📌 GET Listings (with optional filters)
app.get('/api/listings', async (req, res) => {
  try {
    let query = {};

    // Search filter
    if (req.query.search) {
      query.$or = [
        { title: new RegExp(req.query.search, 'i') },
        { location: new RegExp(req.query.search, 'i') }
      ];
    }

    // Price filter (Indian ranges)
    if (req.query.price) {
      if (req.query.price === 'low') query.price = { $lt: 1000000 };                // < ₹10 lakh
      if (req.query.price === 'mid') query.price = { $gte: 1000000, $lte: 5000000 }; // ₹10–50 lakh
      if (req.query.price === 'high') query.price = { $gt: 5000000 };               // > ₹50 lakh
    }

    const listings = await Listing.find(query);
    res.json(listings);
  } catch (err) {
    console.error("❌ Error fetching listings:", err);
    res.status(500).json({ error: "Server error while fetching listings" });
  }
});

// 📌 POST Add Listing (Admin Portal)
app.post('/api/listings', async (req, res) => {
  try {
    const { title, location, price, image } = req.body;

    if (!title || !location || !price || !image) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const newListing = new Listing({ title, location, price, image });
    await newListing.save();

    res.json({ message: "✅ Listing added successfully", listing: newListing });
  } catch (err) {
    console.error("❌ Error saving listing:", err);
    res.status(500).json({ error: "Server error while saving listing" });
  }
});

// 🚀 Start Server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
