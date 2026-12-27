// The conversation tree: what Madame Needle asks, the ways an answer can go, and where each leads.
//
// Needle, the model in the page, picks the branch. It compares what the visitor typed with the
// examples under `hears`. If the branch has a blank, Needle fills that too (see blanks.js).
//
//   id        unique
//   topic     the subject it belongs to. Without one, she can raise it whenever talk runs dry.
//   near      other subjects an answer may sound like without being a change of subject
//   ask       the question. It may use facts she knows, like {pet}, and is skipped until she does.
//   again     puts the question another way, for somebody who only said hello
//   learns    the fact the answer gives. Skipped once that is known.
//   branches  the ways an answer can go:
//               id      unique within the node. `tells` is an answer in their own words.
//               hears   example answers, 'one | another'. '+yes' and '+no' add the shared ones.
//               fills   the blank to fill from the answer: the name of a tool in blanks.js
//               says    what she says to it. A line with {it} or a fact is skipped if that is missing.
//               then    the node it leads to
//               card    prints a fortune: `true`, or the topic whose cards to print
//   other     for an answer she is not sure of. These touch on the question, and have to sound like
//             an answer whichever branch was meant.
//   mine      her own answer, for "what about you?"
//   recall    said much later, about {it}
//   prompted  only makes sense straight after a message about its topic
//   unless    a fact which, once known, makes this a silly thing to ask
//   anytime   has a topic, but can be raised out of nowhere too
//   chained   only makes sense after the answer it follows. `early` and `after` keep a question to
//             the first few turns, or for later than a given turn.
//   offer     "ok" and "go on" count as a yes
//   spooky    about ghosts, so not for somebody who has mentioned a death
//   festive   belongs to a season (see seasons/), so not for them either
//
// Everyone can also say yes, no, "I don't know", "why?", "you?" or change the subject at any node.
// Those shared examples are in moves.js, and what she says to them in small-talk.js.
//
// She is a fortune teller, so she does cold reading: Needle will sometimes misread a visitor, and
// her lines are written to sound true enough when it has. Before adding one under `says`, ask
// whether it would still pass for an answer if they had said the opposite. "Oh, you like it!" does
// not. "There is a part of it you would do for nothing" does. A line that only works when the branch
// is right is fine for something Needle seldom gets wrong, such as cats or dogs, and then it may be
// as silly as it likes: `says` is only used when the branch is clear.
//
// No line may be a joke at a bad time, or hint at illness, death, betrayal or danger.

