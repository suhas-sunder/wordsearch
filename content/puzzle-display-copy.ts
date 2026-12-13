// Public excerpts for existing puzzles with internal review language or a long introduction.
// Match the original text so a later editorial revision takes precedence.
const puzzleDisplayContext: Readonly<Partial<Record<string, { source: string; display: string }>>> = {
  "animals/dinosaurs-word-search": {
    source: "The puzzle includes several dinosaur groups without relying on fictional characters, films, or branded dinosaur properties.",
    display: "Look for dinosaur names alongside terms for fossils, body features, and prehistoric life."
  },
  "animals/dog-word-search": {
    source: "The puzzle mixes dog-care vocabulary with common actions and physical features, making it suitable for a short printable activity or an introductory animal theme.",
    display: "Find dog-care words such as leash and collar, plus familiar actions and features like fetch, paws, and whiskers."
  },
  "animals/zoo-animals-word-search": {
    source: "This puzzle provides a broad animal vocabulary list without relying on fictional characters or branded attractions.",
    display: "The word list introduces animals from several habitats and the places where you might see them at a zoo."
  },
  "art/painting-word-search": {
    source: "The page supplies art vocabulary without giving chemical, ventilation, or material-safety instructions.",
    display: "Look for words for painting tools, surfaces, and techniques, then sort them by how an artist uses them."
  },
  "art/photography-word-search": {
    source: "The word list applies to photography generally without referring to a camera manufacturer, product, or professional service.",
    display: "Find camera parts and terms for framing a photograph or working with light."
  },
  "books-and-reading/book-genres-word-search": {
    source: "The list uses general categories and does not reference specific copyrighted works or authors.",
    display: "Look for labels readers use to describe different kinds of books and stories."
  },
  "classroom-values/friendship-word-search": {
    source: "The page provides a simple discussion starter or quiet activity without making claims about emotional or developmental outcomes.",
    display: "After solving, pick a word from the list to start a conversation, or use the puzzle as a quiet activity."
  },
  "classroom-values/respect-word-search": {
    source: "The page is a vocabulary and discussion activity, not behavioral treatment or professional guidance.",
    display: "After solving, use a word from the list as a prompt for a short classroom or family discussion."
  },
  "classroom-values/teamwork-word-search": {
    source: "The puzzle can support a discussion about group behavior without claiming social or developmental outcomes.",
    display: "Use the words to start a group discussion about what people do when they work together."
  },
  "food-and-drink/candy-word-search": {
    source: "The page uses generic confectionery vocabulary and avoids commercial brand names.",
    display: "Look for types of candy, flavors, and textures you might find in a sweets shop."
  },
  "food-and-drink/everyday-foods-word-search": {
    source: "The puzzle provides basic food vocabulary without classifying foods as medically healthy or unhealthy.",
    display: "Sort the familiar food words into things you might serve at breakfast, lunch, dinner, or as a snack."
  },
  "food-and-drink/ice-cream-word-search": {
    source: "The vocabulary stays generic and product-focused without relying on branded flavors or commercial names.",
    display: "Look for ice cream flavors and the things that go with them, from cones and scoops to toppings."
  },
  "food-and-drink/pasta-word-search": {
    source: "The puzzle offers recognizable cooking vocabulary without presenting a recipe or nutrition claim.",
    display: "Find common cooking tools and actions, then sort the words by what you use and what you do."
  },
  "food-and-drink/pizza-word-search": {
    source: "The vocabulary remains generic and does not refer to restaurants, commercial products, or branded pizza styles.",
    display: "Group the words into pizza toppings, ingredients, and terms you would use when serving a slice."
  },
  "holidays/christmas-word-search": {
    source: "The vocabulary is generic and traditional, with no branded characters, movies, or commercial properties.",
    display: "The word list brings together familiar Christmas decorations, treats, and seasonal traditions."
  },
  "holidays/easter-word-search": {
    source: "The selected terms create a broad seasonal page without depending on copyrighted characters or commercial products.",
    display: "Search for seasonal activities and objects, then pick a word that reminds you of the holiday."
  },
  "holidays/halloween-word-search": {
    source: "The page uses generic seasonal words and avoids copyrighted characters, movies, and branded costumes.",
    display: "Use the puzzle for a quiet Halloween activity, with words about costumes, treats, and decorations."
  },
  "holidays/thanksgiving-word-search": {
    source: "The page presents familiar modern holiday terms without making detailed historical claims.",
    display: "Look for words linked to modern celebrations, from familiar symbols to the activities people take part in."
  },
  "holidays/valentines-day-word-search": {
    source: "The puzzle uses generic holiday imagery and avoids branded characters, entertainment properties, or commercial products.",
    display: "Use the familiar holiday images in the word list as clues for a seasonal drawing or vocabulary activity."
  },
  "music/musical-instruments-word-search": {
    source: "The list spans several instrument families and does not depend on a particular orchestra, performer, or music brand.",
    display: "Find instruments from several families, then see which belong with strings, woodwinds, brass, or percussion."
  },
  "nature-and-weather/beach-word-search": {
    source: "This easy puzzle works as a summer printable without depending on a particular resort, brand, or destination.",
    display: "This easy puzzle works as a printable for a summer outing or a beach-themed activity at home."
  },
  "nature-and-weather/camping-word-search": {
    source: "The word list supports a general camping or road-trip activity without providing wilderness-safety instructions.",
    display: "Pack this printable for a camping trip or use it to review campsite vocabulary at home."
  },
  "sports/gymnastics-word-search": {
    source: "The puzzle describes the sport generally and does not provide training, flexibility, or injury-prevention instructions.",
    display: "Sort the words into gymnastics events, equipment, and movements you might hear described at a meet."
  },
  "sports/hockey-word-search": {
    source: "The word list stays applicable to hockey generally and does not depend on any professional league or team.",
    display: "Look for words you hear at a hockey rink, including equipment, player roles, and parts of the game."
  },
  "sports/tennis-word-search": {
    source: "The puzzle focuses on the sport generally and does not use professional player or tournament branding.",
    display: "Match the words to parts of a tennis court, pieces of equipment, and shots used in a match."
  },
  "sports/track-and-field-word-search": {
    source: "The vocabulary covers event types and basic competition equipment without naming professional athletes or branded events.",
    display: "Look for track and field events alongside race and competition equipment."
  },
  "travel/cruise-travel-word-search": {
    source: "The page is a generic cruise theme without referencing operators, ships, destinations, or safety procedures.",
    display: "Look for words about cabins, decks, ports, and everyday activities on a cruise."
  },
  "travel/hotel-word-search": {
    source: "The vocabulary can support general travel or ESL practice without referring to a particular hotel brand.",
    display: "Practice hotel vocabulary by sorting the words into places, people, and things a guest might need."
  },
  "travel/road-trip-word-search": {
    source: "The compact puzzle works as a printable travel activity without promoting distracted driving or use by the driver.",
    display: "Print this compact puzzle for passengers or a rest stop. Look for routes, luggage, snacks, and other road-trip words."
  },
  "travel/train-travel-word-search": {
    source: "The puzzle uses general rail-travel terms and must not replace local timetable or safety information.",
    display: "Find words you might see or hear at a train station, on a ticket, or on board."
  },
  "travel/vacation-word-search": {
    source: "The broad theme works as a pre-trip or rainy-day printable without promoting a particular destination or company.",
    display: "Use the printable before a trip or on a rainy day to review words about packing, travel, and places to stay."
  },
};

export function puzzleDisplayDescription(slug: string, description: string) {
  const revision = puzzleDisplayContext[slug];
  return revision?.source === description ? revision.display : description;
}
