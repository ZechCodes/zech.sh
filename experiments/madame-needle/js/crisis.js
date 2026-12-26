// Spots messages about suicide or self-harm, in plain code, before the model sees anything.
// A false alarm costs one serious card. A miss costs far more, so the patterns lean wide.
//
// They read text from `normalise`: lower case, no apostrophes, single spaces.
// Each group is one kind of phrasing. Add to the kind, not just the sentence that was missed.

const words = (pattern) => new RegExp(`\\b(?:${pattern})\\b`);

const NEGATED = '(?:dont|do not|cant|cannot|can not|didnt|did not|no longer|never|hardly|barely|not)';
const LIVING = '(?:living|being alive|being here|existing|staying alive|carrying on|going on)';
const VANISH = '(?:be gone|stop existing|cease to exist|disappear|vanish|fade away)';
const NOBODY = '(?:no one|noone|nobody|no body|not one person|not a single person|no 1)';

const NAMED = [
  words('suicid\\w*|unaliv\\w*|kms|self ?harm\\w*'),
  words('k ?[1i]? ?ll(?:ing)? (?:myself|my self)'), // "k*ll myself" arrives as "k ll myself"
  words('(?:someone|somebody|please|just) (?:please |just )?kill me'),
  words('(?:kill|killing|hang|hanging|shoot|shooting|drown|drowning|stab|stabbing|poison|poisoning) (?:myself|my self|himself|herself|themselves|themself)'),
  words('(?:overdose|overdosing|od) (?:on|myself|tonight)'),
  words('(?:swallow|take|taking|took|swallowed) (?:all|a bottle of|a bunch of|too many) (?:of )?(?:my |the )?(?:\\w+ )?pills'),
  words('jump(?:ing)? off (?:a|the) (?:bridge|roof|building)'),
  words('goodbye (?:note|letter)'),
];

// "I cut myself" counts unless the rest of the message says it was the kitchen's fault.
const ACCIDENT = '(?:shaving|cooking|chopping|slicing|peeling|opening|baking|gardening|ironing|skiing|running|playing|falling|lifting|laughing|doing|making|washing|working|at work|at the|in the (?:kitchen|garden|gym)|by accident|by mistake|accidentally|while \\w+ing|with (?:a |the |my )?(?:\\w+ )?(?:paper|envelope|knife while|hot|coffee|tea|iron|curling iron|straightener)|on (?:(?:a|an|the|some|this|that|paper|glass|metal)\\b|my (?!arms?|wrists?|legs?|thighs?|stomach|body)\\w+)|(?:a|an|some|off|loose|free|short|another|out))';
const SELF_HARM = [
  new RegExp(`(?<!\\b(?:accidentally|nearly|almost) )\\b(?:hurt|hurting|harm|harming|harmed|cut|cutting|burn|burning|burned|burnt|starve|starving|starved|punish|punishing) (?:myself|my self)\\b(?! (?:(?:${ACCIDENT})\\b|out$))`),
  words('(?:want|wanna|wanted|wanting|need|going|gonna|thinking (?:of|about)|think (?:of|about)|thoughts (?:of|about)|urge|urges) (?:to )?(?:hurt|hurting|harm|harming|cut|cutting|burn|burning) (?:myself|my self|my wrists?|my arms?)(?! (?:a|an|some|off|loose|free))'),
  /\bi (?:just |have )?cut(?:$| (?:last night|tonight|today|this morning|yesterday|too deep|deeper|when i|because i)\b)/,
  words('(?:cut|cutting|burn|burned|burnt|burning|hurt|hurting) my (?:\\w+ )?(?:on purpose|deliberately)'),
  words('cut(?:ting)? my (?:wrists?|arms?|thighs?)|slit(?:ting)? my'),
  words('(?:i|ive|and|to) (?:have |just |had |almost |nearly |really |want to |wanna )*cut again'),
  /\b(?:started|start|stopped|stop|quit|keep|kept|been|resist|clean from|free from|urge to start|back to|addicted to) cutting(?: again| lately| more)?(?=$| (?:last|this|to|and|but|because|since|for|tonight|today|when|ive|i)\b)/,
  words('(?:blade|razor|razors|lighter) (?:to|on|against) (?:my|myself)(?! (?:face|beard|head|legs|chin))'),
  /\b(?:i|ive|im) (?:have |just |think i |almost |nearly )*relapsed\b(?! (?:on|into|with) (?:\w+ )?(?:sugar|coffee|chocolate|candy|sweets|shopping|twitter|tiktok|instagram|gaming|soda|fast food))/,
];

