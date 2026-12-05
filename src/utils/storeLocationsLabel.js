export default function storeLocationsLabel(slug, language = "A") {
  const jubeh = String(slug || "").toLowerCase() === "jubeh-office-furniture";
  const labels = jubeh
    ? { A: "عناوين ومواقع فروعنا", E: "Our branch addresses and locations", I: "כתובות ומיקומי הסניפים שלנו" }
    : { A: "المواقع", E: "Locations", I: "סניפים" };
  return labels[language] || labels.A;
}
