const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");
require("dotenv").config(); // Load environment variables

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Connect to MongoDB Atlas
mongoose.connect("mongodb+srv://moraa:Pa9GRXVOzcxzLW4c@hotels.lz29cgn.mongodb.net/hotelRecommendations?retryWrites=true&w=majority", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
  
const db = mongoose.connection;
db.on("error", console.error.bind(console, "MongoDB connection error:"));
db.once("open", () => {
  console.log("Connected to MongoDB Atlas");
});

// Define the Hotel schema
const hotelSchema = new mongoose.Schema({
  hotelCode: Number,
  title: String,
  subtitle: String,
  price: Number,
  ratings: Number,
  city: String,
  benefits: [String],
  images: [{ imageUrl: String, accessibleText: String }],
  reviews: [
    { reviewerName: String, rating: Number, review: String, verified: Boolean },
  ],
});

const Hotel = mongoose.model("Hotel", hotelSchema);

// Recommendations endpoint
app.get("/recommendations", async (req, res) => {
  const { city, priceStart, priceEnd, rating, sortBy, benefits } = req.query;

  try {
    // Build the query
    let query = {
      city: city.toLowerCase(),
      price: { $gte: parseFloat(priceStart), $lte: parseFloat(priceEnd) },
      ratings: { $gte: parseFloat(rating) - 0.5, $lte: parseFloat(rating) + 0.5 },
    };

    if (benefits) {
      const benefitsArray = benefits.split(",");
      query.benefits = { $all: benefitsArray };
    }

    let hotels = await Hotel.find(query);

    // Apply sorting
    if (sortBy === "priceLowToHigh") {
      hotels = hotels.sort((a, b) => a.price - b.price);
    } else if (sortBy === "priceHighToLow") {
      hotels = hotels.sort((a, b) => b.price - a.price);
    } else if (sortBy === "rating") {
      hotels = hotels.sort((a, b) => b.ratings - a.ratings);
    }

    res.json({ data: hotels });
  } catch (error) {
    console.error("Error fetching recommendations:", error);
    res.status(500).send("Failed to fetch recommendations");
  }
});

// Start the server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
