let allProducts = [];
let reviewRequestId = 0;

document.addEventListener("DOMContentLoaded", () => {
  const username = localStorage.getItem("username") || "User";
  document.getElementById("navUsername").textContent = username;

  const token = localStorage.getItem("token");

  if (!token) {
    window.location.href = "/auth/login";
    return;
  }

  loadProducts();
});

// Handle comment button clicks
document.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");

  if (!button || button.disabled) return;

  const action = button.dataset.action;
  const reviewId = Number(button.dataset.reviewId);
  const commentId = Number(button.dataset.commentId);

  event.preventDefault();

  button.disabled = true;

  try {
    if (action === "post-comment") {
      await createComment(reviewId);
    } else if (action === "reply") {
      toggleReply(commentId);
    } else if (action === "post-reply") {
      await createComment(reviewId, commentId);
    } else if (action === "delete-comment") {
      await deleteComment(commentId, reviewId);
    }
  } finally {
    button.disabled = false;
  }
});

// Send authenticated API requests
async function apiRequest(url, method = "GET", body = null) {
  const options = {
    method,
    headers: {
      Authorization: "Bearer " + localStorage.getItem("token"),
      "Content-Type": "application/json"
    }
  };

  if (body !== null) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(url, options);
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Request failed.");
  }

  return data;
}

