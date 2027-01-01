const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listing.js")
const path = require("path");
const methodOverride = require('method-override');
const ejsMate = require('ejs-mate');
const wrapAsync = require('./utils/wrapAsync.js');
const ExpressError = require('./utils/ExpressError.js');
const {listingSchema} = require('./schema.js');
const Review = require("./models/review.js");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({extended: true}));
app.use(methodOverride("_method"));
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname, '/public')));

app.listen(8080, () => {
    console.log("Server is running on http://localhost:8080");
});

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

main().then(() => {
    console.log("Connection Successful");
}).catch((err) => {
    console.log("Connection Failed- ", err);
})

async function main() {
    await mongoose.connect(MONGO_URL);
}

app.get('/', (req, res) => {
    res.send("I am Groot!");
});

const validateListing = (req, res, next) => {
    let {error} = listingSchema.validate(req.body);
    if(error){
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else{
        next();
    }
}

// app.get('/listing', async(req, res) => {
//     let listing1 = new Listing({
//         title: "Shantai villa",
//         description: "Villa near beach and Stadium",
//         price: 15000,
//         location: "mumbai, near church gate",
//         country: "India"
//     });
//     await listing1.save();
//     res.send("Data is Saving!");
// });

// Index Route
app.get('/listings', wrapAsync(async (req, res) => {
    let allListings = await Listing.find();
    res.render("./listing/index.ejs", {allListings});
})
)

app.get('/listings/new', (req, res) => {
    res.render('./listing/new.ejs');
})

app.get('/listings/:id', wrapAsync(async (req, res) => {
    let {id} = req.params;
    let listing = await Listing.findById(id);
    res.render('./listing/show.ejs', {listing});
}))

app.post('/listings', validateListing, wrapAsync(async (req, res, next) => {
    let newListing = new Listing(req.body.listing);
    await newListing.save();
    res.redirect('/listings');
    })
)

app.get('/listing/:id/edit', wrapAsync(async (req, res) => {
    let {id} = req.params;
    let listing = await Listing.findById(id);
    res.render('./listing/edit.ejs', {listing});
}))

app.put('/listings/:id', validateListing, wrapAsync(async (req, res) => {
    if(!req.body.listing){
        throw new ExpressError(400, "Send valid data for listing.");
    }
    let {id} = req.params;
    await Listing.findByIdAndUpdate(id, {... req.body.listing});
    res.redirect(`/listings/${id}`);
}))

app.delete('/listings/:id', wrapAsync(async (req, res) => {
    let {id} = req.params;
    await Listing.findByIdAndDelete(id);
    res.redirect('/listings');
}))

// Review Routes

app.post('/listings/:id/reviews', async (req, res) => {
    let listing = await Listing.findById(req.params.id);
    let newReview = new Review(req.body.review);
    listing.reviews.push(newReview);
    await newReview.save();
    await listing.save();
    console.log(listing);
    res.redirect(`/listings/${listing._id}`);
})

// To handle invalid route
app.all('/*splat', (req, res, next) => {
    throw new ExpressError(404, "Page not found!");
});
// OR
// app.use((req, res, next) => {
//     next(new ExpressError(404, "Page not found"));
// });


// Error Handling Middleware
app.use((err, req, res, next) => {
    let {status = 500, message = "Something went wrong!"} = err;
    res.status(status).render('./listing/error.ejs', {message});
    // res.status(status).send(message);
})