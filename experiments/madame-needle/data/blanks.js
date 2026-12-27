// The blanks in her lines, and the tool Needle calls to fill each one from what the visitor typed.
//
// Needle is a tool-calling model, so each blank is put to it as a single narrow tool. The wording is
// tuned: short descriptions with an example fill far better than careful ones. A second wording
// under `retry` is tried when the first comes back empty or with something unusable.
//
//   fact    what she remembers it as. Without one, it is only good for the reply: {it}.
//   tool    [name, description, argument, what the argument is]
//   kind    a second argument, for the sort of thing it is
const TOPIC_OF_MESSAGE = ['save_topic', 'Save what the message is about', 'topic', 'topic, e.g. new shoes'];
const CONTACT = ['call_contact', 'Call a contact', 'contact', 'contact, e.g. Ann, mum, boss'];
const PERSON = ['save_contact', 'Save a person the user mentions', 'person', 'who, e.g. Ann, my sister, my boss'];

export const BLANKS = {
  // Facts she keeps
  name: { fact: 'name', tool: CONTACT, retry: ['save_contact', 'Save a new contact', 'name', 'name, e.g. Ann'] },
  petName: { fact: 'pet', tool: ['save_pet_name', "Save the pet's name", 'name', 'name, e.g. Rex'] },
  pet: {
    fact: 'pet',
    tool: ['save_pet', "Save the user's pet", 'name', "the pet's name, e.g. Rex"],
    kind: ['kind', 'animal, e.g. dog, cat, hamster'],
    retry: ['save_animal', 'Save which animal the user has', 'animal', 'animal, e.g. dog, cat, hamster'],
  },
  person: { fact: 'person', tool: CONTACT, retry: PERSON },
  event: {
    fact: 'event',
    tool: ['create_event', 'Add an event to the calendar', 'event', 'event title, e.g. exam'],
    retry: TOPIC_OF_MESSAGE,
  },
  job: { fact: 'job', tool: ['save_job', 'Save what the user does for work', 'job', 'job, e.g. nurse, sales'] },
  place: { fact: 'place', tool: ['save_place', 'Save where the user is', 'place', 'city, region or country, e.g. Paris'] },
  thing: {
    fact: 'thing',
    tool: ['save_favorite', "Save the user's favorite thing", 'thing', 'thing, e.g. coffee'],
    retry: TOPIC_OF_MESSAGE,
  },

  // Words for one reply
  who: { tool: CONTACT, retry: PERSON },
  plantName: { tool: ['save_plant_name', "Save the plant's name", 'name', 'name, e.g. Fern'] },
  meal: { tool: ['log_meal', 'Log what the user ate', 'food', 'food, e.g. soup'] },
  course: { tool: ['save_course', 'Save the course the user studies', 'subject', 'subject, e.g. chemistry'] },
  language: { tool: ['save_language', 'Save the programming language', 'language', 'language, e.g. Lua'] },
  music: { tool: ['play_music', 'Play music', 'music', 'artist, song or genre, e.g. jazz'], retry: TOPIC_OF_MESSAGE },
  instrument: { tool: ['save_instrument', 'Save the instrument the user plays', 'instrument', 'instrument, e.g. flute'] },
  film: { tool: ['play_movie', 'Play a movie', 'title', 'movie title, e.g. Alien'], retry: TOPIC_OF_MESSAGE },
  game: { tool: ['launch_game', 'Launch a game', 'game', 'game title, e.g. Tetris'], retry: TOPIC_OF_MESSAGE },
  dream: { tool: ['log_dream', 'Log what the dream was about', 'about', 'subject of the dream, e.g. a whale'], retry: TOPIC_OF_MESSAGE },
  destination: { tool: ['book_trip', 'Book a trip', 'destination', 'destination, e.g. Rome'] },
  purchase: { tool: ['add_to_wishlist', 'Add an item to the wish list', 'item', 'item, e.g. a yacht'], retry: TOPIC_OF_MESSAGE },
  wish: { tool: ['save_wish', "Save the user's wish", 'wish', 'wish, e.g. a new car'], retry: TOPIC_OF_MESSAGE },
  task: { tool: ['add_task', 'Add an item to the to-do list', 'task', 'task, e.g. taxes'], retry: TOPIC_OF_MESSAGE },
  skill: { tool: ['save_skill', "Save the user's skill", 'skill', 'skill, e.g. cooking'], retry: TOPIC_OF_MESSAGE },
  highlight: { tool: ['log_highlight', 'Log the best moment of the week', 'moment', 'moment, e.g. a picnic'], retry: TOPIC_OF_MESSAGE },
  feature: { tool: ['save_trait', 'Save a feature people have', 'feature', 'feature, e.g. hands'] },
  luggage: { tool: ['add_to_packing_list', 'Add an item to the packing list', 'item', 'item, e.g. socks'] },
  smell: { tool: ['log_smell', 'Log a smell', 'smell', 'smell, e.g. smoke'] },
  garment: { tool: ['save_outfit', 'Save a lucky item of clothing', 'item', 'item, e.g. a hat'] },
  cause: { tool: ['log_cause', 'Log what keeps the user awake', 'cause', 'cause, e.g. noise'], retry: TOPIC_OF_MESSAGE },
  career: { tool: ['save_dream_job', 'Save the job the user once wanted', 'job', 'job, e.g. pilot, vet'] },
};