// Prevent HTML injection
function escapeHtml(value) {
  const element = document.createElement("div");
  element.textContent = value ?? "";

  return element.innerHTML
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Create a comment or reply
async function createComment(reviewId, parentCommentId = null) {
  const inputId = parentCommentId === null
    ? `comment-input-${reviewId}`
    : `reply-input-${parentCommentId}`;

  const input = document.getElementById(inputId);

  if (!input) {
    alert("Comment input not found.");
    return;
  }

  const commentText = input.value.trim();

  if (!commentText) {
    alert("Please enter a comment.");
    return;
  }

  try {
    const data = await apiRequest("/api/comment/create", "POST", {
      reviewId,
      commentText,
      parentCommentId
    });

    input.value = "";

    await loadComments(reviewId);

    alert(data.message);

  } catch (err) {
    alert(err.message);
  }
}

// Delete a comment
async function deleteComment(commentId, reviewId) {
  if (!confirm("Delete this comment and its replies?")) {
    return;
  }

  try {
    const data = await apiRequest(
      `/api/comment/delete/${commentId}`,
      "DELETE"
    );

    await loadComments(reviewId);

    alert(data.message);

  } catch (err) {
    alert(err.message);
  }
}

// Retrieve comments belonging to a review
async function loadComments(reviewId) {
  const container = document.getElementById(`comments-${reviewId}`);

  if (!container) return;

  try {
    const data = await apiRequest(
      `/api/comment/retrieve/${reviewId}`
    );

    const comments = data.comments;

    if (comments.length === 0) {
      container.textContent = "No comments yet.";
      return;
    }

    container.innerHTML = renderComments(
      comments,
      reviewId,
      null
    );

  } catch (err) {
    container.textContent = err.message;
  }
}

// Render comments and nested replies
function renderComments(comments, reviewId, parentId) {
  const memberId = Number(localStorage.getItem("memberId"));

  return comments.filter(comment => {
    const parent = comment.parentCommentId
      ?? comment.parent_comment_id
      ?? null;

    return parentId === null
      ? parent === null
      : Number(parent) === Number(parentId);

  }).map(comment => {
    const commentId = Number(comment.id);

    const authorId = Number(
      comment.memberId ?? comment.member_id
    );

    const commentText =
      comment.commentText ?? comment.comment_text;

    const isOwner = authorId === memberId;

    const author = isOwner
      ? localStorage.getItem("username")
      : comment.memberUsername || `Member #${authorId}`;

    return `
      <div class="comment-card">

        <strong>${escapeHtml(author)}</strong>

        <p>${escapeHtml(commentText)}</p>

        <button type="button"
          class="btn-comment"
          data-action="reply"
          data-comment-id="${commentId}">
          Reply
        </button>

        ${isOwner ? `
          <button type="button"
            class="btn-delete-comment"
            data-action="delete-comment"
            data-comment-id="${commentId}"
            data-review-id="${reviewId}">
            Delete
          </button>
        ` : ""}

        <div id="reply-form-${commentId}" hidden>

          <textarea
            id="reply-input-${commentId}"
            class="comment-input"
            placeholder="Write a reply..."></textarea>

          <button type="button"
            class="btn-comment"
            data-action="post-reply"
            data-review-id="${reviewId}"
            data-comment-id="${commentId}">
            Post Reply
          </button>

        </div>

        <div class="comment-replies">
          ${renderComments(comments, reviewId, commentId)}
        </div>

      </div>
    `;
  }).join("");
}

// Show or hide reply form
function toggleReply(commentId) {
  const form = document.getElementById(
    `reply-form-${commentId}`
  );

  if (form) {
    form.hidden = !form.hidden;
  }
}

// Retrieve reviews and display them in a pop-up
async function loadProductReviews(productId) {
  const modal = document.getElementById("reviewModal");
  const container = document.getElementById("reviewModalContent");

  const requestId = ++reviewRequestId;

  const product = allProducts.find(
    p => Number(p.id) === Number(productId)
  );

  document.getElementById("reviewModalTitle").textContent =
    product ? product.name : "Customer Reviews";

  container.textContent = "Loading reviews...";

  if (!modal.open) {
    modal.showModal();
  }

  try {
    const data = await apiRequest(
      `/api/product/retrieve/${productId}`
    );

    if (requestId !== reviewRequestId || !modal.open) {
      return;
    }

    const reviews = data.reviews;
    const username = localStorage.getItem("username");

    if (reviews.length === 0) {
      container.textContent = "No reviews yet.";
      return;
    }

    container.innerHTML = `
      <h3>Customer Reviews (${reviews.length})</h3>

      ${reviews.map(review => `
        <div class="customer-review">

          <strong>
            ${escapeHtml(review.memberUsername)}
          </strong>

          <p class="review-rating">${"⭐".repeat(review.rating)} (${review.rating}/5)</p>

          <p>${escapeHtml(review.reviewText)}</p>

          <h4>Comments</h4>

          <div class="comments-list"
            id="comments-${Number(review.id)}">
            Loading comments...
          </div>

          ${review.memberUsername !== username ? `
            <textarea
              id="comment-input-${Number(review.id)}"
              class="comment-input"
              placeholder="Write a comment..."></textarea>

            <button type="button"
              class="btn-comment"
              data-action="post-comment"
              data-review-id="${Number(review.id)}">
              Post Comment
            </button>
          ` : ""}

        </div>
      `).join("")}
    `;

    await Promise.all(
      reviews.map(review => loadComments(Number(review.id)))
    );

  } catch (err) {
    if (requestId === reviewRequestId && modal.open) {
      container.textContent = err.message;
    }
  }
}

// Close customer reviews pop-up
function closeReviewModal() {
  reviewRequestId++;
  document.getElementById("reviewModal").close();
}

// Retrieve all products
async function loadProducts() {
  try {
    const data = await apiRequest(
      "/api/product/retrieve/all"
    );

    allProducts = data.products;
    renderProducts(allProducts);

  } catch (err) {
    showError(err.message);
  }
}

// Display products
function renderProducts(products) {
  const grid = document.getElementById("productGrid");
  const countEl = document.getElementById("productCount");

  countEl.textContent =
    `Showing ${products.length} product${products.length !== 1 ? "s" : ""}`;

  if (products.length === 0) {
    grid.innerHTML = `
      <div class="no-results">
        <div class="no-results-icon">🔍</div>
        <h3>No products found</h3>
        <p>Try adjusting your search or filter.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = products.map(p => {
    const stockClass = p.stockQuantity === 0
      ? "out"
      : p.stockQuantity < 20 ? "low" : "";

    const stockLabel = p.stockQuantity === 0
      ? "Out of Stock"
      : `${p.stockQuantity} in stock`;

    return `
      <div class="product-card">

        <div class="product-image-wrapper">

          <div class="product-image-placeholder">
            🍶
          </div>

          <span class="product-type-badge">
            ${escapeHtml(p.productType || "Bottle")}
          </span>

        </div>

        <div class="product-body">

          <div class="product-name">
            ${escapeHtml(p.name)}
          </div>

          <div class="product-description">
            ${escapeHtml(p.description || "No description available.")}
          </div>

          <div class="product-country">
            🌏 Made in ${escapeHtml(p.country || "N/A")}
          </div>

          <div class="product-meta">

            <span class="product-price">
              S$${parseFloat(p.unitPrice).toFixed(2)}
            </span>

            <span class="product-stock ${stockClass}">
              ${escapeHtml(stockLabel)}
            </span>

          </div>

          <button type="button"
            class="btn-review"
            onclick="goToReview(${Number(p.id)})">
            ✍️ Write a Review
          </button>

          <button type="button"
            class="btn-view-reviews"
            onclick="loadProductReviews(${Number(p.id)})">
            View Reviews
          </button>

        </div>

      </div>
    `;
  }).join("");
}

// Search, filter and sort products
function filterProducts() {
  const search = document.getElementById(
    "searchInput"
  ).value.toLowerCase();

  const category = document.getElementById(
    "categoryFilter"
  ).value;

  const sort = document.getElementById(
    "sortFilter"
  ).value;

  let filtered = allProducts.filter(p => {
    const matchSearch =
      p.name.toLowerCase().includes(search) ||
      (p.description &&
        p.description.toLowerCase().includes(search));

    const matchCategory =
      !category || p.productType === category;

    return matchSearch && matchCategory;
  });

  if (sort === "price-asc") {
    filtered.sort((a, b) => a.unitPrice - b.unitPrice);

  } else if (sort === "price-desc") {
    filtered.sort((a, b) => b.unitPrice - a.unitPrice);

  } else if (sort === "name-asc") {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  }

  renderProducts(filtered);
}

// Navigate to create review page
function goToReview(productId) {
  const product = allProducts.find(
    p => Number(p.id) === Number(productId)
  );

  if (!product) return;

  localStorage.setItem("selectedProductId", productId);
  localStorage.setItem("selectedProductName", product.name);

  window.location.href = "/review/create";
}

// Logout
function logout() {
  localStorage.clear();
  window.location.href = "/auth/login";
}

// Display error message
function showError(msg) {
  const el = document.getElementById("message");

  el.textContent = msg;
  el.className = "message error";
}