export const victoriaAmenityIcons = [
  ["Party Cabana", "party-cabana", "hall"],
  ["Forest Meditation Cabana", "forest-meditation", "meditation"],
  ["Pool Loungers", "sun-lounger", "pool"],
  ["Poolside Cabanas", "poolside-cabana", "pool"],
  ["Covered Walkway Under Pergola", "pergola", "garden"],
  ["Stepped Seating", "tiered-seating", "hall"],
  ["Amphitheatre", "amphitheatre", "hall"],
  ["Star Gazing Deck", "telescope", "lounge"],
];

export const extraAmenityPresets = [
  ...victoriaAmenityIcons.map(([name, icon]) => ({ name, icon })),
  { name: "Jacuzzi", icon: "spa" },
  { name: "Action Station", icon: "games" },
  { name: "Cycling Track", icon: "cycle" },
  { name: "Basketball Court", icon: "basketball" },
  { name: "Temple", icon: "temple" },
  { name: "Barbecue Area", icon: "barbecue" },
  { name: "Water Fountain", icon: "fountain" },
  { name: "Watch Tower", icon: "watchtower" },
  { name: "Residents' Lounge", icon: "lounge" },
  { name: "Elevator", icon: "elevator" },
  { name: "Fire Safety", icon: "fire" },
  { name: "Intercom", icon: "intercom" },
  { name: "Internal Roads", icon: "road" },
];

export function resolveAmenityIcon(name, icon) {
  const normalizedName = String(name || "").trim().replace(/\s+/g, " ").toLowerCase();
  const match = victoriaAmenityIcons.find(([label, , legacyIcon]) =>
    label.toLowerCase() === normalizedName && (!icon || icon === legacyIcon || icon === "other")
  );
  return match?.[1] || icon || "other";
}
