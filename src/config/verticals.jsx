// ONE place that describes all 5 use cases.
// The shared pages read from here instead of hardcoding "car" words.
export const VERTICALS = {
  "car-rentals": {
    title: "Car Rentals",
    category: "CAR_RENTAL",          // backend enum
    itemApi: "cars",                 // /api/v1/cars/...
    itemLabel: "Car",
    priceLabel: "Cost per day",
    priceField: "costPerDay",
    defaultImage: "/imagesFolderO/defaultCar.jpg",
    fallbackProviders: [
      { id: null, name: "Roadtrip Africa", rating: 4.5, image: "/imagesFolderO/backRover.jpg", location: "Kampala, Uganda" },
      { id: null, name: "Self Drive Uganda", rating: 4.8, image: "/imagesFolderO/twolandFront.jpg", location: "Entebbe, Uganda" },
    ],
    formFields: ["title", "description", "rating", "costPerDay", "manufacturer", "year", "transmission", "drivetrain", "seating", "fuelConsumption", "vechicleNumber", "about"],
  },
  accommodation: {
    title: "Accommodation",
    category: "ACCOMMODATION",
    itemApi: "rooms",
    itemLabel: "Room",
    priceLabel: "Cost per night",
    priceField: "costPerNight",
    defaultImage: "/imagesFolderO/defaultRoom.jpg",
    fallbackProviders: [],
    formFields: ["title", "description", "rating", "costPerNight", "beds", "guests", "about"],
  },
  "travel-partners": {
    title: "Travel Partners",
    category: "TRAVEL_PARTNER",
    itemApi: "partners",
    itemLabel: "Package",
    priceLabel: "Cost per trip",
    priceField: "costPerTrip",
    defaultImage: "/imagesFolderO/defaultTravel.jpg",
    fallbackProviders: [],
    formFields: ["title", "description", "rating", "costPerTrip", "duration", "about"],
  },
  "airport-taxi": {
    title: "Airport Taxi",
    category: "AIRPORT",
    itemApi: "taxis",
    itemLabel: "Ride",
    priceLabel: "Cost per ride",
    priceField: "costPerRide",
    defaultImage: "/imagesFolderO/defaultTaxi.jpg",
    fallbackProviders: [],
    formFields: ["title", "description", "rating", "costPerRide", "seating", "vechicleNumber", "about"],
  },
  attractions: {
    title: "Tourist Attractions",
    category: "TOURIST_ATTRACTION",
    itemApi: "attractions",
    itemLabel: "Tour",
    priceLabel: "Cost per person",
    priceField: "costPerPerson",
    defaultImage: "/imagesFolderO/defaultTour.jpg",
    fallbackProviders: [],
    formFields: ["title", "description", "rating", "costPerPerson", "duration", "about"],
  },
};

export const slugForCategory = (category) =>
  Object.keys(VERTICALS).find((k) => VERTICALS[k].category === category)

export const getVertical = (key) => VERTICALS[key];
