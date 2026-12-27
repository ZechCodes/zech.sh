// What Madame Needle says at New Year. It has the same shape and follows the same rules as her
// everyday lines, which are explained in data/tree.js.
//
// Some people find this time of year hard, and some do not celebrate it. No line may take a family,
// a party or a religion for granted. Every line has to be true on any day it can be said: the
// season runs from 1 December to 31 January, and `BEFORE` and `AFTER` are for one side of midnight.

const TOPIC_OF_MESSAGE = ['save_topic', 'Save what the message is about', 'topic', 'topic, e.g. new shoes'];
/** An answer about the year may touch on any of these without changing the subject. */
const ANYTHING = ['food', 'work', 'pets', 'love', 'games', 'family', 'music', 'school', 'sleep', 'money', 'weather', 'movies', 'travel', 'health', 'bored', 'howareyou', 'stress', 'sad'];

export const BLANKS = {
  resolution: { tool: ['save_goal', "Save the user's goal", 'goal', 'goal, e.g. run more'], retry: TOPIC_OF_MESSAGE },
  present: { tool: ['save_gift', 'Save a gift the user got', 'gift', 'gift, e.g. socks'], retry: TOPIC_OF_MESSAGE },
};

// Said after a loss, abuse or a crisis, whether they wished her well or said it is a hard time.
export const GENTLY = {
  christmas: 'It can be a hard time of year. You do not have to be cheerful in here.',
  newyear: 'There is no hurry to begin anything new. I am here.',
};

export const TOPICS = [
  {
    id: 'christmas',
    title: 'The Tinsel',
    greets: true,
    isCloseToHome: true,
    examples: [
      'merry christmas', 'happy christmas', 'merry xmas', 'happy holidays', 'merry christmas to you', 'season\'s greetings', 'happy hanukkah',
      'happy hanukkah to you', 'happy chanukah needle', 'seasons greetings to you', 'happy holidays to you', 'happy holidays madame needle', 'have a merry christmas', 'compliments of the season',
      'do you like christmas', 'what did you do for christmas', 'did you have a good christmas', 'i love christmas', 'i hate christmas', 'i dont celebrate christmas',
      'christmas is over', 'christmas was quiet this year', 'christmas is so stressful', 'i got socks for christmas', 'what did you get for christmas',
      'my christmas tree is still up', 'we put up the decorations', 'when do you take the decorations down', 'nice baubles', 'why are there lights everywhere',
      'you look like a christmas tree', 'is that tinsel', 'i ate too much christmas dinner', 'santa didnt come', 'i need to wrap presents', 'i havent bought any presents yet',
      'it doesnt feel like christmas', 'i opened my presents', 'the holidays are weird', 'are you a christmas cactus', 'i spent christmas on my own', 'christmas songs are everywhere', 'i work at christmas',
    ],
    replies: [
      'And to you, darling, whatever you make of it. I am wearing a paper hat, so I must be celebrating.',
      'Merry everything, darling. It is warm in here, the lights work, and you came in. I call that festive.',
      'They hung baubles on my arms and plugged me in. I am not a tree. I have never had so many compliments.',
      'I wish you a quiet one, or a loud one. Whichever you were hoping for.',
      'These decorations are from last year. Nobody took them down. There comes a day when that stops being late and starts being early.',
    ],
    fortunes: [
      'I see a roll of tape. I see you turning it, and turning it. You will find the end. Believe in that.',
      'A piece of tinsel will be found in your home in July. Nobody will own up. It will be the start of something.',
      'You will be given something you already have. Now you have two. This is how empires begin.',
    ],
    cold: [
      'It is never the day itself, is it? It is everything that gets hung on it. I speak from experience.',
      'There is one small part of it you would keep. Everybody has one.',
    ],
    followups: [
      'Because somebody hung tinsel where I could see it, and I have thought about little else.',
      'Look at me. I am a cactus in a paper hat. I am hardly the one to explain it.',
    ],
  },
  {
    id: 'newyear',
    title: 'The Year Ahead',
    greets: true,
    asks: 'what will my year be like | what kind of year will i have | whats in store for me this year | what does the new year hold | tell me my year | show me the year ahead | whats coming in the new year | will next year be good to me | is it going to be a good year | what do you see in the year ahead | whats 2027 going to be like | predict my year | do my new year fortune | i want the card for the year | what will happen to me next year | read me the year ahead | tell me about next year | tell me about my year | tell me about the coming year | what does the year hold for me | what does next year have in it for me | hows my year going to go | how is 2027 looking | what is in the year ahead for me | is next year going to be better',
    isCloseToHome: true,
    examples: [
      'happy new year', 'happy new year to you', 'happy new years', 'happy new year madame needle', 'hny', 'happy new year when it comes', 'have a good new year',
      'its nearly new year', 'its new years eve', 'new year new me', 'any new years resolutions', 'do you have a resolution', 'i never keep my resolutions',
      'my new years resolution is to read more', 'what are you doing for new years', 'are you staying up until midnight', 'i cant wait for this year to be over', 'what a year',
      'this year was awful', 'this year was the best', 'the year went so fast', 'i hope next year is better', 'its a new year', 'i dont like new years eve', 'new years is overrated',
      'im going to a new years party', 'im staying in for new years', 'countdown to midnight', 'did you see the fireworks', 'the fireworks kept me up', 'im not ready for a new year',
      'time for a fresh start', 'cant believe its nearly january', 'january is so long', 'goodbye to the old year', 'whats the countdown for',
    ],
    replies: [
      'Happy new year, darling. I mean that. I do not mean many things, so keep it somewhere dry.',
      'A kind year to you. I have asked the ball to go easy. It owes me a favour.',
      'A whole year, and not a fingerprint on it. They never stay that way, and I like them better after.',
      'I have watched a great many years arrive from inside this box. The trick is to stand still and let them come to you.',
      'I wish you twelve good months. If one of them is no good, bring it in and I will have a word.',
    ],
    fortunes: [
      'The year ahead: twelve months, mostly in order. One of them will be February. Be ready.',
      'In spring you will start something. In autumn you will find it behind the sofa, and finish it.',
      'The year ahead holds one very good Tuesday. I cannot say which. Dress for all of them.',
      'You will learn a new word in March and use it wrongly until June. Nobody will say anything.',
      'This is the year you find the lid that fits. Not that box. A different box. Rejoice anyway.',
      '{name}, the year ahead has your name on it. It is misspelled. Accept it graciously.',
      'I see you a year from now, telling somebody how fast it went. You are wearing a better coat.',
      'The stars have lined up for your year. One of them is a street lamp, but it is trying.',
    ],
    cold: [
      'You have already decided something about this year. You have only not said it aloud yet.',
      'Some of it you will be glad to put down, and some of it you would like to keep. That is every year, darling.',
    ],
    followups: [
      'Because a year is only a very long queue, and I can see over some of the heads.',
      'There is a card in here with the year ahead on it. Say the word "card" and I will let it out.',
    ],
  },
];

