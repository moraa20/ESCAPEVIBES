import React from "react";

const CustomHotelViewCard = ({
    id,
    image,
    title,
    subtitle,
    benefits,
    price,
    ratings,
    onFavorite,
    isFavorite,
}) => {
    const imageUrl = image?.imageUrl || "https://via.placeholder.com/220x140";
    const altText = image?.accessibleText || "No image available";

    return (
        <div className="bg-white rounded-2xl shadow-md p-4 transition-transform hover:-translate-y-1 hover:shadow-lg font-jost text-black">
            {/* Image Section */}
            <div className="w-full h-[160px] overflow-hidden rounded-lg mb-3">
                <img
                    src={imageUrl}
                    alt={altText}
                    className="w-full h-full object-cover transition-transform hover:scale-105"
                />
            </div>

            {/* Details Section */}
            <h3 className="text-xl font-semibold text-[#D4AF37] mb-1">{title || "No Title Available"}</h3>
            <p className="text-sm text-gray-700 mb-2">{subtitle || "No Subtitle Available"}</p>

            <ul className="mb-3 list-disc pl-5">
                {benefits?.length > 0 ? (
                    benefits.map((benefit, idx) => (
                        <li key={idx} className="text-gray-800">{benefit}</li>
                    ))
                ) : (
                    <li className="text-gray-500">No benefits available</li>
                )}
            </ul>

            {/* Price & Actions */}
            <div className="flex justify-between items-center">
                <div>
                    <p className="text-lg font-bold">KSh {price || "N/A"}</p>
                    <p className="text-sm text-gray-600">Ratings: {ratings || "No ratings"}</p>
                </div>
                <button
                    className={`px-4 py-2 rounded-md border-2 transition-all font-medium ${
                        isFavorite
                            ? "bg-[#D4AF37] border-[#D4AF37] text-black"
                            : "border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37] hover:text-black"
                    }`}
                    onClick={onFavorite}
                >
                    {isFavorite ? "❤️ Favorited" : "🤍 Favorite"}
                </button>
            </div>
        </div>
    );
};

export default CustomHotelViewCard;
