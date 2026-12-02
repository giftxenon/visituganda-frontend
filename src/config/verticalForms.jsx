// src/config/verticalForms.js
//
// One entry per use case. The keys MUST match the keys in your verticals.js
// (the :vertical value in the URL). ProviderPostItem.jsx renders its whole
// form from this file, so adding a field or a new use case never needs new JSX.
//
// Field options:
//   name      key sent to the backend (and read back by ItemDetail's `specs`)
//   label     text shown on the input
//   type      "text" (default) | "number" | "select" | "textarea"
//   options   array of strings, only for type "select"
//   required  true to block submit when empty
//   full      true to span the full row (default: half width)
//   min/max/step  number inputs only
//   rows      textarea only

const baseFields = ({ titleLabel, priceName, priceLabel }) => [
  { name: "title", label: titleLabel, required: true, full: true },
  { name: "description", label: "Short Description", full: true },
  { name: "rating", label: "Rating (0-5)", type: "number", min: 0, max: 5, step: 0.1 },
  { name: priceName, label: priceLabel, type: "number", required: true, min: 0 },
];

export const verticalForms = {
  /* ---------------- 1. Car rental ---------------- */
  "car-rentals": {
    heading: "Post New Car",
    intro:
      "Fill in the car information below. This appears on the customer listing page and the car details page.",
    submitLabel: "Post Car",
    priceField: "costPerDay",
    priceUnit: "day",
    imagesLabel: "Car Images",
    basic: baseFields({
      titleLabel: "Car Title",
      priceName: "costPerDay",
      priceLabel: "Cost Per Day ($)",
    }),
    specs: [
      { name: "manufacturer", label: "Manufacturer" },
      { name: "year", label: "Year", type: "number" },
      { name: "transmission", label: "Transmission", type: "select", options: ["Manual", "Automatic"] },
      { name: "drivetrain", label: "Drivetrain" },
      { name: "seating", label: "Seating Capacity", type: "number" },
      { name: "fuelConsumption", label: "Fuel Consumption" },
      { name: "vechicleNumber", label: "Vehicle Number", full: true }, // spelling matches your backend
    ],
    about: { name: "about", label: "Car Description" },
  },

  /* ---------------- 2. Travel partner ---------------- */
  "travel-partners": {
    heading: "Post New Trip",
    intro: "Describe the trip you offer. Customers see this on your listing and the trip details page.",
    submitLabel: "Post Trip",
    priceField: "pricePerPerson",
    priceUnit: "person",
    imagesLabel: "Trip Images",
    basic: baseFields({
      titleLabel: "Trip Title",
      priceName: "pricePerPerson",
      priceLabel: "Price Per Person ($)",
    }),
    specs: [
      { name: "destination", label: "Destination" },
      { name: "startLocation", label: "Pick-up Location" },
      { name: "durationDays", label: "Duration (days)", type: "number" },
      { name: "maxGroupSize", label: "Max Group Size", type: "number" },
      {
        name: "difficulty",
        label: "Difficulty",
        type: "select",
        options: ["Easy", "Moderate", "Challenging"],
      },
      { name: "includes", label: "What's Included", full: true },
    ],
    about: { name: "about", label: "Trip Description" },
  },

  /* ---------------- 3. Accommodation ---------------- */
  accommodation: {
    heading: "Post New Room",
    intro: "Add a room or unit. Customers see this on your listing and the room details page.",
    submitLabel: "Post Room",
    priceField: "costPerNight",
    priceUnit: "night",
    imagesLabel: "Room Images",
    basic: baseFields({
      titleLabel: "Room Title",
      priceName: "costPerNight",
      priceLabel: "Cost Per Night ($)",
    }),
    specs: [
      {
        name: "roomType",
        label: "Room Type",
        type: "select",
        options: ["Single", "Double", "Twin", "Suite", "Family", "Cottage"],
      },
      { name: "beds", label: "Number of Beds", type: "number" },
      { name: "maxGuests", label: "Max Guests", type: "number" },
      { name: "location", label: "Location / Area" },
      { name: "amenities", label: "Amenities (e.g. WiFi, Breakfast)", full: true },
    ],
    about: { name: "about", label: "Room Description" },
  },

  /* ---------------- 4. Attractions ---------------- */
  attractions: {
    heading: "Post New Attraction",
    intro: "Add an attraction or ticket. Customers see this on your listing and the details page.",
    submitLabel: "Post Attraction",
    priceField: "ticketPrice",
    priceUnit: "ticket",
    imagesLabel: "Attraction Images",
    basic: baseFields({
      titleLabel: "Attraction Name",
      priceName: "ticketPrice",
      priceLabel: "Ticket Price ($)",
    }),
    specs: [
      { name: "location", label: "Location" },
      {
        name: "category",
        label: "Category",
        type: "select",
        options: ["National Park", "Museum", "Cultural Site", "Waterfall", "Lake", "Other"],
      },
      { name: "openingHours", label: "Opening Hours" },
      { name: "duration", label: "Typical Visit Duration" },
    ],
    about: { name: "about", label: "Attraction Description" },
  },

  /* ---------------- 5. Airport tax ---------------- */
  "airport-taxi": {
    heading: "Post New Airport Tax",
    intro: "Add an airport tax or fee customers can pay for in advance.",
    submitLabel: "Post Airport Tax",
    priceField: "amount",
    priceUnit: "payment",
    imagesLabel: "Images (optional)",
    imagesRequired: false,
    maxImages: 1,
    basic: baseFields({
      titleLabel: "Tax Title",
      priceName: "amount",
      priceLabel: "Amount ($)",
    }),
    specs: [
      { name: "airport", label: "Airport" },
      {
        name: "taxType",
        label: "Tax Type",
        type: "select",
        options: ["Departure", "Arrival", "Security", "Passenger Service Charge"],
      },
    ],
    about: { name: "about", label: "Details" },
  },
};

