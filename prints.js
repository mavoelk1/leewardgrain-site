// Print prices. US shipping is free: it is folded into the price.
// Each price leaves at least $10 to donate to cancer research after the lab print,
// packaging + USPS Ground Advantage, and ~3% card fees:
//   5x7    $22 = ~$3 print  + ~$7 ship  + fees -> ~$11 donated
//   8x10   $27 = ~$5 print  + ~$9 ship  + fees -> ~$12 donated
//   11x14  $38 = ~$11 print + ~$13 ship + fees -> ~$13 donated
//   13x19  $52 = ~$20 print + ~$17 ship + fees -> ~$13 donated
// SIGNED_UPCHARGE is added when the buyer picks "Signed".
// donation: conservative estimated donation per print, shown to buyers (the signed upcharge is added on top).
// shipping: 0 shows "Free US shipping". Set a number to charge shipping separately.
// Optional checkoutUrl per size: { unsigned: "https://buy.stripe.com/...", signed: "https://buy.stripe.com/..." }
window.PRINT_SIZES = [
  { label: '5×7"',   price: 22, shipping: 0, donation: 10 },
  { label: '8×10"',  price: 27, shipping: 0, donation: 11 },
  { label: '11×14"', price: 38, shipping: 0, donation: 12 },
  { label: '13×19"', price: 52, shipping: 0, donation: 12 }
];
window.SIGNED_UPCHARGE = 3;

window.PRINTS = [
  { photo: "006", edition: "Edition of 50" },
  { photo: "084", edition: "Edition of 50" },
  { photo: "019", edition: "Edition of 25" },
  { photo: "097", edition: "Edition of 50" }
];
window.PRINT_ORDER_EMAIL = "hello@example.com";

// Instagram handle without the @ (leave empty to hide the links)
window.INSTAGRAM = "leeward.grain";