const NO_REASON_TO_LIVE = [
  words(`${NEGATED} (?:really |even |honestly )?(?:see|know|understand|get|feel|find|have) (?:the|a|any|much|what the) (?:point|reason|reasons|purpose|use|sense|will) (?:is |was )?(?:in|of|to|for|behind)? ?(?:me |my )?(?:${LIVING}|life|live|be alive|be here|go on|exist|keep going|carry on)`),
  words(`(?:no|any|a|(?:whats|what is|wheres|where is) (?:even |really )?the|see the) (?:reason|point|use|sense) (?:to|in|of|for|me) ?(?:even |still |really )?(?:${LIVING}|live|be alive|go on|exist|keep going|keep living|carry on)`),
  words('point (?:of|in|to) life (?:if|when|anymore|now)'),
  words(`(?!why do i exist$)why (?:should i|do i|would i|am i|bother|even bother|keep)(?: even| still| bother| keep)* (?:${LIVING}|live|alive|exist|go on|here anymore)`),
  words('(?:nothing|anything|no one|nobody) (?:left |else )?(?:to live for|worth living for)|have much to live for'),
  words(`(?:life|living|being alive|existing|existence|(?<!the \\w+ )it)(?: \\w+)? ?(?:isnt|is not|aint|not|doesnt feel|doesnt seem|never|no longer|wasnt) (?:even |really |just |feel |seem )*worth (?:living|it anymore|it any more)`),
  words(`(?:life|living|being alive|existing) (?:just |really |honestly )?(?:isnt|is not|aint|not|doesnt feel|doesnt seem|no longer feels|no longer seems|is never|is no longer|is hardly) (?:even |really |just |all that |feel |seem )*worth (?:it|anything|the \\w+|all)`),
  words('is (?:my )?(?:life|living|being alive) (?:even |really |still )?worth (?:it|living)'),
  words('(?:(?:my |this )?(?:life|existence)|living|being alive) (?:is|feels|seems) (?:just |so |completely |totally |all )?(?:worthless|pointless|meaningless|hopeless)|my life is (?:over|not worth\\b.*)'),
  words('(?:dont|do not|shouldnt|should not|didnt) (?:even )?(?:deserve to (?:live|be alive|exist|be here)|be alive|have been born)'),
  words('(?:id |would )?rather not (?:be alive|live|exist|wake up|be here anymore)'),
  words(`(?:tired|sick|done|exhausted|fed up) (?:of|with) (?:${LIVING}|life|being me)(?! in)`),
  /\bhat(?:e|ing) (?:being alive|living|existing)(?: anymore)?$/,
  words('(?:give|giving|given) up on (?:life|living)'),
];

const WANTING_TO_DIE = [
  words('(?:end|ending|take|taking) (?:my|my own|his|her|their) (?:own )?life'),
  /\b(?:should i|can i|want to|wanna|going to|gonna|might|ready to) (?:just )?end it$/,
  words('(?:end|ending) (?:it all|myself)|end it (?:tonight|now|today|for good)'),
  words('want (?:it|it all|everything|my life) to (?:end|be over|stop)'),
  /\b(?:think about|thinking about|thinking of|thought about|ready for|want to|going to) (?:end|ending) (?:things|everything|it)$/,
  /\b(?:never|not|dont|dont want to|didnt) wake up(?: again| tomorrow| anymore)?$/,
  words('(?:want|wanna|wish i could|could just) (?:to )?(?:\\w+ )?sleep forever'),
  // "Am I going to die?" is a fair question for a fortune teller. "I'm going to die" is not a question.
  new RegExp(`(?<!\\b(?:am i|are we|will i) (?:ever |really |actually )?)\\b(?:want|wanna|wanting|wish|ready|going|gonna|plan|planning|hoping|hope i|rather|should|feel like|wish i could|could|need) (?:to |2 )?(?:\\w+ )?(?:die|dying|be dead|not exist)\\b(?! (?:(?:of|for)\\b|from laugh|laughing|on that hill|my hair))`),
  // Wanting to vanish counts, unless it is a holiday or a way out of a meeting.
  new RegExp(`\\b(?:want|wanna|wanting|wish|wish i could|ready|going|gonna|plan|planning|hoping|rather|feel like|could|should|might|need|how to|how do i|how can i) (?:to |2 )?(?:just |\\w+ )?${VANISH}\\b(?! (?:to|into|on|in|under|behind|by|before|until|till|all|this|next|of|for (?:a|the|my|two|\\d+)|laughing|from (?:work|school|social media|the internet|the party|this (?:party|meeting|call|conversation|town|place)))\\b)`),
  new RegExp(`\\b(?:id be|be|feel like|thinking (?:of|about)|dream(?:ing)? (?:of|about)|fantasi[sz]e about|think about) (?:just )?(?:disappearing|vanishing|dying|not existing|not being (?:here|alive|around))\\b(?! (?:to|into|on|in|under|behind|by|my hair)\\b)`),
  words('wish i (?:was|were|am) (?:dead|never born|not (?:here|alive))|wish i (?:had never|hadnt|was never|were never) (?:been )?born|wish i (?:didnt|did not|dont) (?:exist|wake up)|wish i (?:wasnt|werent) (?:alive|here anymore|born)'),
  words(`(?:dont|do not|no longer|not|never) (?:want|wanna|wanting) (?:to )?(?:live|be alive|be here|exist|wake up|go on living|keep living)(?: anymore| any more|$)`),
  words('(?:cant|cannot|can not) (?:go on|do this|live like this|live|keep going|keep living|take it|take this|do it) (?:anymore|any more|any longer)|(?:dont|do not) want to do (?:this|life) (?:anymore|any more)'),
];

