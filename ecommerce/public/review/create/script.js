document.addEventListener("DOMContentLoaded", async () => {
    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "/auth/login";
        return;
    }

    const username = localStorage.getItem("username") || "User";
    document.getElementById("navUsername").textContent = username;

    const productSelect = document.getElementById("productId");
    const reviewForm = document.getElementById("reviewForm");
    const message = document.getElementById("message");

    // Display success or error messages
    function showMessage(text, success) {
        message.textContent = text;
        message.style.color = success ? "green" : "red";
    }

    // Retrieve products for the dropdown
    try {
        const response = await fetch("/api/product/retrieve/all", {
            headers: {
                Authorization: "Bearer " + token
            }
        });

        const data = await response.json();

        if (response.ok && data.success) {
            data.products.forEach(product => {
                const option = document.createElement("option");
                option.value = product.id;
                option.textContent = product.name;
                productSelect.appendChild(option);
            });

            // Select product from URL if provided
            const params = new URLSearchParams(window.location.search);
            const productId = params.get("productId");

            if (productId) {
                productSelect.value = productId;
            }
        } else {
            showMessage(data.message || "Failed to load products.", false);
        }
    } catch (error) {
        showMessage("Unable to load products.", false);
    }

    // Submit a new review
    reviewForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const productId = Number(productSelect.value);
        const rating = Number(document.getElementById("rating").value);
        const reviewText = document.getElementById("reviewText").value.trim();

        try {
            const response = await fetch("/api/review/create", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: "Bearer " + token
                },
                body: JSON.stringify({
                    productId,
                    rating,
                    reviewText
                })
            });

            const data = await response.json();

            if (response.ok && data.success) {
                showMessage("Review created successfully!", true);
                reviewForm.reset();
            } else {
                showMessage(data.message || "Failed to create review.", false);
            }
        } catch (error) {
            showMessage("Unable to submit review.", false);
        }
    });
});

// Logout
function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("role");
    window.location.href = "/auth/login";
}