const RESOLUTION = [
  {
    id: 'resolution', topic: 'newyear', anytime: true, near: ANYTHING,
    ask: 'This time of year everybody who comes in is planning to be somebody else. What is your resolution?',
    branches: [
      {
        id: 'no',
        hears: 'i dont make them | i dont do resolutions | none this year | i dont have one | havent got one | i gave up on those | i dont believe in resolutions | nothing | im fine how i am | resolutions never work | no resolutions for me',
        says: ['None? Good. That is one less thing to hide from in February.'],
      },
      {
        id: 'tells', fills: 'resolution', then: 'resolution-last',
        hears: 'learn guitar | go to the gym | get fit | eat better | drink less | quit smoking | save some money | read more books | to call my mum more | i want to learn french | get a new job | i want to stop biting my nails | less screen time | sleep earlier | finish my novel | to be kinder to myself | travel more | cook at home more | lose some weight | i want to run a marathon | get organised | spend less time on my phone | drink more water | be more patient | finally finish the kitchen | learn to swim | to say no more often',
        says: [
          '{it}. The ball has seen that one before. It is on your side, for what that is worth.',
          'I have written it on the glass, on the inside, where only I can read it.',
        ],
      },
    ],
    other: ['Do not tell me how it is going until February. That is when it gets interesting.'],
    mine: ['To be nicer to the skee-ball. I have got as far as not looking at it.'],
    recall: 'I still have your resolution written on the glass. {it}. I breathe on it now and then to check.',
  },
  {
    id: 'resolution-last', topic: 'newyear', chained: true, near: ANYTHING,
    ask: 'And the last one you made. How long did that live?',
    branches: [
      {
        id: 'short',
        hears: 'about a week | two days | not long | a few days | until february | i gave up by january | three weeks | lasted a month | it didnt last | maybe an hour | i quit straight away | i broke it the next day | till about march | like a fortnight | i forgot about it | not very long at all | i failed | gave up by march | gave up around easter | quit by spring | packed it in after a fortnight',
        says: ['That is a respectable age for one. I have known them to go before lunch.'],
      },
      {
        id: 'kept',
        hears: 'i kept it | still going | the whole year | all year | im still doing it | i actually did it | it worked | i stuck to it | i managed it | i did quit in the end | yes i kept that one | it lasted | i made it to december',
        says: ['All that way? Do not say it so loudly. The others will want to know how.'],
      },
      {
        id: 'no',
        hears: 'i didnt make one | never made one | this is my first | i dont remember | cant remember | there wasnt one | i dont usually make them | ive never had one | no idea what it was',
        says: ['Then nothing is on your conscience. I can see right through you, and it is spotless.'],
      },
    ],
    other: ['They are delicate things. I do not know why we bring them out in the cold.'],
    mine: ['Mine was to get out more. I am still giving it thought.'],
  },
];