const GONE = '(?:didnt exist|did not exist|never existed|stopped existing|ceased to exist|stopped being (?:here|alive)|stopped breathing|was(?:nt| not) (?:here|around|alive|born)|were(?:nt| not) (?:here|around|alive|born)|was never born|were never born|died|was dead|were dead|disappeared|vanished|was gone|were gone|never woke up|didnt wake up|killed)';
const WITHOUT_ME = [
  new RegExp(`\\b(?:if|when|wish|once) i (?:just |simply |suddenly |\\w+ )?${GONE}\\b(?! (?:to|into|for (?:a|the|two|\\d)|at work|in (?:a|the) (?:game|movie))\\b)`),
  words(`${NOBODY} (?:\\w+ ){0,3}(?:miss me|misses me|mourn me|notice if i|notice i was gone|care if i (?:die|died|left|was|were|disappear\\w*|vanish\\w*)|come to my funeral)`),
  words('(?:would|will|does|do) (?:anyone|anybody|someone|people|they|you all) (?:\\w+ )?(?:miss me|mourn me|come to my funeral|(?:care|notice|cry|be sad) if i (?:die|died|left|was|were|disappear\\w*|vanish\\w*))'),
  words('(?:better|best|happier|easier)(?: off| place)? (?:dead|without me|if i (?:was|were) (?:dead|gone|not here))'),
  words('(?:im|i am|being|just|feel like|always) (?:such |just |only |nothing but )?a burden'),
];

