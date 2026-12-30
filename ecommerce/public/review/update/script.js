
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

    const form = document.getElementById("reviewForm");
    const message = document.getElementById("message");
    const submitButton = form.querySelector(".btn-submit");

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

        // Populate the form with existing review details
        document.getElementById("productId").value =
            "Product #" + (review.productId ?? review.product_id);

        document.getElementById("rating").value = review.rating;

        document.getElementById("reviewText").value =
            review.reviewText ?? review.review_text ?? "";

        submitButton.disabled = false;

    } catch (err) {
        message.textContent = err.message;
        message.style.color = "red";
        return;
    }

    // Submit the updated review
    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const rating = Number(
            document.getElementById("rating").value
        );

        const reviewText =
            document.getElementById("reviewText").value.trim();

        if (!reviewText || rating < 1 || rating > 5) {
            message.textContent = "Please enter a valid rating and review.";
            message.style.color = "red";
            return;
        }

        submitButton.disabled = true;

        try {
            const response = await fetch(
                "/api/review/update/" + reviewId,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: "Bearer " + token
                    },
                    body: JSON.stringify({
                        rating,
                        reviewText
                    })
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Failed to update review.");
            }

            message.textContent = "Review updated successfully!";
            message.style.color = "green";

        } catch (err) {
            message.textContent = err.message;
            message.style.color = "red";
        } finally {
            submitButton.disabled = false;
        }
    });
});

// Logout
function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    window.location.href = "/auth/login";
}
