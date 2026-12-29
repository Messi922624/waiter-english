/* ============================================================================
   Speaking Role-Play & Shadowing Challenge — Multi-turn Restaurant Shifts
   ============================================================================ */
window.WaiterData = window.WaiterData || {};

window.WaiterData.SPEAKING_SHIFTS = [
  {
    id: 'shift-cafe',
    title: '咖啡馆早高峰接单',
    enTitle: 'Morning Rush at the Café',
    icon: '☕',
    difficulty: 1,
    customer: { name: 'Sophie', avatar: '👩‍💼', gender: 'female' },
    description: '从问候、确认杯型与冰热，到询问堂食/打包和取餐提醒，4 轮地道对话连招。',
    turns: [
      {
        id: 'sc-1',
        customerEn: 'Hi! Good morning. Could I get a latte, please?',
        customerZh: '嗨！早上好。请问可以给我来一杯拿铁吗？',
        intentZh: '热情回应，并询问对方要什么杯型、热饮还是冰饮。',
        skeletonHint: 'Of course! What ____ would you like, and ____ or ____?',
        targetEn: 'Of course! What size would you like, and hot or iced?',
        accepted: [
          'Of course! What size would you like, and hot or iced?',
          'Sure! What size would you like, hot or iced?',
          'Certainly! Would you like that hot or iced, and what size?',
          'No problem! What size, and would you like it hot or iced?'
        ],
        keywords: ['size', 'hot', 'iced'],
        tip: '老外点咖啡没说杯型和冰热时，最自然的追问就是 "What size, and hot or iced?"，简洁又礼貌。',
        choices: [
          { en: 'Of course! What size would you like, and hot or iced?', correct: true },
          { en: 'You want big cup or small cup? Cold coffee?', correct: false, reason: '直译感重，不够地道自然。' },
          { en: 'Wait a minute, tell me the temperature first.', correct: false, reason: '语气偏生硬命令，服务场景应更温和。' }
        ]
      },
      {
        id: 'sc-2',
        customerEn: 'A medium iced latte, please. Can I swap regular milk for oat milk?',
        customerZh: '中杯冰拿铁，谢谢。可以把普通牛奶换成燕麦奶吗？',
        intentZh: '答应没问题，并顺带问对方今天还需不需要其他吃的或喝的。',
        skeletonHint: 'Sure thing, ____ milk it is! Anything ____ for you today?',
        targetEn: 'Sure thing, oat milk it is! Anything else for you today?',
        accepted: [
          'Sure thing, oat milk it is! Anything else for you today?',
          'No problem, oat milk! Would you like anything else today?',
          'Of course, oat milk! Can I get you anything else?',
          'Sure, oat milk! Anything else?'
        ],
        keywords: ['oat', 'anything', 'else'],
        tip: '"Sure thing!" 比单纯的 "OK" 更热情；"Anything else for you today?" 是咖啡馆高频收尾追问。',
        choices: [
          { en: 'Sure thing, oat milk it is! Anything else for you today?', correct: true },
          { en: 'Yes, we have oat milk. Do you buy more things?', correct: false, reason: '"buy more things" 听起来像推销且不地道。' },
          { en: 'Okay, milk changed. Finish?', correct: false, reason: '过于简略生硬。' }
        ]
      },
      {
        id: 'sc-3',
        customerEn: 'Actually, yes, one blueberry muffin as well.',
        customerZh: '对了，再来一个蓝莓马芬吧。',
        intentZh: '询问对方蓝莓马芬需不需要加热，以及这一单是堂食还是打包。',
        skeletonHint: 'Would you like that ____ up? And is this for ____ or to ____?',
        targetEn: 'Would you like that warmed up? And is this for here or to go?',
        accepted: [
          'Would you like that warmed up? And is this for here or to go?',
          'Do you want the muffin warmed up? For here or to go?',
          'Would you like it heated up? For here or to go?',
          'Should I warm that up for you? For here or to go?'
        ],
        keywords: ['warmed', 'here', 'go'],
        tip: '点烘焙类必问 "Would you like that warmed up?"，紧接 "For here or to go?" 一气呵成。',
        choices: [
          { en: 'Would you like that warmed up? And is this for here or to go?', correct: true },
          { en: 'Do you eat hot muffin? Eat inside or go outside?', correct: false, reason: '中式直译，"for here or to go" 才是地道表达。' },
          { en: 'I will heat it now. Take away, right?', correct: false, reason: '没征求顾客同意就替顾客决定了。' }
        ]
      },
      {
        id: 'sc-4',
        customerEn: 'Warmed up, please, and to go. Here is my card.',
        customerZh: '帮我加热，打包带走。给你刷卡。',
        intentZh: '道谢，告诉对方餐品很快就好，请到旁边取餐台稍等，祝对方一天愉快。',
        skeletonHint: 'Thank you! Your order will be ____ at the ____. Have a great ____!',
        targetEn: 'Thank you! Your order will be right out at the counter. Have a great day!',
        accepted: [
          'Thank you! Your order will be right out at the counter. Have a great day!',
          'Thanks! Your order will be ready at the counter in a moment. Have a great day!',
          'Thank you so much! We will call your name at the counter. Have a nice day!',
          'Thanks! Your order will be ready soon. Have a great day!'
        ],
        keywords: ['thank', 'order', 'day'],
        tip: '"right out" 表示“马上就好/立刻出餐”，是餐饮服务员超高频短语！',
        choices: [
          { en: 'Thank you! Your order will be right out at the counter. Have a great day!', correct: true },
          { en: 'Card accepted. Stand over there and wait.', correct: false, reason: '像发号施令，缺乏服务温度。' },
          { en: 'Thanks, goodbye, see you tomorrow.', correct: false, reason: '还没告知在哪里取餐，且不要假定明天见。' }
        ]
      }
    ]
  },

  {
    id: 'shift-seating',
    title: '迎宾入座与预约接待',
    enTitle: 'Warm Welcome & Seating',
    icon: '🚪',
    difficulty: 1,
    customer: { name: 'Daniel', avatar: '🧑‍💼', gender: 'male' },
    description: '餐厅门口第一印象：礼貌问候、确认人数与预约、引导入座并送上菜单。',
    turns: [
      {
        id: 'ss-1',
        customerEn: 'Good evening! We would love to grab dinner here tonight.',
        customerZh: '晚上好！我们今晚想在这里吃晚饭。',
        intentZh: '欢迎光临，询问对方几位用餐，以及有没有提前预约。',
        skeletonHint: 'Welcome in! Table for how ____? Do you have a ____?',
        targetEn: 'Welcome in! Table for how many? Do you have a reservation?',
        accepted: [
          'Welcome in! Table for how many? Do you have a reservation?',
          'Good evening! How many people are in your party? Do you have a reservation?',
          'Welcome! How many are you tonight? Do you have a reservation?',
          'Good evening! Table for how many, and do you have a reservation?'
        ],
        keywords: ['many', 'reservation'],
        tip: '"Welcome in!" 比教科书里的 "Welcome to our restaurant" 更自然亲切；"How many in your party?" 也很地道。',
        choices: [
          { en: 'Welcome in! Table for how many? Do you have a reservation?', correct: true },
          { en: 'Hello! How many persons? Did you book a seat?', correct: false, reason: '习惯说 people / how many，餐厅预约多用 reservation。' },
          { en: 'Good evening. Tell me your name now.', correct: false, reason: '没问人数与是否预约就直接要名字，过于突兀。' }
        ]
      },
      {
        id: 'ss-2',
        customerEn: 'Just two of us, and no reservation. Is there a long wait?',
        customerZh: '就我们两个人，没有预约。要等很久吗？',
        intentZh: '告诉对方运气很好，现在刚好有空桌，请他们跟我这边走。',
        skeletonHint: 'You are in ____! We have a table ____ right now. Right this ____, please.',
        targetEn: 'You are in luck! We have a table available right now. Right this way, please.',
        accepted: [
          'You are in luck! We have a table available right now. Right this way, please.',
          'No wait at all! We have a table ready for you. Right this way, please.',
          'Good news, we have a table open right now. Follow me, please.',
          'No problem, we have a table available. Right this way, please.'
        ],
        keywords: ['table', 'way'],
        tip: '"Right this way, please."（这边请）是引导入座的黄金句型，比 "Follow me" 更显专业！',
        choices: [
          { en: 'You are in luck! We have a table available right now. Right this way, please.', correct: true },
          { en: 'No wait. Walk behind me to the table.', correct: false, reason: '"Walk behind me" 显得非常奇怪生硬。' },
          { en: 'We have empty desks. Go sit over there.', correct: false, reason: '餐桌用 table 不用 desk，且不应让客人自己走过去。' }
        ]
      },
      {
        id: 'ss-3',
        customerEn: 'Awesome, thanks! Oh, could we sit near the window if possible?',
        customerZh: '太棒了谢谢！对了，方便的话我们能坐靠窗吗？',
        intentZh: '愉快答应并递上菜单，询问要不要先来点喝的（比如气泡水或矿泉水）。',
        skeletonHint: 'Of course! Here are your ____. Can I start you off with something to ____?',
        targetEn: 'Of course! Here are your menus. Can I start you off with something to drink?',
        accepted: [
          'Of course! Here are your menus. Can I start you off with something to drink?',
          'Certainly! Here are the menus. Would you like something to drink first?',
          'Sure, right by the window! Here are your menus. Can I get you something to drink?',
          'No problem! Here are your menus. What can I get you to drink?'
        ],
        keywords: ['menus', 'drink'],
        tip: '"Can I start you off with something to drink?"（可以先为您上点喝的吗？）是西餐厅服务员最经典的开场句之一。',
        choices: [
          { en: 'Of course! Here are your menus. Can I start you off with something to drink?', correct: true },
          { en: 'Yes, window is ok. Look at this book and drink water.', correct: false, reason: '菜单是 menu 不是 book，且句式生硬。' },
          { en: 'Sure. Tell me what food you want right now.', correct: false, reason: '刚坐下还没看菜单，不宜直接催点主菜。' }
        ]
      }
    ]
  },

  {
    id: 'shift-steak',
    title: '西餐点单与过敏沟通',
    enTitle: 'Steak Doneness & Allergies',
    icon: '🥩',
    difficulty: 2,
    customer: { name: 'Rachel', avatar: '👩‍🦱', gender: 'female' },
    description: '进阶点餐对戏：推荐招牌菜、确认牛排熟度、核实食物过敏并复述确认。',
    turns: [
      {
        id: 'st-1',
        customerEn: 'Everything sounds delicious! What do you recommend here?',
        customerZh: '每道菜听起来都好美味！你们这儿有什么推荐吗？',
        intentZh: '向对方推荐招牌肉眼牛排或烤三文鱼，说明这两道非常受欢迎。',
        skeletonHint: 'Our ribeye ____ and grilled ____ are both very ____.',
        targetEn: 'Our ribeye steak and grilled salmon are both very popular.',
        accepted: [
          'Our ribeye steak and grilled salmon are both very popular.',
          'I highly recommend our ribeye steak or the grilled salmon.',
          'Our house favorite is the ribeye steak, and the grilled salmon is amazing too.',
          'The ribeye steak and grilled salmon are our best sellers.'
        ],
        keywords: ['steak', 'salmon'],
        tip: '推荐菜品时用 "very popular" / "a house favorite" / "I highly recommend..." 都非常地道。',
        choices: [
          { en: 'Our ribeye steak and grilled salmon are both very popular.', correct: true },
          { en: 'You should buy the most expensive steak.', correct: false, reason: '直接推最贵的会让客人反感。' },
          { en: 'All food is good, you choose yourself.', correct: false, reason: '敷衍应对，没有提供有效建议。' }
        ]
      },
      {
        id: 'st-2',
        customerEn: 'Oh, the ribeye steak sounds great! I will go with that.',
        customerZh: '哦，肉眼牛排听起来太赞了！我就点这个。',
        intentZh: '询问对方的牛排想要几分熟。',
        skeletonHint: 'Great choice! How would you like your ____ ____?',
        targetEn: 'Great choice! How would you like your steak cooked?',
        accepted: [
          'Great choice! How would you like your steak cooked?',
          'Excellent choice! How would you like that cooked?',
          'How would you like your steak done?',
          'Sure! How would you like your ribeye cooked?'
        ],
        keywords: ['how', 'like', 'cooked'],
        tip: '问牛排熟度永远用 "How would you like your steak cooked/done?"，千万别直译成 "How many points cooked"！',
        choices: [
          { en: 'Great choice! How would you like your steak cooked?', correct: true },
          { en: 'Good! How many percent cooked do you want your meat?', correct: false, reason: '典型中式英语，英语里不用“几分/百分之多少”。' },
          { en: 'Okay, do you eat raw beef or hard beef?', correct: false, reason: '表述不专业，甚至影响食欲。' }
        ]
      },
      {
        id: 'st-3',
        customerEn: 'Medium rare, please. Also, I am allergic to peanuts—just wanted to let you know.',
        customerZh: '三分熟，谢谢。还有，我对花生过敏——特意跟你说一声。',
        intentZh: '感谢对方提前告知，保证一定会第一时间备注并告知后厨厨师。',
        skeletonHint: 'Thank you for letting me ____. I will make sure to tell the ____ right away.',
        targetEn: 'Thank you for letting me know. I will make sure to tell the chef right away.',
        accepted: [
          'Thank you for letting me know. I will make sure to tell the chef right away.',
          'Thanks for telling me! I will note that down and let the kitchen know.',
          'Of course, thank you for letting us know. I will inform the chef immediately.',
          'Got it, I will definitely let the kitchen know about your peanut allergy.'
        ],
        keywords: ['know', 'chef'],
        tip: '涉及食物过敏（allergy）时，先说 "Thank you for letting me know" 并承诺 "let the chef/kitchen know"，给足安全感！',
        choices: [
          { en: 'Thank you for letting me know. I will make sure to tell the chef right away.', correct: true },
          { en: 'Probably there are no peanuts inside, do not worry.', correct: false, reason: '过敏绝不能说“大概没有”，必须明确通知后厨核实。' },
          { en: 'Okay, then do not eat the peanuts if you see them.', correct: false, reason: '极其不专业且危险！' }
        ]
      },
      {
        id: 'st-4',
        customerEn: 'Really appreciate that! Could I also get a glass of sparkling water?',
        customerZh: '真的非常感谢！能顺便给我来一杯气泡水吗？',
        intentZh: '答应马上送来，并确认是否需要加柠檬或冰块。',
        skeletonHint: 'Absolutely! Would you like ____ or ____ with that?',
        targetEn: 'Absolutely! Would you like ice or lemon with that?',
        accepted: [
          'Absolutely! Would you like ice or lemon with that?',
          'Of course! Would you like lemon or ice with your water?',
          'Right away! Would you like ice and lemon in that?',
          'Sure thing! Ice or lemon with your sparkling water?'
        ],
        keywords: ['ice', 'lemon'],
        tip: '"Absolutely!" 听起来比 "Yes" 更有星级餐厅服务感。',
        choices: [
          { en: 'Absolutely! Would you like ice or lemon with that?', correct: true },
          { en: 'Yes, I bring cold bubble water.', correct: false, reason: '气泡水是 sparkling water，不是 bubble water。' },
          { en: 'Okay, wait here.', correct: false, reason: '太简短生硬，漏掉贴心确认细节。' }
        ]
      }
    ]
  },

  {
    id: 'shift-complaint',
    title: '突发客诉与情绪安抚',
    enTitle: 'Handling Complaints Like a Pro',
    icon: '🛠️',
    difficulty: 3,
    customer: { name: 'Marcus', avatar: '😠', gender: 'male' },
    description: '高压实战训练：面对上错菜、餐品变凉与等太久，如何礼貌致歉并优雅化解危机。',
    turns: [
      {
        id: 'sp-1',
        customerEn: 'Excuse me? I ordered my steak medium rare, but this is completely well done.',
        customerZh: '不好意思？我点的牛排是三分熟，但这份完全是全熟的。',
        intentZh: '真诚致歉，立刻提出为对方免费重做一份新的三分熟牛排。',
        skeletonHint: 'I am so ____ about that! Let me get a ____ one cooked medium ____ right away.',
        targetEn: 'I am so sorry about that! Let me get a fresh one cooked medium rare right away.',
        accepted: [
          'I am so sorry about that! Let me get a fresh one cooked medium rare right away.',
          'I apologize for the mistake! Let me bring you a new medium rare steak right away.',
          'So sorry about that! I will have the kitchen remake it medium rare immediately.',
          'My apologies! Let me replace that with a medium rare steak right away.'
        ],
        keywords: ['sorry', 'medium', 'rare'],
        tip: '处理上错菜的黄金结构：诚恳致歉 (I am so sorry about that) + 立刻行动方案 (Let me get a fresh one right away)。',
        choices: [
          { en: 'I am so sorry about that! Let me get a fresh one cooked medium rare right away.', correct: true },
          { en: 'Well done is also tasty, maybe you can just eat it.', correct: false, reason: '推卸责任，会立刻激怒顾客。' },
          { en: 'That is the chef mistake, not mine.', correct: false, reason: '服务团队是一体的，绝不甩锅给后厨。' }
        ]
      },
      {
        id: 'sp-2',
        customerEn: 'How long is that going to take? We have a movie in forty minutes.',
        customerZh: '那还要等多久啊？我们四十分钟后还有场电影。',
        intentZh: '安抚对方，说明会请后厨加急优先制作，大约只需八分钟就好。',
        skeletonHint: 'I will put a ____ on it with the kitchen. It should only take about ____ minutes.',
        targetEn: 'I will put a rush on it with the kitchen. It should only take about eight minutes.',
        accepted: [
          'I will put a rush on it with the kitchen. It should only take about eight minutes.',
          'I will ask the chef to make it a priority. It will only be about eight minutes.',
          'We will rush that order for you. It should be out in about eight minutes.',
          'I will make sure the kitchen rushes it, about eight minutes.'
        ],
        keywords: ['rush', 'minutes'],
        tip: '"put a rush on it"（给后厨加急/催单）是欧美餐厅内部和对外超地道的地道表达！',
        choices: [
          { en: 'I will put a rush on it with the kitchen. It should only take about eight minutes.', correct: true },
          { en: 'I do not know, maybe very long because we are busy.', correct: false, reason: '给不出明确预期会加剧顾客焦虑。' },
          { en: 'Then you should go to the movie early.', correct: false, reason: '听起来像赶客人走。' }
        ]
      },
      {
        id: 'sp-3',
        customerEn: 'Alright, thank you for handling it so quickly.',
        customerZh: '好吧，谢谢你这么快处理。',
        intentZh: '再次感谢对方的耐心，并主动提出今晚的饮品由餐厅免费招待（on the house）。',
        skeletonHint: 'Thank you for your ____. Your drinks are on the ____ tonight.',
        targetEn: 'Thank you for your patience. Your drinks are on the house tonight.',
        accepted: [
          'Thank you for your patience. Your drinks are on the house tonight.',
          'Thanks so much for understanding! Tonight your drinks are on the house.',
          'I really appreciate your patience. Let us take care of your drinks tonight.',
          'Thank you for being so patient. Your drinks are complimentary tonight.'
        ],
        keywords: ['patience', 'house'],
        tip: '"on the house" = 餐厅免费请客！客诉化解后再顺手送上一份心意，往往能反败为胜拿高小费。',
        choices: [
          { en: 'Thank you for your patience. Your drinks are on the house tonight.', correct: true },
          { en: 'You are welcome, remember to pay full money later.', correct: false, reason: '非常破坏气氛且不礼貌。' },
          { en: 'No problem, do not be angry.', correct: false, reason: '对顾客说 "do not be angry" 反而容易惹火对方。' }
        ]
      }
    ]
  },

  {
    id: 'shift-checkout',
    title: '结账分单与礼貌道别',
    enTitle: 'Check Please & Farewell',
    icon: '💳',
    difficulty: 2,
    customer: { name: 'Emily', avatar: '👩‍🦰', gender: 'female' },
    description: '收尾环节：打包剩菜、确认合付还是分账、引导刷卡与温暖送别。',
    turns: [
      {
        id: 'ck-1',
        customerEn: 'Everything was wonderful! Could we get the check, please? And maybe a box for the rest of this pasta?',
        customerZh: '每道菜都太棒了！可以买单吗？还有剩下的意面能要个打包盒吗？',
        intentZh: '高兴听到对方喜欢，立刻去拿打包盒和账单，并询问是一起结还是分开结。',
        skeletonHint: 'Glad you enjoyed it! I will grab a to-go ____ right away. Would you like ____ check or ____?',
        targetEn: 'Glad you enjoyed it! I will grab a to-go box right away. Would you like one check or separate?',
        accepted: [
          'Glad you enjoyed it! I will grab a to-go box right away. Would you like one check or separate?',
          'So glad you loved it! I will bring a box and the check. Together or separate?',
          'Of course! I will get you a to-go box. Would you like separate checks or all together?',
          'Happy to hear that! One check or separate checks?'
        ],
        keywords: ['box', 'separate'],
        tip: '结账前顺嘴问一句 "All together or separate?" / "One check or separate?" 非常专业体贴！',
        choices: [
          { en: 'Glad you enjoyed it! I will grab a to-go box right away. Would you like one check or separate?', correct: true },
          { en: 'Okay, I bring plastic box. Who pays the money?', correct: false, reason: '"Who pays the money?" 太直白失礼。' },
          { en: 'You did not finish eating? Okay wait.', correct: false, reason: '评论顾客没吃完非常不礼貌。' }
        ]
      },
      {
        id: 'ck-2',
        customerEn: 'Just one check, please. Can we split it evenly on two cards?',
        customerZh: '一张账单就行。我们可以两张卡平摊刷吗？',
        intentZh: '回复当然可以，并说明刷卡时直接在读卡器上轻触或插卡即可。',
        skeletonHint: 'Of course, no ____! Whenever you are ____, just tap or insert your ____ right here.',
        targetEn: 'Of course, no problem! Whenever you are ready, just tap or insert your card right here.',
        accepted: [
          'Of course, no problem! Whenever you are ready, just tap or insert your card right here.',
          'Sure thing! I can split that fifty-fifty. Just tap your card whenever you are ready.',
          'Absolutely! Just tap or insert your card here whenever you are ready.',
          'No problem at all! You can tap your card right here.'
        ],
        keywords: ['problem', 'card'],
        tip: '"Whenever you are ready"（您随时方便的时候）给足从容感，不催促客人；"tap your card" = 闪付/轻触刷卡。',
        choices: [
          { en: 'Of course, no problem! Whenever you are ready, just tap or insert your card right here.', correct: true },
          { en: 'Yes, give me two cards quickly.', correct: false, reason: '催促客人显得很不专业。' },
          { en: 'Split is trouble, better pay cash.', correct: false, reason: '拒绝合理需求且表达生硬。' }
        ]
      },
      {
        id: 'ck-3',
        customerEn: 'All set! Thanks so much for taking great care of us tonight.',
        customerZh: '搞定啦！非常感谢你今晚周到的照顾。',
        intentZh: '表达这是我的荣幸，感谢光临，祝他们度过美好的夜晚，欢迎下次再来。',
        skeletonHint: 'My ____! Thank you so much for ____ in. Have a wonderful ____!',
        targetEn: 'My pleasure! Thank you so much for coming in. Have a wonderful evening!',
        accepted: [
          'My pleasure! Thank you so much for coming in. Have a wonderful evening!',
          'It was my pleasure! Thanks for dining with us, and have a great night!',
          'You are so welcome! Thank you for coming in, hope to see you again soon!',
          'My pleasure! Have a wonderful evening and see you next time!'
        ],
        keywords: ['pleasure', 'evening'],
        tip: '回应感谢时用 "My pleasure!"（我的荣幸）比 "You are welcome" 更具高级服务质感。',
        choices: [
          { en: 'My pleasure! Thank you so much for coming in. Have a wonderful evening!', correct: true },
          { en: 'Never mind, bye.', correct: false, reason: '"Never mind" 是“算了/没关系”，不能用来回应感谢！' },
          { en: 'It is my job, see you.', correct: false, reason: '过于冷淡。' }
        ]
      }
    ]
  }
];
