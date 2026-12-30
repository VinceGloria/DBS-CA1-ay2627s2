document.addEventListener("DOMContentLoaded", async () => {
    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "/auth/login";
        return;
    }

    const username = localStorage.getItem("username") || "User";
    document.getElementById("navUsername").textContent = username;

    const reviewId = Number(
        new URLSearchParams(window.location.search).get("id")
    );

    const message = document.getElementById("message");
    const deleteButton = document.getElementById("deleteButton");

    // Validate review ID
    if (!Number.isInteger(reviewId) || reviewId <= 0) {
        message.textContent = "Invalid review ID.";
        message.style.color = "red";
        return;
    }

    // Retrieve the existing review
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

        const review = data.reviews.find(
            r => Number(r.id) === reviewId
        );

        if (!review) {
            throw new Error("Review not found.");
        }

        // Display existing review details
        document.getElementById("productId").textContent =
            "Product #" + (review.productId ?? review.product_id);

        document.getElementById("rating").textContent =
            review.rating + "/5";

        document.getElementById("reviewText").textContent =
            review.reviewText ?? review.review_text ?? "";

        deleteButton.disabled = false;

    } catch (err) {
        message.textContent = err.message;
        message.style.color = "red";
        return;
    }

    // Delete the review
    deleteButton.addEventListener("click", async () => {
        deleteButton.disabled = true;

        try {
            const response = await fetch(
                "/api/review/delete/" + reviewId,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: "Bearer " + token
                    }
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Failed to delete review.");
            }

            message.textContent = "Review deleted successfully!";
            message.style.color = "green";

            deleteButton.textContent = "Review Deleted";

            document.querySelector(".back-link").textContent =
                "← Back to My Reviews";

        } catch (err) {
            message.textContent = err.message;
            message.style.color = "red";
            deleteButton.disabled = false;
        }
    });
});

// Logout
function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    window.location.href = "/auth/login";
}