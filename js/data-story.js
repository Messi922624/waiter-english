/* ============================================================================
   Interactive Story Scenario Mode — Restaurant Episodes with Coaching & Tips
   ============================================================================ */
window.WaiterData = window.WaiterData || {};

window.WaiterData.STORY_EPISODES = [
  {
    id: 'ep-welcome',
    title: '第一幕：周末晚高峰迎宾',
    enTitle: 'Episode 1: Friday Night Host Stand',
    icon: '🛎️',
    scene: 'Bistro Lumière 门口迎宾台 · 周五晚 7:00',
    customer: { name: 'Ben & Lisa', avatar: '👫', gender: 'male' },
    description: '满座高峰期，面对没预约的客人、等位抱怨和座位偏好，测测你的情商与地道英语！',
    steps: [
      {
        id: 'w1',
        situation: '一对情侣走进门，店里此刻正满座，大约需要等 15 分钟。',
        customerEn: 'Hi there! Do you happen to have a table for two right now? We did not make a reservation.',
        customerZh: '你好！请问现在刚好有双人桌吗？我们没有提前预约。',
        options: [
          {
            id: 'a',
            en: 'Good evening! We are completely full at the moment, but it will only be about a fifteen-minute wait. Can I take your name and text you when your table is ready?',
            zh: '晚上好！我们目前刚好满座，不过大约只需要等十五分钟。我可以登记一下您的名字，有空桌马上发短信通知您吗？',
            rating: 'best',
            moodDelta: 15,
            tipDelta: 4,
            reactionEn: 'Oh, fifteen minutes is totally fine! It is under Ben. Thanks for being so helpful!',
            reactionZh: '哦，十五分钟完全没问题！登记 Ben 就行。谢谢你这么周到！',
            analysis: '满分示范！先礼貌致意，说明明确等待时间（about a fifteen-minute wait），并主动提供省心方案（text you when your table is ready）。',
            takeaway: { en: 'It will only be about a 15-minute wait.', zh: '大约只需要等 15 分钟。' }
          },
          {
            id: 'b',
            en: 'No seats now. You have to wait outside until someone leaves.',
            zh: '现在没位子了。你们得去外面等到有人走。',
            rating: 'poor',
            moodDelta: -25,
            tipDelta: 0,
            reactionEn: 'Uh... okay, maybe we will check somewhere else.',
            reactionZh: '呃……好吧，那我们去别家看看算了。',
            analysis: '语气太生硬！"No seats now" 和 "wait outside" 听起来像在赶客，也没有给出预估等待时间。',
            takeaway: { en: 'We are fully booked / full at the moment.', zh: '目前客满（比 No seats 礼貌得多）。' }
          },
          {
            id: 'c',
            en: 'Wait a minute, maybe fifteen minutes. Give me your phone number.',
            zh: '等一下，大概十五分钟吧。把你手机号给我。',
            rating: 'ok',
            moodDelta: -5,
            tipDelta: 1,
            reactionEn: 'Alright, sure, here is my number.',
            reactionZh: '好吧，给你手机号。',
            analysis: '意思表达清楚了，但 "Give me your phone number" 像盘问，换成 "May I get a phone number to text you?" 会礼貌很多。',
            takeaway: { en: 'May I take your name for the waitlist?', zh: '请问怎么称呼，我为您登记等位名单？' }
          }
        ]
      },
      {
        id: 'w2',
        situation: '等待期间，客人站在吧台附近有点局促，你想展现五星级服务意识。',
        customerEn: 'This place smells amazing! What do people usually do while waiting?',
        customerZh: '这儿闻起来太香了！大家等位的时候一般干嘛呀？',
        options: [
          {
            id: 'a',
            en: 'Feel free to grab a drink at the bar while you wait—I can also hand you a menu so you can look it over!',
            zh: '等位期间欢迎随时去吧台点杯喝的——我也可以先递给您一份菜单提前看看！',
            rating: 'best',
            moodDelta: 18,
            tipDelta: 5,
            reactionEn: 'Ooh yes, a menu would be awesome! Thank you!',
            reactionZh: '哇好呀，先看看菜单太棒了！谢谢你！',
            analysis: '超高情商表达！"Feel free to..."（请随意/欢迎……）搭配 "look it over"（浏览一下菜单），既打发等位时间又提升翻台效率。',
            takeaway: { en: 'Feel free to grab a drink at the bar while you wait.', zh: '等位时欢迎先到吧台小酌一杯。' }
          },
          {
            id: 'b',
            en: 'Just play with your phone over there, please do not block the door.',
            zh: '就在那边玩玩手机吧，请别挡着门。',
            rating: 'poor',
            moodDelta: -20,
            tipDelta: 0,
            reactionEn: 'Whoa, sorry, we will move back.',
            reactionZh: '哇不好意思，我们往后站站。',
            analysis: '哪怕门口拥挤，也不能直接说 "do not block the door"，可以用 "Let me show you to our waiting lounge" 委婉引导。',
            takeaway: { en: 'You are welcome to wait in our lounge area.', zh: '欢迎您到我们的候餐区稍作休息。' }
          },
          {
            id: 'c',
            en: 'You can sit on the bench and wait for me to call you.',
            zh: '你们可以坐长凳上等我叫你们。',
            rating: 'ok',
            moodDelta: 5,
            tipDelta: 2,
            reactionEn: 'Okay, sounds good.',
            reactionZh: '好的，没问题。',
            analysis: '礼貌度尚可，但如果能顺手递菜单或提议点杯饮品，体验会高一个档次。',
            takeaway: { en: 'Here is a menu to look over in the meantime.', zh: '这期间您可以先看看菜单。' }
          }
        ]
      },
      {
        id: 'w3',
        situation: '12 分钟后空出一张靠窗好位子，你带他们入座，Lisa 随口问了一句关于 Wi-Fi 和外套的话。',
        customerEn: 'Love this window spot! By the way, is there somewhere I can hang my coat?',
        customerZh: '太喜欢这个靠窗位子了！顺便问一下，我的外套有地方挂吗？',
        options: [
          {
            id: 'a',
            en: 'I would be happy to take that for you! We have a coat check right up front, and I will bring you a claim ticket.',
            zh: '我很乐意帮您收好！门口就有衣帽寄存处，我马上给您拿一张寄存牌。',
            rating: 'best',
            moodDelta: 15,
            tipDelta: 5,
            reactionEn: 'Oh, you are amazing! Thank you so much!',
            reactionZh: '天哪，你太贴心了！非常感谢！',
            analysis: '"I would be happy to take that for you" 是高端餐饮服务的王牌句型；"coat check" = 衣帽寄存处。',
            takeaway: { en: 'I would be happy to take that for you.', zh: '我很乐意为您代劳/收好。' }
          },
          {
            id: 'b',
            en: 'You can just put it on the empty chair next to you.',
            zh: '你就直接放旁边空椅子上呗。',
            rating: 'ok',
            moodDelta: 5,
            tipDelta: 1,
            reactionEn: 'Oh okay, that works too.',
            reactionZh: '哦好吧，也行。',
            analysis: '休闲小馆里尚可接受，但在正式西餐厅主动帮忙挂外套（hang it up / coat check）才更显专业。',
            takeaway: { en: 'May I take your coat?', zh: '需要我帮您挂起外套吗？' }
          },
          {
            id: 'c',
            en: 'No, keep it on your legs, we might lose it.',
            zh: '不行，你放腿上吧，不然我们可能会弄丢。',
            rating: 'poor',
            moodDelta: -20,
            tipDelta: 0,
            reactionEn: 'Uh, alright then...',
            reactionZh: '呃，那好吧……',
            analysis: '"keep it on your legs" 既不地道（应说 on your lap）又显得毫无服务意识。',
            takeaway: { en: 'Let me hang that up for you.', zh: '让我帮您挂起来吧。' }
          }
        ]
      }
    ]
  },

  {
    id: 'ep-ordering',
    title: '第二幕：金牌点菜与饮食禁忌',
    enTitle: 'Episode 2: Ordering & Dietary Needs',
    icon: '📋',
    scene: 'Bistro Lumière 餐桌旁 · 点菜咨询',
    customer: { name: 'Hannah', avatar: '👩‍🌾', gender: 'female' },
    description: '遇到选择困难症、乳糖不耐受/素食需求，如何用英语自然介绍菜品并巧妙推荐？',
    steps: [
      {
        id: 'o1',
        situation: '客人盯着菜单犹豫了很久，在三文鱼和松露意面之间拿不定主意。',
        customerEn: 'I am torn between the grilled salmon and the truffle pasta. Which one is lighter?',
        customerZh: '我在烤三文鱼和松露意面之间好纠结。哪一道更清淡一点呀？',
        options: [
          {
            id: 'a',
            en: 'The grilled salmon is definitely on the lighter side—it comes with lemon herb dressing and seasonal veggies, whereas the truffle pasta has a rich cream sauce.',
            zh: '烤三文鱼肯定更清爽一些——它配的是柠檬香草汁和时令蔬菜，而松露意面的奶油酱会浓郁厚重一点。',
            rating: 'best',
            moodDelta: 18,
            tipDelta: 5,
            reactionEn: 'That helps so much! I will go with the grilled salmon then.',
            reactionZh: '这解释太有帮助了！那我选烤三文鱼。',
            analysis: '教科书级菜品描述！"on the lighter side"（偏清淡）和 "rich cream sauce"（浓郁奶油酱）对比精准，听得出来你是懂行的专业服务员！',
            takeaway: { en: 'It is definitely on the lighter side.', zh: '这道确实偏向清爽口味。' }
          },
          {
            id: 'b',
            en: 'Fish is thin, pasta is fat.',
            zh: '鱼比较瘦，意面比较胖。',
            rating: 'poor',
            moodDelta: -20,
            tipDelta: 0,
            reactionEn: 'Haha... okay, I think I get what you mean?',
            reactionZh: '哈哈……好吧，我大概懂你的意思？',
            analysis: '描述菜品轻重/油腻度用 light / fresh vs rich / heavy / filling，千万别用 thin / fat！',
            takeaway: { en: 'light & fresh vs. rich & hearty', zh: '清爽鲜嫩 vs. 浓郁饱腹' }
          },
          {
            id: 'c',
            en: 'The salmon is lighter. Do you want that one?',
            zh: '三文鱼更清淡。你要那个吗？',
            rating: 'ok',
            moodDelta: 6,
            tipDelta: 2,
            reactionEn: 'Sure, I will try the salmon.',
            reactionZh: '好吧，我试试三文鱼。',
            analysis: '回答正确，但如果能补充配菜和酱汁风味，顾客满意度会大幅提高。',
            takeaway: { en: 'It comes with seasonal veggies.', zh: '它搭配时令蔬菜一起上。' }
          }
        ]
      },
      {
        id: 'o2',
        situation: 'Hannah 提到同行朋友是纯素食者（vegan），问店里有没有合适的菜。',
        customerEn: 'My friend joining me is vegan. Can the Caesar salad be made vegan?',
        customerZh: '一会儿过来的朋友是纯素食者。凯撒沙拉能做成纯素的吗？',
        options: [
          {
            id: 'a',
            en: 'Good question! Our traditional Caesar dressing has anchovies and parmesan, so it is not vegan—but we can toss a fresh garden salad with balsamic vinaigrette, or do a dairy-free veggie plate!',
            zh: '问得真好！我们传统凯撒酱含凤尾鱼和帕玛森芝士，不是纯素的——不过我们可以做鲜蔬田园沙拉配黑醋汁，或者无乳制品时蔬拼盘！',
            rating: 'best',
            moodDelta: 20,
            tipDelta: 6,
            reactionEn: 'Wow, thank you for checking the ingredients! She will love the garden salad!',
            reactionZh: '哇，谢谢你把配料讲得这么清楚！她肯定喜欢田园沙拉！',
            analysis: '非常专业且真诚！指出隐患（凯撒酱含鱼和芝士）并立即给出替代方案（alternative），避免踩雷。',
            takeaway: { en: 'We can customize that / offer a dairy-free option.', zh: '我们可以为您定制/提供无乳制品选择。' }
          },
          {
            id: 'b',
            en: 'Yes, salad is just vegetables, so it is vegan!',
            zh: '可以呀，沙拉不就是蔬菜嘛，肯定是纯素的！',
            rating: 'poor',
            moodDelta: -25,
            tipDelta: 0,
            reactionEn: 'Wait, doesn’t Caesar dressing usually have egg and fish? Hmm...',
            reactionZh: '等等，凯撒酱一般不都有鸡蛋和鱼吗？嗯……',
            analysis: '绝对大忌！绝不能在不确定成分时随口保证 vegan / gluten-free / nut-free，容易引发过敏或信任危机。',
            takeaway: { en: 'Let me double-check with the chef to be 100% sure.', zh: '我跟主厨二次确认一下，确保万无一失。' }
          },
          {
            id: 'c',
            en: 'Sorry, we do not have vegan Caesar salad.',
            zh: '抱歉，我们没有纯素凯撒沙拉。',
            rating: 'ok',
            moodDelta: 2,
            tipDelta: 1,
            reactionEn: 'Oh, okay. I will see what else is on the menu.',
            reactionZh: '哦好吧，我再看看菜单上别的菜。',
            analysis: '诚实是对的，但拒绝之后顺带推荐替代菜品，体验会好很多。',
            takeaway: { en: 'However, I can recommend a great plant-based option.', zh: '不过我可以推荐一道很棒的植物基菜品。' }
          }
        ]
      },
      {
        id: 'o3',
        situation: '主菜快上齐时，你过来巡台（check back），正好问问菜品合不合胃口。',
        customerEn: 'Mmm, this salmon is cooked to perfection!',
        customerZh: '嗯～这三文鱼煎得简直完美！',
        options: [
          {
            id: 'a',
            en: 'So glad to hear that! Can I refresh your water or get you anything else right now?',
            zh: '听到您这么说太开心了！现在需要帮您续点水，或者加点别的什么吗？',
            rating: 'best',
            moodDelta: 15,
            tipDelta: 5,
            reactionEn: 'A little more water would be lovely, thank you!',
            reactionZh: '麻烦再续一点水就好，谢谢你！',
            analysis: '"refresh your water"（帮您续水）非常地道，巡台时顺带关注杯子空没空，是拿高小费的秘诀！',
            takeaway: { en: 'Can I refresh your water / top off your glass?', zh: '需要帮您续点水/添满杯子吗？' }
          },
          {
            id: 'b',
            en: 'Great! Do you want to pay the bill now?',
            zh: '太好了！你现在想买单吗？',
            rating: 'poor',
            moodDelta: -18,
            tipDelta: 0,
            reactionEn: 'Whoa, I literally just took two bites!',
            reactionZh: '哇，我才刚吃两口呢！',
            analysis: '客人才刚开始吃就提买单，在欧美文化里会被视为明显的“赶人”。',
            takeaway: { en: 'Take your time, just wave me down if you need anything.', zh: '您慢慢享用，有需要随时招呼我。' }
          },
          {
            id: 'c',
            en: 'Thank you, enjoy your meal!',
            zh: '谢谢，请慢用！',
            rating: 'ok',
            moodDelta: 8,
            tipDelta: 2,
            reactionEn: 'Thanks!',
            reactionZh: '谢谢！',
            analysis: '礼貌得体！如果再多加一句贴心询问饮水或酱料需求，就更完美了。',
            takeaway: { en: 'How is everything tasting so far?', zh: '目前菜品口味还合胃口吗？' }
          }
        ]
      }
    ]
  },

  {
    id: 'ep-complaint',
    title: '第三幕：救火大作战（处理投诉）',
    enTitle: 'Episode 3: Turning a Mistake Around',
    icon: '🔥',
    scene: 'Smash & Grill 晚市高峰 · 突发状况',
    customer: { name: 'Kevin', avatar: '😤', gender: 'male' },
    description: '等餐太久、漏放配料、汤凉了——学会用高情商服务英语化险为夷！',
    steps: [
      {
        id: 'c1',
        situation: 'Kevin 一桌已经等了 25 分钟主菜还没上，他招手叫住你，神色有些不耐烦。',
        customerEn: 'Excuse me, we ordered almost twenty-five minutes ago. Where is our food?',
        customerZh: '不好意思，我们快二十五分钟前就点完菜了。我们的菜呢？',
        options: [
          {
            id: 'a',
            en: 'I am really sorry for the long wait! Let me go check with the kitchen right now and give you an exact update within two minutes.',
            zh: '非常抱歉让您久等了！我现在立刻去后厨核实进度，两分钟内给您一个准确答复。',
            rating: 'best',
            moodDelta: 15,
            tipDelta: 4,
            reactionEn: 'Thank you, I appreciate you checking right away.',
            reactionZh: '谢谢，感谢你马上去帮我们查。',
            analysis: '危机公关教科书！不找借口、不敷衍，立刻给动作（check with the kitchen）+ 明确反馈时间（within two minutes）。',
            takeaway: { en: 'Let me check with the kitchen and give you an exact update.', zh: '我马上去后厨核实，给您一个准确进展。' }
          },
          {
            id: 'b',
            en: 'Look around, we are super busy tonight! Just wait a bit more.',
            zh: '你看看周围，我们今晚超级忙！再多等会儿吧。',
            rating: 'poor',
            moodDelta: -30,
            tipDelta: 0,
            reactionEn: 'That is no way to talk to a customer. Can I speak to your manager?',
            reactionZh: '你怎么这么跟客人说话？把你们经理叫来！',
            analysis: '大忌！让客人“看看多忙”等于责怪客人不体谅，瞬间升级矛盾。',
            takeaway: { en: 'I truly appreciate your patience tonight.', zh: '非常感谢您今晚的耐心等待。' }
          },
          {
            id: 'c',
            en: 'Sorry, it is coming soon!',
            zh: '抱歉，马上就来！',
            rating: 'ok',
            moodDelta: -5,
            tipDelta: 1,
            reactionEn: 'You said "soon" ten minutes ago...',
            reactionZh: '你十分钟前也说“马上”……',
            analysis: '没去核实就随口说 "coming soon" 是餐厅最容易踩的坑，给出具体核实动作才让人安心。',
            takeaway: { en: 'I will check on your ticket personally right now.', zh: '我亲自去核对一下您的点单进度。' }
          }
        ]
      },
      {
        id: 'c2',
        situation: '菜终于上了，但 Kevin 发现他的番茄浓汤只是温的，不够热。',
        customerEn: 'Hey, I hate to complain, but this tomato soup is pretty lukewarm.',
        customerZh: '嗨，我也不想挑刺，但这碗番茄浓汤有点温吞，不够热。',
        options: [
          {
            id: 'a',
            en: 'Please never hesitate to tell me! I am so sorry about that—let me take this back and bring you a piping hot bowl right away.',
            zh: '千万别客气，有任何问题随时告诉我！太抱歉了——我立刻撤下去，马上给您换一碗滚烫热乎的！',
            rating: 'best',
            moodDelta: 22,
            tipDelta: 6,
            reactionEn: 'Thanks so much! You have been awesome about this.',
            reactionZh: '太感谢了！你处理得真好。',
            analysis: '绝妙词汇学习："lukewarm" = 温吞不热；"piping hot" = 滚烫热腾腾的！先接纳反馈（never hesitate to tell me）再立刻换新。',
            takeaway: { en: 'Let me bring you a piping hot bowl right away.', zh: '我马上给您换一碗热腾腾的。' }
          },
          {
            id: 'b',
            en: 'Let me put it in the microwave for thirty seconds.',
            zh: '我拿去微波炉转三十秒。',
            rating: 'poor',
            moodDelta: -22,
            tipDelta: 0,
            reactionEn: 'Microwave?! At a sit-down restaurant?',
            reactionZh: '微波炉？！在正经西餐厅里？',
            analysis: '千万别对堂食客人提 "microwave"，哪怕后厨重新加热，对外也要说 "get you a fresh, piping hot bowl"！',
            takeaway: { en: 'a fresh, piping hot bowl', zh: '一碗新盛的热腾腾的汤' }
          },
          {
            id: 'c',
            en: 'Oh sorry, I will ask the kitchen to heat it up.',
            zh: '哦抱歉，我让后厨重新热一下。',
            rating: 'ok',
            moodDelta: 6,
            tipDelta: 2,
            reactionEn: 'Okay, thank you.',
            reactionZh: '行，谢谢。',
            analysis: '基本合格，但换成“拿一碗全新的热汤”更能安抚顾客情绪。',
            takeaway: { en: 'Please never hesitate to let me know.', zh: '有任何问题千万别客气，随时告诉我。' }
          }
        ]
      },
      {
        id: 'c3',
        situation: '为了弥补刚才等位和汤凉的小插曲，经理同意送一份免费甜点。你要怎么自然宣布？',
        customerEn: 'The new soup was amazing, by the way. Much better!',
        customerZh: '顺便说一下，新换的汤太棒了，好太多了！',
        options: [
          {
            id: 'a',
            en: 'I am so glad to hear that! And to make up for the delay earlier, we would love to treat you to a dessert on the house—would you like to see the dessert menu?',
            zh: '听到这个我太开心了！为了弥补刚才让您久等，我们想免费请您吃一份甜点——要看看甜点单吗？',
            rating: 'best',
            moodDelta: 25,
            tipDelta: 8,
            reactionEn: 'Oh wow, you really did not have to, thank you! That completely made our night!',
            reactionZh: '哇真的太客气了，谢谢！这彻底点亮了我们的夜晚！',
            analysis: '逆转好评封神话术！"to make up for..."（为了弥补……）+ "treat you to ... on the house"（免费招待您……），优雅大气！',
            takeaway: { en: 'To make up for the delay, dessert is on the house.', zh: '为了弥补耽搁，甜点由我们免费招待。' }
          },
          {
            id: 'b',
            en: 'Here is a free cake so please do not write a bad review online.',
            zh: '送你块免费蛋糕，拜托别在网上写差评哦。',
            rating: 'poor',
            moodDelta: -25,
            tipDelta: 0,
            reactionEn: 'Wait... that feels super awkward.',
            reactionZh: '额……这也太尴尬了吧。',
            analysis: '主动提“别写差评”会让善意补偿瞬间变成“封口费”，极其失礼。',
            takeaway: { en: 'We want to make sure you have a great experience.', zh: '我们希望确保您有愉快的用餐体验。' }
          },
          {
            id: 'c',
            en: 'Because of the mistake, you get one free dessert.',
            zh: '因为出错了，你可以拿一个免费甜点。',
            rating: 'ok',
            moodDelta: 10,
            tipDelta: 3,
            reactionEn: 'Oh nice, thanks!',
            reactionZh: '哦挺好的，谢谢！',
            analysis: '信息传达没问题，用 "treat you to..." 或 "on the house" 会显得更有温度、更地道。',
            takeaway: { en: 'We would love to treat you to dessert.', zh: '我们很想请您享用一份甜点。' }
          }
        ]
      }
    ]
  },

  {
    id: 'ep-checkout',
    title: '第四幕：买单、分账与小费礼仪',
    enTitle: 'Episode 4: Bills, Splitting & Etiquette',
    icon: '💳',
    scene: 'Bistro Lumière 餐桌 · 结账收尾',
    customer: { name: 'Alex & Friends', avatar: '🥳', gender: 'male' },
    description: '四人聚餐结账：AA分单、小费提示、打包盒和优雅告别一次练熟！',
    steps: [
      {
        id: 'b1',
        situation: '四位朋友吃完正聊天，Alex 朝你比了个写字手势（买单）。',
        customerEn: 'Hey! Could we grab the bill whenever you get a chance?',
        customerZh: '嗨！有空的时候能帮我们结一下账吗？',
        options: [
          {
            id: 'a',
            en: 'Of course! Before I print it out, would you like it all on one check, or would you like me to split it for you?',
            zh: '没问题！在打印账单前，请问是合在一张单子上，还是需要我帮你们分开算呢？',
            rating: 'best',
            moodDelta: 18,
            tipDelta: 5,
            reactionEn: 'Oh, thanks for asking! Could we split it four ways evenly?',
            reactionZh: '哦谢谢你先问一句！能帮我们四个人平摊吗？',
            analysis: '超贴心！多人聚餐先问 "all on one check or split it" 省去来回改单的麻烦；注意 "split it four ways evenly" = 四人平摊 AA！',
            takeaway: { en: 'Would you like it all on one check or split?', zh: '您希望合一张单，还是分开结账？' }
          },
          {
            id: 'b',
            en: 'Here is the total money, you guys calculate by yourselves.',
            zh: '这是总价，你们自己算去吧。',
            rating: 'poor',
            moodDelta: -22,
            tipDelta: 0,
            reactionEn: 'Oof, okay, let me pull out my calculator...',
            reactionZh: '额好吧，我掏计算器算算……',
            analysis: '既不地道（total bill 不用 total money），态度也显得怕麻烦不愿服务。',
            takeaway: { en: 'I would be happy to split the check evenly.', zh: '我很乐意帮您把账单平摊分开。' }
          },
          {
            id: 'c',
            en: 'Sure, I will bring the bill right now.',
            zh: '好的，我马上拿账单过来。',
            rating: 'ok',
            moodDelta: 8,
            tipDelta: 2,
            reactionEn: 'Thanks! Actually, can we split it?',
            reactionZh: '谢谢！对了我们能分开付吗？',
            analysis: '礼貌没问题，但多人桌提前问一句合付/分付会更显老练！',
            takeaway: { en: 'Right away! One check or separate?', zh: '马上来！合一张单还是分开结？' }
          }
        ]
      },
      {
        id: 'b2',
        situation: '刷卡机屏幕上弹出小费选项，一位初次来美国旅游的朋友有点困惑地问你。',
        customerEn: 'Oh, sorry—is service charge already included, or is the tip separate?',
        customerZh: '哦不好意思——账单里已经包含服务费了吗，还是小费另外算？',
        options: [
          {
            id: 'a',
            en: 'Great question! Service is not automatically included for parties under six, so the tip is completely up to you—the screen just gives a few quick options, or you can choose custom.',
            zh: '问得很好！六人以下我们不会自动收服务费，所以小费完全由您自主决定——屏幕上只是提供几个快捷选项，也可以自定义。',
            rating: 'best',
            moodDelta: 20,
            tipDelta: 7,
            reactionEn: 'Got it, thank you for explaining so clearly! You gave us fantastic service.',
            reactionZh: '明白了，谢谢你解释得这么清楚！今晚你的服务太棒了。',
            analysis: '满分透明且不给压力！"completely up to you"（完全看您心意）让客人感到被尊重，反而更愿意给慷慨的小费！',
            takeaway: { en: 'Gratuity / service is not included, and it is completely up to you.', zh: '账单未含服务费，小费完全由您自由决定。' }
          },
          {
            id: 'b',
            en: 'No! You must click 25% tip, that is our rule.',
            zh: '没含！你必须点 25% 小费，这是规矩。',
            rating: 'poor',
            moodDelta: -30,
            tipDelta: 0,
            reactionEn: 'Excuse me?! Tipping is supposed to be optional!',
            reactionZh: '什么？！小费不是自愿的吗！',
            analysis: '绝对不能强迫或指定客人给高额小费，这是欧美服务业大忌！',
            takeaway: { en: 'There is also a custom amount option at the bottom.', zh: '底部也有自定义金额选项。' }
          },
          {
            id: 'c',
            en: 'Not included. You can press any button on the screen.',
            zh: '没包含。你随便按屏幕上的按钮就行。',
            rating: 'ok',
            moodDelta: 5,
            tipDelta: 2,
            reactionEn: 'Okay, got it, thanks.',
            reactionZh: '行，知道了谢谢。',
            analysis: '回答客观，但如果能温和解释清楚规则并尊重对方选择，好感度会翻倍。',
            takeaway: { en: 'Gratuity is automatically added for parties of six or more.', zh: '六人及以上聚餐会自动加收服务费。' }
          }
        ]
      },
      {
        id: 'b3',
        situation: '四位客人收拾好东西准备离开，还夸今晚氛围真棒。',
        customerEn: 'Thank you so much for everything! We will definitely be back.',
        customerZh: '非常感谢你今晚的一切照顾！我们以后一定还会再来。',
        options: [
          {
            id: 'a',
            en: 'It was truly my pleasure! Thank you all for spending your evening with us—have a safe trip home, and we cannot wait to see you again!',
            zh: '真是我的荣幸！感谢各位选择在我们这里共度夜晚——回去路上注意安全，期待很快再次见到大家！',
            rating: 'best',
            moodDelta: 20,
            tipDelta: 6,
            reactionEn: 'Have a great night too! Bye!',
            reactionZh: '祝你也晚安！拜拜！',
            analysis: '极其温暖动人的收尾！"spending your evening with us" + "have a safe trip home" 让离别充满人情味。',
            takeaway: { en: 'Have a safe trip home, and we cannot wait to see you again!', zh: '回去路上注意安全，期待再次见到您！' }
          },
          {
            id: 'b',
            en: 'Okay, bye-bye, do not forget your bags.',
            zh: '好的拜拜，别忘拿包。',
            rating: 'ok',
            moodDelta: 6,
            tipDelta: 2,
            reactionEn: 'Got them, bye!',
            reactionZh: '拿着呢，拜拜！',
            analysis: '提醒别忘东西很贴心，但整体道别偏平淡，加上 "My pleasure!" 和 "Have a great night!" 会更有感染力。',
            takeaway: { en: 'Make sure you have all your belongings, and have a lovely night!', zh: '请带好随身物品，祝您晚安！' }
          },
          {
            id: 'c',
            en: 'No problem, please walk slowly.',
            zh: '没问题，请慢走。',
            rating: 'poor',
            moodDelta: -10,
            tipDelta: 0,
            reactionEn: 'Haha, walk slowly? Okay, bye!',
            reactionZh: '哈哈，走慢点？好吧拜拜！',
            analysis: '经典中式直译梗！中文“慢走”在英语里千万别说 "walk slowly"，地道说法是 "Take care!" / "Get home safe!"。',
            takeaway: { en: 'Take care! / Get home safe!', zh: '慢走！/ 回去注意安全！（绝不说 walk slowly）' }
          }
        ]
      }
    ]
  }
];

