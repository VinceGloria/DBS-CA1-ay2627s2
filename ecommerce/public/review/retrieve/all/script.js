document.addEventListener("DOMContentLoaded", async () => {
    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "/auth/login";
        return;
    }

    const username = localStorage.getItem("username") || "User";
    document.getElementById("navUsername").textContent = username;

    await loadReviews();
});

// Retrieve reviews from the API
async function loadReviews() {
    const token = localStorage.getItem("token");
    const reviewsList = document.getElementById("reviewsList");
    const reviewCount = document.getElementById("reviewCount");
    const message = document.getElementById("message");

    try {
        const response = await fetch("/api/review/retrieve/all", {
            headers: {
                Authorization: "Bearer " + token
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Failed to retrieve reviews.");
        }

        const reviews = data.reviews;

        reviewCount.textContent = `Showing ${reviews.length} reviews`;
        reviewsList.innerHTML = "";

        if (reviews.length === 0) {
            reviewsList.textContent = "You have not written any reviews yet.";
            return;
        }

        reviews.forEach(review => {
            const card = document.createElement("div");
            card.className = "review-card";

            const title = document.createElement("h3");
            title.textContent = `Product #${review.productId}`;

            const rating = document.createElement("p");
            rating.className = "review-rating";
            rating.textContent = "⭐".repeat(review.rating)
                + ` (${review.rating}/5)`;

            const text = document.createElement("p");
            text.className = "review-text";
            text.textContent = review.reviewText;

            const actions = document.createElement("div");
            actions.className = "review-actions";

            const editButton = document.createElement("a");
            editButton.className = "btn-edit";
            editButton.textContent = "Edit Review";
            editButton.href = `/review/update?id=${review.id}`;

            const deleteButton = document.createElement("a");
            deleteButton.className = "btn-delete";
            deleteButton.textContent = "Delete Review";
            deleteButton.href = `/review/delete?id=${review.id}`;

            actions.append(editButton, deleteButton);
            card.append(title, rating, text, actions);
            reviewsList.appendChild(card);
        });

    } catch (err) {
        reviewCount.textContent = "Unable to load reviews";
        message.textContent = err.message;
        message.classList.remove("hidden");
        message.style.color = "red";
    }
}

// Logout
function logout() {
    localStorage.clear();
    window.location.href = "/auth/login";
}