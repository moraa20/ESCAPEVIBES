import React, { useState, useEffect } from "react";
import "./recommendations.css";
import CustomHotelViewCard from "./CustomHotelViewCard";

const Recommendations = () => {
    console.log(CustomHotelViewCard);
    const [recommendations, setRecommendations] = useState([]); // Personalized recommendations
    const [broadRecommendations, setBroadRecommendations] = useState([]); // Randomized diverse hotels
    const [filteredRecommendations, setFilteredRecommendations] = useState([]); // Filtered hotels
    const [favorites, setFavorites] = useState([]); // Favorited hotels
    const [locationFilter, setLocationFilter] = useState(""); // Location filter
    const [priceFilter, setPriceFilter] = useState(Infinity); // Price filter
    const [amenityFilter, setAmenityFilter] = useState([]); // Amenities filter
    const [loading, setLoading] = useState(true); // Loading state
    const [error, setError] = useState(null); // Error handling

    // Fetch personalized recommendations
    useEffect(() => {
        const userId = localStorage.getItem("userId") || "64e547b2f3a8273f056e9b45"; // Ensure valid userId
        console.log(`Fetching recommendations for userId: ${userId}`);

        fetch("http://localhost:5000/api/users/personalizedRecommendations", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`, // Include JWT token
            },
            body: JSON.stringify({ userId }),
        })
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`Failed to fetch recommendations: ${response.statusText}`);
                }
                return response.json();
            })
            .then((data) => {
                console.log("Received recommendations:", data); // Log fetched data from backend
                setRecommendations(data || []);
                generateBroadRecommendations(data || []);
                setFilteredRecommendations(data || []);
                setLoading(false);
            })
            .catch((error) => {
                console.error("Error fetching recommendations:", error);
                setError(`Failed to fetch personalized recommendations: ${error.message}`);
                setLoading(false);
            });
    }, []);

    // Generate broad recommendations
    const generateBroadRecommendations = (hotels) => {
        const shuffled = hotels.sort(() => Math.random() - 0.5); // Randomize hotels
        const selectedHotels = [];
        const citiesSeen = new Set();

        for (let hotel of shuffled) {
            if (!citiesSeen.has(hotel.city)) {
                selectedHotels.push(hotel);
                citiesSeen.add(hotel.city);

                if (selectedHotels.length === 15) break; // Limit to 15 hotels
            }
        }

        console.log("Generated broad recommendations:", selectedHotels); // Log broad recommendations
        setBroadRecommendations(selectedHotels);
    };

    // Apply filters
    useEffect(() => {
        const filtered = recommendations.filter((hotel) => {
            const matchesLocation = !locationFilter || hotel.city?.toLowerCase().includes(locationFilter.toLowerCase());
            const matchesPrice = hotel.price <= (priceFilter || Infinity);
            const matchesAmenities =
                amenityFilter.length === 0 ||
                amenityFilter.every((amenity) =>
                    hotel.benefits?.map((b) => b.toLowerCase()).includes(amenity.toLowerCase())
                );
            return matchesLocation && matchesPrice && matchesAmenities;
        });
        console.log("Filtered recommendations:", filtered); // Log filtered recommendations
        setFilteredRecommendations(filtered);
    }, [locationFilter, priceFilter, amenityFilter, recommendations]);

    // Handle amenity filter changes
    const handleAmenityChange = (e, amenity) => {
        setAmenityFilter((prev) =>
            e.target.checked ? [...prev, amenity] : prev.filter((a) => a !== amenity)
        );
        console.log("Updated amenity filter:", amenityFilter); // Log amenity filter changes
    };

    // Toggle favorite hotels
    const toggleFavorite = (hotelCode) => {
        setFavorites((prev) => {
            const updatedFavorites = prev.includes(hotelCode)
                ? prev.filter((fav) => fav !== hotelCode) // Remove favorite
                : [...prev, hotelCode]; // Add favorite

            console.log("Updated favorites list:", updatedFavorites); // Log the actual updated state
            return updatedFavorites; // Update the state
        });
    };

    // Persist favorites in localStorage
    useEffect(() => {
        const savedFavorites = JSON.parse(localStorage.getItem("favorites") || "[]");
        setFavorites(savedFavorites);
    }, []);

    useEffect(() => {
        localStorage.setItem("favorites", JSON.stringify(favorites));
    }, [favorites]);

    // Loading and error handling
    if (loading) return <p>Loading recommendations, please wait...</p>;
    if (error) return <p className="error-message">Error: {error}. Please refresh the page.</p>;
    return (
        <div className="recommendations-container">
            <h1>Tailored Stays</h1>

            {/* Filter Section */}
            <div className="filter-container">
                <label>
                    Location:
                    <input
                        type="text"
                        placeholder="Enter city"
                        onChange={(e) => setLocationFilter(e.target.value)}
                    />
                </label>
                <label>
                    Max Price:
                    <input
                        type="number"
                        placeholder="Enter maximum price"
                        onChange={(e) => setPriceFilter(Number(e.target.value))}
                    />
                </label>
                <label>
                    Amenities:
                    <input
                        type="checkbox"
                        onChange={(e) => handleAmenityChange(e, "Free Wi-Fi")}
                    />{" "}
                    Free Wi-Fi
                    <input
                        type="checkbox"
                        onChange={(e) => handleAmenityChange(e, "Spa services")}
                    />{" "}
                    Spa Services
                </label>
            </div>

            {/* Filtered Recommendations */}
            <div>
                <h2>Filtered Hotels</h2>
                <div className="recommendations-grid">
                    {filteredRecommendations.length > 0 ? (
                        filteredRecommendations.map((hotel) => (
                            <CustomHotelViewCard
                                key={hotel._id || hotel.hotelCode}
                                id={hotel._id || hotel.hotelCode}
                                image={hotel.images && hotel.images[0]} // Use the first image or fallback
                                title={hotel.title}
                                subtitle={hotel.subtitle || "Discover luxury and comfort"}
                                benefits={hotel.benefits || []}
                                price={hotel.price || "N/A"}
                                ratings={hotel.ratings || 0}
                                onFavorite={() => toggleFavorite(hotel.hotelCode || hotel._id)}
                                isFavorite={favorites.includes(hotel.hotelCode || hotel._id)}
                            />
                        ))
                    ) : (
                        <p>No filtered recommendations available.</p>
                    )}
                </div>
            </div>

            {/* Personalized Recommendations */}
            <div>
                <h2>Personalized Stays for you</h2>
                <div className="recommendations-grid">
                    {recommendations.length > 0 ? (
                        recommendations.map((hotel) => (
                            <CustomHotelViewCard
                                key={hotel._id || hotel.hotelCode}
                                id={hotel._id || hotel.hotelCode}
                                image={hotel.images && hotel.images[0]}
                                title={hotel.title}
                                subtitle={hotel.subtitle || "Subtitle not available"}
                                benefits={hotel.benefits || []}
                                price={hotel.price || "N/A"}
                                ratings={hotel.ratings || 0}
                                onFavorite={() => toggleFavorite(hotel.hotelCode || hotel._id)}
                                isFavorite={favorites.includes(hotel.hotelCode || hotel._id)}
                            />
                        ))
                    ) : (
                        <p>No personalized recommendations available.</p>
                    )}
                </div>
            </div>

            {/* Broad Recommendations */}
            <div>
                <h2>Unique & Diverse Hotels</h2>
                <div className="recommendations-grid">
                    {broadRecommendations.length > 0 ? (
                        broadRecommendations.map((hotel) => (
                            <CustomHotelViewCard
                                key={hotel._id || hotel.hotelCode}
                                id={hotel._id || hotel.hotelCode}
                                image={hotel.images && hotel.images[0]}
                                title={hotel.title}
                                subtitle={hotel.subtitle || "Subtitle not available"}
                                benefits={hotel.benefits || []}
                                price={hotel.price || "N/A"}
                                ratings={hotel.ratings || 0}
                                onFavorite={() => toggleFavorite(hotel.hotelCode || hotel._id)}
                                isFavorite={favorites.includes(hotel.hotelCode || hotel._id)}
                            />
                        ))
                    ) : (
                        <p>No diverse recommendations available.</p>
                    )}
                </div>
            </div>
        </div>
    );


};

export default Recommendations;