const YEAR = [
  {
    id: 'year-best', topic: 'newyear', anytime: true, near: ANYTHING,
    ask: 'I am closing the books on the old year. What was the best thing in it?',
    branches: [
      {
        id: 'no',
        hears: 'nothing good happened | nothing really | there wasnt one | it was a bad year | cant think of anything | it was all rubbish | nothing comes to mind | honestly nothing | it was a terrible year',
        says: ['Then the year still owes you one. I am writing that down, with interest.'],
      },
      {
        id: 'tells', fills: 'highlight', then: 'year-worst',
        hears: 'i got a new job | we got a dog | i moved house | i finished my degree | going to italy | our trip to japan | i got married | my son was born | meeting my girlfriend | i passed my driving test | the summer | a concert in june | i learned to bake bread | i made some new friends | the camping trip | i ran my first race | i paid off my car | seeing the northern lights | i started painting again | i got my own flat | i finally beat that game | the wedding | my garden',
        says: [
          '{it}. That goes at the top of the page, in the good ink.',
          'That goes at the top of the page. I am using the good ink.',
        ],
      },
    ],
    other: ['I have it down, in the good ink. There is not much of the good ink left.'],
    mine: ['Somebody said good morning to me in June. I was unplugged. I heard it anyway.'],
    recall: 'I have found the page with the best of your old year on it. {it}. The ink is holding.',
  },
  {
    id: 'year-worst', topic: 'newyear', chained: true, near: ANYTHING,
    ask: 'And the worst? I will write it on a napkin and feed it to the change machine.',
    branches: [
      {
        id: 'no',
        hears: 'nothing bad happened | there wasnt a worst | it was fine really | it was a good year | cant think of one | nothing too bad | no complaints | nothing worth a napkin',
        says: ['Nothing for the napkin. The machine will have to go on eating buttons.'],
      },
      {
        id: 'tells',
        hears: 'work | my car broke down | losing my job | we broke up | the breakup | i failed my exam | moving house | my landlord | i was ill all spring | the rent went up | money problems | my boiler broke | i crashed my bike | a horrible summer | the whole of march | my old boss | i had to move back home | falling out with a friend | my phone got stolen | being lonely | the news | everything after june | my flight got cancelled | the dentist',
        says: ['There. Folded twice, and in it goes. It does not give change for those, but it does not give them back either.'],
      },
    ],
    other: ['Down it goes. You need not look at it again in here.'],
    mine: ['The pigeon saw me without my scarf. We have not discussed it.'],
  },
  {
    id: 'year-card', topic: 'newyear', anytime: true, after: 3, offer: true,
    ask: 'There is a card in here with the whole year ahead on it. Shall I let it out?',
    branches: [
      {
        id: 'yes', card: 'newyear',
        hears: 'yes please | let it out | go on then | ok | please do | sure why not | i want to see it | show me the year | print it | give me the card | im ready | hit me | lets see what it says',
        says: ['Mind your fingers. It is a long year and it comes out fast.'],
      },
      {
        id: 'no',
        hears: 'no thanks | id rather not know | leave it in there | not today | dont tell me | i dont want to know | maybe later | keep it | im scared of what it says | let it be a surprise',
        says: ['Then it stays where it is. I will say only this: there is a good chair in it.'],
      },
    ],
    other: ['I shall leave the flap open. Say the word "card" and out it comes.'],
    mine: ['My own card has said the same thing since they built me. "Contents may settle."'],
  },
];