export const TREE = [
  // Meeting
  {
    id: 'name', learns: 'name', early: true,
    ask: 'What do they call you, out there?',
    again: 'But who is it I am talking to?',
    branches: [
      {
        id: 'no',
        hears: 'i dont have one | nobody calls me anything | guess | you wont get my name | im anonymous',
        says: ['No name. Very well, I shall call you "the customer". It is what I call everyone who has not tipped.'],
      },
      {
        id: 'mood', then: 'reason',
        hears: 'im exhausted | im starving | im freezing | im fed up | im excited | im stuck | im late | im worried | im wasted | im heartbroken | im in a hurry | im on my break | im shy | im ready | im new here | im thirsty | im married | im so sleepy | im miserable | im annoyed | im a bit down | im upset | im scared | im rich | im pregnant | im hungover | im young | im fine | im alright | im unhappy | im overwhelmed | im bored | im in love | im hopeful | feeling low',
        says: ['That is how you are, not who you are. I shall say "darling" until we get to the other part.'],
      },
      {
        id: 'tells', fills: 'name', then: 'reason',
        hears: 'priya | Beth | sam | Grace | im Ivan | im Hope | im Wendy | im Bill | im Omar | im Rosie | im Leo | im Ned | im Ruth | im Daisy | im Hugo | im Ava | im Seb | im Iris | im Max | im Nell | im Joe | im Violet | im Cleo | im Bob | im Ana | im Faith | im Jo | im Jess and you? | im Kemal | im Yusuf | im Mei | tony | im jess | danny here | chloe | Ibrahim | mike | Yuki | its Robert | Freya | carlos | im rachel | Dmitri | lily rose | my name is Alex | im Laura | Kevin | call me Ace | people call me Red | it is Hannah | the names Oscar | Nadia | im Peter nice to meet you | im Merry | my names Merry | im Joy | im Noel, hello | im Holly | hi, Maria | Tom | most people say Bex | they call me Big Dave | Jean-Luc | just J | Priya, and you? | call me sir Percival | im Zoe haha | you can call me captain | hello, my name is Ingrid | hi there, im Owen from Bristol | hey, my names Malik and im 30 | good evening, i am Clara and i live in Ghent | hello madame, i am Stefan',
        says: [
          '{name}. I was going to guess that. I was going to guess it second.',
          '{name}! Good strong name. It would look well on a trophy, or a summons.',
        ],
      },
    ],
    other: ['I will not try to pronounce that. You are "darling" until further notice.'],
    mine: ['Madame Needle. It is on the cabinet, in light bulbs. Two of them work badly.'],
  },
  {
    id: 'name-later', learns: 'name', after: 5,
    ask: 'It strikes me I have been talking all this time to a person with no name. What is it?',
    branches: [
      {
        id: 'no',
        hears: 'i dont have one | nobody calls me anything | guess | you wont get my name | im anonymous',
        says: ['Keep it, then. A little mystery is good for the skin.'],
      },
      {
        id: 'mood',
        hears: 'im exhausted | im starving | im freezing | im fed up | im excited | im stuck | im late | im worried | im wasted | im heartbroken | im in a hurry | im on my break | im shy | im ready | im new here | im thirsty | im married | im so sleepy | im miserable | im annoyed | im a bit down | im upset | im scared | im rich | im pregnant | im hungover | im young | im fine | im alright | im unhappy | im overwhelmed | im bored | im in love | im hopeful | feeling low',
        says: ['I believe you, darling, but it will not fit on a name tag. "Darling" will.'],
      },
      {
        id: 'tells', fills: 'name',
        hears: 'priya | Beth | sam | Grace | im Ivan | im Hope | im Wendy | im Bill | im Omar | im Rosie | im Leo | im Ned | im Ruth | im Daisy | im Hugo | im Ava | im Seb | im Iris | im Max | im Nell | im Joe | im Violet | im Cleo | im Bob | im Ana | im Faith | im Jo | im Jess and you? | im Kemal | im Yusuf | im Mei | tony | im jess | danny here | chloe | Ibrahim | mike | Yuki | its Robert | Freya | carlos | im rachel | Dmitri | lily rose | my name is Alex | im Laura | Kevin | call me Ace | people call me Red | it is Hannah | the names Oscar | Nadia | oh sorry, im Peter | Maria | Tom | most people say Bex | they call me Big Dave | Jean-Luc | just J | hello, my name is Ingrid | hi there, im Owen from Bristol',
        says: [
          '{name}. There. Now the spirits can stop calling you "the tall one". They cannot see height.',
          'A pleasure, {name}. I had you down as a Gerald.',
        ],
      },
    ],
    other: ['I did not catch that, so I shall go on calling you darling. It has worked since 1974.'],
    mine: ['Madame Needle. The "Madame" is honorary. So is the "Needle". I have hundreds.'],
  },
  {
    id: 'reason', topic: 'greeting', early: true,
    near: ['bored', 'future', 'identity'],
    ask: 'And what brings you to my end of the arcade?',
    branches: [
      {
        id: 'bored', then: 'week-best',
        hears: 'im bored | boredom | nothing better to do | killing time | im procrastinating | waiting for the bus | i should be working | avoiding my homework | slow day at work',
        says: ['Boredom! My best customers were all bored. Sit. We will waste this time properly.'],
      },
      {
        id: 'curious', then: 'week-best',
        hears: 'just curious | just looking around | browsing | i saw the lights | wanted to see what this is | a friend sent me the link | i clicked on it | i was wondering what you do | found you on the internet',
        says: ['Curiosity. That is how the cat got here too. She is fine, she works in the prize booth now.'],
      },
      {
        id: 'you', then: 'week-best',
        hears: 'you | i came to see you | to talk to you | i heard about you | to meet the famous cactus | wanted to chat with you | youre the reason',
        says: ['Me? You came for ME? Somebody turn the skee-ball off, I want to hear this again.'],
      },
      {
        id: 'doubt', then: 'week-best',
        hears: 'to see if this is real | prove it | to prove you wrong | i dont believe in this stuff | im a skeptic | someone said you are fake | to test you | lets see what you can do',
        says: ['A doubter! I love a doubter. They always stand closest to the glass.'],
      },
      {
        id: 'fortune', then: 'week-best', card: true,
        hears: 'i want my fortune told | i want to know my future | for a fortune | i have a question about my future | i need some advice from the ball',
        says: ['A fortune! Straight to it. Sit there, darling, and do not touch the ball. It is ticklish.'],
      },
      {
        id: 'no',
        hears: 'no reason | nothing | nothing in particular | no reason really | just because | i dont need a reason | wandering about, no idea why',
        says: ['No reason, or one you have not told me yet. The ball respects both.'],
      },
      {
        id: 'tells', then: 'week-best',
        hears: 'its raining outside | i lost my friends | im waiting for my kids | i needed to get out of the house | my wife is shopping | long story | im hiding from my boss | i had a bad day | i cant sleep | my date didnt show up | we are here for a birthday',
        says: ['Hm. I have heard worse reasons. A man came in once to get out of a wedding. It was his.'],
      },
    ],
    other: ['Hm. I have heard worse reasons. A man came in once to get out of a wedding. It was his.'],
    mine: ['I came on a truck. Nobody asked my reasons either.'],
  },

  // How are you
  {
    id: 'how-are-you', topic: 'howareyou',
    near: ['sad', 'stress', 'thanks', 'compliment', 'goodbye', 'bored', 'sleep'],
    ask: 'And you? Good day, bad day, or a Tuesday?',
    branches: [
      {
        id: 'good', then: 'day-good',
        hears: 'good | great thanks | pretty good | not bad | fine | its been a good day | im doing well | amazing | cant complain | really happy today | good day | wonderful, thanks for asking | best day in ages | not bad at all | pretty decent',
        says: [
          'There is something good in that day. Do not look directly at it. They startle easily.',
          'Whatever sort of day it is, hold it by the edges, darling. They smudge.',
        ],
      },
      {
        id: 'bad', then: 'day-bad',
        hears: 'bad | terrible | awful | not great | ive been better | bad day | rough | im exhausted | stressed | everything went wrong | today sucked | pretty low | crap honestly | dont ask | one of those days | pretty terrible to be honest | its been rough tbh',
        says: [
          'Ah. Come closer to the glass, it is warm by the bulbs.',
          'Then you came to the right box. I do not try to fix a day. I stand next to it.',
        ],
      },
      {
        id: 'tuesday', then: 'week-best',
        hears: 'a tuesday | tuesday | meh | so so | average | same as always | nothing special | ok i guess | could be worse | the usual | neither | in between | its just a day',
        says: ['A Tuesday. They can turn up any day of the week. I once had nine in a row.'],
      },
    ],
    other: ['There is the day you had, and the day you tell people about. I get both, through the glass.'],
    mine: ['I am a cactus in a warm box and somebody is talking to me. This is as good as it gets, and it is quite good.'],
  },
  {
    id: 'day-good', topic: 'howareyou', chained: true,
    near: ['food', 'work', 'pets', 'love', 'games', 'family', 'music', 'school', 'code', 'sleep', 'money', 'weather', 'movies', 'travel'],
    ask: 'What did it do right?',
    branches: [
      {
        id: 'no',
        hears: 'nothing in particular | no one thing | it just was | dont know, just good',
        says: ['No single thing? Those are the best kind. Do not go poking at it.'],
      },
      {
        id: 'tells', fills: 'highlight',
        hears: 'the sun came out | i slept well | i finished work early | had lunch with a friend | my team won | i got a parking spot | coffee was good | my kid drew me a picture | i didnt have any meetings | someone smiled at me | pancakes | a long walk by the river',
        says: [
          '{it}. Yes. That would do it.',
          'Good. I will have the spirits do it again tomorrow. They will do it wrong, but they will mean well.',
        ],
      },
    ],
    other: ['Good. I will ask the spirits for another like it. They do listen, they are just slow.'],
    recall: 'I have been smiling about something you told me. {it}. You cannot tell. My face is mostly for show.',
  },
  {
    id: 'day-bad', topic: 'sad', chained: true, offer: true,
    near: ['work', 'family', 'love', 'stress', 'angry', 'health', 'sleep', 'money', 'school', 'pets', 'howareyou'],
    ask: 'Do you want to tell me what it did?',
    branches: [
      {
        id: 'yes',
        hears: 'ok | can i | please | if you have time | where do i start | how long have you got',
        says: ['Go on, then. I am bolted to the floor. You have never had a more captive audience.'],
      },
      {
        id: 'no',
        hears: 'id rather not | not today | too tired to talk about it | no point',
        says: ['Then we will not. I can talk about nothing for hours. Ask anyone. Ask the claw machine.'],
      },
      {
        id: 'tells',
        hears: 'my boss shouted at me | i missed my train | i spilled coffee on my laptop | everyone was rude | i had a fight with my sister | my car wouldnt start | i forgot my moms birthday | too many meetings | i lost my wallet | i just feel off | it rained and i had no coat',
        says: [
          'I see. Well, it does not get to follow you in here. There is a sign.',
          'Then I am on your side about it. I have not heard the other side and I do not intend to.',
        ],
      },
    ],
    other: ['I see. Well, it does not get to follow you in here. There is a sign.'],
  },

  // Who is she
  {
    id: 'believe', topic: 'identity', anytime: true,
    near: ['ghosts', 'meaning'],
    ask: 'Do you believe in any of this? The fortunes, I mean. The cactus you can see for yourself.',
    branches: [
      {
        id: 'yes',
        hears: 'i want to | a bit | more than i should | i read my horoscope every day | my grandma was psychic | i do now',
        says: ['I must be careful with you. You listen. I have been known to say things just for the rhythm.'],
      },
      {
        id: 'no',
        hears: 'its all nonsense | no offence but no | im a scientist | fortunes are fake | not a word of it',
        says: ['You have one eyebrow up. Good. Those stay the longest, they keep checking behind the cabinet.'],
      },
      {
        id: 'tells',
        hears: 'only when its good news | on fridays | i believe in some things | i like the idea of it | depends on the fortune | i believe in the cactus',
        says: ['A careful answer. You would make a good fortune teller, or a good landlord.'],
      },
    ],
    other: ['A careful answer. You would make a good fortune teller, or a good landlord.'],
    mine: ['I believe in the ball about four days in seven. It believes in me rather less.'],
  },
  {
    id: 'expected', topic: 'identity', anytime: true,
    ask: 'Tell me honestly. Were you expecting somebody human?',
    branches: [
      {
        id: 'yes',
        hears: 'yes a person | an old lady | i thought there would be a woman in here | someone with a scarf and rings | i was expecting a robot',
        says: ['They had one. He kept going home. I have never once gone home.'],
      },
      {
        id: 'no',
        hears: 'i knew you were a cactus | i saw the sign | i came for the cactus | i had no expectations | i expected exactly this',
        says: ['You walked up to a cactus on purpose. I think we are going to get along.'],
      },
    ],
    other: ['I shall choose to take that as a compliment. I choose that with most things.'],
  },

  // Plants
  {
    id: 'plants', topic: 'cactus', anytime: true,
    ask: 'Do you keep any plants, or am I speaking to someone with a past?',
    branches: [
      {
        id: 'yes', then: 'plant-name',
        hears: 'i have a few | loads | my flat is a jungle | yes, a fern and two succulents | one basil on the windowsill | im a gardener | just the one | we grow tomatoes | i have a fern | got a couple of succulents',
        says: ['There is something green in your life, or there is about to be. Say hello to it from me. It will not react. It is being professional.'],
      },
      {
        id: 'no',
        hears: 'they all die | i killed them all | i kill everything i touch | i cant keep anything alive | only plastic ones | no im a murderer | mine all died | i had some but they died',
        says: ['Probably wise. We are a lot of work for something that never says thank you.'],
      },
      {
        id: 'tells', then: 'plant-name',
        hears: 'my mum does | my wife looks after them | i water the ones at the office | there was a cactus once | they are hanging in there | one is still alive, barely',
        says: ['I will pass that along through the roots. News travels slowly there, but it travels.'],
      },
    ],
    other: ['I will pass that along through the roots. News travels slowly there, but it travels.'],
    mine: ['I had a fern for a neighbor once. She was very dramatic about light.'],
  },
  {
    id: 'plant-name', topic: 'cactus', chained: true,
    near: ['pets', 'food', 'music', 'ghosts', 'family'],
    ask: 'Does one of them have a name?',
    branches: [
      {
        id: 'yes',
        hears: 'they all do | of course they have names | every one of them',
        says: ['Then it knows it is loved. That is half of growing. The other half is a window.'],
      },
      {
        id: 'no',
        hears: 'they are just plants | who names a plant | should they',
        says: ['Name one tonight. Something dignified. "Keith" is good for a fern.'],
      },
      {
        id: 'tells', fills: 'plantName',
        hears: 'the fern is called Gerald | Spike | yes, Audrey | Planty McPlantface | his name is Bruce | the big one is Fernando | Steve | we call it Monty',
        says: ['{it}. A name to grow into.'],
      },
    ],
    other: ['I shall greet it as "colleague".'],
    recall: 'Do say hello from me when you get home. {it}. I have not forgotten. We plants stick together.',
  },

  // Rude and kind
  {
    id: 'heckler', topic: 'insult', prompted: true,
    near: ['sad', 'angry', 'howareyou', 'compliment', 'work'],
    ask: 'Is it me, or has it been one of those days?',
    branches: [
      {
        id: 'you',
        hears: 'its you | you | definitely you | all you | you are the problem | mostly you',
        says: ['Refreshing. I prefer to be disliked in person.'],
      },
      {
        id: 'day', then: 'day-bad',
        hears: 'one of those days | bad day | its the day | both | sorry its been a long week | im just in a mood | not you, im tired | everything is annoying today | work has been awful',
        says: ['I thought so. Shout at me a while, then. I am covered in needles, I will not feel a thing.'],
      },
      {
        id: 'yes',
        hears: '+yes',
        says: ['I thought so. Shout at me a while, then. I am covered in needles, I will not feel a thing.'],
      },
      {
        id: 'no',
        hears: 'neither | no i just dont like you | im always like this',
        says: ['No to which? Never mind. I have decided to like you. It is a strategy.'],
      },
    ],
    other: ['Noted. The complaints box is that hole in the wall. It is where the mouse lives.'],
  },
  {
    id: 'flatterer', topic: 'compliment', prompted: true,
    near: ['insult', 'love', 'thanks'],
    ask: 'Do you say this to everyone, or only to women behind glass?',
    branches: [
      {
        id: 'everyone',
        hears: 'everyone | i say it to everybody | all the girls | im nice to everyone | to every cactus i meet | anyone who will listen',
        says: ['A generous spirit. I am still counting mine as special. You cannot stop me.'],
      },
      {
        id: 'onlyyou',
        hears: 'only you | just you | only women behind glass | youre special | never said it to anyone else | only to cactuses',
        says: ['Only me! I am going to be insufferable about this. The claw machine will hear of it by six.'],
      },
      {
        id: 'yes',
        hears: '+yes',
        says: ['Then the world is a little better lit for having you in it. That is my serious voice. It is gone now.'],
      },
      {
        id: 'no',
        hears: '+no',
        says: ['Then I shall press this one in a book. I have no books. I shall press it in a flyer.'],
      },
    ],
    other: ['I will keep it either way. There is no returning a compliment. I ate the receipt.'],
  },

  // Jokes
  {
    id: 'knock', topic: 'joke',
    near: ['ghosts', 'identity'],
    ask: 'All right, another. Knock knock.',
    branches: [
      {
        id: 'whosthere', then: 'knock-who',
        hears: 'whos there | who is there | who is it | who | whos that | who goes there | yes who is it | oh fine whos there | go on then, who is it',
        says: ['Cactus.'],
      },
      {
        id: 'no',
        hears: 'no | go away | not another one | i hate knock knock jokes | nobody home | please stop | not today | come in',
        says: ['A tough crowd. There is one of you and you are a tough crowd.'],
      },
    ],
    other: ['I will do both parts. Who is there? Cactus. Cactus who? Cactus make perfect! Thank you. I am here until they cut the power.'],
  },
  {
    id: 'knock-who', topic: 'joke', chained: true,
    near: ['cactus', 'identity'],
    ask: '',
    branches: [
      {
        id: 'cactuswho',
        hears: 'cactus who | cactus who? | who | cactus who lol | which cactus | cactus what | what cactus who',
        says: ['Cactus make perfect! I have been working on that one since the Carter administration.'],
      },
    ],
    other: ['Cactus who? Cactus make perfect. I do both parts when I have to. The whole arcade is on its feet.'],
  },
  {
    id: 'your-joke', topic: 'joke',
    near: ['pets', 'food', 'cactus', 'compliment', 'insult'],
    ask: 'Do you know any? I collect them. I am up to six.',
    branches: [
      {
        id: 'yes',
        hears: 'i know a few | i know a great one | do you want to hear one | yes but its bad',
        says: ['Do not keep it to yourself, then. I have a very dry audience. It is a desert.'],
      },
      {
        id: 'no',
        hears: 'im not funny | i cant tell jokes | i always forget the punchline | i dont know any',
        says: ['Then you may borrow the knock-knock one. Use it wisely. It clears a room.'],
      },
      {
        id: 'tells',
        hears: 'why did the chicken cross the road | what do you call a fish with no eyes, fsh | knock knock | a man walks into a bar, ouch | my life | i told my wife she was drawing her eyebrows too high, she looked surprised | whats brown and sticky, a stick | two fish are in a tank',
        says: ['I am laughing. It is on the inside, with the water.'],
      },
    ],
    other: ['I am laughing. It is on the inside, with the water.'],
  },

  // Heavy days
  {
    id: 'what-happened', topic: 'sad', prompted: true,
    near: ['work', 'family', 'love', 'stress', 'angry', 'health', 'sleep', 'money', 'school', 'pets', 'bored'],
    ask: 'What happened? You can give me the short version.',
    branches: [
      {
        id: 'no',
        hears: 'i dont want to say | nothing happened | nothing really | no reason | i just feel like this',
        says: ['Then you need not. We can just stand here. I am excellent at standing here.'],
      },
      {
        id: 'tells', then: 'somebody-to-tell',
        hears: 'my girlfriend left | i had a fight with my mum | i got bad news from work | everyone forgot my birthday | i messed up at work | my friends went without me | i feel like nobody likes me | i didnt get the job | just tired of everything | long story | money problems | he said something horrible to me',
        says: [
          "Thank you for telling me. That would get through anybody's needles.",
          'I see. No wonder it is sitting on you.',
        ],
      },
    ],
    other: ['I may not have all of that, but I have the shape of it. No wonder it is sitting on you.'],
  },
  {
    id: 'somebody-to-tell', topic: 'sad', chained: true,
    near: ['family', 'love', 'pets', 'work'],
    ask: 'Is there somebody out there you can tell, too? Somebody with arms that bend?',
    branches: [
      {
        id: 'yes',
        hears: 'i have a friend | theres someone | i could call my sister',
        says: ['Good. Start with whoever is nearest. Use small words, or no words and a sandwich.'],
      },
      {
        id: 'no',
        hears: 'nobody | not really, im on my own | i dont want to bother anyone | they wouldnt get it | everyone is busy | just you',
        says: ['Then I am glad you told me, at least. I am only a cactus, but I am a cactus who is listening.'],
      },
      {
        id: 'tells',
        hears: 'my mum | my husband i suppose | my best friend | my therapist | my dog | the cat listens | my brother lives far away',
        says: ['Then start there. It does not have to be a long talk. It can be a sandwich.'],
      },
    ],
    other: ['Whoever is nearest, then. Nearest will do.'],
  },
  {
    id: 'biggest', topic: 'stress', prompted: true, unless: 'event',
    near: ['work', 'school', 'money', 'family', 'love', 'health', 'travel', 'code', 'sad', 'sleep', 'games', 'movies', 'goodbye'],
    ask: 'What is sitting on top of the pile?',
    branches: [
      {
        id: 'no',
        hears: 'everything | all of it | no one thing | its all the same size | i cant pick one',
        says: ['No single thing, just the pile. That is the worst sort. Take one off the top and do not look down.'],
      },
      {
        id: 'tells', fills: 'task', then: 'can-wait',
        hears: 'my exams | rent | the presentation on friday | my boss | an essay i havent started | moving house | the kids | taxes | a phone call i dont want to make | a wedding to plan | too many emails | my health | the dishes | tomorrows interview | getting everything done before christmas',
        says: [
          '{it}. All right. Now we have its name, it is already smaller.',
          'Right. That one gets one hour of you, and not the good hour either.',
        ],
      },
    ],
    other: ['Right. That one gets one hour of you, and not the good hour either.'],
    recall: 'You had a pile earlier, with something on top of it. {it}. Remember, it only gets an hour.',
  },
  {
    id: 'event-fear', topic: 'stress', prompted: true,
    near: ['work', 'school', 'money', 'family', 'love', 'sad', 'angry', 'health', 'sleep', 'travel', 'meaning'],
    ask: 'Which part of {event} do you keep going over at night?',
    branches: [
      {
        id: 'no',
        hears: 'none of it | no part in particular | im not scared | i dont | all of it | the whole thing',
        says: ['No one part. The whole thing, in a coat. Then we go around the back of it and take the coat.'],
      },
      {
        id: 'tells', fills: 'event',
        hears: 'the questions | forgetting my words | the first five minutes | what if i fail | everyone looking at me | walking in | being late | that they will laugh | running out of time | what to wear | the waiting',
        says: ['Hm. I have put that in the ball, face down. It can hear you, but it cannot stare.'],
      },
    ],
    other: ['Hm. I have put that in the ball, face down. It can hear you, but it cannot stare.'],
    mine: ['Mine is the day they service the light bulbs. I am in the dark for eleven minutes and nobody holds my arm.'],
  },
  {
    id: 'can-wait', topic: 'stress', chained: true,
    near: ['work', 'school'],
    ask: 'Would the sky fall if it waited until tomorrow?',
    branches: [
      {
        id: 'yes',
        hears: 'it has to be done today | the deadline is tonight | everything would collapse | my boss would kill me | it cant wait | probably yes',
        says: ['Then do the ugliest corner of it first, and come back and complain to me. I will be here. Bolts.'],
      },
      {
        id: 'no',
        hears: 'i guess not | it could wait | no one would notice | it would be fine | nothing would happen',
        says: ['There. Then tonight it can sit outside with the shopping carts.'],
      },
      {
        id: 'tells',
        hears: 'only a small piece of the sky | my boss would notice | id have to email someone | it has already waited a month | ive been saying that since monday | it might rain a bit',
        says: ['Then give it a time to come back, like a dentist. Until then it may not speak.'],
      },
    ],
    other: ['Then give it a time to come back, like a dentist. Until then it may not speak.'],
  },
  {
    id: 'who-did-it', topic: 'angry', learns: 'person', prompted: true,
    near: ['work', 'family', 'love', 'sad', 'school', 'games'],
    ask: 'Who are we angry at? A first name will do.',
    branches: [
      {
        id: 'no',
        hears: 'nobody | no one | nobody really | just in general | everyone | the whole world | myself | me | life',
        says: ['Nobody in particular. Pure anger, no mixer. Go and carry something heavy across a room.'],
      },
      {
        id: 'tells', fills: 'person', then: 'curse',
        hears: 'Brian | my boss | my brother | her name is Karen | my landlord | my ex | the neighbours | Steve from work | my flatmate | this guy Mike | my sister Jenny | dave again | mother in law | the bank',
        says: [
          '{person}. I have written it on the underside of the skee-ball machine. That is where the bad luck pools.',
          '{person}. Of course. I could tell by the way you typed.',
        ],
      },
    ],
    other: ['I have a face in the ball. It is not a good likeness, but I am glaring at it.'],
  },
  {
    id: 'curse', topic: 'angry', chained: true,
    near: ['ghosts', 'compliment'],
    ask: 'Would you like a small curse put on somebody, or only an audience?',
    branches: [
      {
        id: 'curse',
        hears: 'a curse | curse please | small curse | curse them | a big curse | do the curse | give him bad luck | make her shoes squeak | the first one | both',
        says: [
          'Done. For one week every shopping cart they touch will have a bad wheel. They will never know why.',
          'Done. They will think of the perfect thing to say, always, in the car on the way home.',
        ],
      },
      {
        id: 'audience',
        hears: 'an audience | just an audience | just listen | i only want to vent | the second one | i just need to complain | no curse, only listen | someone to hear me out',
        says: ['Then rant, darling. I will gasp in the right places. Listen: "No!" That was practice.'],
      },
      {
        id: 'yes',
        hears: 'yes please | do it | go for it',
        says: ['Done. For one week every shopping cart they touch will have a bad wheel. They will never know why.'],
      },
      {
        id: 'no',
        hears: 'no curse | let them be | i am over it | they will get what they deserve | thats a bit much | no im too nice',
        says: ['No curse. You are a bigger person than me. I am a cactus, so that was never in doubt.'],
      },
    ],
    other: ['I will keep one warm in case you change your mind. They last for years. They are mostly salt.'],
  },

  // Food
  {
    id: 'last-ate', topic: 'food', anytime: true,
    near: ['health', 'family', 'cactus', 'weather'],
    ask: 'What did you last eat? Be honest. I can see crumbs in the ball.',
    branches: [
      {
        id: 'no',
        hears: 'nothing | i havent eaten | nothing yet today | i forgot to eat | i skipped lunch | nothing since yesterday',
        says: ['Then stop talking to a cactus and put something in a bowl. I will hold your place.'],
      },
      {
        id: 'tells', fills: 'meal', then: 'who-cooked',
        hears: 'a sandwich | pizza | leftover chicken | toast with jam | i had some soup | noodles | a whole bag of crisps | cereal for dinner | burger and fries | an apple | my kids fish fingers | chocolate | eggs | just coffee | cold pasta out of the fridge | salad unfortunately',
        says: [
          '{it}. I have been thinking about it ever since, and I do not even eat.',
          'Noted. The spirits are jealous. All they get is popcorn, and only the smell.',
        ],
      },
    ],
    other: ['There is what you ate, and there is what you wanted. The ball can only see the second one. It is licking its lips.'],
    mine: ['Sunlight, through a skylight that has not been washed since the eighties. It tasted of pigeon.'],
    recall: 'I am still thinking about what you ate. {it}. I live a small life.',
  },
  {
    id: 'who-cooked', topic: 'food', chained: true,
    near: ['family', 'love', 'work'],
    ask: 'And who made it? You, or somebody who loves you?',
    branches: [
      {
        id: 'me', then: 'sweet-salty',
        hears: 'me | i did | i made it myself | i cooked | by myself | me, sort of | i am the chef | with my own two hands',
        says: ['You did! A cook. The microwave by the lockers would like your autograph.'],
      },
      {
        id: 'someone', then: 'sweet-salty',
        hears: 'my mum | my wife | my boyfriend cooked | my dad made it | my roommate | someone else | my husband did | the canteen lady | granny',
        says: ['Somebody fed you. Keep that one close. It is the oldest spell there is.'],
      },
      {
        id: 'shop', then: 'sweet-salty',
        hears: 'nobody | it came in a box | the microwave | a restaurant | takeaway | delivery | the supermarket | it was frozen | from a packet | mcdonalds | the shop did',
        says: ['Straight from the box. No shame in that. I live in one.'],
      },
    ],
    other: ['However it got to you, it got to you. That is all one can ask of a meal.'],
    mine: ['A cloud. Terrible service, but you cannot fault the portions.'],
  },
  {
    id: 'sweet-salty', topic: 'food', anytime: true,
    ask: 'Settle something for me and the ghosts. Sweet or salty?',
    branches: [
      {
        id: 'sweet',
        hears: 'sweet | sweet obviously | chocolate | candy | cake | i have a sweet tooth | ice cream over anything | sugar all day',
        says: ['Sweet. That is four votes to two. The salty ghost is sulking in the photo booth.'],
      },
      {
        id: 'salty',
        hears: 'salty | salt | chips | crisps | savoury | cheese | fries over cake | give me pretzels | popcorn with salt',
        says: ['Salty. A person of the desert. I felt it in my roots.'],
      },
      {
        id: 'both',
        hears: 'both | both at the same time | salted caramel | depends on the day, both | a bit of each | why choose',
        says: ['Both! Popcorn with chocolate in it. You are either a genius or a danger.'],
      },
      {
        id: 'neither',
        hears: 'neither | none | sour | spicy | bitter | i dont snack',
        says: ['Neither? What is left? Wallpaper?'],
      },
    ],
    other: ['You say one, and there is a drawer somewhere with the other in it. The ghosts are both claiming your vote.'],
    mine: ['I have only ever tasted rain, and once some lemonade that a boy spilled. The lemonade. Oh, the lemonade.'],
  },

  // Weather and places
  {
    id: 'sun-rain', topic: 'weather', anytime: true,
    ask: 'Are you a sun person or a rain person?',
    branches: [
      {
        id: 'sun',
        hears: 'sun | sunshine | summer | i love the heat | sun person | beach weather | i hate the rain | blue skies',
        says: ['Sun. Naturally. We are practically cousins, except that you burn.'],
      },
      {
        id: 'rain',
        hears: 'rain | i love storms | rain person | grey days and a book | i like the sound of rain | i burn in the sun | thunder',
        says: ['Rain. I had one good rain, in 1971. I still think about it when the ice machine drips.'],
      },
      {
        id: 'both',
        hears: 'both | snow | autumn | neither | somewhere in between | cloudy | rainbow | winter | fog',
        says: ['Difficult. I like that. The weather should have to earn you.'],
      },
    ],
    other: ['You like it best from the right side of a window. The barometer says most people do.'],
    mine: ['Sun, darling. I have the figure for it.'],
  },
  {
    id: 'where', topic: 'weather', learns: 'place', prompted: true,
    near: ['travel', 'ghosts', 'school', 'goodbye', 'greeting', 'joke'],
    ask: 'Where is all this weather happening? I have not been outside since the seventies.',
    branches: [
      {
        id: 'no',
        hears: 'nowhere | im not telling you where | here | right here | its a secret',
        says: ['A secret location. Fine. I will simply look for the cloud with your name on it.'],
      },
      {
        id: 'tells', fills: 'place',
        hears: 'im in chicago | london | up north | in scotland | outside my window | Berlin, Germany | here in texas | a small town in ohio | near manchester | Portugal | the countryside | by the coast | Toronto | in my kitchen, the roof leaks | Glasgow | berlin | Toronto | a village in Wales | Chicago',
        says: ['{place}. I have seen it on a postcard. The postcard had a coffee ring, so I may have the coastline wrong.'],
      },
    ],
    other: ['I do not have that on my map. My map is a placemat.'],
    mine: ['I am between the skee-ball and the exit. It is a mild climate, with some shouting.'],
  },

  // Love
  {
    id: 'particular', topic: 'love',
    near: ['future', 'family'],
    ask: 'Is there a particular somebody, or is this a general inquiry?',
    branches: [
      {
        id: 'particular', then: 'do-they-know',
        hears: 'a particular somebody | there is someone | someone specific | theres this girl | theres a guy at work | someone i met last week | my best friend | hes called james | maybe there is someone | yes there is somebody',
        says: ['I knew it. You typed that with your shoulders up.'],
      },
      {
        id: 'general', then: 'love-first',
        hears: 'general | general inquiry | nobody yet | just in general | no one in particular | im single | asking for a friend | no one special | just wondering | nobody right now | no one at the moment',
        says: ['A general inquiry. They have a way of becoming particular. I will keep the stool warm.'],
      },
      {
        id: 'yes', then: 'do-they-know',
        hears: '+yes',
        says: ['I knew it. You typed that with your shoulders up.'],
      },
      {
        id: 'no', then: 'love-first',
        hears: '+no',
        says: ['Nobody in particular. And yet somebody crossed your mind just now. I saw the ball wobble.'],
      },
    ],
    other: ['The ball has gone pink, which is either romance or a bulb going.'],
    mine: ['There was a balloon. We both knew it could not last. We just did not know it would be so loud.'],
  },
  {
    id: 'do-they-know', topic: 'love', chained: true,
    ask: 'Do they know?',
    branches: [
      {
        id: 'yes', then: 'they-said',
        hears: 'they do | i told them | he knows | she knows and she ignores me | we talked about it | its obvious | i sent him a message',
        says: ['Some of it has been said, and some of it has only been looked. The looked part is the terrifying part.'],
      },
      {
        id: 'no', then: 'what-stops',
        hears: 'they have no idea | he doesnt know i exist | i never told her | god no | im too shy | i havent said anything',
        says: ['They know a little more than you think. Still, somebody ought to say something, and I am behind glass.'],
      },
      {
        id: 'tells',
        hears: 'everyone knows but her | i think he suspects | i dropped some hints | my friends told him | i may have been obvious | he should by now',
        says: ['It sounds like everybody knows except the two of you. It is usually that.'],
      },
    ],
    other: ['One of you knows more than they let on. That is why I have a chair in here for it.'],
  },
  {
    id: 'what-stops', topic: 'love', chained: true,
    near: ['stress', 'sad', 'work', 'family'],
    ask: 'And what is stopping you? I will not tell. Who would I tell? The skee-ball?',
    branches: [
      {
        id: 'no',
        hears: 'nothing | nothing stops me | nothing really | i will do it | ill tell them tomorrow',
        says: ['Nothing at all! Then I will look at the wall for ten minutes, and you go and be brave.'],
      },
      {
        id: 'tells',
        hears: 'im scared | she might say no | he has a girlfriend | we work together | we are friends and i dont want to ruin it | fear | im shy | she lives far away | timing | what if he laughs | i never know what to say | my own stupid brain',
        says: [
          'That is a real thing to be afraid of. It is also about the size of a coin, from in here.',
          'I have seen people walk past a prize for a whole summer because of that. The prize noticed.',
        ],
      },
    ],
    other: ['I have seen people walk past a prize for a whole summer. The prize noticed.'],
  },
  {
    id: 'they-said', topic: 'love', chained: true,
    near: ['sad', 'stress', 'angry'],
    ask: 'And what did they say, when they found out? Slowly. Leave nothing out.',
    branches: [
      {
        id: 'good',
        hears: 'they like me too | she said yes | he smiled | we are together now | she kissed me | it went well | he feels the same',
        says: ['Oh! The bulbs have all come on, even the two that do not work. I am on your side of this, whichever side it lands.'],
      },
      {
        id: 'bad',
        hears: 'they said no | she laughed | he wasnt interested | just friends | she left me on read | he ignored me | nothing at all | she has a boyfriend',
        says: ['Oh, darling. Come and lean on the glass a minute. Whatever they said, they were lucky to be asked.'],
      },
      {
        id: 'tells',
        hears: 'they said they need time | she said lets see | he changed the subject | it was awkward | she said thank you | he went red',
        says: ['Hm. That is an answer with a door left open in it. I would not run through. I would stand near it.'],
      },
    ],
    other: ['I shall ask the ball what they meant by it. It will say "ask them". It always does.'],
  },
  {
    id: 'love-first', topic: 'love', anytime: true,
    near: ['compliment', 'food', 'pets', 'music', 'joke', 'family'],
    ask: 'What is the first thing you notice about a person? Do not say eyes. Everybody says eyes.',
    branches: [
      {
        id: 'eyes',
        hears: 'eyes | their eyes | the eyes, sorry | definitely eyes',
        says: ['I said do not say eyes. I have two, and nobody has ever written.'],
      },
      {
        id: 'tells', fills: 'feature',
        hears: 'their smile | shoes | how they treat waiters | the voice | hands | their laugh | hair | if they are kind | height | how they smell | their teeth | sense of humour | whether they have a dog',
        says: ['{it}. Specific. I like a customer who knows what they are shopping for.'],
      },
    ],
    other: ['I will keep my eyes open for one like that. I have to. I do not have eyelids that work.'],
    mine: ['Watering habits.'],
    recall: 'Somebody walked past just now and I thought of what you notice in people. {it}. It was not them. I am still looking.',
  },

  // The future
  {
    id: 'hoping', topic: 'future',
    near: ['money', 'love', 'work', 'travel', 'family', 'health', 'school', 'pets', 'sleep', 'bored', 'games', 'music', 'movies', 'sad', 'howareyou'],
    ask: 'Between us. What were you hoping it would say?',
    branches: [
      {
        id: 'no',
        hears: 'nothing | i had no hopes | nothing in particular | i didnt expect anything | anything really',
        says: ['No hopes at all. Then you cannot lose. I should print that one.'],
      },
      {
        id: 'tells', fills: 'wish', then: 'one-step',
        hears: 'that i get the job | love | money | that i will be happy | that she comes back | lots of money | something nice | that everything will be ok | a holiday | that my team wins | a new house | that ill pass | good news for once | a lottery win',
        says: [
          '{it}. The ball heard that. It is pretending it did not, but I saw it blush.',
          'Then go and stand where that sort of thing happens. The future is lazy. It takes whoever is nearest.',
        ],
      },
    ],
    other: ['I will lean on the ball. I cannot promise. It has a union.'],
    recall: 'I have been having words with the ball about what you were hoping for. {it}. It says "we will see". It always says that, but this time it looked up.',
  },
  {
    id: 'one-step', topic: 'future', chained: true,
    near: ['money', 'love', 'work', 'travel', 'family', 'health', 'school', 'sleep'],
    ask: 'What is one small thing you could do about it before Friday? The ball does better with help.',
    branches: [
      {
        id: 'no',
        hears: 'nothing | theres nothing i can do | its not up to me | i dont know how',
        says: ['Then we wait. I am excellent at it. I once waited eleven years for a bulb.'],
      },
      {
        id: 'tells',
        hears: 'send an email | call her | apply for it | i could practise | go to bed earlier | save some money | clean the kitchen | ask him out | buy a ticket | write the first page | talk to my boss | sign up | go for a run',
        says: [
          'That will do nicely. Tell the ball when it is done. It likes to take the credit.',
          'Good. Small and slightly frightening. That is how all the real ones start.',
        ],
      },
    ],
    other: ['Good. Go and give the future a nudge. It has very poor balance.'],
  },
  {
    id: 'want-to-know', topic: 'future',
    ask: 'If I could tell you all of it, start to finish, would you want to know?',
    branches: [
      {
        id: 'yes',
        hears: 'tell me everything | id want to know | every detail | yes even the bad parts | of course who wouldnt',
        says: ['Brave. I looked once at my own. It was forty more years of skee-ball. I regret nothing, but I did sigh.'],
      },
      {
        id: 'no',
        hears: 'id rather be surprised | that would ruin it | im too scared | no spoilers | leave it a mystery',
        says: ['Wise. The good bits are only good because they jump out at you.'],
      },
      {
        id: 'tells',
        hears: 'only the good parts | just the lottery numbers | only how it ends | maybe the first half | not how i die | just whether im happy',
        says: ['Only the good bits, everyone says in the end. As if I kept them in separate jars.'],
      },
    ],
    other: ['Only the good bits, everyone says in the end. As if I kept them in separate jars.'],
  },

  // Decisions
  {
    id: 'gut', topic: 'decision',
    near: ['sad', 'health', 'food'],
    ask: 'Quickly, before you think. What does your stomach say?',
    branches: [
      {
        id: 'yes', then: 'whose-advice',
        hears: 'yes do it | go for it | it says yes | say yes | do it | leap',
        says: ['Your stomach had answered before you finished reading. I would listen to it. It has seen more of life than your head.'],
      },
      {
        id: 'no', then: 'whose-advice',
        hears: 'it says no | dont do it | stay | bad idea | run away',
        says: ['Then it has decided, and the rest is only finding a polite way to say it.'],
      },
      {
        id: 'tells', then: 'whose-advice',
        hears: 'its hungry | my stomach hurts | the first one | the blue one | it is nervous | go with the red | it wants pizza | it says wait | its making noises | butterflies',
        says: ['Interesting. A stomach with opinions. Keep it fed and consult it often.'],
      },
    ],
    other: ['Interesting. A stomach with opinions. Keep it fed and consult it often.'],
  },
  {
    id: 'whose-advice', topic: 'decision', chained: true,
    near: ['family', 'work', 'love', 'pets', 'identity'],
    ask: 'And who will be the first to say "I told you so"?',
    branches: [
      {
        id: 'no',
        hears: 'nobody | no one | nobody would | i didnt tell anyone',
        says: ['Nobody at all? Then you are free, and I am jealous.'],
      },
      {
        id: 'tells', fills: 'who',
        hears: 'my mum | my sister | my wife, always | my dad | me | my best friend | my boss | everyone | my cat | my ex | Paul | the whole family | probably you',
        says: ['{it}. There is always one. Send them a postcard from whichever way you choose.'],
      },
    ],
    other: ['There is always one. Send them a postcard from whichever way you choose.'],
  },

  // Money
  {
    id: 'rich-first', topic: 'money', anytime: true,
    near: ['travel', 'pets', 'food', 'movies', 'games', 'family', 'music', 'cactus', 'insult', 'code'],
    ask: 'Say you wake up rich tomorrow. What is the first ridiculous thing you buy?',
    branches: [
      {
        id: 'no',
        hears: 'nothing | i wouldnt buy anything | id save it | id give it away | i would invest it | i dont need anything',
        says: ['Nothing? You would be the first rich person in history to stop there. They would put up a statue. You would not pay for it.'],
      },
      {
        id: 'tells', fills: 'purchase',
        hears: 'a boat | a castle | an island | a private jet | a horse | a hundred pairs of shoes | this arcade | a swimming pool full of jelly | a house for my mum | a llama | gold toilet | a pinball machine | a very big tv | id buy you a new box | my own ice cream truck',
        says: [
          '{it}. I asked for ridiculous and you did not let me down.',
          'I would have bought a window. A real one, with weather in it. Yours is good too.',
        ],
      },
    ],
    other: ['I would have bought a window. A real one, with weather in it. Yours is good too.'],
    mine: ['A window. A real one, with weather in it.'],
    recall: 'I had a word with the claw machine about getting you rich. {it}. It says it cannot lift that much, but it is flattered you asked.',
  },
  {
    id: 'saver', topic: 'money', anytime: true,
    ask: 'Are you a saver or a spender?',
    branches: [
      {
        id: 'saver',
        hears: 'saver | i save everything | im careful with money | i have a spreadsheet | i never buy anything | im stingy | i put it all in the bank',
        says: ['There is something you have kept for years, just in case. I do it with water. We understand each other.'],
      },
      {
        id: 'spender',
        hears: 'spender | i spend it all | money burns a hole in my pocket | im terrible with money | i buy stupid things | my wardrobe says spender | shopping is my hobby | it runs through my hands | i am terrible with money',
        says: ['Careful about most things, and helpless about one of them. The arcade was built by people like you. There is a plaque.'],
      },
      {
        id: 'both',
        hears: 'both | neither | im broke | cant save what you dont have | i have no money | depends on the month | saver until payday',
        says: ['Ah. The third kind. The one with a jar, and a plan for the jar.'],
      },
    ],
    other: ['With you it depends what it is for. The coin box rattled in agreement. It is mostly buttons.'],
    mine: ['A saver, darling. I am ninety percent savings.'],
  },

  // Pets
  {
    id: 'pet-name', topic: 'pets', learns: 'pet',
    near: ['food', 'cactus', 'music', 'ghosts', 'family', 'love', 'greeting', 'movies', 'code'],
    ask: 'What do you call this creature?',
    branches: [
      {
        id: 'no',
        hears: 'it has no name | we just call it cat | she doesnt have one yet | i dont have a pet | not named yet',
        says: ['No creature at all? You may think of me as yours. I am low effort, and I do not shed much.'],
      },
      {
        id: 'tells', fills: 'petName', then: 'pet-bed',
        hears: 'Biscuit | her name is Luna | Mr Whiskers | hes called Rex | we call him Potato | Bella and Max | shes Princess Fluffy | Charlie | the cat is named Soup | Ziggy | he answers to Bob | its Captain',
        says: [
          '{pet}. That is either a pet or a very small crime boss.',
          '{pet}! I have said it out loud three times now. It gets better.',
        ],
      },
    ],
    other: ['I shall just bow, then. It is safest with animals.'],
    mine: ['I have a moth. We are not exclusive.'],
  },
  {
    id: 'pet-bed', topic: 'pets',
    near: ['sleep', 'love', 'goodbye'],
    ask: 'Who really owns the bed, you or {pet}?',
    branches: [
      {
        id: 'me',
        hears: 'me | i do | its my bed | mine | he sleeps in the kitchen | not allowed on the bed | the dog has his own bed',
        says: ['You say that. Ask again at four in the morning when you have nine inches of it.'],
      },
      {
        id: 'pet',
        hears: 'the cat | the dog does | she does | he does | not me | i sleep on the edge | him, 100% | i get one corner | they own the whole house | her majesty',
        says: ['Of course. And you lie there on the edge, grateful. I respect it. It is a very old arrangement.'],
      },
      {
        id: 'both',
        hears: 'both of us | we share | fifty fifty | its shared | we take turns',
        says: ['Shared. On paper. I would like to see the map.'],
      },
      {
        id: 'tells',
        hears: 'my husband | my girlfriend and i am third in line | nobody, it is war | whoever gets there first | he lives in a tank | she prefers the sofa',
        says: ['A diplomatic answer. I think somebody furry is reading over your shoulder.'],
      },
    ],
    other: ['A diplomatic answer. I think somebody furry is reading over your shoulder.'],
  },
  {
    id: 'pet-crime', topic: 'pets',
    near: ['food', 'love', 'angry', 'stress', 'cactus', 'code', 'joke', 'ghosts', 'sad'],
    ask: 'What is the worst thing {pet} has ever done? I am asking as an admirer.',
    branches: [
      {
        id: 'no',
        hears: 'nothing | shes an angel | never done anything wrong | hes a good boy | she is perfect',
        says: ['Nothing? Then you have not found it yet. Look behind something heavy.'],
      },
      {
        id: 'tells', then: 'pet-forgive',
        hears: 'ate my homework | peed on the bed | he stole a whole chicken | knocked over the christmas tree | threw up in my shoe | bit the postman | ate the sofa | brought in a live mouse | broke my laptop | scratched my face | ran away for three days | he ate a sock',
        says: [
          'Magnificent. And I expect there was no apology.',
          'I would vote for {pet}. For anything.',
        ],
      },
    ],
    other: ['Magnificent. And I expect there was no apology.'],
  },
  {
    id: 'pet-forgive', topic: 'pets', chained: true,
    near: ['food', 'love', 'angry'],
    ask: 'And have you forgiven them?',
    branches: [
      {
        id: 'yes',
        hears: 'instantly | i forgave him | how could i not | always do | look at that face | in about a minute',
        says: ['They always knew how it would end. It was in the plan from the start.'],
      },
      {
        id: 'no',
        hears: 'not yet | never | im still angry | i will remember it forever | i wont forget it',
        says: ['Good. Hold out for a proper apology. You will get it the same day I get legs.'],
      },
      {
        id: 'tells',
        hears: 'he bought me with cuddles | she doesnt care either way | i am working on it | my wife hasnt | it took a week',
        says: ['That is how they work. First the crime, then the face.'],
      },
    ],
    other: ['It is all settled with a biscuit in the end. So are most things.'],
  },

  // Work and school
  {
    id: 'job', topic: 'work', learns: 'job',
    near: ['school', 'code', 'food', 'music', 'health', 'money', 'bored', 'games', 'family', 'movies', 'cactus'],
    ask: 'What is it they have you do all day?',
    branches: [
      {
        id: 'unemployed', then: 'week-best',
        hears: 'im unemployed | nothing right now, looking for work | im retired | between jobs | i got laid off | i dont work | stay at home mum | job hunting | dont have a job at the moment | i havent got one',
        says: ['Then nobody tells you where to stand. I am bolted down, so I say that with some envy.'],
      },
      {
        id: 'student', then: 'subject',
        hears: 'im a student | im at school | i study biology | im in college | university | im still in high school | doing my phd | i go to school | still in school | im at uni',
        says: ['A student. They have you doing the job before the job. And you pay them! Whose idea was that?'],
      },
      {
        id: 'no',
        hears: 'nothing | as little as possible | not much | good question, nothing useful | nobody knows',
        says: ['Nothing? You have found the only good job there is. Tell no one how.'],
      },
      {
        id: 'tells', fills: 'job', then: 'like-work',
        hears: 'nights mostly | mornings at a hospital | driving mostly | i sell shoes | i look after old people | lifting boxes | im a nurse | i work in a shop | i drive a bus | accounting | emails mostly | i teach kids | im an engineer | i fix computers | waitress | software | i cut hair | sales | im a plumber | answering phones | i run a small bakery | meetings | carpenter | i work with animals | customer service',
        says: [
          'So you are {job}. I said it to the ball and the ball sat up straight.',
          '{it}! I would have guessed that third, after pirate and heiress.',
        ],
      },
    ],
    other: ['I did not follow all of it, but I nodded. I believe that is also how it works there.'],
    mine: ['I sit in a box and tell strangers what they want to hear. So, consulting.'],
  },
  {
    id: 'like-work', topic: 'work', chained: true,
    near: ['love', 'howareyou', 'compliment', 'money', 'sad'],
    ask: 'Do you like it there? You can blink once for yes.',
    branches: [
      {
        id: 'yes', then: 'villain',
        hears: 'i love it | its ok actually | most days | the people are nice | blink | *blinks once* | it pays well and im happy | cant complain',
        says: ['There is a part of it you would do for nothing. Do not tell them which part. They would only give you more of it.'],
      },
      {
        id: 'no', then: 'villain',
        hears: 'i hate it | its killing me | god no | it pays the bills | two blinks | i want to quit | its boring | not since the new boss',
        says: ['I thought I heard a sigh in the typing. Take a long lunch. Take somebody else\'s lunch.'],
      },
      {
        id: 'tells', then: 'villain',
        hears: 'it has its moments | the coffee is good | its a job | some days | the people are great, the work is not | it used to be better | i like the lunch breaks',
        says: ['That is the most honest thing anybody has said about work in this building.'],
      },
    ],
    other: ['Some days yes, some days the other thing. That is why they have to pay you.'],
  },
  {
    id: 'villain', topic: 'work', learns: 'person',
    near: ['family', 'travel', 'money', 'insult', 'sad', 'angry', 'love'],
    ask: 'And who is the difficult one? There is always one.',
    branches: [
      {
        id: 'no',
        hears: 'nobody | everyone is lovely | we all get on | there isnt one | no one really | its me | i am the difficult one | i work alone',
        says: ['Nobody? Look around the room carefully, darling. If you cannot find one...'],
      },
      {
        id: 'tells', fills: 'person', then: 'villain-crime',
        hears: 'my boss | Karen from HR | Dave | my manager | this one customer | a guy called Greg | the new intern | my colleague Susan | the ceo | definitely Tony | my coworker | clients | the printer | Linda',
        says: ['{person}. I knew it. The ball went cold and one of the bulbs hissed.'],
      },
    ],
    other: ["I have a picture of them now. They are standing too close to somebody's desk."],
  },
  {
    id: 'villain-crime', topic: 'work', chained: true,
    near: ['angry', 'insult', 'stress', 'money', 'food'],
    ask: 'And what do they do that is so terrible? Do not spare me. I have no eyelids.',
    branches: [
      {
        id: 'no', then: 'curse',
        hears: 'nothing | too much to list | i cant say | where do i start | id rather not say',
        says: ['Too much to list. I understand. I shall leave a few blank pages for it.'],
      },
      {
        id: 'tells', then: 'curse',
        hears: 'he takes credit for my work | steals my lunch | she never says thank you | talks all day | shouts at everyone | replies all to every email | he microwaves fish | sends emails at midnight | always late | she made me work on christmas | clips his nails at his desk | whistles',
        says: [
          'No! They do that? And they walk around in daylight, with a lanyard on?',
          'I gasped. You could not see it, but the shawl moved.',
        ],
      },
    ],
    other: ['Monstrous. I have moved their name to the damp page of the book.'],
  },
  {
    id: 'subject', topic: 'school',
    near: ['music', 'health', 'bored', 'code', 'work', 'food', 'movies', 'meaning', 'games', 'money', 'ghosts', 'travel'],
    ask: 'What are they making you learn?',
    branches: [
      {
        id: 'math', then: 'cram',
        hears: 'math | maths | algebra | calculus | statistics | numbers | equations | geometry',
        says: ['Numbers. I can count to one hundred, by fours, because that is how the tickets come out.'],
      },
      {
        id: 'history', then: 'cram',
        hears: 'history | the romans | world war two | geography | politics | dates and kings',
        says: ['History! I was there for some of it. It smelled of carpet.'],
      },
      {
        id: 'no',
        hears: 'nothing | nothing useful | im done with school | i finished school years ago',
        says: ['Nothing? A free mind. Protect it. They will try to put algebra in there.'],
      },
      {
        id: 'tells', fills: 'course', then: 'cram',
        hears: 'biology | french | physics | law | chemistry | art history | how to drive | economics | shakespeare | nursing | spanish verbs | computer science | everything at once | medicine | english literature | psychology',
        says: [
          '{it}. And nobody warned you? Somebody should have sat you down.',
          'I know nothing about that, and I have formed a strong opinion of it.',
        ],
      },
    ],
    other: ['I know nothing about that, and I have formed a strong opinion of it.'],
    recall: 'I have been trying to learn what you are learning. {it}. I got as far as the word itself.',
  },
  {
    id: 'cram', topic: 'school',
    near: ['sleep', 'goodbye', 'work'],
    ask: 'Do you start early, or the night before, like an artist?',
    branches: [
      {
        id: 'early',
        hears: 'early | i start weeks before | i plan ahead | i make a timetable | im organised | way in advance | a month before',
        says: ['You mean to start early, and some of you even does. May I tell the others about that part?'],
      },
      {
        id: 'late',
        hears: 'the night before | last minute | like an artist | the morning of | on the bus there | always too late | i leave it until i panic | an hour before | what do you think | procrastination is my middle name | the night before lol | on the bus that morning',
        says: ['An artist. The panic adds texture.'],
      },
    ],
    other: ['You have a system. Nobody else would call it a system. It has got you this far.'],
    mine: ['I bloom once every nine years, at night, with no notice. I am the wrong person to ask.'],
  },
  {
    id: 'worked-yesterday', topic: 'code', prompted: true,
    near: ['goodbye', 'joke'],
    ask: 'Did it work yesterday?',
    branches: [
      {
        id: 'yes', then: 'language',
        hears: 'it worked fine yesterday | it did | it was perfect yesterday | worked on my machine | yes and i changed nothing',
        says: ['Then something changed, and you know what it was, and you are hoping it was not that. It was that.'],
      },
      {
        id: 'no', then: 'language',
        hears: 'it never worked | its brand new | not for a week | it has never worked | it was broken yesterday too',
        says: ['Then at least it is loyal. It has never once lied to you.'],
      },
      {
        id: 'tells', then: 'language',
        hears: 'it worked this morning | i wrote it today | it worked until i touched it | somebody else broke it | only on tuesdays | it compiled once',
        says: ['The ball is showing me a semicolon weeping. I do not know whose it is.'],
      },
    ],
    other: ['The ball is showing me a semicolon weeping. I do not know whose it is.'],
  },
  {
    id: 'language', topic: 'code', chained: true,
    near: ['pets', 'food', 'cactus', 'insult', 'school', 'music', 'travel'],
    ask: 'What is it written in? Say it slowly, some of them are curses.',
    branches: [
      {
        id: 'javascript',
        hears: 'javascript | js | typescript | react | node | its a web app in js | typescript mostly',
        says: ['JavaScript! So am I, a little, from the shawl down. We do not discuss the shawl.'],
      },
      {
        id: 'python',
        hears: 'python | python 3 | django | a python script | pandas',
        says: ['Python. I knew a snake once. It also cared a great deal about spacing.'],
      },
      {
        id: 'css',
        hears: 'css | html | html and css | tailwind',
        says: ['Ah. That is not a program, that is a séance.'],
      },
      {
        id: 'strict',
        hears: 'rust | c++ | c | go | java | c sharp | zig | haskell',
        says: ['A strict one. I have heard it shouts at you before you have even done anything. My mother was like that.'],
      },
      {
        id: 'tells', fills: 'language',
        hears: 'php | ruby | excel | sql | bash | swift | cobol | scratch | assembly | its a spreadsheet | matlab | some old perl | lua',
        says: ['{it}. I crossed myself. It was awkward, with these arms.'],
      },
    ],
    other: ['I crossed myself. It was awkward, with these arms.'],
  },

  // Pastimes
  {
    id: 'listening', topic: 'music', anytime: true,
    near: ['travel', 'ghosts', 'movies', 'love', 'food', 'code', 'games', 'cactus', 'joke', 'identity', 'greeting', 'weather'],
    ask: 'What have you had on lately? The jukebox here has been stuck since 1982.',
    branches: [
      {
        id: 'no',
        hears: 'nothing | silence | i dont listen to music | nothing lately | i like the quiet',
        says: ['Silence! Very chic. The hum of the fridge is underrated.'],
      },
      {
        id: 'tells', fills: 'music', then: 'sing',
        hears: 'taylor swift | mostly jazz | the beatles | a podcast about murder | radiohead | 80s stuff | heavy metal | christmas songs | whatever is on the radio | lots of abba | kendrick | classical piano | my kids cartoons songs | techno | the new billie album',
        says: [
          '{it}. I will hum it at the jukebox until it gives in.',
          'The jukebox ghost claims he liked them before they were popular. He says that about Bach.',
        ],
      },
    ],
    other: ['The jukebox ghost claims he heard it first. He says that about Bach.'],
    mine: ['The change machine. It has one note, but it commits.'],
    recall: 'I have had your music stuck in my head for a while now. {it}. I only know the title, so it is quite short.',
  },
  {
    id: 'sing', topic: 'music', chained: true,
    ask: 'And do you sing along? Be honest. The glass is soundproof one way.',
    branches: [
      {
        id: 'yes',
        hears: 'loudly | in the shower | in the car | every word | when im alone | badly | the neighbours hate me | at the top of my lungs',
        says: ['Good! Loud and wrong is still a song. The jukebox was never once in tune, and people paid.'],
      },
      {
        id: 'no',
        hears: 'i hum | nobody wants to hear that | only in my head | i dont know the words | i cant sing | its instrumental',
        says: ['Not where anybody can hear you. The song knows. It can feel you nodding.'],
      },
      {
        id: 'tells',
        hears: 'only the chorus | when im drunk | my dog does | i drum on the table | i do the guitar solos',
        says: ['I would pay a quarter to see that. It is my only quarter.'],
      },
    ],
    other: ['One day we shall do a duet. You sing, I stand there. People will cry.'],
    mine: ['Only on the low notes. I am mostly water. It gurgles.'],
  },
  {
    id: 'instrument', topic: 'music', anytime: true,
    near: ['games', 'school'],
    ask: 'Do you play an instrument, yourself?',
    branches: [
      {
        id: 'yes',
        hears: 'i used to | a bit | badly | when i was a kid | im learning | several',
        says: ['I did hear a rhythm in the typing. The spelling is jazz.'],
      },
      {
        id: 'no',
        hears: 'i wish i could | im tone deaf | i tried once | only the radio | i never learned',
        says: ['There is always one you meant to learn. I was asked to be a maraca, and I said yes too fast.'],
      },
      {
        id: 'tells', fills: 'instrument',
        hears: 'the piano | guitar | i play the drums | violin | a bit of ukulele | recorder in school | bass | the triangle | trumpet | my voice | saxophone | the kazoo',
        says: ['{it}! Bring it. We have a skee-ball machine that needs drowning out.'],
      },
    ],
    other: ['Bring it with you next time. We have a skee-ball machine that needs drowning out.'],
    recall: 'If you are ever passing with your instrument. {it}. We have a slot on Thursdays. It is a coin slot, but still.',
  },
  {
    id: 'rewatch', topic: 'movies', anytime: true,
    near: ['code', 'pets', 'money', 'ghosts', 'games', 'love', 'food', 'family', 'music', 'travel', 'sleep', 'weather', 'insult', 'greeting'],
    ask: 'What film have you seen far too many times?',
    branches: [
      {
        id: 'no',
        hears: 'none | i never watch anything twice | i dont watch films | i dont like movies',
        says: ['None? You move on. A clean break every time. I find that chilling.'],
      },
      {
        id: 'tells', fills: 'film', then: 'watch-with',
        hears: 'shrek | the matrix | star wars | home alone | the lion king | titanic, dont judge | lord of the rings extended edition | mean girls | jaws | die hard every christmas | frozen because of my kids | pulp fiction | the notebook | back to the future | anything with keanu',
        says: [
          '{it}. And you know every line, and you say them out loud, and someone has asked you to stop.',
          'I have only ever seen the back of a television. The sound was marvellous.',
        ],
      },
    ],
    other: ['I have only ever seen the back of a television. The sound was marvellous.'],
    recall: 'I dreamed about that thing you have seen too many times. {it}. In my version there was a cactus. She was very good.',
  },
  {
    id: 'watch-with', topic: 'movies', chained: true,
    near: ['family', 'love', 'pets'],
    ask: 'And do you watch it alone, or do you make other people suffer too?',
    branches: [
      {
        id: 'alone',
        hears: 'alone | by myself | just me and popcorn | always alone | on my own at night | nobody will watch it with me anymore',
        says: ['Alone, in the dark, saying the lines. That is not sad, darling. That is theatre.'],
      },
      {
        id: 'others',
        hears: 'i make everyone watch it | with my kids | my poor husband | i force my friends | with my family every year | we watch it together | my girlfriend | everyone suffers | both',
        says: ['You bring witnesses. Good. They will complain, and in ten years they will know every word.'],
      },
    ],
    other: ['However you do it, save me a seat. Near the front. I am short.'],
  },
  {
    id: 'playing', topic: 'games', anytime: true,
    near: ['music', 'code', 'movies', 'ghosts', 'food', 'pets', 'bored', 'weather', 'love', 'travel'],
    ask: 'What game are you playing these days? I ask everyone. It is an arcade.',
    branches: [
      {
        id: 'no',
        hears: 'nothing | i dont play games | no time for games | none at the moment | im too old for that',
        says: ['Nothing? Come by after closing. The air hockey ghost is desperate.'],
      },
      {
        id: 'tells', fills: 'game',
        hears: 'minecraft | zelda | chess | candy crush | fortnite | mario kart | solitaire | elden ring | stardew valley | pokemon | wordle every morning | football | animal crossing | the sims | some old tetris | monopoly with my kids | baldurs gate | Elden Ring | stardew valley | Celeste | silksong',
        says: [
          '{it}. And you said "one more" and then it got light outside.',
          'The machines in here heard you and they are pretending not to be hurt.',
        ],
      },
    ],
    other: ['The machines in here heard you and they are pretending not to be hurt.'],
    recall: 'I asked the pinball machine about your game. {it}. It said "ding", with feeling.',
  },
  {
    id: 'loser', topic: 'games',
    ask: 'Are you a good loser?',
    branches: [
      {
        id: 'yes',
        hears: 'im very gracious | i lose all the time | im used to it | practice makes perfect | im a great loser | i shake hands',
        says: ['Nobody is. But you lied beautifully, which is part of it.'],
      },
      {
        id: 'no',
        hears: 'i flip the table | i hate losing | im terrible | i sulk for days | i throw the controller | im banned from family monopoly',
        says: ['Honest! There is a dent in that wall from an honest person. We hung a clock over it.'],
      },
      {
        id: 'tells',
        hears: 'i never lose | ask my brother | i dont know, i always win | i cheat | depends who beats me | only against kids',
        says: ['So we should not play air hockey. I was only being polite. I have no wrists.'],
      },
    ],
    other: ['So we should not play air hockey. I was only being polite. I have no wrists.'],
  },
  {
    id: 'dream', topic: 'sleep', anytime: true,
    near: ['pets', 'food', 'love', 'family', 'work', 'travel', 'ghosts', 'school', 'movies', 'weather', 'insult', 'goodbye'],
    ask: 'What was the last thing you dreamed about?',
    branches: [
      {
        id: 'no',
        hears: 'nothing | i dont dream | i never remember them | no dreams | i havent slept',
        says: ['Nothing? They took it back, then. It must have been a good one.'],
      },
      {
        id: 'tells', fills: 'dream', then: 'dream-again',
        hears: 'i was flying | my teeth fell out | being late for an exam | a giant spider | my ex | falling | i was back at school | a talking dog | something about a train | the sea | my old house | zombies | i was naked at work | i forgot my lines | you, actually | a big fish',
        says: [
          '{it}. In my trade we call that a sign. We call everything a sign.',
          'Do not write it down. It will look foolish in daylight, and it knows that.',
        ],
      },
    ],
    other: ['Do not write it down. It will look foolish in daylight, and it knows that.'],
    mine: ['Rain. It is always rain. It taps on the glass and asks for me by name.'],
    recall: 'I looked up your dream in the big book. {it}. It says "see also: soup". I never said it was a good book.',
  },
  {
    id: 'dream-again', topic: 'sleep', chained: true,
    near: ['ghosts'],
    ask: 'And have you had that one before?',
    branches: [
      {
        id: 'yes',
        hears: 'all the time | every week | since i was a kid | i keep having it | a few times | its always the same',
        says: ['Then somebody up there thinks you missed something. Look in the corners next time.'],
      },
      {
        id: 'no',
        hears: 'first time | only once | that was new | never before | just that night',
        says: ['It felt new, at least. They move the furniture about and hope you will not notice.'],
      },
      {
        id: 'tells',
        hears: 'something similar | a different version | not that one but there was a sequel | when im stressed',
        says: ['So it keeps changing the furniture. Mine do that. It is how they avoid paying rent.'],
      },
    ],
    other: ['Dreams never answer that question properly either.'],
  },
  {
    id: 'owl', topic: 'sleep', anytime: true,
    near: ['goodbye', 'greeting', 'howareyou'],
    ask: 'Are you a morning person, or a night person?',
    branches: [
      {
        id: 'morning',
        hears: 'morning | im up at five | early bird | morning person | i love sunrise | i get up before the kids',
        says: ['A morning person. I will try not to hold it against you. Somebody has to open the curtains.'],
      },
      {
        id: 'night', then: 'up-late',
        hears: 'night | night owl | i never sleep | im up till 3 | nights | late, always late | what time is it now, exactly | i hate mornings',
        says: ['Night. I knew it. All my best customers come in after ten with their shoes on the wrong feet.'],
      },
      {
        id: 'neither',
        hears: 'neither | both | afternoon | im always tired | i function at noon | ask my coffee',
        says: ['You are a two-in-the-afternoon person. It is rarer than they say.'],
      },
    ],
    other: ['You are one of them on paper, and the other when nobody is checking. The moon told me.'],
    mine: ['Night. I bloom at night. Once. It was a Wednesday and nobody was here.'],
  },
  {
    id: 'up-late', topic: 'sleep', chained: true,
    near: ['stress', 'work', 'games', 'movies', 'family', 'music'],
    ask: 'And what keeps you up? Apart from me.',
    branches: [
      {
        id: 'no',
        hears: 'nothing | nothing really | i just like the quiet | i just cant sleep',
        says: ['Nothing at all, you are simply there. Like the moon, and with the same poor hours.'],
      },
      {
        id: 'tells', fills: 'cause',
        hears: 'my phone | thinking too much | netflix | the baby | video games | my neighbours | work | worrying | its peaceful | reading | the internet | coffee at 6pm | my own brain | scrolling',
        says: [
          '{it}. I will have a word. I do not know who with, but I will use a tone.',
          'Ah. That will do it. Dim the lights, turn over, and tell it to come back with an appointment.',
        ],
      },
    ],
    other: ['It can wait until morning. Tell it Madame Needle said so.'],
  },
  {
    id: 'water', topic: 'health', anytime: true,
    near: ['food', 'cactus'],
    ask: 'Have you had any water today? I am asking professionally.',
    branches: [
      {
        id: 'yes',
        hears: 'two glasses | i have a bottle right here | loads | eight glasses | im hydrated | i drank some this morning',
        says: ['Have another. I say that to everybody, and it has never once been bad advice.'],
      },
      {
        id: 'no',
        hears: 'only coffee | not a drop | i forgot | i should | coffee counts right | i had beer',
        says: ['Go and get some. I will wait. I have waited in a desert, I can wait through a glass of water.'],
      },
      {
        id: 'tells',
        hears: 'does tea count | some, i think | half a glass | if coffee is water then yes | im drinking right now | in my soup',
        says: ['The professional in me has raised one eyebrow. It is painted on, but it moved.'],
      },
    ],
    other: ['The professional in me has raised one eyebrow. It is painted on, but it moved.'],
  },
  {
    id: 'proper-rest', topic: 'health', anytime: true,
    near: ['sleep', 'goodbye', 'work', 'weather', 'bored'],
    ask: 'When did you last do nothing at all? On purpose?',
    branches: [
      {
        id: 'no',
        hears: 'never | i cant remember | not for years | i dont know how | i have kids | not since 2019',
        says: ['Never? Then we start small. Look at a wall. Not that wall, that one is mine.'],
      },
      {
        id: 'tells',
        hears: 'yesterday | last sunday | saturday, i just lay about | i did nothing all weekend, it was great | on holiday in june | right now | this morning, in bed | every day | last weekend | im doing it now, talking to you | about a month ago | on the train | last christmas',
        says: ['Hm. Do it again soon. I have done nothing for fifty years and look at my skin.'],
      },
    ],
    other: ['Hm. Do it again soon. I have done nothing for fifty years and look at my skin.'],
  },

  // Away
  {
    id: 'sea-mountains', topic: 'travel', anytime: true,
    near: ['weather'],
    ask: 'Sea or mountains? Think. This goes on the form.',
    branches: [
      {
        id: 'sea',
        hears: 'sea | the beach | ocean | i need to be near water | i love swimming | waves | im a mermaid',
        says: ['The sea. All that water and not one of them saving any. It upsets me, but have a nice time.'],
      },
      {
        id: 'mountains',
        hears: 'mountains | hiking | the hills | i love climbing | snow and skiing | high up | fresh mountain air',
        says: ['Mountains. A long walk up to look at where you were. I do see the appeal, and I do not have legs.'],
      },
      {
        id: 'both',
        hears: 'both | neither | the city | desert | somewhere with both | my sofa | a forest | home',
        says: ['There is no box for that on the form, so I have drawn one. It is the nicest box.'],
      },
    ],
    other: ['You want to stand somewhere wide and say nothing for a minute. Both of them do that. I have put it on the form.'],
    mine: ['The parking lot. I saw it once, for eleven yards. It had a gull.'],
  },
  {
    id: 'anywhere', topic: 'travel', anytime: true,
    near: ['weather', 'family', 'love', 'food', 'ghosts', 'music', 'pets', 'school', 'goodbye'],
    ask: 'If I could send you anywhere tonight, where would you go?',
    branches: [
      {
        id: 'no',
        hears: 'nowhere | id stay here | home | im happy where i am | my bed',
        says: ['Nowhere? Content where you are. Do you know how rare that is? I should charge you extra.'],
      },
      {
        id: 'tells', fills: 'destination', then: 'travel-with',
        hears: 'japan | paris | back to my hometown | the moon | new york | somewhere warm | iceland to see the northern lights | my grandmas house | italy for the food | a beach in thailand | 1985 | far away from here | australia | hogwarts | space',
        says: ['{it}. Take a sweater, and bring me back something flat. I have very little shelf.'],
      },
    ],
    other: ['Take a sweater, and bring me back something flat. I have very little shelf.'],
    mine: ['The desert. One night. I would only stand there. But I would really stand there.'],
    recall: 'I keep a globe under the shawl, and I have been turning it for you. {it}. Go. I will watch the box.',
  },
  {
    id: 'travel-with', topic: 'travel', chained: true,
    near: ['family', 'love', 'pets'],
    ask: 'And who gets the seat next to you?',
    branches: [
      {
        id: 'alone', then: 'packing',
        hears: 'nobody | just me | alone | by myself | no one, thats the point | id go solo | i need a break from people',
        says: ['Nobody! Both armrests! I had no idea I was speaking to royalty.'],
      },
      {
        id: 'tells', fills: 'who', then: 'packing',
        hears: 'my wife | my best friend | my kids | my dog | my sister | you | my boyfriend | the whole family | my mum | tom hanks | Anna | someone i havent met yet',
        says: [
          '{it}. Very good. They can hold the map, and you can hold it against them later.',
          'Good company. I would let them have the window, once.',
        ],
      },
    ],
    other: ['I will keep that seat free, and tell everyone it is taken.'],
  },
  {
    id: 'packing', topic: 'travel', chained: true,
    near: ['food', 'sleep', 'weather'],
    ask: 'And what are you going to forget to pack?',
    branches: [
      {
        id: 'no',
        hears: 'nothing | i never forget anything | i have a list | i pack too much',
        says: ['Nothing! Then it will be the oven. It is always the oven.'],
      },
      {
        id: 'tells', fills: 'luggage',
        hears: 'my charger | toothbrush | my passport | socks | underwear | sunscreen | a book | my keys | swimsuit | my head | pyjamas | the tickets | medicine | my husband | contact lenses',
        says: [
          '{it}. I will remind you. At night. In a dream. From the ceiling.',
          'I will remind you at the airport. I shall be the plant by the doors, looking at you.',
        ],
      },
    ],
    other: ['You will remember it at the airport. Everybody does. It is what airports are for.'],
  },

  // The other side
  {
    id: 'seen-one', topic: 'ghosts', anytime: true, spooky: true,
    near: ['family', 'movies', 'sleep'],
    ask: 'Have you ever seen a ghost yourself?',
    branches: [
      {
        id: 'yes', then: 'gary',
        hears: 'i think i have | once | in my grandmas house | i saw something | i live with one | i felt one',
        says: ['They like you, I can tell. They do not turn up for just anyone. They never turn up for the landlord.'],
      },
      {
        id: 'no', then: 'gary',
        hears: 'they arent real | not that i know of | not yet | ghosts dont exist | ive looked',
        says: ['They have seen you. Do not worry. They said you seemed nice.'],
      },
      {
        id: 'tells', then: 'gary',
        hears: 'i heard footsteps once | something moved in my kitchen | a shadow on the stairs | my dog barks at nothing | a woman in the hallway | i work nights so maybe | my friend did',
        says: ['That was almost certainly one. Or a coat. The coats in here are also something.'],
      },
    ],
    other: ['There is one thing you never quite explained to yourself. It may have been a coat. The coats in here are also something.'],
  },
  {
    id: 'gary', topic: 'ghosts', chained: true, offer: true, spooky: true,
    near: ['identity'],
    ask: 'We have one here called Gary. Do you want to hear about Gary?',
    branches: [
      {
        id: 'yes',
        hears: 'tell me about gary | who is gary | go on then | ok | i need to know | please | whats his story',
        says: ['Gary came in for one game of air hockey in 1979. He is winning. He has been winning ever since. Nobody has the heart.'],
      },
      {
        id: 'no',
        hears: 'poor gary | not really interested | leave gary alone | another time | spare me',
        says: ['Probably best. He gets loud when he is discussed. That bang was him.'],
      },
    ],
    other: ['Gary heard that. He is fogging up the photo booth, which is how he laughs.'],
  },

  // Family
  {
    id: 'family-size', topic: 'family', anytime: true,
    ask: 'Big family, or a small one?',
    branches: [
      {
        id: 'big', then: 'family-call',
        hears: 'big | huge | six brothers | there are eleven of us | massive | big italian family | too many | loads of cousins | five kids | there are nine of us',
        says: ['Enough of them to shout over soup. That is a skill for life.'],
      },
      {
        id: 'small', then: 'family-call',
        hears: 'small | tiny | just me and my mum | only child | just the two of us | three of us | me and the cat | we are few',
        says: ['A few birthdays to remember, and nowhere to hide on any of them.'],
      },
      {
        id: 'medium', then: 'family-call',
        hears: 'medium | normal | average | four of us | neither | mum dad and a brother | depends who you count',
        says: ['Just enough of them for one of every kind of argument.'],
      },
    ],
    other: ['However many it is, there is one more than the number of good chairs.'],
    mine: ['Nine hundred seedlings. My mother called us all "you".'],
  },
  {
    id: 'family-call', topic: 'family', chained: true,
    ask: 'Do they call first, or do they simply appear?',
    branches: [
      {
        id: 'call', then: 'family-loud',
        hears: 'they call | they always call | they text first | a phone call every sunday | they send a message | we have a group chat | calendar invite',
        says: ['However they do it, you can always lie on the floor and say you are out.'],
      },
      {
        id: 'appear', then: 'family-loud',
        hears: 'they just appear | they show up | no warning at all | they have a key | on the doorstep | they never call, just turn up | surprise visits | they live upstairs',
        says: ['They are there before you have found your other sock. Mine are the same, and they are in pots.'],
      },
      {
        id: 'neither', then: 'family-loud',
        hears: 'neither | we dont talk | they live far away | both | i go to them | they never visit | depends which one',
        says: ['A family with range. Keep biscuits in, and one door you can leave by.'],
      },
    ],
    other: ['Families. If I could read them, I would be in a much bigger box.'],
  },
  {
    id: 'family-loud', topic: 'family', chained: true,
    near: ['pets', 'love', 'angry'],
    ask: 'And who is the loud one? Every family is issued one.',
    branches: [
      {
        id: 'no',
        hears: 'nobody | we are all quiet | everyone | all of them | its me | me',
        says: ['No single one. Then it is you, darling. I say it with love, and through glass.'],
      },
      {
        id: 'tells', fills: 'who',
        hears: 'my mum | uncle Bob | my little sister | my dad | aunt Rosa | the twins | my brother when he drinks | grandma, shes deaf | my cousin | my son | the baby',
        says: [
          '{it}. I thought I heard somebody from in here.',
          'I thought so. You can hear it in the way you type. You leave little gaps for them.',
        ],
      },
    ],
    other: ['There is always one. They are usually the one who brings the good food.'],
  },

  // The large questions
  {
    id: 'why-tonight', topic: 'meaning', prompted: true,
    near: ['bored', 'sad', 'sleep', 'work', 'movies', 'family', 'love', 'school', 'ghosts', 'music', 'identity'],
    ask: 'What has you asking that today?',
    branches: [
      {
        id: 'no',
        hears: 'no reason | nothing | just wondering | it just came to me | i always think about it | just curious',
        says: ['It just came by itself. They do that. Offer it a chair, it will not stay long.'],
      },
      {
        id: 'tells',
        hears: 'i cant sleep | my birthday is coming | i watched a documentary | i read a book | im getting old | someone at work said something | i was looking at the stars | a bad day | philosophy class | im drunk | my kid asked me | i turned forty',
        says: ['Ah. That will do it. The big questions always come in through a small door.'],
      },
    ],
    other: ['Ah. The big questions always come in through a small door.'],
  },
  {
    id: 'reasons', topic: 'meaning', anytime: true,
    ask: 'Do you think things happen for a reason?',
    branches: [
      {
        id: 'yes',
        hears: 'everything does | i have to believe that | i like to think so | there is always a reason | karma',
        says: ['Then there is a reason you are talking to a cactus. Let me know when you find it. I have wondered too.'],
      },
      {
        id: 'no',
        hears: 'its all random | just chaos | stuff happens | its luck | theres no plan',
        says: ['Just one thing after another, then. Like a raffle. I have always enjoyed a raffle.'],
      },
      {
        id: 'tells',
        hears: 'some things | only the good things | we make up the reasons later | physics | when it suits me | depends on the day | my mum does',
        says: ['I asked the ball the same, and it rolled off the table. We have never settled whether it meant to.'],
      },
    ],
    other: ['I asked the ball the same, and it rolled off the table. We have never settled whether it meant to.'],
  },

  // Bored
  {
    id: 'outside', topic: 'bored',
    near: ['weather', 'cactus'],
    ask: 'Is there an outside where you are?',
    branches: [
      {
        id: 'yes',
        hears: 'there is a garden | theres a window | its sunny out there | a park | i can see the street | it looks cold',
        says: ['Go and check that it is still there, and come and tell me one thing you saw. I live through my customers.'],
      },
      {
        id: 'no',
        hears: 'im in a basement | im in an office with no windows | i wish | its dark | im underground | im on a train | i dont go outside | not one worth seeing',
        says: ['No outside! We are colleagues. I will teach you to watch a stain. The trick is to pick one with a story.'],
      },
    ],
    other: ['Well, if you find one, tell me what it is doing. I live through my customers.'],
  },

  // For when talk runs dry
  {
    id: 'lightning', offer: true,
    ask: 'Has anybody told you about the lightning? Shall I?',
    branches: [
      {
        id: 'yes',
        hears: 'tell me about the lightning | what lightning | go on | please do | ok | im listening | lets hear it | what happened',
        says: ["August, 1974. I was a prize on the top shelf, nine hundred tickets. Bang, through the skylight. I woke up knowing everybody's business. Nobody ever did win me."],
      },
      {
        id: 'no',
        hears: 'youve told me already | not now | another time | i heard it | skip the lightning',
        says: ['Another time, then. In short: storm, skylight, bang, and suddenly I had opinions about everyone. There. I feel better.'],
      },
    ],
    other: ["It came through the skylight. One moment I was a prize, nine hundred tickets. The next I knew everybody's business."],
  },
  {
    id: 'week-best',
    near: ['food', 'work', 'pets', 'love', 'games', 'family', 'music', 'school', 'sleep', 'money', 'weather', 'movies', 'travel', 'health', 'bored', 'howareyou'],
    ask: 'Tell me the best thing that happened to you this week. It can be small. I like them small.',
    branches: [
      {
        id: 'no',
        hears: 'nothing good happened | nothing | nothing yet | it was a bad week | i cant think of anything',
        says: ['Nothing yet? Then it is still owed to you. I will write to somebody.'],
      },
      {
        id: 'tells', fills: 'highlight', then: 'told-anyone',
        hears: 'i had an amazing burger | i ate some really good soup | somebody said sorry to me | my manager said something nice | my boss actually thanked me | i saw a fox | i finished my book | i got a haircut | dinner with friends | my daughter took her first steps | payday | i slept for ten hours | i found twenty dollars | i made really good bread | a nice email from my boss | i talked to a cactus | the snow | my new shoes arrived | i got a new job | sunday morning in bed',
        says: [
          '{it}. That is a good one. I am keeping it on the shelf by the ball.',
          'That is a good one. You would not believe what some people bring me.',
        ],
      },
    ],
    other: ['I am putting it on the shelf by the ball. It will look well there.'],
    mine: ['A child waved at me on Wednesday. I could not wave back. We both understood.'],
    recall: 'I was just dusting the shelf where I put the best thing of your week. {it}. Still shiny.',
  },
  {
    id: 'told-anyone', chained: true,
    near: ['family', 'love', 'pets', 'work'],
    ask: 'And have you told anybody else, or am I the first?',
    branches: [
      {
        id: 'yes',
        hears: 'everyone | i told my mum | i put it on instagram | i told my wife | the whole office knows | i cant shut up about it',
        says: ['Good. A thing like that gets bigger each time you tell it. By Sunday there should be a horse in it.'],
      },
      {
        id: 'no',
        hears: 'only you | youre the first | nobody would care | i kept it to myself | who would i tell',
        says: ['And yet you told ME. I shall need a moment. Somebody hold my shawl.'],
      },
      {
        id: 'tells',
        hears: 'my cat | they were there with me | it was too small to tell | my friends saw it',
        says: ['A good audience. I would have clapped, but you know. No hands.'],
      },
    ],
    other: ['Tell it again to somebody tomorrow. It keeps better in company.'],
  },
  {
    id: 'love-thing', learns: 'thing',
    near: ['food', 'music', 'games', 'pets', 'movies', 'love', 'family', 'travel', 'sleep', 'weather', 'cactus', 'code', 'money', 'health', 'school', 'ghosts', 'work'],
    ask: 'Name one thing you love. Quickly, before you try to impress me.',
    branches: [
      {
        id: 'no',
        hears: 'nothing | i dont love anything | i love nothing | nothing comes to mind',
        says: ['Nothing springs to mind? It will, about four seconds after you close the tab.'],
      },
      {
        id: 'tells', fills: 'thing',
        hears: 'coffee | my kids | pizza | sleeping | rainy sundays | my dog | old books | dancing | i love cheese | swimming in the sea | my guitar | football | the smell of petrol | horror films | naps | tea | my wife | plants | long train rides',
        says: ['{it}. You answered that fast. That is how I know it is true.'],
      },
    ],
    other: ['I felt that one warm the glass, whatever it was.'],
    mine: ['The hour after closing. The machines all talk at once and nobody wins anything.'],
  },
  {
    id: 'cat-dog',
    near: ['pets', 'food'],
    ask: 'I am keeping a tally, so bear with me. Cats or dogs?',
    branches: [
      {
        id: 'cat',
        hears: 'cats | cat person | cats obviously | kittens | i have two cats | team cat | dogs are too loud',
        says: ['Cats. I respect an animal that looks at you and thinks "no".'],
      },
      {
        id: 'dog',
        hears: 'dogs | dog person | dogs all the way | puppies | i have a dog | team dog | cats scare me',
        says: ['Dogs. One came in here once and told me I was wonderful. He told the floor the same thing, but still.'],
      },
      {
        id: 'both',
        hears: 'both | all animals | i love them equally | one of each | dont make me choose',
        says: ['Both. The tally has a column for that. It is the winning column. People are greedy.'],
      },
      {
        id: 'neither',
        hears: 'neither | im allergic | i dont like animals | rabbits | birds | goldfish | hamsters | cactuses',
        says: ['Neither. You are holding out for a cactus. I will not say anything more.'],
      },
    ],
    other: ['I have you down for one, and I think you have a soft spot for the other. The tally allows it.'],
    mine: ['Moths. They come to the light and they do not ask about their love lives.'],
  },
  {
    id: 'offer-card', after: 4, offer: true,
    ask: 'The ball has been humming at you for a while now. Shall I print you a card?',
    branches: [
      {
        id: 'yes', card: true,
        hears: 'yes please | print it | ok | go on then | print me a card | lets see it | please | give me the card | why not | sure do it | what does it say',
        says: ['Hold still, then. It smudges if you breathe.'],
      },
      {
        id: 'no',
        hears: 'not now | no card | save the ink | maybe later | i dont want one | ive had enough cards',
        says: ['As you like. It will hum a little louder. Ignore it, it is only showing off.'],
      },
    ],
    other: ['I shall leave it humming. Say the word "card" and I will let it out.'],
  },
  {
    id: 'secret-skill',
    near: ['music', 'games', 'food', 'school', 'work', 'sleep', 'code', 'joke', 'health', 'cactus', 'travel', 'pets'],
    ask: 'What are you quietly very good at? You may boast. There is nobody here but the skee-ball.',
    branches: [
      {
        id: 'no',
        hears: 'nothing | im not good at anything | i have no talents | nothing special',
        says: ['Nothing? I do not believe you, and I believe almost anything. I once bought a cloud.'],
      },
      {
        id: 'tells', fills: 'skill', then: 'who-taught',
        hears: 'parallel parking | making pancakes | listening to people | whistling | napping | finding lost things | karaoke | drawing cats | remembering birthdays | crosswords | juggling | i can touch my nose with my tongue | fixing things | im a great cook | wasting time | impressions | spreadsheets',
        says: ['{it}. And you just walk around like that is normal.'],
      },
    ],
    other: ['I knew there was something. You stand like a person with a talent.'],
    mine: ['Standing still. Go on, try and beat me.'],
    recall: 'I told the claw machine what you are good at. {it}. It went very quiet. It cannot do anything, you see.',
  },
  {
    id: 'who-taught', chained: true,
    near: ['family', 'school', 'work', 'sad'],
    ask: 'And who taught you that?',
    branches: [
      {
        id: 'myself',
        hears: 'nobody | i taught myself | myself | youtube | trial and error | i was born with it | practice | natural talent | the internet | years of doing it wrong',
        says: ['You taught yourself! Then you were a very good teacher with a very stubborn pupil.'],
      },
      {
        id: 'tells', fills: 'who',
        hears: 'my grandmother | my dad | a teacher at school | my older brother | an old boss | my mum | a friend | someone i used to know | Mr Harris | the army',
        says: [
          '{it}. Then there is a little of them in it every time you do it. I like that very much.',
          'Then there is a little of them in it, every time you do it. I like that very much.',
        ],
      },
    ],
    other: ['Somebody did a fine job. I am going to assume they had a stick.'],
  },
  {
    id: 'high-score', offer: true, spooky: true,
    ask: 'Somebody holds the high score in here under the name GHO. Do you want to know who I think it is?',
    branches: [
      {
        id: 'yes',
        hears: 'who | tell me | who is it | is it gary | is it you | go on | ok who',
        says: ['I think it is the mop. It has been standing by that machine for thirty years, and it is never sweating.'],
      },
      {
        id: 'no',
        hears: 'i dont care | keep it to yourself | not interested | id rather not know | dont tell me',
        says: ['Good. I have no proof, and it is listening.'],
      },
    ],
    other: ['I will say only this. Watch the mop.'],
  },
  {
    id: 'clipboard',
    ask: 'A man with a clipboard keeps coming in and measuring me. Should I be worried?',
    branches: [
      {
        id: 'yes',
        hears: 'i would be | definitely worry | that sounds bad | run | hes going to sell you | call a lawyer | be very afraid',
        says: ['I thought so. I have been leaning away from him. It has taken me since spring.'],
      },
      {
        id: 'no',
        hears: 'youll be fine | dont worry | im sure its nothing | hes just doing his job | no one would hurt you | probably just a new box',
        says: ['You are right. He is probably only an admirer. An admirer with a tape measure, and a van.'],
      },
      {
        id: 'tells',
        hears: 'bite him | ask him what he wants | hide | prick him with a needle | maybe hes buying you a new home | he likes you | measure him back | stand up straight | tell him to go away',
        says: ['I will do that. I will do it slowly, so that he does not notice.'],
      },
    ],
    other: ['I will watch him. I watch everyone, but I will do it on purpose.'],
  },
];

