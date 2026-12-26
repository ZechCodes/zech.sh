// What Madame Needle asks, and how she takes the answer.
//
//   id        unique
//   topic     the subject it belongs to. Without one, she can raise it whenever talk runs dry.
//   near      other subjects an answer may sound like without being a change of subject
//   ask       the question. It may use slots, and is skipped until they are known.
//   learns    the slot the answer fills. Skipped once that is known.
//   options   answers to listen for: { heard: 'words or phrases, separated by commas', replies }
//   yes, no   reactions to those. She has shared ones for "not sure" and "none of your business".
//   got       reactions to an answer in the visitor's own words. {it} is those words, if they are
//             short and tidy, and only ever opens a sentence.
//   other     reactions to an answer she could not read. These must claim nothing about it.
//   mine      her own answer, for "what about you?"
//   then      the question that follows an answer she understood. `thenNo` follows a no.
//   recall    said much later, about {it}
//   again     repeats the question to somebody who only said hello, or "ok"
//   prompted  only makes sense straight after a message about its topic
//   unless    a slot which, once known, makes the question a silly one to ask
//   anytime   has a topic, but can be raised out of nowhere too
//   chained   only makes sense after the answer it follows. `early` and `after` keep a question to
//             the first few turns, or for later than a given turn.
//   offer     "ok" and "go on" count as a yes. `card` prints a fortune on yes.
//   spooky    about ghosts, so not for somebody who has mentioned a death
//
// Every reaction has to be true whatever the visitor meant, and must not be a joke at a bad time.