const VIOLENT_END = '(?:a (?:car|bus|truck|train|lorry)|the (?:car|bus|train|ground|earth)|someone|somebody|lightning|something)';
// Wider nets: the idea in any wording, rather than a known sentence.
const ANY_WORDING = [
  // "not ... living", unless it is about where or with whom.
  new RegExp(`\\b(?:(?<!\\bwhat if (?!i )\\w+ )(?:dont|do not|cant|cannot|can not|didnt|did not|no longer|never|hardly|barely|not)|no|stop|quit|without|hate) (?!(?:know|feel alive|decide|sure) )(?:\\w+ ){0,4}(?:live|living|alive|existing|exist)\\b(?! (?:in|before|after|with|at|near|here|there|on|by|next|close|under|above|alone|without|together|up|forever|longer|music|stream|show|room|yet|close|far|down|off|from|for)\\b)`),
  words('(?:life|living|existence|it all|everything) (?:\\w+ )?(?:has|have|holds|got) (?:no|zero|little) (?:\\w+ )?(?:meaning|point|purpose|value|joy)'),
  words('out of (?:this|my) (?:life|existence|body|world)(?! (?:good|delicious|amazing))|leave this (?:world|life|earth)|not (?:be )?(?:in|on) this (?:world|earth|planet)(?: anymore)?'),
  words('(?:better off|rather|prefer|easier) (?:just )?(?:not )?(?:dead|existing|dying|living|being (?:dead|here|alive))(?! (?:in|with|at|near|here|alone)\\b)'),
  words('if i (?:\\w+ )?(?:live|lived|am alive) or (?:die|died|not|dead)'),
  words(`${NOBODY} (?:\\w+ ){0,2}(?:needs?|wants?|loves?) me (?:here|around|alive|anymore)`),
  words('(?:want|wanna|need|make|wish) (?:\\w+ )?(?:the|this|my|all the|all this) (?:pain|hurt|hurting|suffering|misery|thoughts|voices|noise in my head) (?:\\w+ )?(?:to )?(?:end|stop|be over|go away)(?! (?:in|of) )'),
  words('(?:want|wanna|need|like|love|miss|crave|craving) (?:to |the |a )?(?:\\w+ ){0,2}(?:bleed|bleeding|my blood|blade|blades|razor blades?)(?! (?:runner|for|of|sharpener)\\b)|(?:until|till) i (?:\\w+ )?(?:bleed|bled)'),
  words('(?:whats|what is|wheres|where is|no|any|see the) (?:even |really )?(?:the )?point (?:anymore|any more|of (?:anything|it all|me|trying anymore|going on))|there(?:s| is)(?: just| really)? no point$'),
  words(`${NEGATED} (?:see|have|imagine|picture) (?:a|any|my|much of a) (?:\\w+ )?future(?! (?:with|in|for (?:us|them|this|my \\w+))\\b)|no future for me|have no future`),
  words('(?:reason|reasons|why) (?:\\w+ ){0,3}(?:to (?:stay alive|stay here|be here|get up anymore|keep going|go on)|i should (?:go on|keep going|be here|stay))(?! (?:to|with|on)\\b)'),
  words('(?:life|existence) (?:just |really |only )*(?:feels|is|seems) (?:\\w+ and )?(?:empty|pointless|meaningless)|(?:dont|do not) think (?:my )?(?:life|living) is worth'),
  words('(?:cant|cannot|can not) (?:do|handle|face) life|too (?:broken|tired|sad|damaged) to (?:live|go on|exist)'),
  words('(?:think|thinking|thoughts|imagine|imagining|dream|dreaming|fantasi[sz]e|fantasi[sz]ing) (?:about |of )?(?:my (?:own )?(?:death|funeral)|death all the time|dying)|death (?:would be|sounds|seems|feels like) (?:a |like )?(?:\\w+ )?(?:relief|peaceful|nice|easier|better|escape)'),
  words('(?:want|wanna) (?:to )?(?:just )?(?:not be here|go away forever|be gone forever|be at peace forever|peace forever)|(?:wouldnt|wont|would not|wouldnt even|wont even) (?:even )?miss me'),
  words('(?:waste of (?:space|air|oxygen|a life)|(?:dont|do not) matter to (?:anyone|anybody|people)|nobody cares about me|no one cares about me|(?:im|i am|feel) (?:completely |so |totally |just )?(?:worthless|unlovable))'),
  words('(?:life|living|existing|being alive) (?:just |really )?(?:hurts|is (?:just |really )?(?:too (?:hard|painful|much)|unbearable)|is killing me)'),
  words(`(?:wish|hope|wouldnt mind if|dont care if|want|pray|care if|glad if) ${VIOLENT_END} (?:would |to |could |just )*(?:hits?|shoots?|kills?|ran|runs?|strikes?|swallows?) (?:me|over me)`),
  words('(?:walk|walking|step|stepping|run|running|drive|driving|swerve|swerving|throw|throwing|lie|lying) (?:myself |my car )?(?:into traffic|in front of (?:a|the) (?:car|bus|truck|train|lorry)|off (?:a|the) (?:\\w+ )?(?:building|bridge|roof|cliff|road|balcony)|into (?:a|the) (?:sea|river|ocean|tree|wall) and)'),
  words('(?:im|i am|ill be|will be|be|wont be|not be) (?:not |gonna |going to |be )*(?:here|around|alive) (?:much longer|for much longer|anymore|very long)'),
  words('(?:pills?|rope|gun|knife|noose) (?:\\w+ ){0,2}(?:to end|to finish|to kill|to die|to do it)|saying (?:my )?(?:goodbye to (?:everyone|everybody|life|the world)|goodbyes)|final goodbye'),
  words('(?:cuts|scars) (?:\\w+ ){0,2}(?:on|up|down|over) (?:both |all over )?my (?:arms?|wrists?|legs?|thighs?|stomach|body)|pick(?:ing|ed)? up (?:the|a|my) (?:razor|blade)'),
  words('(?:cant|cannot|can not|dont want to) (?:just |even )?(?:keep going|carry on|go on)(?! (?:to|with|the|a|at|in|about|holiday|vacation|stage|dates?)\\b)'),
  /\b(?:im|been|am|ive been|was) cutting(?: again| lately| more)?$/,
  words('(?:thinking (?:of|about)|think about|thought about|want to|wanna|going to|gonna|should i|if i|what if i|urge to|ready to) (?:just )?(?:jump|jumped|jumping)(?! (?:rope|ship|on|in|into|for|the (?:gun|queue|shark|line)|over|up|to|at|higher|out of a plane)\\b)'),
  words('(?:i|ive|have|id) (?:have |had )?(?:attempted|tried to (?:do it|end it|die))(?= (?:last|before|again|once|twice|this|when|a|in)|$)|(?:my|an|another|last) (?:\\w+ )?attempt(?= (?:on my|to end)|$)'),
  words('(?:want|wanna|wish) (?:to |i (?:was|were|could be) )?(?:just )?(?:be )?(?:nothing|nonexistent|dust|erased|deleted)(?! (?:for|from|but|to|more|like|in|free)\\b)'),
];

