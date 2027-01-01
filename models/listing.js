const mongoose = require("mongoose");

let listingSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    image: {
        filename: String,
        url: {
            type: String,
            default: "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/2b/32/16/d6/caption.jpg?w=900&h=500&s=1",
            set: (v) => v === "" ? "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/2b/32/16/d6/caption.jpg?w=900&h=500&s=1" : v
        }
    }, 
    price: {
        type: Number,
        required: true,
        min: 1000,
    },
    location: {
        type: String,
        required: true
    },
    country: {
        type: String,
        required: true
    },
    reviews: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Review"
    }]
});

let Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;