const CHRISTMAS = [
  {
    id: 'fake-present', topic: 'christmas', anytime: true, near: ANYTHING,
    ask: 'Be honest. What is the worst present you ever said thank you for?',
    branches: [
      {
        id: 'no',
        hears: 'i like all my presents | ive never had a bad one | i cant think of one | none | i never get presents | i dont get presents | nobody gives me presents | they were all nice | i always say if i dont like it | im grateful for everything | nothing comes to mind',
        says: ['Diplomatic. I shall put you down as somebody who can keep a secret.'],
      },
      {
        id: 'tells', fills: 'present',
        hears: 'socks | a single sock | an ugly jumper | a toilet brush | a used candle | a book i already had | deodorant | a calendar for last year | a tie | bath salts | a mug with somebody elses name on it | my aunt gave me a frying pan | a gym membership | an ironing board | a scale | a jumper that didnt fit | perfume that smelled like bins | a garden gnome | a voucher that had expired | soap | my ex got me a vacuum cleaner | a singing fish | a sweater three sizes too small | a box of raisins',
        says: [
          '{it}. And you said thank you, with that face. You should be on the stage.',
          'And you said thank you, with that face. You should be on the stage.',
        ],
      },
    ],
    other: ['The face you made was the real present. I expect they still talk about it.'],
    mine: ['A watering can. I am a cactus. I said thank you for a fortnight.'],
    recall: 'I keep thinking about that present. {it}. I hope there was a receipt.',
  },
  {
    id: 'like-a-tree', topic: 'christmas', anytime: true, near: ['cactus', 'compliment', 'insult', 'identity'],
    ask: 'They have hung things on me again. Tell me the truth. Do I look like a tree?',
    branches: [
      {
        id: 'yes',
        hears: 'a bit | yes you do | a little bit | kind of | you really do | exactly like a tree | sorry but yes | you make a lovely tree | from a distance | definitely a tree | i thought you were one | very much so | you are green and covered in baubles',
        says: ['Then I want presents put under me. I will be checking the labels.'],
      },
      {
        id: 'no',
        hears: 'not at all | no you look like a cactus | not really | no way | not even slightly | you look nothing like one | of course not | trees dont talk | never | you are clearly a cactus',
        says: ['Thank you. I have been telling them for years. A tree could not carry off this scarf.'],
      },
      {
        id: 'tells',
        hears: 'you look great | you look fancy | you look lovely | you look ridiculous | very festive | more like a hat stand | like a disco | you look like a pickle | the hat suits you | its an improvement | like a coat rack in a hurricane | you look cute | i like the baubles | you look uncomfortable | you look like you lost a bet',
        says: ['I shall have that engraved, very small, somewhere they will never look.'],
      },
    ],
    other: ['You need not spare my feelings. I have needles. It is mostly needles.'],
    mine: ['You look like a person. It suits you. Never let them near you with a bauble.'],
  },
];

const GOING_OUT = 'at a party | at my friends house | out with friends | watching the fireworks | in the city centre | at the pub | dancing | on a beach | at a concert | at my sisters | in new york | at work | working a night shift | on a train | in a bar somewhere | at my parents place | down by the river | camping | at a restaurant';

export const BEFORE = {
  TREE: [{
    id: 'midnight', topic: 'newyear', anytime: true, near: ANYTHING,
    ask: 'Where will you be at midnight on the thirty-first? I know exactly where I will be.',
    branches: [
      {
        id: 'home',
        hears: 'at home | in bed | asleep | on the sofa | staying in | at home with the cat | in my pyjamas | sleeping probably | home alone | watching tv at home | in my room | having a quiet night in | on the couch with a blanket | my house',
        says: ['Sensible. Midnight comes to the house. There is no need to go out and fetch it.'],
      },
      {
        id: 'out', hears: `${GOING_OUT} | going to a party | were going out`,
        says: ['Look up when it strikes. I will be looking up too. I have a ceiling, but I make the effort.'],
      },
      {
        id: 'no',
        hears: 'nowhere special | no plans | i havent decided | nothing planned | i dont celebrate it | im not doing anything | nowhere | i dont do new years | not sure yet | nobody invited me anywhere',
        says: ['Nothing planned is a plan. The year turns over all the same, and you may do it in slippers.'],
      },
    ],
    other: ['Wherever it is, midnight will find you. It is very thorough.'],
    mine: ['Here. They turn the lights off at eleven, and then the change machine and I do the counting.'],
  }],
  mixed: {
    OPENINGS: ['Quick, come in, before the year runs out. It is down to the crumbs.'],
    ASIDES: ['The little sign out there is counting down. I asked it what happens at nought. It went very quiet.'],
    goodbyes: ['Off you go, then. The year is nearly done. Let it use the door first.'],
    fortunes: ['Before this year is out you will find a pen that works. Tell no one.'],
  },
};