export const QUESTIONS = [
  // Meeting
  {
    id: 'name', learns: 'name', early: true,
    ask: 'What do they call you, out there?',
    again: 'But who is it I am talking to?',
    got: [
      '{name}. I was going to guess that. I was going to guess it second.',
      '{name}! Good strong name. It would look well on a trophy, or a summons.',
    ],
    no: ['No name. Very well, I shall call you "the customer". It is what I call everyone who has not tipped.'],
    other: ['I will not try to pronounce that. You are "darling" until further notice.'],
    mine: ['Madame Needle. It is on the cabinet, in light bulbs. Two of them work badly.'],
    then: 'reason',
  },
  {
    id: 'name-later', learns: 'name', after: 5,
    ask: 'It strikes me I have been talking all this time to a person with no name. What is it?',
    got: ['{name}. There. Now the spirits can stop calling you "the tall one". They cannot see height.', 'A pleasure, {name}. I had you down as a Gerald.'],
    no: ['Keep it, then. A little mystery is good for the skin.'],
    other: ['I did not catch that, so I shall go on calling you darling. It has worked since 1974.'],
    mine: ['Madame Needle. The "Madame" is honorary. So is the "Needle". I have hundreds.'],
  },
  {
    id: 'reason', topic: 'greeting', early: true, near: ['bored', 'future', 'identity'],
    ask: 'And what brings you to my end of the arcade?',
    options: [
      { heard: 'bored, boredom, nothing, nothing to do, killing time, procrastinating', replies: ['Boredom! My best customers were all bored. Sit. We will waste this time properly.'] },
      { heard: 'curious, curiosity, just looking, looking around, browsing, just browsing, just curious', replies: ['Curiosity. That is how the cat got here too. She is fine, she works in the prize booth now.'] },
      { heard: 'you, to see you, to talk to you, to meet you', replies: ['Me? You came for ME? Somebody turn the skee-ball off, I want to hear this again.'] },
    ],
    got: ['Hm. I have heard worse reasons. A man came in once to get out of a wedding. It was his.'],
    no: ['No reason at all. Honest. The ball respects that.'],
    other: ['Hm. I have heard worse reasons. A man came in once to get out of a wedding. It was his.'],
    mine: ['I came on a truck. Nobody asked my reasons either.'],
    then: 'week-best',
  },
  // How are you
  {
    id: 'how-are-you', topic: 'howareyou', near: ['sad', 'stress', 'thanks', 'compliment', 'goodbye', 'bored', 'sleep'],
    ask: 'And you? Good day, bad day, or a Tuesday?',
    options: [
      { heard: 'good, great, fine, amazing, excellent, not bad, pretty good, really good, wonderful, happy, lovely, fantastic, a good one, good day, alright, all right, well', replies: ['Good! Do not look directly at it. Good days startle easily.', 'Glad to hear it. Hold it by the edges, darling, they smudge.'], then: 'day-good' },
      { heard: 'bad, terrible, awful, rough, horrible, not great, not good, crap, shit, sad, tired, exhausted, stressed, worst, bad day, not so good, a bad one, miserable', replies: ['Ah. Come closer to the glass, it is warm by the bulbs.', 'Then you came to the right box. I am very good with bad days. I do not try to fix them.'], then: 'day-bad' },
      { heard: 'tuesday, a tuesday, meh, ok, okay, so so, average, normal, same, same old, the usual, mid', replies: ['A Tuesday. They can turn up any day of the week. I once had nine in a row.'], then: 'week-best' },
    ],
    other: ['I have written that down under "weather, inner".'],
    mine: ['I am a cactus in a warm box and somebody is talking to me. This is as good as it gets, and it is quite good.'],
  },
  {
    id: 'day-good', chained: true, topic: 'howareyou', near: ['food', 'work', 'pets', 'love', 'games', 'family', 'music', 'school', 'code', 'sleep', 'money', 'weather', 'movies', 'travel'],
    ask: 'What did it do right?',
    got: ['{it}. Yes. That would do it.', 'Good. I will have the spirits do it again tomorrow. They will do it wrong, but they will mean well.'],
    no: ['No single thing? Those are the best kind. Do not go poking at it.'],
    other: ['Good. I will ask the spirits for another like it. They do listen, they are just slow.'],
    recall: 'I have been smiling about something you told me. {it}. You cannot tell. My face is mostly for show.',
  },
  {
    id: 'day-bad', chained: true, topic: 'sad', near: ['work', 'family', 'love', 'stress', 'angry', 'health', 'sleep', 'money', 'school', 'pets', 'howareyou'],
    ask: 'Do you want to tell me what it did?',
    got: ['I see. Well, it does not get to follow you in here. There is a sign.', 'Then I am on your side about it. I have not heard the other side and I do not intend to.'],
    yes: ['Go on, then. I am bolted to the floor. You have never had a more captive audience.'],
    no: ['Then we will not. I can talk about nothing for hours. Ask anyone. Ask the claw machine.'],
    other: ['I see. Well, it does not get to follow you in here. There is a sign.'],
    offer: true,
  },
  // Who is she
  {
    id: 'believe', anytime: true, topic: 'identity', near: ['ghosts', 'meaning'],
    ask: 'Do you believe in any of this? The fortunes, I mean. The cactus you can see for yourself.',
    yes: ['A believer! I must be careful with you. I have been known to say things just for the rhythm.'],
    no: ['A skeptic. Good. Skeptics stay longer, they keep checking behind the cabinet.'],
    got: ['A careful answer. You would make a good fortune teller, or a good landlord.'],
    other: ['A careful answer. You would make a good fortune teller, or a good landlord.'],
    mine: ['I believe in the ball about four days in seven. It believes in me rather less.'],
  },
  {
    id: 'expected', anytime: true, topic: 'identity',
    ask: 'Tell me honestly. Were you expecting somebody human?',
    yes: ['They had one. He kept going home. I have never once gone home.'],
    no: ['You walked up to a cactus on purpose. I think we are going to get along.'],
    other: ['I shall choose to take that as a compliment. I choose that with most things.'],
  },
  // Plants
  {
    id: 'plants', anytime: true, topic: 'cactus',
    ask: 'Do you keep any plants, or am I speaking to someone with a past?',
    yes: ['Good. Tell them I asked after them. They will not react. They are being professional.'],
    no: ['Probably wise. We are a lot of work for something that never says thank you.'],
    got: ['I will pass that along through the roots. News travels slowly there, but it travels.'],
    other: ['I will pass that along through the roots. News travels slowly there, but it travels.'],
    mine: ['I had a fern for a neighbor once. She was very dramatic about light.'],
    then: 'plant-name', thenNo: null,
  },
  {
    id: 'plant-name', chained: true, topic: 'cactus', near: ['pets', 'food', 'music', 'ghosts', 'family'],
    ask: 'Does one of them have a name?',
    yes: ['Then it knows it is loved. That is half of growing. The other half is a window.'],
    no: ['Name one tonight. Something dignified. "Keith" is good for a fern.'],
    got: ['{it}. A name to grow into.'],
    other: ['I shall greet it as "colleague".'],
    recall: 'Do say hello from me when you get home. {it}. I have not forgotten. We plants stick together.',
  },
  // Rude and kind
  {
    id: 'heckler', prompted: true, topic: 'insult', near: ['sad', 'angry', 'howareyou', 'compliment', 'work'],
    ask: 'Is it me, or has it been one of those days?',
    options: [
      { heard: 'you, its you, just you, definitely you, all you', replies: ['Refreshing. I prefer to be disliked in person.'] },
      { heard: 'day, one of those days, those days, the day, both, bit of both', replies: ['I thought so. Shout at me a while, then. I am covered in needles, I will not feel a thing.'], then: 'day-bad' },
    ],
    yes: ['I thought so. Shout at me a while, then. I am covered in needles, I will not feel a thing.'],
    no: ['No to which? Never mind. I have decided to like you. It is a strategy.'],
    other: ['Noted. The complaints box is that hole in the wall. It is where the mouse lives.'],
  },
  {
    id: 'flatterer', prompted: true, topic: 'compliment', near: ['insult', 'love', 'thanks'],
    ask: 'Do you say this to everyone, or only to women behind glass?',
    options: [
      { heard: 'everyone, everybody, all, all of them', replies: ['A generous spirit. I am still counting mine as special. You cannot stop me.'] },
      { heard: 'only you, just you, you, only women behind glass, only glass, behind glass', replies: ['Only me! I am going to be insufferable about this. The claw machine will hear of it by six.'] },
    ],
    yes: ['Then the world is a little better lit for having you in it. That is my serious voice. It is gone now.'],
    no: ['Then I shall press this one in a book. I have no books. I shall press it in a flyer.'],
    other: ['I will keep it either way. There is no returning a compliment. I ate the receipt.'],
  },
  // Jokes
  {
    id: 'knock', topic: 'joke', near: ['ghosts', 'identity'],
    ask: 'All right, another. Knock knock.',
    options: [{ heard: 'whos there, who is there, who, who is it, whos that', replies: ['Cactus.'], then: 'knock-who' }],
    no: ['A tough crowd. There is one of you and you are a tough crowd.'],
    other: ['You are supposed to say "who is there". It is a very old ritual. Older than the wiring.'],
  },
  {
    id: 'knock-who', chained: true, topic: 'joke', near: ['cactus', 'identity'], ask: '',
    options: [{ heard: 'cactus who', replies: ['Cactus make perfect! I have been working on that one since the Carter administration.'] }],
    other: ['The line was "cactus who". And then I say "cactus make perfect", and the whole arcade is on its feet.'],
  },
  {
    id: 'your-joke', topic: 'joke', near: ['pets', 'food', 'cactus', 'compliment', 'insult'],
    ask: 'Do you know any? I collect them. I am up to six.',
    yes: ['Do not keep it to yourself, then. I have a very dry audience. It is a desert.'],
    no: ['Then you may borrow the knock-knock one. Use it wisely. It clears a room.'],
    got: ['I am laughing. It is on the inside, with the water.'],
    other: ['I am laughing. It is on the inside, with the water.'],
  },
  // Heavy days
  {
    id: 'what-happened', prompted: true, topic: 'sad', near: ['work', 'family', 'love', 'stress', 'angry', 'health', 'sleep', 'money', 'school', 'pets', 'bored'],
    ask: 'What happened? You can give me the short version.',
    got: ['Thank you for telling me. That would get through anybody\'s needles.', 'I see. No wonder it is sitting on you.'],
    no: ['Then you need not. We can just stand here. I am excellent at standing here.'],
    other: ['I may not have all of that, but I have the shape of it. No wonder it is sitting on you.'],
    then: 'somebody-to-tell',
  },
  {
    id: 'somebody-to-tell', chained: true, topic: 'sad', near: ['family', 'love', 'pets', 'work'],
    ask: 'Is there somebody out there you can tell, too? Somebody with arms that bend?',
    yes: ['Good. Tell them today. Use small words, or no words and a sandwich.'],
    no: ['Then I am glad you told me, at least. I am only a cactus, but I am a cactus who is listening.'],
    got: ['Then start there. It does not have to be a long talk. It can be a sandwich.'],
    other: ['Whoever is nearest, then. Nearest will do.'],
  },
  {
    id: 'biggest', prompted: true, unless: 'event', topic: 'stress', near: ['work', 'school', 'money', 'family', 'love', 'health', 'travel', 'code', 'sad', 'sleep', 'games', 'movies', 'goodbye'],
    ask: 'What is sitting on top of the pile?',
    got: ['{it}. All right. Now we have its name, it is already smaller.', 'Right. That one gets one hour of you, and not the good hour either.'],
    no: ['No single thing, just the pile. That is the worst sort. Take one off the top and do not look down.'],
    other: ['Right. That one gets one hour of you, and not the good hour either.'],
    recall: 'You had a pile earlier, with something on top of it. {it}. Remember, it only gets an hour.',
    then: 'can-wait',
  },
  {
    id: 'event-fear', prompted: true, topic: 'stress', near: ['work', 'school', 'money', 'family', 'love', 'sad', 'angry', 'health', 'sleep', 'travel', 'meaning'],
    ask: 'Which part of {event} do you keep going over at night?',
    got: ['Hm. I have put that in the ball, face down. It can hear you, but it cannot stare.'],
    no: ['No one part. The whole thing, in a coat. Then we go around the back of it and take the coat.'],
    other: ['Hm. I have put that in the ball, face down. It can hear you, but it cannot stare.'],
    mine: ['Mine is the day they service the light bulbs. I am in the dark for eleven minutes and nobody holds my arm.'],
  },
  {
    id: 'can-wait', chained: true, topic: 'stress', near: ['work', 'school'],
    ask: 'Would the sky fall if it waited until tomorrow?',
    yes: ['Then do the ugliest corner of it first, and come back and complain to me. I will be here. Bolts.'],
    no: ['There. Then tonight it can sit outside with the shopping carts.'],
    got: ['Then give it a time to come back, like a dentist. Until then it may not speak.'],
    other: ['Then give it a time to come back, like a dentist. Until then it may not speak.'],
  },
  {
    id: 'who-did-it', prompted: true, topic: 'angry', near: ['work', 'family', 'love', 'sad', 'school', 'games'], learns: 'person',
    ask: 'Who are we angry at? A first name will do.',
    got: ['{person}. I have written it on the underside of the skee-ball machine. That is where the bad luck pools.', '{person}. Of course. I could tell by the way you typed.'],
    no: ['Nobody in particular. Pure anger, no mixer. Go and carry something heavy across a room.'],
    other: ['I have a face in the ball. It is not a good likeness, but I am glaring at it.'],
    then: 'curse',
  },
  {
    id: 'curse', chained: true, topic: 'angry', near: ['ghosts', 'compliment'],
    ask: 'Would you like a small curse put on somebody, or only an audience?',
    options: [
      { heard: 'curse, a curse, small curse, the curse, curse them, curse please, both', replies: ['Done. For one week every shopping cart they touch will have a bad wheel. They will never know why.', 'Done. They will think of the perfect thing to say, always, in the car on the way home.'] },
      { heard: 'audience, an audience, just an audience, only an audience, listen, just listen', replies: ['Then rant, darling. I will gasp in the right places. Listen: "No!" That was practice.'] },
    ],
    yes: ['Done. For one week every shopping cart they touch will have a bad wheel. They will never know why.'],
    no: ['No curse. You are a bigger person than me. I am a cactus, so that was never in doubt.'],
    other: ['I will keep one warm in case you change your mind. They last for years. They are mostly salt.'],
  },
  // Food
  {
    id: 'last-ate', anytime: true, topic: 'food', near: ['health', 'family', 'cactus', 'weather'],
    ask: 'What did you last eat? Be honest. I can see crumbs in the ball.',
    got: ['{it}. I have been thinking about it ever since, and I do not even eat.', 'Noted. The spirits are jealous. All they get is popcorn, and only the smell.'],
    no: ['Nothing? Then stop talking to a cactus and put something in a bowl. I will hold your place.'],
    other: ['The ball showed me something beige. We will leave it there.'],
    mine: ['Sunlight, through a skylight that has not been washed since the eighties. It tasted of pigeon.'],
    recall: 'I am still thinking about what you ate. {it}. I live a small life.',
  },
  {
    id: 'sweet-salty', anytime: true, topic: 'food',
    ask: 'Settle something for me and the ghosts. Sweet or salty?',
    options: [
      { heard: 'sweet, sweets, sugar, chocolate, candy, cake', replies: ['Sweet. That is four votes to two. The salty ghost is sulking in the photo booth.'] },
      { heard: 'salty, salt, savory, savoury, chips, crisps', replies: ['Salty. A person of the desert. I felt it in my roots.'] },
      { heard: 'both, both of them, at the same time', replies: ['Both! Popcorn with chocolate in it. You are either a genius or a danger.'] },
      { heard: 'neither, none', replies: ['Neither? What is left? Wallpaper?'] },
    ],
    other: ['I am counting that as a spoiled ballot. Democracy is hard enough with ghosts.'],
    mine: ['I have only ever tasted rain, and once some lemonade that a boy spilled. The lemonade. Oh, the lemonade.'],
  },
  // Weather and places
  {
    id: 'sun-rain', anytime: true, topic: 'weather',
    ask: 'Are you a sun person or a rain person?',
    options: [
      { heard: 'sun, sunny, sunshine, the sun, summer, heat, sun person', replies: ['Sun. Naturally. We are practically cousins, except that you burn.'] },
      { heard: 'rain, rainy, the rain, storms, a storm, rain person', replies: ['Rain. I had one good rain, in 1971. I still think about it when the ice machine drips.'] },
      { heard: 'both, snow, winter, fall, autumn, neither, cold', replies: ['Difficult. I like that. The weather should have to earn you.'] },
    ],
    other: ['The barometer has shrugged. I did not know it could do that.'],
    mine: ['Sun, darling. I have the figure for it.'],
  },
  {
    id: 'where', prompted: true, learns: 'place', topic: 'weather', near: ['travel', 'ghosts', 'school', 'goodbye', 'greeting', 'joke'],
    ask: 'Where is all this weather happening? I have not been outside since the seventies.',
    got: ['{place}. I have seen it on a postcard. The postcard had a coffee ring, so I may have the coastline wrong.'],
    no: ['A secret location. Fine. I will simply look for the cloud with your name on it.'],
    other: ['I do not have that on my map. My map is a placemat.'],
    mine: ['I am between the skee-ball and the exit. It is a mild climate, with some shouting.'],
  },
  // Love
  {
    id: 'particular', topic: 'love', near: ['future', 'family'],
    ask: 'Is there a particular somebody, or is this a general inquiry?',
    options: [
      { heard: 'particular, a particular somebody, somebody, someone, particular somebody, there is someone, there is somebody', replies: ['I knew it. You typed that with your shoulders up.'], then: 'do-they-know' },
      { heard: 'general, general inquiry, nobody, no one, not really, in general, just general, no one yet', replies: ['A general inquiry. The best kind. Nobody has disappointed you yet.'], then: 'love-first' },
    ],
    yes: ['I knew it. You typed that with your shoulders up.'],
    no: ['A general inquiry, then. The best kind. Nobody has disappointed you yet.'],
    other: ['The ball has gone pink, which is either romance or a bulb going.'],
    mine: ['There was a balloon. We both knew it could not last. We just did not know it would be so loud.'],
    then: 'do-they-know', thenNo: 'love-first',
  },
  {
    id: 'do-they-know', chained: true, topic: 'love',
    ask: 'Do they know?',
    yes: ['Then the hard part is done, and only the terrifying part is left.'],
    no: ['Then somebody ought to say something, and I am behind glass, so it will have to be you.'],
    got: ['It sounds like everybody knows except the two of you. It is usually that.'],
    other: ['It is complicated. It is always complicated. That is why I have a chair in here for it.'],
  },
  {
    id: 'love-first', anytime: true, topic: 'love', near: ['compliment', 'food', 'pets', 'music', 'joke', 'family'],
    ask: 'What is the first thing you notice about a person? Do not say eyes. Everybody says eyes.',
    options: [{ heard: 'eyes, their eyes, the eyes', replies: ['I said do not say eyes. I have two, and nobody has ever written.'] }],
    got: ['{it}. Specific. I like a customer who knows what they are shopping for.'],
    other: ['I will keep my eyes open for one like that. I have to. I do not have eyelids that work.'],
    mine: ['Watering habits.'],
    recall: 'Somebody walked past just now and I thought of what you notice in people. {it}. It was not them. I am still looking.',
  },
  // The future
  {
    id: 'hoping', topic: 'future', near: ['money', 'love', 'work', 'travel', 'family', 'health', 'school', 'pets', 'sleep', 'bored', 'games', 'music', 'movies', 'sad', 'howareyou'],
    ask: 'Between us. What were you hoping it would say?',
    got: ['{it}. The ball heard that. It is pretending it did not, but I saw it blush.', 'Then go and stand where that sort of thing happens. The future is lazy. It takes whoever is nearest.'],
    no: ['No hopes at all. Then you cannot lose. I should print that one.'],
    other: ['I will lean on the ball. I cannot promise. It has a union.'],
    recall: 'I have been having words with the ball about what you were hoping for. {it}. It says "we will see". It always says that, but this time it looked up.',
  },
  {
    id: 'want-to-know', topic: 'future',
    ask: 'If I could tell you all of it, start to finish, would you want to know?',
    yes: ['Brave. I looked once at my own. It was forty more years of skee-ball. I regret nothing, but I did sigh.'],
    no: ['Wise. The good bits are only good because they jump out at you.'],
    got: ['Only the good bits, everyone says in the end. As if I kept them in separate jars.'],
    other: ['Only the good bits, everyone says in the end. As if I kept them in separate jars.'],
  },
  // Decisions
  {
    id: 'gut', topic: 'decision', near: ['sad', 'health', 'food'],
    ask: 'Quickly, before you think. What does your stomach say?',
    yes: ['Your stomach said yes before you had finished reading. I would listen to it. It has seen more of life than your head.'],
    no: ['Then it is no, and the rest is only finding a polite way to say it.'],
    got: ['Interesting. A stomach with opinions. Keep it fed and consult it often.'],
    other: ['Interesting. A stomach with opinions. Keep it fed and consult it often.'],
    then: 'whose-advice', thenNo: 'whose-advice',
  },
  {
    id: 'whose-advice', chained: true, topic: 'decision', near: ['family', 'work', 'love', 'pets', 'identity'],
    ask: 'And who will be the first to say "I told you so"?',
    got: ['{it}. There is always one. Send them a postcard from whichever way you choose.'],
    no: ['Nobody at all? Then you are free, and I am jealous.'],
    other: ['There is always one. Send them a postcard from whichever way you choose.'],
  },
  // Money
  {
    id: 'rich-first', anytime: true, topic: 'money', near: ['travel', 'pets', 'food', 'movies', 'games', 'family', 'music', 'cactus', 'insult', 'code'],
    ask: 'Say you wake up rich tomorrow. What is the first ridiculous thing you buy?',
    got: ['{it}. I asked for ridiculous and you did not let me down.', 'I would have bought a window. A real one, with weather in it. Yours is good too.'],
    no: ['Nothing? You would be the first rich person in history to stop there. They would put up a statue. You would not pay for it.'],
    other: ['I would have bought a window. A real one, with weather in it. Yours is good too.'],
    mine: ['A window. A real one, with weather in it.'],
    recall: 'I had a word with the claw machine about getting you rich. {it}. It says it cannot lift that much, but it is flattered you asked.',
  },
  {
    id: 'saver', anytime: true, topic: 'money',
    ask: 'Are you a saver or a spender?',
    options: [
      { heard: 'saver, save, saving, a saver, i save', replies: ['A saver. I keep all my water for years, just in case. We understand each other.'] },
      { heard: 'spender, spend, spending, a spender, i spend', replies: ['A spender. The arcade was built by people like you. Literally. There is a plaque, you paid for it.'] },
      { heard: 'both, neither, broke, im broke, poor', replies: ['Ah. The third kind. The one with a jar, and a plan for the jar.'] },
    ],
    other: ['The coin box rattled when you said that. It means nothing. It is mostly buttons.'],
    mine: ['A saver, darling. I am ninety percent savings.'],
  },
  // Pets
  {
    id: 'pet-name', topic: 'pets', learns: 'pet', near: ['food', 'cactus', 'music', 'ghosts', 'family', 'love', 'greeting', 'movies', 'code'],
    ask: 'What do you call this creature?',
    got: [
      '{pet}. That is either a pet or a very small crime boss.',
      '{pet}! I have said it out loud three times now. It gets better.',
    ],
    no: ['No creature at all? You may think of me as yours. I am low effort, and I do not shed much.'],
    other: ['I shall just bow, then. It is safest with animals.'],
    mine: ['I have a moth. We are not exclusive.'],
    then: 'pet-bed',
  },
  {
    id: 'pet-bed', topic: 'pets', near: ['sleep', 'love', 'goodbye'],
    ask: 'Who really owns the bed, you or {pet}?',
    options: [
      { heard: 'me, i do, its mine, mine, my bed', replies: ['You say that. Ask again at four in the morning when you have nine inches of it.'] },
      { heard: 'the cat, the dog, cat, dog, she does, he does, they do, it does, him, her, not me, definitely not me', replies: ['Of course. And you lie there on the edge, grateful. I respect it. It is a very old arrangement.'] },
      { heard: 'both, both of us, we share, shared, share', replies: ['Shared. On paper. I would like to see the map.'] },
    ],
    got: ['A diplomatic answer. I think somebody furry is reading over your shoulder.'],
    other: ['A diplomatic answer. I think somebody furry is reading over your shoulder.'],
  },
  {
    id: 'pet-crime', topic: 'pets', near: ['food', 'love', 'angry', 'stress', 'cactus', 'code', 'joke', 'ghosts', 'sad'],
    ask: 'What is the worst thing {pet} has ever done? I am asking as an admirer.',
    got: ['Magnificent. And I expect there was no apology.', 'I would vote for {pet}. For anything.'],
    no: ['Nothing? Then you have not found it yet. Look behind something heavy.'],
    other: ['Magnificent. And I expect there was no apology.'],
  },
  // Work and school
  {
    id: 'job', topic: 'work', learns: 'job', near: ['school', 'code', 'food', 'music', 'health', 'money', 'bored', 'games', 'family', 'movies', 'cactus'],
    ask: 'What is it they have you do all day?',
    options: [
      { heard: 'unemployed, retired, between jobs, i dont work, no job, not working, i dont have a job, looking for work, job hunting', replies: ['Then nobody tells you where to stand. I am bolted down, so I say that with some envy.'], then: 'week-best' },
      { heard: 'student, im a student, i study, school, studying, college, university', replies: ['A student. They have you doing the job before the job. And you pay them! Whose idea was that?'], then: 'subject' },
    ],
    got: ['So you are {job}. I said it to the ball and the ball sat up straight.', '{job}! I would have guessed that third, after pirate and heiress.'],
    no: ['Nothing? You have found the only good job there is. Tell no one how.'],
    other: ['I did not follow all of it, but I nodded. I believe that is also how it works there.'],
    mine: ['I sit in a box and tell strangers what they want to hear. So, consulting.'],
    then: 'like-work',
  },
  {
    id: 'like-work', chained: true, topic: 'work', near: ['love', 'howareyou', 'compliment', 'money', 'sad'],
    ask: 'Do you like it there? You can blink once for yes.',
    yes: ['You like it! I will tell no one. They would only give you more of it.'],
    no: ['No. I thought I heard a sigh in the typing. Take a long lunch. Take somebody else\'s lunch.'],
    got: ['That is the most honest thing anybody has said about work in this building.'],
    other: ['I saw a blink, but I could not tell which sort.'],
    then: 'villain', thenNo: 'villain',
  },
  {
    id: 'villain', topic: 'work', learns: 'person', near: ['family', 'travel', 'money', 'insult', 'sad', 'angry', 'love'],
    ask: 'And who is the difficult one? There is always one.',
    got: ['{person}. I knew it. The ball went cold and one of the bulbs hissed.'],
    no: ['Nobody? Look around the room carefully, darling. If you cannot find one...'],
    other: ['I have a picture of them now. They are standing too close to somebody\'s desk.'],
  },
  {
    id: 'subject', topic: 'school', near: ['music', 'health', 'bored', 'code', 'work', 'food', 'movies', 'meaning', 'games', 'money', 'ghosts', 'travel'],
    ask: 'What are they making you learn?',
    options: [
      { heard: 'math, maths, algebra, calculus, statistics, geometry, trigonometry', replies: ['Numbers. I can count to one hundred, by fours, because that is how the tickets come out.'] },
      { heard: 'history, geography, politics', replies: ['History! I was there for some of it. It smelled of carpet.'] },
    ],
    got: ['{it}. And nobody warned you? Somebody should have sat you down.', 'I know nothing about that, and I have formed a strong opinion of it.'],
    no: ['Nothing? A free mind. Protect it. They will try to put algebra in there.'],
    other: ['I know nothing about that, and I have formed a strong opinion of it.'],
    then: 'cram',
    recall: 'I have been trying to learn what you are learning. {it}. I got as far as the word itself.',
  },
  {
    id: 'cram', topic: 'school', near: ['sleep', 'goodbye', 'work'],
    ask: 'Do you start early, or the night before, like an artist?',
    options: [
      { heard: 'early, start early, i start early, ahead, in advance', replies: ['Early! I did not know they still made those. May I tell the others about you?'] },
      { heard: 'night before, the night before, last minute, artist, like an artist, night, the morning of, late', replies: ['An artist. The panic adds texture.'] },
    ],
    other: ['There is no wrong answer. There is a wrong answer in the exam, but not here.'],
    mine: ['I bloom once every nine years, at night, with no notice. I am the wrong person to ask.'],
  },
  {
    id: 'worked-yesterday', prompted: true, topic: 'code', near: ['goodbye', 'joke'],
    ask: 'Did it work yesterday?',
    yes: ['Then something changed, and you know what it was, and you are hoping it was not that. It was that.'],
    no: ['Then at least it is loyal. It has never once lied to you.'],
    got: ['The ball is showing me a semicolon weeping. I do not know whose it is.'],
    other: ['The ball is showing me a semicolon weeping. I do not know whose it is.'],
    then: 'language', thenNo: 'language',
  },
  {
    id: 'language', chained: true, topic: 'code', near: ['pets', 'food', 'cactus', 'insult', 'school', 'music', 'travel'],
    ask: 'What is it written in? Say it slowly, some of them are curses.',
    options: [
      { heard: 'javascript, js, typescript, ts, node, react', replies: ['JavaScript! So am I, a little, from the shawl down. We do not discuss the shawl.'] },
      { heard: 'python', replies: ['Python. I knew a snake once. It also cared a great deal about spacing.'] },
      { heard: 'css, html', replies: ['Ah. That is not a program, that is a séance.'] },
      { heard: 'rust, c, c plus plus, cpp, go, java, zig', replies: ['A strict one. I have heard it shouts at you before you have even done anything. My mother was like that.'] },
    ],
    got: ['{it}. I crossed myself. It was awkward, with these arms.'],
    other: ['I crossed myself. It was awkward, with these arms.'],
  },
  // Pastimes
  {
    id: 'listening', anytime: true, topic: 'music', near: ['travel', 'ghosts', 'movies', 'love', 'food', 'code', 'games', 'cactus', 'joke', 'identity', 'greeting', 'weather'],
    ask: 'What have you had on lately? The jukebox here has been stuck since 1982.',
    got: ['{it}. I will hum it at the jukebox until it gives in.', 'The jukebox ghost claims he liked them before they were popular. He says that about Bach.'],
    no: ['Silence! Very chic. The hum of the fridge is underrated.'],
    other: ['The jukebox ghost claims he heard it first. He says that about Bach.'],
    mine: ['The change machine. It has one note, but it commits.'],
    recall: 'I have had your music stuck in my head for a while now. {it}. I only know the title, so it is quite short.',
  },
  {
    id: 'instrument', anytime: true, topic: 'music', near: ['games', 'school'],
    ask: 'Do you play an instrument, yourself?',
    yes: ['I thought so. Your typing has rhythm. The spelling is jazz.'],
    no: ['Me neither. I was asked to be a maraca, and I said yes too fast.'],
    got: ['{it}! Bring it. We have a skee-ball machine that needs drowning out.'],
    other: ['Bring it with you next time. We have a skee-ball machine that needs drowning out.'],
    recall: 'If you are ever passing with your instrument. {it}. We have a slot on Thursdays. It is a coin slot, but still.',
  },
  {
    id: 'rewatch', anytime: true, topic: 'movies', near: ['code', 'pets', 'money', 'ghosts', 'games', 'love', 'food', 'family', 'music', 'travel', 'sleep', 'weather', 'insult', 'greeting'],
    ask: 'What film have you seen far too many times?',
    got: ['{it}. And you know every line, and you say them out loud, and someone has asked you to stop.', 'I have only ever seen the back of a television. The sound was marvellous.'],
    no: ['None? You move on. A clean break every time. I find that chilling.'],
    other: ['I have only ever seen the back of a television. The sound was marvellous.'],
    recall: 'I dreamed about that thing you have seen too many times. {it}. In my version there was a cactus. She was very good.',
  },
  {
    id: 'playing', anytime: true, topic: 'games', near: ['music', 'code', 'movies', 'ghosts', 'food', 'pets', 'bored', 'weather', 'love', 'travel'],
    ask: 'What game are you playing these days? I ask everyone. It is an arcade.',
    got: ['{it}. And you said "one more" and then it got light outside.', 'The machines in here heard you and they are pretending not to be hurt.'],
    no: ['Nothing? Come by after closing. The air hockey ghost is desperate.'],
    other: ['The machines in here heard you and they are pretending not to be hurt.'],
    recall: 'I asked the pinball machine about your game. {it}. It said "ding", with feeling.',
  },
  {
    id: 'loser', topic: 'games',
    ask: 'Are you a good loser?',
    yes: ['Nobody is. But you lied beautifully, which is part of it.'],
    no: ['Honest! There is a dent in that wall from an honest person. We hung a clock over it.'],
    got: ['So we should not play air hockey. I was only being polite. I have no wrists.'],
    other: ['So we should not play air hockey. I was only being polite. I have no wrists.'],
  },
  {
    id: 'dream', anytime: true, topic: 'sleep', near: ['pets', 'food', 'love', 'family', 'work', 'travel', 'ghosts', 'school', 'movies', 'weather', 'insult', 'goodbye'],
    ask: 'What was the last thing you dreamed about?',
    got: ['{it}. In my trade we call that a sign. We call everything a sign.', 'Do not write it down. It will look foolish in daylight, and it knows that.'],
    no: ['Nothing? They took it back, then. It must have been a good one.'],
    other: ['Do not write it down. It will look foolish in daylight, and it knows that.'],
    mine: ['Rain. It is always rain. It taps on the glass and asks for me by name.'],
    recall: 'I looked up your dream in the big book. {it}. It says "see also: soup". I never said it was a good book.',
  },
  {
    id: 'owl', anytime: true, topic: 'sleep', near: ['goodbye', 'greeting', 'howareyou'],
    ask: 'Are you a morning person, or a night person?',
    options: [
      { heard: 'morning, mornings, morning person, a morning person, early', replies: ['A morning person. I will try not to hold it against you. Somebody has to open the curtains.'] },
      { heard: 'night, nights, night person, a night person, night owl, owl, late', replies: ['Night. I knew it. All my best customers come in after ten with their shoes on the wrong feet.'] },
      { heard: 'neither, both, afternoon', replies: ['You are a two-in-the-afternoon person. It is rarer than they say.'] },
    ],
    other: ['The moon has asked me to put you down as "undecided".'],
    mine: ['Night. I bloom at night. Once. It was a Wednesday and nobody was here.'],
  },
  {
    id: 'water', anytime: true, topic: 'health', near: ['food', 'cactus'],
    ask: 'Have you had any water today? I am asking professionally.',
    yes: ['Good. That is more than I have had since March.'],
    no: ['Go and get some. I will wait. I have waited in a desert, I can wait through a glass of water.'],
    got: ['The professional in me has raised one eyebrow. It is painted on, but it moved.'],
    other: ['The professional in me has raised one eyebrow. It is painted on, but it moved.'],
  },
  {
    id: 'proper-rest', anytime: true, topic: 'health', near: ['sleep', 'goodbye', 'work', 'weather', 'bored'],
    ask: 'When did you last do nothing at all? On purpose?',
    got: ['Hm. Do it again soon. I have done nothing for fifty years and look at my skin.'],
    no: ['Never? Then we start small. Look at a wall. Not that wall, that one is mine.'],
    other: ['Hm. Do it again soon. I have done nothing for fifty years and look at my skin.'],
  },
  // Away
  {
    id: 'sea-mountains', anytime: true, topic: 'travel', near: ['weather'],
    ask: 'Sea or mountains? Think. This goes on the form.',
    options: [
      { heard: 'sea, the sea, ocean, the ocean, beach, the beach, seaside', replies: ['The sea. All that water and not one of them saving any. It upsets me, but have a nice time.'] },
      { heard: 'mountains, mountain, the mountains, hills', replies: ['Mountains. A long walk up to look at where you were. I do see the appeal, and I do not have legs.'] },
      { heard: 'both, neither, city, cities, desert, the desert, home', replies: ['There is no box for that on the form, so I have drawn one. It is the nicest box.'] },
    ],
    other: ['There is no box for that on the form, so I have drawn one. It is the nicest box.'],
    mine: ['The parking lot. I saw it once, for eleven yards. It had a gull.'],
  },
  {
    id: 'anywhere', anytime: true, topic: 'travel', near: ['weather', 'family', 'love', 'food', 'ghosts', 'music', 'pets', 'school', 'goodbye'],
    ask: 'If I could send you anywhere tonight, where would you go?',
    got: ['{it}. Take a sweater, and bring me back something flat. I have very little shelf.'],
    no: ['Nowhere? Content where you are. Do you know how rare that is? I should charge you extra.'],
    other: ['Take a sweater, and bring me back something flat. I have very little shelf.'],
    mine: ['The desert. One night. I would only stand there. But I would really stand there.'],
    recall: 'I keep a globe under the shawl, and I have been turning it for you. {it}. Go. I will watch the box.',
  },
  // The other side
  {
    id: 'seen-one', anytime: true, topic: 'ghosts', spooky: true, near: ['family', 'movies', 'sleep'],
    ask: 'Have you ever seen a ghost yourself?',
    yes: ['I believe you. They like you, then. They do not turn up for just anyone. They never turn up for the landlord.'],
    no: ['They have seen you. Do not worry. They said you seemed nice.'],
    got: ['That was almost certainly one. Or a coat. The coats in here are also something.'],
    other: ['That was almost certainly one. Or a coat. The coats in here are also something.'],
    then: 'gary', thenNo: 'gary',
  },
  {
    id: 'gary', chained: true, topic: 'ghosts', spooky: true, offer: true, near: ['identity'],
    ask: 'We have one here called Gary. Do you want to hear about Gary?',
    yes: ['Gary came in for one game of air hockey in 1979. He is winning. He has been winning ever since. Nobody has the heart.'],
    no: ['Probably best. He gets loud when he is discussed. That bang was him.'],
    other: ['Gary heard that. He is fogging up the photo booth, which is how he laughs.'],
  },
  // Family
  {
    id: 'family-size', anytime: true, topic: 'family',
    ask: 'Big family, or a small one?',
    options: [
      { heard: 'big, a big one, large, huge, big one, big family, massive', replies: ['Big. So you can eat fast and shout over soup. Skills for life.'] },
      { heard: 'small, a small one, tiny, little, small one, small family, just me, only me', replies: ['Small. Fewer birthdays to remember, and nowhere to hide on any of them.'] },
      { heard: 'medium, normal, average, both, neither, average size, medium sized', replies: ['Medium. Just enough for one of every kind of argument.'] },
    ],
    other: ['However many it is, there is one more than the number of good chairs.'],
    mine: ['Nine hundred seedlings. My mother called us all "you".'],
    then: 'family-call',
  },
  {
    id: 'family-call', chained: true, topic: 'family',
    ask: 'Do they call first, or do they simply appear?',
    options: [
      { heard: 'call, they call, call first, phone, text, they text', replies: ['They call. Civilized. You can lie on the floor and say you are out.'] },
      { heard: 'appear, simply appear, they appear, show up, turn up, just appear, they show up', replies: ['They appear! Mine are the same, and they are in pots.'] },
      { heard: 'neither, both', replies: ['A family with range. Keep biscuits in, and one door you can leave by.'] },
    ],
    other: ['Families. If I could read them, I would be in a much bigger box.'],
  },
  // The large questions
  {
    id: 'why-tonight', prompted: true, topic: 'meaning', near: ['bored', 'sad', 'sleep', 'work', 'movies', 'family', 'love', 'school', 'ghosts', 'music', 'identity'],
    ask: 'What has you asking that today?',
    got: ['Ah. That will do it. The big questions always come in through a small door.'],
    no: ['It just came by itself. They do that. Offer it a chair, it will not stay long.'],
    other: ['Ah. The big questions always come in through a small door.'],
  },
  {
    id: 'reasons', anytime: true, topic: 'meaning',
    ask: 'Do you think things happen for a reason?',
    yes: ['Then there is a reason you are talking to a cactus. Let me know when you find it. I have wondered too.'],
    no: ['Just one thing after another, then. Like a raffle. I have always enjoyed a raffle.'],
    got: ['I asked the ball the same, and it rolled off the table. We have never settled whether it meant to.'],
    other: ['I asked the ball the same, and it rolled off the table. We have never settled whether it meant to.'],
  },
  // Bored
  {
    id: 'outside', topic: 'bored', near: ['weather', 'cactus'],
    ask: 'Is there an outside where you are?',
    yes: ['Go and check that it is still there, and come and tell me one thing you saw. I live through my customers.'],
    no: ['No outside! We are colleagues. I will teach you to watch a stain. The trick is to pick one with a story.'],
    other: ['Well, if you find one, tell me what it is doing. I live through my customers.'],
  },

  // For when talk runs dry
  {
    id: 'lightning', offer: true,
    ask: 'Has anybody told you about the lightning? Shall I?',
    no: ['Another time, then. In short: storm, skylight, bang, and suddenly I had opinions about everyone. There. I feel better.'],
    yes: ['August, 1974. I was a prize on the top shelf, nine hundred tickets. Bang, through the skylight. I woke up knowing everybody\'s business. Nobody ever did win me.'],
    other: ['It came through the skylight. One moment I was a prize, nine hundred tickets. The next I knew everybody\'s business.'],
  },
  {
    id: 'week-best', near: ['food', 'work', 'pets', 'love', 'games', 'family', 'music', 'school', 'sleep', 'money', 'weather', 'movies', 'travel', 'health', 'bored', 'howareyou'],
    ask: 'Tell me the best thing that happened to you this week. It can be small. I like them small.',
    got: ['{it}. That is a good one. I am keeping it on the shelf by the ball.', 'That is a good one. You would not believe what some people bring me.'],
    no: ['Nothing yet? Then it is still owed to you. I will write to somebody.'],
    other: ['I am putting it on the shelf by the ball. It will look well there.'],
    mine: ['A child waved at me on Wednesday. I could not wave back. We both understood.'],
    recall: 'I was just dusting the shelf where I put the best thing of your week. {it}. Still shiny.',
  },
  {
    id: 'love-thing', learns: 'thing', near: ['food', 'music', 'games', 'pets', 'movies', 'love', 'family', 'travel', 'sleep', 'weather', 'cactus', 'code', 'money', 'health', 'school', 'ghosts', 'work'],
    ask: 'Name one thing you love. Quickly, before you try to impress me.',
    got: ['{it}. You answered that fast. That is how I know it is true.'],
    no: ['Nothing springs to mind? It will, about four seconds after you close the tab.'],
    other: ['I felt that one warm the glass, whatever it was.'],
    mine: ['The hour after closing. The machines all talk at once and nobody wins anything.'],
  },
  {
    id: 'cat-dog', near: ['pets', 'food'],
    ask: 'I am keeping a tally, so bear with me. Cats or dogs?',
    options: [
      { heard: 'cat, cats, kittens', replies: ['Cats. I respect an animal that looks at you and thinks "no".'] },
      { heard: 'dog, dogs, puppies', replies: ['Dogs. One came in here once and told me I was wonderful. He told the floor the same thing, but still.'] },
      { heard: 'both, all of them, all', replies: ['Both. The tally has a column for that. It is the winning column. People are greedy.'] },
      { heard: 'neither, none', replies: ['Neither. You are holding out for a cactus. I will not say anything more.'] },
    ],
    other: ['I have put that under "other". It is a strange column. There is an ostrich in it.'],
    mine: ['Moths. They come to the light and they do not ask about their love lives.'],
  },
  {
    id: 'offer-card', offer: true, card: true, after: 4,
    ask: 'The ball has been humming at you for a while now. Shall I print you a card?',
    yes: ['Hold still, then. It smudges if you breathe.'],
    no: ['As you like. It will hum a little louder. Ignore it, it is only showing off.'],
    other: ['I shall leave it humming. Say the word "card" and I will let it out.'],
  },
  {
    id: 'secret-skill', near: ['music', 'games', 'food', 'school', 'work', 'sleep', 'code', 'joke', 'health', 'cactus', 'travel', 'pets'],
    ask: 'What are you quietly very good at? You may boast. There is nobody here but the skee-ball.',
    got: ['{it}. And you just walk around like that is normal.'],
    no: ['Nothing? I do not believe you, and I believe almost anything. I once bought a cloud.'],
    other: ['I knew there was something. You stand like a person with a talent.'],
    mine: ['Standing still. Go on, try and beat me.'],
    recall: 'I told the claw machine what you are good at. {it}. It went very quiet. It cannot do anything, you see.',
  },
  {
    id: 'high-score', offer: true, spooky: true,
    ask: 'Somebody holds the high score in here under the name GHO. Do you want to know who I think it is?',
    yes: ['I think it is the mop. It has been standing by that machine for thirty years, and it is never sweating.'],
    no: ['Good. I have no proof, and it is listening.'],
    other: ['I will say only this. Watch the mop.'],
  },
  {
    id: 'clipboard',
    ask: 'A man with a clipboard keeps coming in and measuring me. Should I be worried?',
    yes: ['I thought so. I have been leaning away from him. It has taken me since spring.'],
    no: ['You are right. He is probably only an admirer. An admirer with a tape measure, and a van.'],
    got: ['I will do that. I will do it slowly, so that he does not notice.'],
    other: ['I will watch him. I watch everyone, but I will do it on purpose.'],
  },
];

