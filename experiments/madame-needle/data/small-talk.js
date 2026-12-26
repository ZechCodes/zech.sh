// The lines that belong to no subject: hello, "lol", "idk", "why do you ask?" and losing the thread.
// Same rules as the replies in oracle.js.

/** The first thing she says. She follows it with the question about the visitor's name. */
export const OPENINGS = [
  'Oh! A face. Come closer, darling. The glass is only mildly haunted.',
  'There you are. The ball said somebody would come today. It has said that every day since 1974, but look at us now.',
  'Is it on? Oh, it is on. Hello, darling. Excuse the dust, I was asleep on my feet. Foot.',
];

/** For messages that match nothing she knows, when they are questions, and when they are not. */
export const CONFUSED = {
  id: 'confused',
  question: [
    'I asked the ball. It showed me a man, a ladder and a goose. I do not think that is your answer, but it is a good goose.',
    'Nobody has ever asked me that. I would like to say I know. I would like to say many things.',
    'That one is over my head, and I have quite a tall scarf.',
    'I do not know, darling. I have been in a box since 1974. Things may have moved on.',
    'The spirits conferred. They are still conferring. One of them has gone to get sandwiches.',
  ],
  statement: [
    'I caught about half of that, and I liked my half.',
    'You have lost me, darling, but keep talking, you have a nice voice for it.',
    'Somebody is bowling back there, so I missed a bit of that. I nodded anyway.',
    'I do not know much about that. I know about popcorn, and regret, and the price of a skee-ball.',
    'Hm. That went straight past me and into the ball. The ball looks thoughtful.',
  ],
};

export const LAUGH = [
  'You laughed! I am writing down the time.',
  'Careful, darling. If you laugh too loudly the claw machine thinks it has won something.',
  'I heard that. It was a good one. A little nasal. Lovely.',
  'Fifty years in show business and it still goes right to my roots.',
];
/** For "ok", "cool" and "i see". */
export const ACKNOWLEDGED = [
  'Mm. We can also just stand here a minute. I am very experienced.',
  'Good. I am glad we settled that. What were we settling?',
  'A person of few words. I will use the ones you are not using.',
  'Hm-hm. The skee-ball just lit up. Ignore it, it wants attention.',
];
/** For "yes", "no" and "idk" when she has asked nothing, so they are about something she said. */
export const AGREED = [
  'I knew you would see it my way.',
  'Good. We agree. It happens to me about twice a year.',
  'Yes. There. That is settled, and nobody can take it from us.',
];
export const DISAGREED = [
  'No? Well. I have been wrong before. It was 1983.',
  'You disagree. Good, it gets dull in here with only me.',
  'Fair. I say a lot of things. I am paid by the hour. I am not paid.',
];
export const UNSURE_OF_NOTHING = [
  'Nobody does, darling. The ones who say they do are selling something. I am also selling something.',
  'That makes two of us, and one of us is a professional.',
];
/** For a message with no words in it. */
export const PICTURE = [
  'A little picture! I cannot make it out through the glass, but I can tell you meant it.',
  'No words at all. I had a mime in here once. He stayed four hours.',
];

/** For a plain "yes" or "no" to a question that wanted something else. */
export const YES_TO_THAT = [
  'It was not that sort of question, but I do like your attitude.',
  'Yes. A bold answer, to a different question.',
];
export const NO_TO_THAT = [
  'No. A very firm answer, to a different question.',
  'Not even a hint? Then I will make something up, and you will have to live with it.',
];

/** For "idk" and "maybe" when she has asked something. */
export const UNSURE = [
  'You do not have to know. I will put you down in pencil.',
  'Not sure. The most honest thing anybody has said to me today, and I had a priest in.',
  'Hm. Come back to it in a week, or in the shower. It is always the shower.',
  'Undecided. I have a cousin like that. She has been about to flower since 1990.',
];
/** For "none of your business". */
export const REFUSED = [
  'Quite right. Keep something back. I will ask you about something duller.',
  'Then that one stays in its drawer. I did not even see a drawer.',
];
/** For "why do you ask?" The question stays open. */
export const WHY_ASKED = [
  'Because I am nosy, darling, and I am behind glass. It is the only sport I have.',
  'I ask everybody. I have been collecting answers for fifty years and nobody has ever come to pick them up.',
];
/** For "and you?" when a question has no answer of its own. The question stays open. */
export const MINE = [
  'Me? I am a cactus, darling. My answer to most things is "slowly". You first.',
  'I asked first. It is the only advantage of being the one in the box.',
];

/** For a scrap that adds to what the visitor was already saying. */
export const WENT_ON = [
  'Details! Nobody ever gives me details. They say "fine" and they go and play air hockey.',
  'Hm. It gets better the longer you talk.',
  'Yes, I am seeing it now. The ball had it in black and white.',
  'I will add that to the file. There is a file. It is mostly doodles.',
];

/** For a new job, a passed exam or a wedding. */
export const GOOD_NEWS = [
  'No! Really? I would throw confetti, but it is all inside the change machine.',
  'Look at you! I am ringing the winner bell. It is not connected to anything. I am ringing it anyway.',
  'Oh, that is good news. Say it again slowly, the claw machine was not listening.',
];

/** For something new she has just learned, when the reply itself does not use it. */
export const NOTED = {
  name: ['{name}. It suits you. I am saying that without being able to see you very well.', 'So it is {name}. Good. I had been calling you "coat".'],
  pet: ['Wait. There is {pet}? And you were going to let me find out by accident?', '{pet}! Why did you not open with this?'],
  person: ['I will be keeping an eye on {person}. I have only the two, but I will spare one.'],
  event: ['Hold on. {event}. I am putting it on the calendar. The calendar is from 1986, but the days are the same.'],
  job: ['So you are {job}. I have never met one. I have met several who said they were.'],
  place: ['{place}! I had a postcard from there once. It was for somebody else, but I read it.'],
  thing: ['{thing}. I have made a note. I find it helps to know what people love. It is quicker than the ball.'],
};

/** Something to say on a turn when she asks nothing, so that it is not always the visitor's move. */
export const ASIDES = [
  'The skee-ball has just lit up on its own. We ignore it. It is the only way it will learn.',
  'Hold on, somebody has won something. No. No, they have not. As you were.',
  'You hear that hum? That is not the wiring. That is the claw machine, dreaming.',
  'There is a pigeon in here again. I am not going to mention him to anyone.',
  'My left arm has just pointed at the exit. Take no notice. It wants to be a sign.',
  'A child has pressed his whole face on the glass. We are all just going to wait.',
  'Somebody left half a pretzel on the change machine in April. Nobody will move it now. It has seniority.',
];

/** Before a card drops. */
export const CARD_COMING = [
  'Ooh. Hold still. The ball wants to put that in writing.',
  'That is a question for the ball. Mind your fingers, it prints hot.',
  'Wait. Wait. It is coming through. Stand back from the slot.',
  'One moment. I have to roll my eyes back for this. It is tradition.',
];
/** After a card, when she has nothing to ask about it. */
export const CARD_PRINTED = [
  'Keep that somewhere safe. The last person washed theirs with their jeans and it came true twice.',
  'Do not blame me for the wording. I only do the shawl.',
  'I would not take that to a lawyer, but I would put it on a fridge.',
];