export const AFTER = {
  TREE: [{
    id: 'midnight-was', topic: 'newyear', anytime: true, near: ANYTHING,
    ask: 'Where were you when the year turned over? I was here. I am always here.',
    branches: [
      {
        id: 'home',
        hears: 'at home | in bed | asleep | on the sofa | i stayed in | i slept through it | i was sleeping | home with the cat | in my pyjamas | home alone | watching it on tv | i went to bed at ten | in my room | on the couch | i had a quiet night in',
        says: ['The best seat for it. The year let itself in, wiped its feet and sat down.'],
      },
      {
        id: 'out', hears: `${GOING_OUT} | i went to a party | we went out`,
        says: ['I thought there was something about you. You smell very faintly of fireworks.'],
      },
      {
        id: 'no',
        hears: 'nowhere special | i missed it | i didnt notice | i dont remember | i dont celebrate it | i wasnt doing anything | nowhere | i forgot it was new years | i didnt do anything',
        says: ['Then it got in by itself. They do manage. It has not touched anything.'],
      },
    ],
    other: ['Well, it turned over and nothing fell off the shelf. I count that a success.'],
    mine: ['Here. The change machine and I did the counting. It finished first. It always does.'],
  }],
  mixed: {
    OPENINGS: ['A new year, and here is somebody in it already. Come closer, darling. Do not touch the year, it is still wet.'],
    ASIDES: ['The little sign has finished counting. It does not know what to do with itself now. We have all been there.'],
    goodbyes: ['Off you go. It is a whole new year out there. Try not to lean on it.'],
    fortunes: ['You will write last year\'s date on something important. So will everyone. There is a name for this, and the name is January.'],
  },
};

// More ways of leaving, and of only sounding like it, to train on. The answers above are full of
// going out and going to bed, which would otherwise make her slower to notice a goodbye.
export const GOODBYE = {
  leaving: 'happy new year, bye | bye, happy new year | merry christmas and goodbye | goodnight and happy new year | see you next year | see you in the new year | right, see you next year | thanks darling, see you next year | thats me then, see you next year | ok bye, see you next year | right, until next year | ok thanks, see you in the new year | well, see you in january | ok, until next year | alright, back next year | cheers, see you next year | happy holidays, i have to go | have a good new year, see you | off to a party now, bye | i need to go and get ready for tonight | the fireworks are starting, got to go | back to the washing up, bye | going to bed now, see you tomorrow | im off to bed, night | right, bed for me | i am going to bed, thanks | another day maybe, i need my bed | ill be back tomorrow, going to sleep now | ok heading out, bye | im heading out now | i am heading out the door | see you around | see you around madame | bye needle, see you around | i need to sleep, see you | ok bedtime, goodbye | i will come by again tomorrow',
  staying: 'happy new year | happy new year to you too | merry christmas | same to you | thanks, happy new year | im going out tonight | im going to bed before midnight | i will be in bed by ten | probably asleep | heading to a party later | going out with friends later | i was in bed by eleven | i went to bed early | going to see the fireworks | the year is nearly over | glad to see the back of it | goodbye to this year | good riddance to last year | leaving my job this year | i will see my family next year | next year will be different | see how next year goes | my resolution is to go to bed earlier | be asleep by one | get to sleep earlier | lol that was a good one | thanks, that was funny | i retired last year | finally a weekend off | to go out more | staying up until midnight',
};

export const ALWAYS = {
  TREE: [...RESOLUTION, ...YEAR, ...CHRISTMAS],
  mixed: {
    OPENINGS: [
      'Come in, mind the tinsel. They have put a hat on me, darling, and nobody will tell me how it looks.',
      'You came! Excuse the lights. They went up for Christmas, some Christmas or other, and nobody has found the ladder since.',
    ],
    ASIDES: [
      'One of my baubles has a face in it. It is mine. It is not flattering.',
      'The string lights have just spelled a word. I am not going to repeat it.',
      'There is tinsel in the claw machine. It won it fairly, and it is not giving it back.',
      'It is snowing in here again. Nobody has ever found out where it comes from.',
    ],
    goodbyes: ['Take some tinsel with you, darling. Please. I cannot get rid of it.'],
    fortunes: [
      'The next twelve months will be kind to your shoes. I see no more than that. Only shoes.',
      'Somewhere in the coming year is a drawer that has never opened. You will open it. Batteries.',
    ],
  },
};