window.WaiterData.CORE_PHRASEBOOK = [
  { category: '迎宾入座', en: 'Welcome in! Table for how many?', zh: '欢迎光临！请问几位？' },
  { category: '迎宾入座', en: 'Do you have a reservation, or are you walking in?', zh: '请问您有预约，还是直接来店？' },
  { category: '迎宾入座', en: 'Right this way, please. Here are your menus.', zh: '这边请，这是您的菜单。' },
  { category: '迎宾入座', en: 'It will only be about a 15-minute wait.', zh: '大约只需要等 15 分钟。' },
  { category: '点单饮品', en: 'Can I start you off with something to drink?', zh: '可以先为您上点喝的吗？' },
  { category: '点单饮品', en: 'What size would you like, and hot or iced?', zh: '请问要什么杯型，热饮还是冰饮？' },
  { category: '点单饮品', en: 'Would you like that warmed up?', zh: '需要帮您加热一下吗？' },
  { category: '点单饮品', en: 'Is this for here or to go?', zh: '请问是堂食还是打包？' },
  { category: '主菜与过敏', en: 'How would you like your steak cooked?', zh: '您的牛排要几分熟？' },
  { category: '主菜与过敏', en: 'Do you have any food allergies or dietary restrictions?', zh: '请问您有任何食物过敏或忌口吗？' },
  { category: '主菜与过敏', en: 'Would you like the dressing on the side?', zh: '需要把沙拉酱另放吗？' },
  { category: '主菜与过敏', en: 'Hold the onions / No pickles, got it!', zh: '不要洋葱 / 不要酸黄瓜，记下了！' },
  { category: '巡台与客诉', en: 'How is everything tasting so far?', zh: '目前菜品口味还合胃口吗？' },
  { category: '巡台与客诉', en: 'I am so sorry about that! Let me get a fresh one right away.', zh: '非常抱歉！我马上给您换一份新的。' },
  { category: '巡台与客诉', en: 'I will put a rush on it with the kitchen.', zh: '我马上请后厨加急制作。' },
  { category: '巡台与客诉', en: 'Your drinks are on the house tonight.', zh: '今晚的饮品由我们免费招待。' },
  { category: '结账道别', en: 'Would you like one check or separate checks?', zh: '请问合一张单还是分开结账？' },
  { category: '结账道别', en: 'Whenever you are ready, just tap or insert your card.', zh: '您随时方便的时候，轻触或插卡支付即可。' },
  { category: '结账道别', en: 'Would you like a to-go box for the rest?', zh: '剩下的需要帮您拿个打包盒吗？' },
  { category: '结账道别', en: 'My pleasure! Take care and have a wonderful evening!', zh: '我的荣幸！慢走，祝您度过美好夜晚！' }
];
