const API_BASE_URL = "http://localhost:8081/api";

// HTML Elements
const reviewForm = document.getElementById("review-form");
const businessInput = document.getElementById("business");
const feedbackInput = document.getElementById("feedback");
const formMessage = document.getElementById("form-message");
const emptyReviews = document.getElementById("empty-reviews");
const characterCount = document.getElementById("character-count");
const ratingHint = document.getElementById("rating-hint");

const currentYear = document.getElementById("current-year");

// Reviews Container
let reviewsList = document.getElementById("reviews-list");

if (!reviewsList) {
    reviewsList = document.createElement("div");
    reviewsList.id = "reviews-list";
    emptyReviews.before(reviewsList);
}

// Remove Hardcoded Sample Review
document.querySelectorAll(".review-item").forEach(item => {
    item.remove();
});

// Logged-in User
const userId = localStorage.getItem("shopmateUserId");

// Business Information
let businesses = [];
let selectedBusiness = null;

// Rating Messages
const ratingMessages = {
    1: "Poor",
    2: "Fair",
    3: "Good",
    4: "Very Good",
    5: "Excellent"
};

// Footer Year
if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}


// ==========================================
// 1. LOAD BUSINESSES
// ==========================================

async function loadBusinesses() {

    try {

        const response = await fetch(`${API_BASE_URL}/business/all`);

        if (!response.ok) {
            throw new Error("Unable to load businesses.");
        }

        businesses = await response.json();

        console.log("Businesses Loaded:", businesses);

    } catch (error) {

        console.error("Business Loading Error:", error);

        formMessage.textContent = "Unable to load businesses.";

    }

}


// ==========================================
// 2. FIND BUSINESS BY NAME
// ==========================================

function findBusinessByName(name) {

    const searchName = name.trim().toLowerCase();

    return businesses.find(business => {

        const businessName =
            business.businessName || business.name;

        return businessName &&
            businessName.trim().toLowerCase() === searchName;

    });

}


// ==========================================
// 3. BUSINESS NAME CHANGE
// ==========================================

businessInput.addEventListener("change", async function () {

    const business = findBusinessByName(this.value);

    if (!business) {

        selectedBusiness = null;

        reviewsList.innerHTML = "";

        emptyReviews.hidden = false;

        emptyReviews.querySelector("h3").textContent =
            "Business Not Found";

        emptyReviews.querySelector("p").textContent =
            "Please enter a registered business name.";

        return;

    }

    selectedBusiness = business;

    emptyReviews.querySelector("h3").textContent =
        "No Reviews Yet";

    emptyReviews.querySelector("p").textContent =
        "Be the first customer to review this business.";

    const businessId = business.businessId || business.id;

    await loadReviews(businessId);

});


// ==========================================
// 4. LOAD REVIEWS
// ==========================================

async function loadReviews(businessId) {

    try {

        const response = await fetch(
            `${API_BASE_URL}/reviews/business/${businessId}`
        );

        if (!response.ok) {
            throw new Error("Unable to fetch reviews.");
        }

        const reviews = await response.json();

        reviewsList.innerHTML = "";

        if (!reviews || reviews.length === 0) {

            emptyReviews.hidden = false;

            return;

        }

        emptyReviews.hidden = true;

        reviews.forEach(review => {

            const name =
                review.customerName ||
                review.userName ||
                review.reviewerName ||
                "Customer";

            const rating = Number(review.rating) || 0;

            const comment =
                review.comment ||
                review.feedback ||
                review.reviewText ||
                "";

            const dateValue =
                review.createdAt ||
                review.reviewDate ||
                review.date;

            const reviewCard = document.createElement("article");
            reviewCard.className = "review-item";

            const avatar = document.createElement("div");
            avatar.className = "review-avatar";
            avatar.textContent = name.charAt(0).toUpperCase();

            const content = document.createElement("div");
            content.className = "review-content";

            const topLine = document.createElement("div");
            topLine.className = "review-topline";

            const details = document.createElement("div");

            const customerName = document.createElement("h3");
            customerName.textContent = name;

            const businessName = document.createElement("p");
            businessName.className = "review-business";
            businessName.textContent =
                selectedBusiness.businessName ||
                selectedBusiness.name;

            details.append(customerName, businessName);

            const stars = document.createElement("span");
            stars.className = "review-stars";

            stars.textContent =
                "★".repeat(Math.min(5, rating)) +
                "☆".repeat(Math.max(0, 5 - rating));

            topLine.append(details, stars);

            const reviewText = document.createElement("p");
            reviewText.className = "review-text";
            reviewText.textContent = comment;

            const date = document.createElement("span");
            date.className = "review-date";

            date.textContent = dateValue
                ? new Date(dateValue).toLocaleDateString()
                : "";

            content.append(topLine, reviewText, date);

            reviewCard.append(avatar, content);

            reviewsList.appendChild(reviewCard);

        });

    } catch (error) {

        console.error("Review Loading Error:", error);

        formMessage.textContent =
            "Unable to load reviews.";

    }

}


// ==========================================
// 5. CHARACTER COUNT
// ==========================================

feedbackInput.addEventListener("input", function () {

    characterCount.textContent =
        `${this.value.length}/500`;

});


// ==========================================
// 6. STAR RATING
// ==========================================

document.querySelectorAll('input[name="rating"]').forEach(input => {

    input.addEventListener("change", function () {

        ratingHint.textContent =
            ratingMessages[this.value];

    });

});


// ==========================================
// 7. SUBMIT REVIEW
// ==========================================

reviewForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    formMessage.textContent = "";

    // Check Login
    if (!userId) {

        formMessage.textContent =
            "Please login again before submitting a review.";

        return;

    }

    // Find Business
    selectedBusiness = findBusinessByName(businessInput.value);

    if (!selectedBusiness) {

        formMessage.textContent =
            "Please enter a valid registered business name.";

        return;

    }

    // Get Business ID
    const businessId =
        selectedBusiness.businessId || selectedBusiness.id;

    // Get Rating
    const selectedRating =
        document.querySelector('input[name="rating"]:checked');

    if (!selectedRating) {

        formMessage.textContent =
            "Please select a rating.";

        return;

    }

    // Get Feedback
    const comment = feedbackInput.value.trim();

    if (!comment) {

        formMessage.textContent =
            "Please write your review.";

        return;

    }

    // Review Request Data
    const reviewData = {
        userId: Number(userId),
        businessId: Number(businessId),
        rating: Number(selectedRating.value),
        comment: comment
    };

    const submitButton =
        reviewForm.querySelector(".submit-button");

    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";

    try {

        const response = await fetch(
            `${API_BASE_URL}/reviews`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(reviewData)
            }
        );

        const result = await response.text();

        if (!response.ok) {

            throw new Error(
                result || "Review submission failed."
            );

        }

        formMessage.textContent =
            "Review submitted successfully!";

        formMessage.style.color = "green";

        // Reset Form
        reviewForm.reset();

        characterCount.textContent = "0/500";

        ratingHint.textContent = "Select your rating";

        // Reload Reviews
        await loadReviews(businessId);

    } catch (error) {

        console.error("Review Submission Error:", error);

        formMessage.textContent = error.message;

        formMessage.style.color = "red";

    } finally {

        submitButton.disabled = false;

        submitButton.innerHTML =
            'Submit Review <span aria-hidden="true">→</span>';

    }

});


// ==========================================
// 8. INITIALIZE
// ==========================================

loadBusinesses();