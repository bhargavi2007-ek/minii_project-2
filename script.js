async function fetchListings() {
  const res = await fetch('http://localhost:3000/api/listings');
  const listings = await res.json();
  displayListings(listings);
}

function displayListings(listings) {
  const container = document.getElementById('listingContainer');
  container.innerHTML = '';
  listings.forEach(listing => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <img src="${listing.image}" alt="House">
      <div class="card-content">
        <h3>${listing.title}</h3>
        <p>📍 ${listing.location}</p>
        <p>💲 ₹${listing.price.toLocaleString('en-IN')}</p>
      </div>
    `;
    container.appendChild(card);
  });
}

// Filters
document.getElementById('search').addEventListener('input', async (e) => {
  const res = await fetch(`http://localhost:3000/api/listings?search=${e.target.value}`);
  displayListings(await res.json());
});
document.getElementById('priceFilter').addEventListener('change', async (e) => {
  const res = await fetch(`http://localhost:3000/api/listings?price=${e.target.value}`);
  displayListings(await res.json());
});
document.getElementById('locationFilter').addEventListener('change', async (e) => {
  const res = await fetch(`http://localhost:3000/api/listings?search=${e.target.value}`);
  displayListings(await res.json());
});
document.getElementById('sortFilter').addEventListener('change', async (e) => {
  const res = await fetch('http://localhost:3000/api/listings');
  let listings = await res.json();
  if (e.target.value === 'asc') listings.sort((a, b) => a.price - b.price);
  if (e.target.value === 'desc') listings.sort((a, b) => b.price - a.price);
  displayListings(listings);
});

// Add Listing
document.getElementById('listingForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = document.getElementById('title').value;
  const location = document.getElementById('location').value;
  const price = document.getElementById('price').value;
  const image = document.getElementById('image').value;

  try {
    const res = await fetch('http://localhost:3000/api/listings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, location, price, image })
    });

    if (res.ok) {
      alert("✅ Listing added!");
      fetchListings();
      e.target.reset();
    } else {
      const errData = await res.json();
      alert("❌ Failed: " + errData.error);
    }
  } catch (err) {
    alert("⚠️ Could not connect to server");
    console.error(err);
  }
});

fetchListings();