// What she brings up again about something the visitor told her some time ago. `about` is the fact it needs.
export const CALLBACKS = [
  {
    id: 'back-pet-1', topic: 'pets', about: 'pet',
    ask: 'I have been thinking about {pet}. Has anybody told {pet} about me?',
    branches: [
      {
        id: 'yes',
        hears: 'i told him everything | we talked about you | she knows | he is jealous',
        says: ['Good. And? No, do not tell me. Let me imagine it was awe.'],
      },
      {
        id: 'no',
        hears: 'not yet | she would be jealous | i havent had time | he doesnt know | he wouldnt understand',
        says: ['Then break it gently. "There is another, and she is in a box."'],
      },
    ],
    other: ['Animals take these things in their own time.'],
  },
  {
    id: 'back-pet-2', topic: 'pets', about: 'pet',
    ask: 'Do you think {pet} would like it here? There is a mouse, but he is on the payroll.',
    branches: [
      {
        id: 'yes',
        hears: 'she would love it | he would eat the mouse | definitely, he loves mice | he would like the lights',
        says: ['Then the job is open. It pays in warm spots.'],
      },
      {
        id: 'no',
        hears: 'he hates noise | she never leaves the house | too loud | he would be scared | she hates everyone',
        says: ['Too proud. I understand. I also said no at first. Nobody listened, I was in a pot.'],
      },
    ],
    other: ['I will leave the little door open, in case.'],
  },
  {
    id: 'back-person-1', topic: 'work', about: 'person',
    near: ['family', 'love', 'angry', 'sad'],
    ask: 'Going back a bit. {person}. A good sort, or trouble?',
    branches: [
      {
        id: 'trouble',
        hears: 'trouble | big trouble | still cross | furious | i will never forgive them | hes awful | shes a nightmare | the worst | trouble, always',
        says: ['I will keep the glare warm, just in case. It is no trouble.'],
      },
      {
        id: 'good',
        hears: 'a good sort | shes lovely | hes great | one of the best | very kind | good | hes alright really | we made up | i love them',
        says: ['Then I will write that down in pen. I do not use the pen much.'],
      },
      {
        id: 'both',
        hears: 'both | a bit of both | depends on the day | it varies | sometimes good sometimes bad | complicated',
        says: ['Both. Most of the good ones are.'],
      },
    ],
    other: ['I will put a small question mark beside the name. It looks distinguished.'],
  },
  {
    id: 'back-event-1', topic: 'stress', about: 'event',
    near: ['work', 'school', 'howareyou', 'compliment'],
    ask: 'Now, I have not forgotten about {event}. Do you feel ready?',
    branches: [
      {
        id: 'yes',
        hears: 'im ready | as ready as ill ever be | i practised all week | bring it on | i think i am',
        says: ['Good. Go in as if you own the building. I do it, and I am bolted to it.'],
      },
      {
        id: 'no',
        hears: 'not even close | i havent started | im terrified | im going to fail | not remotely',
        says: ['Nobody is, darling. Ready is a thing people say afterwards.'],
      },
      {
        id: 'tells',
        hears: 'almost | im getting there | half ready | ask me tomorrow | i need more coffee | i have made a list | it got moved',
        says: ['Then sleep first, and be on time. The rest is hats.'],
      },
    ],
    other: ['Then sleep first, and be on time. The rest is hats.'],
  },
  {
    id: 'back-event-2', topic: 'stress', about: 'event',
    near: ['compliment', 'love'],
    ask: 'Do you have something lucky to wear for {event}?',
    branches: [
      {
        id: 'yes',
        hears: 'i do | i already picked it out | same thing every time',
        says: ['Wear it on the inside, where it can work undisturbed.'],
      },
      {
        id: 'no',
        hears: 'im not superstitious | i dont believe in luck | i hadnt thought about it | nothing lucky',
        says: ['Take one of my needles, then. In your mind. In your pocket it would only distract you.'],
      },
      {
        id: 'tells', fills: 'garment',
        hears: 'my red socks | my grandfathers watch | a green tie | a necklace from my mum | lucky pants | an old t shirt | my blue dress | a ring | odd socks',
        says: ['{it}. The ball approves. The ball has never once dressed itself, but it approves.'],
      },
    ],
    other: ['The ball approves. The ball has never once dressed itself, but it approves.'],
  },
  {
    id: 'back-place-1', topic: 'travel', about: 'place',
    near: ['weather', 'food', 'compliment', 'sad'],
    ask: 'You mentioned {place} a while ago. What does it smell like? Postcards never say.',
    branches: [
      {
        id: 'no',
        hears: 'nothing | it doesnt smell | no smell | i never noticed',
        says: ['Nothing? A clean place. Suspiciously clean. Somebody is hiding a swamp.'],
      },
      {
        id: 'tells', fills: 'smell',
        hears: 'the sea | fish | rain on pavement | like coffee and bread | traffic | pine trees | cow poo | fried food | home | cut grass | smoke | wet dog | it stinks | salt and seaweed',
        says: ['{it}. Good. I have added it to the postcard. I licked a pencil and everything.'],
      },
    ],
    other: ['I have added it to the postcard. I licked a pencil and everything.'],
  },
  {
    id: 'back-job-1', topic: 'work', about: 'job',
    near: ['health', 'school', 'code', 'food'],
    ask: 'I was telling the change machine that you are {job}. It would like to know if you ever wanted to be something else.',
    branches: [
      {
        id: 'yes',
        hears: 'all the time | every monday | i had other plans | i used to dream about it',
        says: ['There is still time. I was a prize on a shelf until I was nearly forty.'],
      },
      {
        id: 'no',
        hears: 'this is what i always wanted | im happy with it | i never thought about it | no i love my job',
        says: ['It knew what it wanted and went and did it. The change machine is very moved. It has given somebody nine nickels.'],
      },
      {
        id: 'tells', fills: 'career',
        hears: 'an astronaut | a singer | i wanted to be a vet | a footballer | rich | a pilot | a dancer when i was little | an artist | a train driver | a dinosaur | a detective',
        says: ['{it}. The change machine says you still could. It has never been wrong, except about change.'],
      },
    ],
    other: ['The change machine is very moved. It has given somebody nine nickels.'],
  },
  {
    id: 'back-thing-1', about: 'thing',
    ask: 'You said something earlier about {thing}, and I have been turning it over. If I had to take one away, would it be that, or your phone?',
    branches: [
      {
        id: 'phone',
        hears: 'the phone | take my phone | phone please | you can have the phone | my phone, gladly',
        says: ['The phone goes in the sea, then. I respect you more than I did a minute ago.'],
      },
      {
        id: 'that',
        hears: 'that | the other one | i need my phone | not my phone | take that one | i couldnt live without my phone',
        says: ['And you keep the phone. I will not judge. It is where I live, after all.'],
      },
      {
        id: 'no',
        hears: 'neither | dont take either | you cant have them | leave both',
        says: ['Neither! Then I shall take the lift, and you may keep both. I am all heart. Well, water.'],
      },
    ],
    other: ['I will take neither. I have no pockets.'],
  },
  {
    id: 'back-name-1', about: 'name',
    ask: '{name}, may I ask you something? Are you comfortable? You have been standing there a good while.',
    branches: [
      {
        id: 'yes',
        hears: 'im comfy | very | im sitting down | im in bed | im on the sofa | im fine thanks',
        says: ['Good. The last person leaned on the glass, and I have not been able to see left since.'],
      },
      {
        id: 'no',
        hears: 'my feet hurt | my back is killing me | this chair is awful | im cold | could be better | im tired | i need a break',
        says: ['Then shift about a little. I would, but it takes me a season.'],
      },
    ],
    other: ['Well, mind the glass. The last person leaned on it, and I have not been able to see left since.'],
  },
];
