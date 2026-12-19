// Prints for sale.
// PRINT_SIZES applies to every print. US shipping is charged separately per size.
// Prices set to ~1/3 of the cost-based estimate below at the owner's request.
// Pricing basis (Dec 2026): archival lab print + rigid mailer/flat box + USPS Ground Advantage.
//   5x7   ~ $3 print + $7 pack/ship          -> $25
//   8x10  ~ $5-25 print + $9 pack/ship       -> $40
//   11x14 ~ $11-35 print + $13 pack/ship     -> $65
//   13x19 ~ $20-50 print + $17 pack/ship     -> $95
// SIGNED_UPCHARGE is added when the buyer picks "Signed".
// Optional checkoutUrl per size: { unsigned: "https://buy.stripe.com/...", signed: "https://buy.stripe.com/..." }
window.PRINT_SIZES = [
  { label: '5×7"',   price: 8,  shipping: 7 },
  { label: '8×10"',  price: 13, shipping: 9 },
  { label: '11×14"', price: 22, shipping: 13 },
  { label: '13×19"', price: 32, shipping: 17 }
];
window.SIGNED_UPCHARGE = 3;

window.PRINTS = [
  { title: "Lawson Under Fuji",       img: "images/thumb/006.jpg", edition: "Edition of 50" },
  { title: "Vernazza",                img: "images/thumb/084.jpg", edition: "Edition of 50" },
  { title: "The Light",               img: "images/thumb/019.jpg", edition: "Edition of 25" },
  { title: "Gondolas",                img: "images/thumb/097.jpg", edition: "Edition of 50" }
];
window.PRINT_ORDER_EMAIL = "hello@example.com";

// Instagram handle without the @ (leave empty to hide the links)
window.INSTAGRAM = "leeward.grain";
