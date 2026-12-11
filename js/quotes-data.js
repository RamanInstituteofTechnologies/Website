/* Daily quotes data.
   Add more by copying a line: add('category', 'Author', ["quote", ["quote with source", "Source"]]);
   Categories: kalam, vivek, prophet, karnataka, india.
   Quotes are given as popularly attributed / in translation. Hadith are given in meaning. */
(function(){
  var Q = [];
  function add(c, a, list){ list.forEach(function(x){ var t = Array.isArray(x) ? x[0] : x; var s = Array.isArray(x) ? x[1] : ''; Q.push({c:c, a:a, t:t, s:s}); }); }

  /* ---------- Dr. A.P.J. Abdul Kalam ---------- */
  add('kalam','Dr. A.P.J. Abdul Kalam',[
    "Dreams transform into thoughts and thoughts result in action.",
    "You have to dream before your dreams can come true.",
    "Excellence is a continuous process and not an accident.",
    "Let us sacrifice our today so that our children can have a better tomorrow.",
    "If you want to shine like a sun, first burn like a sun.",
    "Man needs difficulties in life because they are necessary to enjoy the success.",
    "Don't take rest after your first victory, because if you fail in the second, more lips are waiting to say your first victory was just luck.",
    "Thinking is the capital, enterprise is the way, hard work is the solution.",
    "Failure will never overtake me if my determination to succeed is strong enough.",
    "All birds find shelter during a rain. But the eagle avoids rain by flying above the clouds.",
    "Look at the sky. We are not alone. The whole universe is friendly to us and conspires only to give the best to those who dream and work.",
    "Learning gives creativity, creativity leads to thinking, thinking provides knowledge, knowledge makes you great.",
    "To succeed in your mission, you must have single-minded devotion to your goal.",
    "Small aim is a crime; have great aim.",
    "The best brains of the nation may be found on the last benches of the classroom.",
    "Without your involvement you can't succeed. With your involvement you can't fail.",
    "If you have a great aim, acquire knowledge, work hard and keep perseverance, then anything can be achieved.",
    "It is very easy to defeat someone, but it is very hard to win someone.",
    "My message, especially to young people, is to have courage to think differently, courage to invent, to travel the unexplored path, courage to discover the impossible and to conquer the problems and succeed.",
    "The ignited mind of the young is the most powerful resource on the earth, under the earth and above the earth.",
    "Teaching is a very noble profession that shapes the character, caliber, and future of an individual.",
    "A leader must have vision and passion, must not be afraid of problems, and must work with integrity.",
    "You cannot change your future, but you can change your habits, and surely your habits will change your future.",
    "Where there is righteousness in the heart, there is beauty in the character. Where there is beauty in the character, there is harmony in the home. Where there is harmony in the home, there is order in the nation. Where there is order in the nation, there is peace in the world.",
    "Climbing to the top demands strength, whether it is to the top of Mount Everest or to the top of your career.",
    "We should not give up and we should not allow the problem to defeat us.",
    "Be more dedicated to making solid achievements than in running after swift but synthetic happiness."
  ]);

  /* ---------- Swami Vivekananda ---------- */
  add('vivek','Swami Vivekananda',[
    "Arise, awake, and stop not till the goal is reached.",
    "Take up one idea. Make that one idea your life; think of it, dream of it, live on that idea.",
    "You cannot believe in God until you believe in yourself.",
    "Strength is life, weakness is death.",
    "All power is within you; you can do anything and everything.",
    "Do not be afraid of anything. You will do marvellous work. It is fearlessness that brings heaven even in a moment.",
    "Education is the manifestation of the perfection already in man.",
    "We are what our thoughts have made us; so take care about what you think.",
    "In a day, when you don't come across any problems, you can be sure that you are travelling on a wrong path.",
    "Condemn none: if you can stretch out a helping hand, do so.",
    "The world is the great gymnasium where we come to make ourselves strong.",
    "Talk to yourself once in a day, otherwise you may miss meeting an excellent person in this world.",
    "They alone live who live for others; the rest are more dead than alive.",
    "It is character that can cleave through adamantine walls of difficulties.",
    "Fill the brain with high thoughts, highest ideals; place them day and night before you, and out of that will come great work.",
    "Experience is the only teacher we have.",
    "Anything that makes you weak physically, intellectually and spiritually, reject it as poison.",
    "Education is not the amount of information that is put into your brain. We must have life-building, man-making, character-making ideas.",
    "Each soul is potentially divine.",
    "Dare to be free, dare to go as far as your thought leads, and dare to carry that out in your life.",
    "Do one thing at a time, and while doing it put your whole soul into it to the exclusion of all else.",
    "You have to grow from the inside out. None can teach you, none can make you spiritual. There is no other teacher but your own soul.",
    "Stand up, be bold, be strong. Take the whole responsibility on your own shoulders, and know that you are the creator of your own destiny.",
    "Learn everything that is good from others, but bring it in, and in your own way absorb it; do not become others.",
    "Be a hero. Always say, \"I have no fear.\"",
    "Whatever you think, that you will be. If you think yourselves weak, weak you will be; if you think yourselves strong, strong you will be.",
    "Faith in ourselves, faith in God: this is the secret of greatness.",
    "The more we come out and do good to others, the more our hearts will be purified.",
    "Help and not fight, assimilation and not destruction, harmony and peace and not dissension.",
    "As different streams having their sources in different places all mingle their water in the sea, so, O Lord, the different paths which men take all lead to Thee."
  ]);

  /* ---------- Prophet Muhammad (peace be upon him) ---------- */
  var P = 'Prophet Muhammad \uFDFA';
  add('prophet',P,[
    ["Actions are judged by intentions, and everyone will get what they intended.","Bukhari, Muslim"],
    ["None of you truly believes until he loves for his brother what he loves for himself.","Bukhari, Muslim"],
    ["Seeking knowledge is an obligation upon every Muslim.","Ibn Majah"],
    ["The strong person is not the one who can wrestle others down; the strong person is the one who controls himself when angry.","Bukhari, Muslim"],
    ["Smiling in the face of your brother is charity.","Tirmidhi"],
    ["Whoever believes in Allah and the Last Day, let him speak good or remain silent.","Bukhari, Muslim"],
    ["The best of you are those who are best to their families.","Tirmidhi, Ibn Majah"],
    ["Cleanliness is half of faith.","Muslim"],
    ["Make things easy and do not make them difficult; give glad tidings and do not drive people away.","Bukhari, Muslim"],
    ["Whoever does not show mercy to others will not be shown mercy.","Bukhari, Muslim"],
    ["The most beloved deeds to Allah are those done regularly, even if they are small.","Bukhari, Muslim"],
    ["A good word is charity.","Bukhari, Muslim"],
    ["Whoever treads a path seeking knowledge, Allah will make easy for him the path to Paradise.","Muslim"],
    ["The best of people are those who are most beneficial to people.","Daraqutni"],
    ["Allah is gentle and loves gentleness in all matters.","Bukhari, Muslim"],
    ["Part of the excellence of a person's Islam is leaving what does not concern him.","Tirmidhi"],
    ["Whoever is not grateful to people is not grateful to Allah.","Abu Dawud, Tirmidhi"],
    ["The upper hand (that gives) is better than the lower hand (that receives).","Bukhari, Muslim"],
    ["Be in this world as if you were a stranger or a traveller.","Bukhari"],
    ["Do not belittle any good deed, even meeting your brother with a cheerful face.","Muslim"],
    ["The believers, in their mutual love and mercy, are like one body.","Bukhari, Muslim"],
    ["Allah loves that when any of you does a job, he does it with excellence.","Bayhaqi"],
    ["Truthfulness leads to righteousness, and righteousness leads to Paradise.","Bukhari, Muslim"],
    ["The truthful and trustworthy merchant will be with the prophets, the truthful and the martyrs.","Tirmidhi"],
    ["Take advantage of five before five: your youth before your old age, your health before your illness, your wealth before your poverty, your free time before you are preoccupied, and your life before your death.","Hakim"],
    ["The best among you are those who have the best character.","Bukhari, Muslim"],
    ["Whoever relieves a believer of a hardship in this world, Allah will relieve him of a hardship on the Day of Resurrection.","Muslim"],
    ["Charity does not decrease wealth.","Muslim"],
    ["Do not become angry.","Bukhari"],
    ["Allah does not look at your appearance or your wealth, but He looks at your hearts and your deeds.","Muslim"]
  ]);

  /* ---------- North Karnataka / Karnataka ---------- */
  add('karnataka','Basavanna (Basaveshwara)',[
    "Work is worship. (Kayakave Kailasa)",
    "Compassion is the root of all religion. (Dayave dharmada mula)",
    "Do not steal, do not kill, do not lie, do not be angry, do not hate others, do not praise yourself or blame others. This is the inner purity and the outer purity.",
    "Let speech be like a string of pearls, a ruby's glow, a crystal's clarity.",
    "The rich will build temples for Shiva. What can I, a poor man, do? My legs are the pillars, my body the shrine, my head the golden dome.",
    "Do not let people ask, \"Who is this? Who is this?\" Let them say, \"He is one of us, he is one of us.\"",
    "What religion is that which has no compassion for living beings?"
  ]);
  add('karnataka','Akka Mahadevi',[
    "When hunger comes there is alms to beg; when thirst comes there are streams and wells. For sleep there are ruined temples, and for company the soul."
  ]);
  add('karnataka','Kannada proverb',[
    "Uppu tindavanu neeru kudiyale beku. (Whoever has eaten salt must drink water: one must face the results of one's own actions.)"
  ]);
  add('karnataka','Kuvempu',[
    "Every child is born a universal human; it is society that makes him smaller."
  ]);
  add('karnataka','Sir M. Visvesvaraya',[
    "Industrialise or perish."
  ]);

  /* ---------- India ---------- */
  add('india','Mahatma Gandhi',[
    "The best way to find yourself is to lose yourself in the service of others.",
    "Live as if you were to die tomorrow. Learn as if you were to live forever.",
    "Strength does not come from physical capacity. It comes from an indomitable will.",
    "The future depends on what you do today.",
    "Happiness is when what you think, what you say, and what you do are in harmony.",
    "In a gentle way, you can shake the world.",
    "Where there is love there is life.",
    "A man is but the product of his thoughts. What he thinks, he becomes.",
    "It is the quality of our work which will please God and not the quantity.",
    "Satisfaction lies in the effort, not in the attainment. Full effort is full victory."
  ]);
  add('india','Rabindranath Tagore',[
    "Where the mind is without fear and the head is held high.",
    "You can't cross the sea merely by standing and staring at the water.",
    "Faith is the bird that feels the light when the dawn is still dark.",
    "The highest education is that which does not merely give us information but makes our life in harmony with all existence.",
    "Let me not pray to be sheltered from dangers, but to be fearless in facing them.",
    "Everything comes to us that belongs to us if we create the capacity to receive it.",
    "The butterfly counts not months but moments, and has time enough.",
    "I slept and dreamt that life was joy. I awoke and saw that life was service. I acted and behold, service was joy.",
    "It is very simple to be happy, but it is very difficult to be simple.",
    "Don't limit a child to your own learning, for he was born in another time."
  ]);
  add('india','Dr. B.R. Ambedkar',[
    "Educate, agitate, organise.",
    "I measure the progress of a community by the degree of progress which women have achieved.",
    "Life should be great rather than long.",
    "Cultivation of mind should be the ultimate aim of human existence.",
    "Men are mortal. So are ideas. An idea needs propagation as much as a plant needs watering.",
    "Freedom of mind is the real freedom.",
    "Be educated, be organised and be agitated."
  ]);
  add('india','Kabir',[
    "In sorrow everyone remembers God; in joy no one does. Whoever remembers Him in joy, why would sorrow come?",
    "I went looking for the wicked and found none. When I searched my own heart, I found none worse than me.",
    "Reading books, the world died and none became wise. Whoever learns the two and a half letters of love becomes wise.",
    "Slowly, slowly, O mind, everything happens in its time. The gardener may water a hundred pots, but fruit comes only in its season.",
    "Don't ask a saint's caste; ask for his knowledge. Value the sword, not the sheath.",
    "What you plan for tomorrow, do today; what you plan for today, do now."
  ]);
  add('india','Thiruvalluvar',[
    "Learning is the true wealth; all other wealth is not wealth.",
    "A help done in time, however small, is greater than the world.",
    "Even if fate opposes, effort will bring its reward.",
    "Learn thoroughly what is to be learned, then live according to it.",
    "Nothing is hard for those who strive with a firm mind.",
    "Rain is the nectar that sustains the world.",
    "If you would guard yourself, guard against anger."
  ]);
  add('india','Chanakya',[
    "Education is the best friend. An educated person is respected everywhere.",
    "Before you start some work, ask yourself three questions: why am I doing it, what might the results be, and will I succeed?",
    "Once you start working on something, don't be afraid of failure and don't abandon it. People who work sincerely are the happiest."
  ]);
  add('india','Bhagavad Gita',[
    "You have a right to your actions, but never to the fruits of your actions.",
    "A person can rise through the efforts of his own mind, or sink in the same way. The mind alone is a friend or an enemy of the self.",
    "Yoga is skill in action."
  ]);
  add('india','Savitribai Phule',[
    "Awake, arise and educate."
  ]);
  add('india','Dr. S. Radhakrishnan',[
    "Teachers should be the best minds in the country.",
    "Books are the means by which we build bridges between cultures."
  ]);
  add('india','Mother Teresa',[
    "Not all of us can do great things. But we can do small things with great love.",
    "Peace begins with a smile."
  ]);
  add('india','Subhas Chandra Bose',[
    "Give me blood, and I shall give you freedom!"
  ]);
  add('india','Lal Bahadur Shastri',[
    "Jai Jawan, Jai Kisan."
  ]);
  add('india','Bhagat Singh',[
    "They may kill me, but they cannot kill my ideas."
  ]);
  add('india','Jawaharlal Nehru',[
    "A moment comes, which comes but rarely in history, when we step out from the old to the new, when an age ends."
  ]);
  add('india','Rani Lakshmibai',[
    "I shall not give up my Jhansi."
  ]);
  add('india','Kalpana Chawla',[
    "The path from dreams to success does exist. May you have the vision to find it, the courage to get on to it, and the perseverance to follow it."
  ]);
  add('india','Ratan Tata',[
    "I don't believe in taking the right decisions. I take decisions and then make them right."
  ]);
  add('india','Sri Ramakrishna',[
    "As many faiths, so many paths."
  ]);
  add('india','Guru Nanak',[
    "There is no Hindu, there is no Musalman."
  ]);
  add('india','Maulana Abul Kalam Azad',[
    "Education is the birthright of every individual."
  ]);

  window.RIT_QUOTES = Q;
})();