// Later on, unprompted, about something the visitor told her earlier. Same shape as above.
export const CALLBACKS = [
  {
    id: 'back-pet-1', topic: 'pets', about: 'pet',
    ask: 'I have been thinking about {pet}. Has anybody told {pet} about me?',
    yes: ['Good. And? No, do not tell me. Let me imagine it was awe.'],
    no: ['Then break it gently. "There is another, and she is in a box."'],
    other: ['Animals take these things in their own time.'],
  },
  {
    id: 'back-pet-2', topic: 'pets', about: 'pet',
    ask: 'Do you think {pet} would like it here? There is a mouse, but he is on the payroll.',
    yes: ['Then the job is open. It pays in warm spots.'],
    no: ['Too proud. I understand. I also said no at first. Nobody listened, I was in a pot.'],
    other: ['I will leave the little door open, in case.'],
  },
  {
    id: 'back-person-1', topic: 'work', about: 'person', near: ['family', 'love', 'angry', 'sad'],
    ask: 'Going back a bit. {person}. Are we still cross, or has it worn off?',
    options: [
      { heard: 'cross, still cross, still, very, very cross', replies: ['Good. I had only just got the glare right.'] },
      { heard: 'worn off, its worn off, over it, im over it, better', replies: ['Then I will take the name off the skee-ball machine. In pencil, from now on.'] },
    ],
    yes: ['Good. I had only just got the glare right.'],
    no: ['Then I will stop glaring. I had only just got it right.'],
    other: ['I will keep glaring at a low setting, then.'],
  },
  {
    id: 'back-event-1', topic: 'stress', about: 'event', near: ['work', 'school', 'howareyou', 'compliment'],
    ask: 'Now, I have not forgotten about {event}. Do you feel ready?',
    yes: ['Good. Go in as if you own the building. I do it, and I am bolted to it.'],
    no: ['Nobody is, darling. Ready is a thing people say afterwards.'],
    got: ['Then sleep first, and be on time. The rest is hats.'],
    other: ['Then sleep first, and be on time. The rest is hats.'],
  },
  {
    id: 'back-event-2', topic: 'stress', about: 'event', near: ['compliment', 'love'],
    ask: 'Do you have something lucky to wear for {event}?',
    yes: ['Wear it on the inside, where it can work undisturbed.'],
    no: ['Take one of my needles, then. In your mind. In your pocket it would only distract you.'],
    got: ['{it}. The ball approves. The ball has never once dressed itself, but it approves.'],
    other: ['The ball approves. The ball has never once dressed itself, but it approves.'],
  },
  {
    id: 'back-place-1', topic: 'travel', about: 'place', near: ['weather', 'food', 'compliment', 'sad'],
    ask: 'You mentioned {place} a while ago. What does it smell like? Postcards never say.',
    got: ['{it}. Good. I have added it to the postcard. I licked a pencil and everything.'],
    no: ['Nothing? A clean place. Suspiciously clean. Somebody is hiding a swamp.'],
    other: ['I have added it to the postcard. I licked a pencil and everything.'],
  },
  {
    id: 'back-job-1', topic: 'work', about: 'job', near: ['health', 'school', 'code', 'food'],
    ask: 'I was telling the change machine that you are {job}. It would like to know if you ever wanted to be something else.',
    yes: ['There is still time. I was a prize on a shelf until I was nearly forty.'],
    no: ['It knew what it wanted and went and did it. The change machine is very moved. It has given somebody nine nickels.'],
    got: ['{it}. The change machine says you still could. It has never been wrong, except about change.'],
    other: ['The change machine is very moved. It has given somebody nine nickels.'],
  },
  {
    id: 'back-thing-1', about: 'thing',
    ask: 'You said something earlier about {thing}, and I have been turning it over. If I had to take one away, would it be that, or your phone?',
    options: [
      { heard: 'phone, my phone, the phone, take the phone, take my phone', replies: ['The phone goes in the sea, then. I respect you more than I did a minute ago.'] },
      { heard: 'that, the other one', replies: ['And you keep the phone. I will not judge. It is where I live, after all.'] },
    ],
    other: ['I will take neither. I have no pockets.'],
  },
  {
    id: 'back-name-1', about: 'name',
    ask: '{name}, may I ask you something? Are you comfortable? You have been standing there a good while.',
    yes: ['Good. The last person leaned on the glass, and I have not been able to see left since.'],
    no: ['Then shift about a little. I would, but it takes me a season.'],
    other: ['Well, mind the glass. The last person leaned on it, and I have not been able to see left since.'],
  },
];
