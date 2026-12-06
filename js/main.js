let allProducts = [];

const url = `https://api.airtable.com/v0/${BASE_ID}/Products`;

fetch(url, {
  headers: {
    Authorization: `Bearer ${AIRTABLE_TOKEN}`
  }
})
  .then(response => response.json())
  .then(data => {
    if (!data.records) throw new Error(data.error ? data.error.type : "No records");
    allProducts = data.records;
    renderProducts(allProducts);
  })
  .catch(error => {
    console.error("Could not load products:", error);
    document.querySelector(".product-grid").innerHTML =
      '<p class="grid-message">Our pieces are taking a moment to arrive. Please refresh, or message us on WhatsApp.</p>';
  });

// Ask Cloudinary for a smaller, web-friendly version of each photo
// (f_auto = best format for the browser, q_auto = smart compression, w_600 = 600px wide)
function smallImage(url) {
  if (!url) return "images/placeholder.jpg";
  return url.replace("/image/upload/", "/image/upload/f_auto,q_auto,w_600/");
}

function renderProducts(records) {
  const grid = document.querySelector(".product-grid");
  grid.innerHTML = "";

  // On the full collection, open with a statement tile instead of a product
  if (records === allProducts) {
    const tile = document.createElement("div");
    tile.className = "statement-tile reveal";
    tile.innerHTML = `<span class="rule"></span><p>A little too pretty<br><em>to give away.</em></p>`;
    grid.appendChild(tile);
  }

  records.forEach(record => {
    const fields = record.fields;

    const card = document.createElement("article");
    card.className = "product-card reveal";

    const enquiry = encodeURIComponent(`Hi Audarya! I'd like to know more about the ${fields.product_name}.`);

    card.innerHTML = `
      <div class="image-wrap">
        <img src="${smallImage(fields.image_url)}" alt="${fields.product_name}" loading="lazy">
      </div>
      <h3>${fields.product_name}</h3>
      <p class="short-line">${fields.short_line || ''}</p>
      <a href="https://wa.me/918810307647?text=${enquiry}" class="text-link" target="_blank" rel="noopener">Enquire</a>
    `;

    grid.appendChild(card);
  });

  watchForReveal();
}

// Fade elements in once they scroll into view
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

function watchForReveal() {
  document.querySelectorAll(".reveal:not(.is-visible)").forEach(el => revealObserver.observe(el));
}
watchForReveal();

function filterByCategory(category) {
  if (category === "all") {
    renderProducts(allProducts);
  } else {
    const filtered = allProducts.filter(record => record.fields.product_category === category);
    renderProducts(filtered);
  }
}

const filterButtons = document.querySelectorAll(".filter");
filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    filterButtons.forEach(b => b.classList.remove("is-active"));
    button.classList.add("is-active");
    filterByCategory(button.dataset.category);
  });
});