/* ---------------------------------------------------------------------------
 * Category -> vertical mapping
 *
 * BusinessDetails.jsx saves the backend enum (CAR_RENTAL, AIRPORT, ...).
 * The URLs and the configs use slugs (car-rental, airport-tax, ...).
 * Use normalizeVertical() anywhere you turn a category into a URL or a lookup.
 * ------------------------------------------------------------------------- */

// Backend enum values (from the Category dropdown in BusinessDetails.jsx)
export const categoryToVertical = {
  CAR_RENTAL: "car-rentals",
  TOURIST_ATTRACTION: "attractions",
  AIRPORT: "airport-taxi",
  ACCOMODATION: "accommodation", // enum spelling matches your backend
  TRAVEL_PARTNER: "travel-partners",
};

// Forgiving fallbacks for display names or hand-typed URLs
const aliases = {
  "car-rental": "car-rentals",
  "travel-partner": "travel-partners",
  "airport-tax": "airport-taxi",
  carrental: "car-rentals",
  "car rental": "car-rentals",
  "car-rentals": "car-rentals",
  travelpartner: "travel-partners",
  "travel partner": "travel-partners",
  "travel-partners": "travel-partners",
  accommodation: "accommodation",
  accomodation: "accommodation", // common misspelling
  attractions: "attractions",
  "tourist attraction": "attractions",
  airport: "airport-taxi",
  airporttax: "airport-taxi",
  "airport tax": "airport-taxi",
  "airport-taxi": "airport-taxi",
};

// Accepts an enum (CAR_RENTAL), a slug (car-rental) or a display name (Car Rental)
export const normalizeVertical = (key = "") => {
  const raw = String(key).trim();
  return categoryToVertical[raw] || aliases[raw.toLowerCase()] || raw;
};

export const getVerticalForm = (key) => verticalForms[normalizeVertical(key)];