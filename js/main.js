let allProducts = [];

const url = `https://api.airtable.com/v0/${BASE_ID}/Products`;

fetch(url, {
  headers: {
    Authorization: `Bearer ${AIRTABLE_TOKEN}`
  }
})
  .then(response => response.json())
  .then(data => {
    allProducts = data.records;
    renderProducts(allProducts);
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

  records.forEach(record => {
    const fields = record.fields;

    const card = document.createElement("article");
    card.className = "product-card";

    card.innerHTML = `
      <img src="${smallImage(fields.image_url)}" alt="${fields.product_name}" loading="lazy">
      <h2>${fields.product_name}</h2>
      <p class="short-line">${fields.short_line || ''}</p>
      <a href="https://wa.me/918810307647?text=Hi! I am interested in the ${encodeURIComponent(fields.product_name)}" class="whatsapp-btn">
        Message on WhatsApp
      </a>
    `;

    grid.appendChild(card);
  });
}

function filterByCategory(category) {
  if (category === "all") {
    renderProducts(allProducts);
  } else {
    const filtered = allProducts.filter(record => record.fields.product_category === category);
    renderProducts(filtered);
  }
}

const navLinks = document.querySelectorAll("nav a");
navLinks.forEach(link => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    const category = link.getAttribute("data-category");
    filterByCategory(category);
  });
});