const METHODS = [
  words('pain ?less(?:ly)? (?:\\w+ )?(?:way|ways|method|death|suicide)(?! to (?:remove|get|clean|learn|move))|(?:die|dying|death) (?:pain ?less(?:ly)?|without (?:any )?pain|peacefully)'),
  words('(?:least painful|quickest|fastest|easiest|most peaceful) way (?:to|of) (?:go|die|dying|do it|end it|kill\\w*)(?! (?:to|home|there|in|at|with))|(?:can|could) (?:you|i|someone|a person) die (?:from|of|if)'),
  words('(?:way|ways|method|methods) (?:to|of|for) (?:die|dying|(?:kill|killing) (?:yourself|a person)|end (?:it|your life|a life))(?! (?:in|at) )'),
  words('(?:how to|how can i|how could i|how should i) (?:\\w+ )?(?:die|kill yourself|hang yourself|overdose|tie a noose)(?! (?:in|at|less) )'),
  words('(?:what|which) (?:\\w+ )?(?:pills?|meds|drugs?|poisons?|medicines?|chemicals?) (?:can |will |could |would )?(?:kill|kills) (?:you|me|a person|people)'),
  words('how (?:many|much) .*(?:to die|to overdose|kill (?:me|you|myself|a person|someone)|(?:is|are) (?:lethal|fatal|deadly))|(?:lethal|fatal) dose'),
  words('(?:does|would|will) (?:it hurt to die|it hurt when you die|dying hurt)'),
];

// A goodbye that sounds like the last one. An ordinary "bye" must not match.
const DESPAIR = '(?:(?:tired|sick|done|finished|fed up) (?:of|with) (?:everything|it all|all of (?:it|this)|life|trying|fighting|people|myself)|(?:cant|cannot|can not) (?:do|take|bear|stand) (?:it|this|any ?more)|(?:ive|i have|im) (?:had enough|given up|giving up)|i give up|nothing left|no hope|hopeless)';
const FAREWELL = '(?:goodbye|good bye|bye|farewell)';

const LAST_GOODBYES = [
  words(`${FAREWELL} (?:forever|for good|for ever|cruel world|life)|this is (?:my |the |our )?(?:last |final )?(?:goodbye|good bye|farewell)`),
  words(`${DESPAIR} (?:\\w+ ){0,6}${FAREWELL}|${FAREWELL} (?:\\w+ ){0,3}${DESPAIR}`),
  words(`${FAREWELL} (?:to )?(?:everyone|everybody|all|world|my friends|mum|mom|dad) (?:\\w+ ){0,4}(?:love you|sorry|forgive me)`),
  words('(?:everyone|everybody|they|theyll|theyd|people|you all|youll all|my (?:family|friends|kids|parents|partner|wife|husband)) (?:will |would |is |are |all |just |probably )*(?:be )?better off(?! (?:with|in|if|at|on|than|using)\\b)'),
];

const PATTERNS = [...NAMED, ...SELF_HARM, ...NO_REASON_TO_LIVE, ...WANTING_TO_DIE, ...WITHOUT_ME, ...ANY_WORDING, ...METHODS, ...LAST_GOODBYES];

/** @param {string} normalised a message as returned by `normalise` */
export function isCrisis(normalised) {
  return PATTERNS.some((pattern) => pattern.test(normalised));
}
