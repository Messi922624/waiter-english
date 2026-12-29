/* ============================================================================
   POS Listening Order Simulator — Venues, Menus, Modifiers & Customer Orders
   ============================================================================ */
window.WaiterData = window.WaiterData || {};

window.WaiterData.POS_VENUES = {
  cafe: {
    id: 'cafe',
    name: 'Brew & Bean 精品咖啡馆',
    enName: 'Brew & Bean Café',
    icon: '☕',
    accent: '#9A5B32',
    description: '高频美式咖啡点单：杯型、冰热、奶基底、甜度与轻食加热',
    categories: [
      { id: 'drinks', label: '咖啡饮品', enLabel: 'Drinks' },
      { id: 'bakery', label: '烘焙轻食', enLabel: 'Bakery' }
    ],
    menu: [
      { id: 'latte', name: 'Latte', zh: '拿铁', price: 5.0, category: 'drinks', icon: '☕', modGroups: ['size', 'temp', 'milk', 'drink_extra'] },
      { id: 'americano', name: 'Americano', zh: '美式咖啡', price: 4.0, category: 'drinks', icon: '🧋', modGroups: ['size', 'temp', 'drink_extra'] },
      { id: 'cappuccino', name: 'Cappuccino', zh: '卡布奇诺', price: 4.75, category: 'drinks', icon: '🥛', modGroups: ['size', 'temp', 'milk', 'drink_extra'] },
      { id: 'matcha', name: 'Matcha Latte', zh: '抹茶拿铁', price: 5.5, category: 'drinks', icon: '🍵', modGroups: ['size', 'temp', 'milk', 'drink_extra'] },
      { id: 'mocha', name: 'Mocha', zh: '摩卡', price: 5.25, category: 'drinks', icon: '🍫', modGroups: ['size', 'temp', 'milk', 'drink_extra'] },
      { id: 'coldbrew', name: 'Cold Brew', zh: '冷萃咖啡', price: 4.75, category: 'drinks', icon: '🧊', modGroups: ['size', 'milk', 'drink_extra'] },
      { id: 'croissant', name: 'Croissant', zh: '牛角可颂', price: 3.75, category: 'bakery', icon: '🥐', modGroups: ['food_extra'] },
      { id: 'muffin', name: 'Blueberry Muffin', zh: '蓝莓马芬', price: 4.0, category: 'bakery', icon: '🧁', modGroups: ['food_extra'] },
      { id: 'bagel', name: 'Bagel', zh: '贝果', price: 4.25, category: 'bakery', icon: '🥯', modGroups: ['food_extra'] },
      { id: 'cheesecake', name: 'Cheesecake', zh: '芝士蛋糕', price: 5.75, category: 'bakery', icon: '🍰', modGroups: ['food_extra'] }
    ],
    modifierGroups: [
      {
        id: 'size',
        label: '杯型 Size',
        exclusive: true,
        options: [
          { id: 'small', en: 'Small', zh: '小杯' },
          { id: 'medium', en: 'Medium', zh: '中杯' },
          { id: 'large', en: 'Large', zh: '大杯' }
        ]
      },
      {
        id: 'temp',
        label: '温度 Temp',
        exclusive: true,
        options: [
          { id: 'hot', en: 'Hot', zh: '热饮' },
          { id: 'iced', en: 'Iced', zh: '冰饮' }
        ]
      },
      {
        id: 'milk',
        label: '奶基底 Milk',
        exclusive: true,
        options: [
          { id: 'oat_milk', en: 'Oat Milk', zh: '燕麦奶' },
          { id: 'almond_milk', en: 'Almond Milk', zh: '杏仁奶' },
          { id: 'skim_milk', en: 'Skim Milk', zh: '脱脂奶' }
        ]
      },
      {
        id: 'drink_extra',
        label: '定制要求 Customize',
        exclusive: false,
        options: [
          { id: 'decaf', en: 'Decaf', zh: '低因' },
          { id: 'extra_shot', en: 'Extra Shot', zh: '加一份浓缩' },
          { id: 'less_ice', en: 'Less Ice', zh: '少冰' },
          { id: 'no_sugar', en: 'No Sugar', zh: '无糖' },
          { id: 'half_sweet', en: 'Half Sweet', zh: '半糖' },
          { id: 'no_whip', en: 'No Whipped Cream', zh: '去奶油' },
          { id: 'vanilla_syrup', en: 'Vanilla Syrup', zh: '加香草糖浆' }
        ]
      },
      {
        id: 'food_extra',
        label: '餐点处理 Prep',
        exclusive: false,
        options: [
          { id: 'warmed', en: 'Warmed Up', zh: '加热' },
          { id: 'toasted', en: 'Toasted', zh: '烤一下' },
          { id: 'cream_cheese', en: 'With Cream Cheese', zh: '配奶油芝士' },
          { id: 'butter_side', en: 'Butter on the Side', zh: '黄油另放' }
        ]
      }
    ]
  },

  diner: {
    id: 'diner',
    name: 'Smash & Grill 美式汉堡屋',
    enName: 'Smash & Grill Diner',
    icon: '🍔',
    accent: '#C84B31',
    description: '地道快餐与汉堡点单：加减配料、薯条配菜、饮料冰块与酱料另放',
    categories: [
      { id: 'mains', label: '汉堡主食', enLabel: 'Mains' },
      { id: 'sides', label: '小吃饮品', enLabel: 'Sides & Drinks' }
    ],
    menu: [
      { id: 'cheeseburger', name: 'Cheeseburger', zh: '芝士汉堡', price: 9.5, category: 'mains', icon: '🍔', modGroups: ['burger_mod', 'sauce_mod'] },
      { id: 'chicken_sandwich', name: 'Crispy Chicken Sandwich', zh: '脆鸡堡', price: 9.0, category: 'mains', icon: '🥪', modGroups: ['burger_mod', 'sauce_mod'] },
      { id: 'veggie_burger', name: 'Veggie Burger', zh: '素食汉堡', price: 8.75, category: 'mains', icon: '🥗', modGroups: ['burger_mod', 'sauce_mod'] },
      { id: 'hot_dog', name: 'Classic Hot Dog', zh: '经典热狗', price: 6.5, category: 'mains', icon: '🌭', modGroups: ['burger_mod', 'sauce_mod'] },
      { id: 'fries', name: 'French Fries', zh: '炸薯条', price: 3.75, category: 'sides', icon: '🍟', modGroups: ['size', 'side_mod'] },
      { id: 'onion_rings', name: 'Onion Rings', zh: '洋葱圈', price: 4.5, category: 'sides', icon: '🧅', modGroups: ['size', 'side_mod'] },
      { id: 'coke', name: 'Cola', zh: '可乐', price: 2.75, category: 'sides', icon: '🥤', modGroups: ['size', 'soda_mod'] },
      { id: 'diet_coke', name: 'Diet Cola', zh: '无糖可乐', price: 2.75, category: 'sides', icon: '🫧', modGroups: ['size', 'soda_mod'] },
      { id: 'lemonade', name: 'Lemonade', zh: '柠檬水', price: 3.25, category: 'sides', icon: '🍋', modGroups: ['size', 'soda_mod'] },
      { id: 'milkshake', name: 'Vanilla Milkshake', zh: '香草奶昔', price: 5.5, category: 'sides', icon: '🍦', modGroups: ['size', 'soda_mod'] }
    ],
    modifierGroups: [
      {
        id: 'size',
        label: '份量 Size',
        exclusive: true,
        options: [
          { id: 'small', en: 'Small', zh: '小份' },
          { id: 'medium', en: 'Medium', zh: '中份' },
          { id: 'large', en: 'Large', zh: '大份' }
        ]
      },
      {
        id: 'burger_mod',
        label: '加减配料 Ingredients',
        exclusive: false,
        options: [
          { id: 'no_onions', en: 'No Onions', zh: '不要洋葱' },
          { id: 'no_pickles', en: 'No Pickles', zh: '不要酸黄瓜' },
          { id: 'no_tomatoes', en: 'No Tomatoes', zh: '不要番茄' },
          { id: 'extra_cheese', en: 'Extra Cheese', zh: '加芝士' },
          { id: 'add_bacon', en: 'Add Bacon', zh: '加培根' },
          { id: 'spicy', en: 'Make It Spicy', zh: '要辣味' },
          { id: 'gluten_free_bun', en: 'Gluten-Free Bun', zh: '无麸质面包' }
        ]
      },
      {
        id: 'sauce_mod',
        label: '酱料要求 Sauce',
        exclusive: false,
        options: [
          { id: 'no_mayo', en: 'No Mayo', zh: '不要蛋黄酱' },
          { id: 'sauce_side', en: 'Sauce on the Side', zh: '酱汁另放' },
          { id: 'extra_ketchup', en: 'Extra Ketchup', zh: '多加番茄酱' }
        ]
      },
      {
        id: 'side_mod',
        label: '小吃定制 Prep',
        exclusive: false,
        options: [
          { id: 'no_salt', en: 'No Salt', zh: '不加盐' },
          { id: 'extra_crispy', en: 'Extra Crispy', zh: '炸脆一点' },
          { id: 'ranch_side', en: 'Ranch on the Side', zh: '配田园酱' }
        ]
      },
      {
        id: 'soda_mod',
        label: '饮品定制 Drink Mod',
        exclusive: false,
        options: [
          { id: 'no_ice', en: 'No Ice', zh: '去冰' },
          { id: 'less_ice', en: 'Less Ice', zh: '少冰' },
          { id: 'with_lemon', en: 'With Lemon', zh: '加柠檬片' }
        ]
      }
    ]
  },

  bistro: {
    id: 'bistro',
    name: 'Bistro Lumière 现代西餐厅',
    enName: 'Bistro Lumière',
    icon: '🍽️',
    accent: '#2D5A4C',
    description: '进阶西餐正餐点单：牛排熟度、沙拉酱分装、过敏忌口、配菜替换与水饮',
    categories: [
      { id: 'entrees', label: '主菜前菜', enLabel: 'Mains & Starters' },
      { id: 'drinks', label: '酒水甜点', enLabel: 'Drinks & Dessert' }
    ],
    menu: [
      { id: 'ribeye', name: 'Ribeye Steak', zh: '肉眼牛排', price: 32.0, category: 'entrees', icon: '🥩', modGroups: ['doneness', 'bistro_mod'] },
      { id: 'salmon', name: 'Grilled Salmon', zh: '烤三文鱼', price: 24.5, category: 'entrees', icon: '🐟', modGroups: ['bistro_mod'] },
      { id: 'caesar_salad', name: 'Caesar Salad', zh: '凯撒沙拉', price: 13.0, category: 'entrees', icon: '🥗', modGroups: ['salad_mod'] },
      { id: 'pasta', name: 'Truffle Pasta', zh: '松露意面', price: 19.5, category: 'entrees', icon: '🍝', modGroups: ['bistro_mod'] },
      { id: 'tomato_soup', name: 'Tomato Soup', zh: '番茄浓汤', price: 8.5, category: 'entrees', icon: '🍲', modGroups: ['bistro_mod'] },
      { id: 'sparkling_water', name: 'Sparkling Water', zh: '气泡水', price: 4.5, category: 'drinks', icon: '🫧', modGroups: ['water_mod'] },
      { id: 'still_water', name: 'Still Water', zh: '矿泉水/静水', price: 3.5, category: 'drinks', icon: '💧', modGroups: ['water_mod'] },
      { id: 'red_wine', name: 'House Red Wine', zh: '店选红酒', price: 11.0, category: 'drinks', icon: '🍷', modGroups: [] },
      { id: 'tiramisu', name: 'Tiramisu', zh: '提拉米苏', price: 9.0, category: 'drinks', icon: '🍰', modGroups: ['dessert_mod'] }
    ],
    modifierGroups: [
      {
        id: 'doneness',
        label: '熟度 Doneness',
        exclusive: true,
        options: [
          { id: 'rare', en: 'Rare', zh: '一分熟' },
          { id: 'medium_rare', en: 'Medium Rare', zh: '三分熟' },
          { id: 'medium', en: 'Medium', zh: '五分熟' },
          { id: 'medium_well', en: 'Medium Well', zh: '七分熟' },
          { id: 'well_done', en: 'Well Done', zh: '全熟' }
        ]
      },
      {
        id: 'bistro_mod',
        label: '主菜定制 Kitchen Note',
        exclusive: false,
        options: [
          { id: 'sauce_side', en: 'Sauce on the Side', zh: '酱汁另放' },
          { id: 'no_garlic', en: 'No Garlic', zh: '不要大蒜' },
          { id: 'nut_allergy', en: 'Nut Allergy', zh: '坚果过敏' },
          { id: 'sub_veggies', en: 'Sub Steamed Veggies', zh: '配菜换时蔬' },
          { id: 'extra_parmesan', en: 'Extra Parmesan', zh: '多加帕玛森芝士' },
          { id: 'gluten_free', en: 'Gluten-Free', zh: '无麸质' }
        ]
      },
      {
        id: 'salad_mod',
        label: '沙拉定制 Salad Mod',
        exclusive: false,
        options: [
          { id: 'dressing_side', en: 'Dressing on the Side', zh: '沙拉酱另放' },
          { id: 'no_croutons', en: 'No Croutons', zh: '不要面包丁' },
          { id: 'add_chicken', en: 'Add Grilled Chicken', zh: '加烤鸡肉' }
        ]
      },
      {
        id: 'water_mod',
        label: '饮水要求 Water',
        exclusive: false,
        options: [
          { id: 'with_lemon', en: 'With Lemon', zh: '加柠檬片' },
          { id: 'no_ice', en: 'No Ice', zh: '不加冰' },
          { id: 'room_temp', en: 'Room Temp', zh: '常温' }
        ]
      },
      {
        id: 'dessert_mod',
        label: '甜点备注 Dessert',
        exclusive: false,
        options: [
          { id: 'two_spoons', en: 'Two Spoons', zh: '两把勺子' },
          { id: 'birthday_candle', en: 'Birthday Candle', zh: '插生日蜡烛' }
        ]
      }
    ]
  }
};

window.WaiterData.POS_ORDERS = [
  // ==================== CAFÉ ORDERS ====================
  {
    id: 'cafe-1',
    venue: 'cafe',
    difficulty: 1,
    customer: { name: 'Emma', role: '上班族', gender: 'female', avatar: '👩‍💼', mood: '友好温和' },
    transcript: 'Hi there! Could I get a medium iced latte with oat milk, please? Oh, and that will be to go.',
    zhTranslation: '你好！麻烦给我一杯中杯冰燕麦拿铁。哦，我要打包带走。',
    clues: ['medium', 'iced', 'latte', 'oat milk', 'to go'],
    keyPhrases: [
      { en: 'Could I get a ...', zh: '麻烦给我来一杯……（最地道点单开头）' },
      { en: 'to go', zh: '打包带走（美式高频）' }
    ],
    tipBonus: 3.0,
    expected: {
      orderType: 'togo',
      items: [
        { itemId: 'latte', qty: 1, mods: ['medium', 'iced', 'oat_milk'] }
      ]
    }
  },
  {
    id: 'cafe-2',
    venue: 'cafe',
    difficulty: 1,
    customer: { name: 'Daniel', role: '自由设计师', gender: 'male', avatar: '🧑‍🎨', mood: '轻松愉快' },
    transcript: 'Good morning! I will have a large hot Americano, no sugar, and one croissant warmed up. For here, please.',
    zhTranslation: '早上好！我要一杯大杯热美式，不加糖，再加一个加热的牛角可颂。堂食，谢谢。',
    clues: ['large', 'hot', 'Americano', 'no sugar', 'croissant', 'warmed up', 'For here'],
    keyPhrases: [
      { en: 'warmed up', zh: '加热一下（烘焙轻食高频）' },
      { en: 'For here', zh: '在这里吃 / 堂食' }
    ],
    tipBonus: 3.5,
    expected: {
      orderType: 'dinein',
      items: [
        { itemId: 'americano', qty: 1, mods: ['large', 'hot', 'no_sugar'] },
        { itemId: 'croissant', qty: 1, mods: ['warmed'] }
      ]
    }
  },
  {
    id: 'cafe-3',
    venue: 'cafe',
    difficulty: 2,
    customer: { name: 'Chloe', role: '大学生', gender: 'female', avatar: '👩‍🎓', mood: '语速偏快' },
    transcript: 'Hey! Can I do a small iced matcha latte, half sweet, with less ice and almond milk? Also a blueberry muffin, just to go.',
    zhTranslation: '嗨！给我来一杯小杯冰抹茶拿铁，半糖、少冰、换杏仁奶。再来一个蓝莓马芬，打包带走就行。',
    clues: ['small', 'iced', 'matcha latte', 'half sweet', 'less ice', 'almond milk', 'blueberry muffin', 'to go'],
    keyPhrases: [
      { en: 'Can I do a ...', zh: '我点一个……（口语极其常见）' },
      { en: 'half sweet, less ice', zh: '半糖、少冰' }
    ],
    tipBonus: 4.5,
    expected: {
      orderType: 'togo',
      items: [
        { itemId: 'matcha', qty: 1, mods: ['small', 'iced', 'almond_milk', 'half_sweet', 'less_ice'] },
        { itemId: 'muffin', qty: 1, mods: [] }
      ]
    }
  },
  {
    id: 'cafe-4',
    venue: 'cafe',
    difficulty: 2,
    customer: { name: 'Marcus', role: '健身教练', gender: 'male', avatar: '🧔', mood: '干脆利落' },
    transcript: 'Morning! I will take a large cold brew with an extra shot and skim milk, plus a toasted bagel with cream cheese. We are dining in today.',
    zhTranslation: '早！我要一杯大杯冷萃，加一份浓缩、配脱脂奶，再来一个烤贝果配奶油芝士。今天堂食。',
    clues: ['large', 'cold brew', 'extra shot', 'skim milk', 'toasted', 'bagel', 'cream cheese', 'dining in'],
    keyPhrases: [
      { en: 'extra shot', zh: '加一份意式浓缩咖啡' },
      { en: 'toasted bagel with cream cheese', zh: '烤贝果配奶油芝士' }
    ],
    tipBonus: 5.0,
    expected: {
      orderType: 'dinein',
      items: [
        { itemId: 'coldbrew', qty: 1, mods: ['large', 'skim_milk', 'extra_shot'] },
        { itemId: 'bagel', qty: 1, mods: ['toasted', 'cream_cheese'] }
      ]
    }
  },
  {
    id: 'cafe-5',
    venue: 'cafe',
    difficulty: 3,
    customer: { name: 'Hannah', role: '赶早班机旅客', gender: 'female', avatar: '🧳', mood: '边想边改口' },
    transcript: 'Hi, um, could I get a hot cappuccino—actually, sorry, make that a large iced mocha, decaf, with no whipped cream and vanilla syrup? And two croissants, warmed up, butter on the side. Definitely to go!',
    zhTranslation: '嗨，嗯，我要一杯热卡布奇诺——不对抱歉，换成大杯冰摩卡吧，低因、去奶油、加香草糖浆。再要两个可颂加热，黄油另放。一定要打包！',
    clues: ['actually, sorry, make that', 'large', 'iced', 'mocha', 'decaf', 'no whipped cream', 'vanilla syrup', 'two croissants', 'warmed up', 'butter on the side', 'to go'],
    keyPhrases: [
      { en: 'actually, make that...', zh: '其实还是换成……（高频改口陷阱！）' },
      { en: 'decaf / no whipped cream', zh: '低因 / 去奶油' }
    ],
    tipBonus: 6.5,
    expected: {
      orderType: 'togo',
      items: [
        { itemId: 'mocha', qty: 1, mods: ['large', 'iced', 'decaf', 'no_whip', 'vanilla_syrup'] },
        { itemId: 'croissant', qty: 2, mods: ['warmed', 'butter_side'] }
      ]
    }
  },
  {
    id: 'cafe-6',
    venue: 'cafe',
    difficulty: 3,
    customer: { name: 'Oliver', role: '英伦游客', gender: 'male', avatar: '🎩', mood: '优雅健谈' },
    transcript: 'Hello! Lovely place. We would like two medium hot cappuccinos with oat milk, no sugar, and one slice of cheesecake, please. We will have it here.',
    zhTranslation: '你好！这店真不错。我们想要两杯中杯热燕麦卡布奇诺，不要糖，再来一块芝士蛋糕。我们在这里吃。',
    clues: ['two', 'medium', 'hot', 'cappuccinos', 'oat milk', 'no sugar', 'cheesecake', 'have it here'],
    keyPhrases: [
      { en: 'We will have it here.', zh: '我们在这里吃（英式常见堂食说法）' },
      { en: 'one slice of cheesecake', zh: '一块芝士蛋糕' }
    ],
    tipBonus: 6.0,
    expected: {
      orderType: 'dinein',
      items: [
        { itemId: 'cappuccino', qty: 2, mods: ['medium', 'hot', 'oat_milk', 'no_sugar'] },
        { itemId: 'cheesecake', qty: 1, mods: [] }
      ]
    }
  },

  // ==================== DINER ORDERS ====================
  {
    id: 'diner-1',
    venue: 'diner',
    difficulty: 1,
    customer: { name: 'Jake', role: '大学生', gender: 'male', avatar: '🧢', mood: '爽朗热情' },
    transcript: 'Hey! Can I get a cheeseburger with no onions and extra cheese, plus a medium fries and a large cola with less ice? For here, please.',
    zhTranslation: '嘿！给我一个芝士汉堡，不要洋葱、多加芝士，再来一份中份薯条和一大杯少冰可乐。堂食，谢谢。',
    clues: ['cheeseburger', 'no onions', 'extra cheese', 'medium fries', 'large cola', 'less ice', 'For here'],
    keyPhrases: [
      { en: 'with no onions', zh: '不要洋葱' },
      { en: 'extra cheese', zh: '多加一份芝士' }
    ],
    tipBonus: 4.0,
    expected: {
      orderType: 'dinein',
      items: [
        { itemId: 'cheeseburger', qty: 1, mods: ['no_onions', 'extra_cheese'] },
        { itemId: 'fries', qty: 1, mods: ['medium'] },
        { itemId: 'coke', qty: 1, mods: ['large', 'less_ice'] }
      ]
    }
  },
  {
    id: 'diner-2',
    venue: 'diner',
    difficulty: 1,
    customer: { name: 'Maya', role: '程序员', gender: 'female', avatar: '👩‍💻', mood: '赶午休' },
    transcript: 'Hi! I would like a crispy chicken sandwich, make it spicy, no mayo, and a small diet cola with no ice. To go, please.',
    zhTranslation: '你好！我要一个脆鸡堡，做成辣的、不要蛋黄酱，配一小杯去冰无糖可乐。打包带走。',
    clues: ['crispy chicken sandwich', 'spicy', 'no mayo', 'small', 'diet cola', 'no ice', 'To go'],
    keyPhrases: [
      { en: 'make it spicy', zh: '做成辣味' },
      { en: 'no mayo', zh: '不要蛋黄酱' }
    ],
    tipBonus: 4.0,
    expected: {
      orderType: 'togo',
      items: [
        { itemId: 'chicken_sandwich', qty: 1, mods: ['spicy', 'no_mayo'] },
        { itemId: 'diet_coke', qty: 1, mods: ['small', 'no_ice'] }
      ]
    }
  },
  {
    id: 'diner-3',
    venue: 'diner',
    difficulty: 2,
    customer: { name: 'Liam', role: '带着朋友聚餐', gender: 'male', avatar: '🕶️', mood: '需求细致' },
    transcript: 'Could we do a veggie burger on a gluten-free bun, no tomatoes, sauce on the side? And large onion rings, extra crispy, with ranch on the side. Oh, and a medium lemonade with lemon. We are eating here.',
    zhTranslation: '我们要一个无麸质面包的素食汉堡，不要番茄、酱料另放。再来大份洋葱圈，炸脆一点、配田园酱。哦还有一杯中杯柠檬水加柠檬片。我们堂食。',
    clues: ['veggie burger', 'gluten-free bun', 'no tomatoes', 'sauce on the side', 'large onion rings', 'extra crispy', 'ranch on the side', 'medium lemonade', 'with lemon', 'eating here'],
    keyPhrases: [
      { en: 'sauce on the side', zh: '酱汁另外装（超级高频）' },
      { en: 'extra crispy', zh: '炸得更脆一点' }
    ],
    tipBonus: 5.5,
    expected: {
      orderType: 'dinein',
      items: [
        { itemId: 'veggie_burger', qty: 1, mods: ['gluten_free_bun', 'no_tomatoes', 'sauce_side'] },
        { itemId: 'onion_rings', qty: 1, mods: ['large', 'extra_crispy', 'ranch_side'] },
        { itemId: 'lemonade', qty: 1, mods: ['medium', 'with_lemon'] }
      ]
    }
  },
  {
    id: 'diner-4',
    venue: 'diner',
    difficulty: 2,
    customer: { name: 'Sophia', role: '年轻妈妈', gender: 'female', avatar: '👩', mood: '细心温柔' },
    transcript: 'Hi! Let me get two classic hot dogs with extra ketchup, a large French fries with no salt, and a small vanilla milkshake. All to go, please.',
    zhTranslation: '你好！给我来两个经典热狗，多加番茄酱；一份大份无盐薯条，还有一小杯香草奶昔。全部打包，谢谢。',
    clues: ['two classic hot dogs', 'extra ketchup', 'large French fries', 'no salt', 'small vanilla milkshake', 'to go'],
    keyPhrases: [
      { en: 'fries with no salt', zh: '不加盐的薯条（给小孩或低盐饮食常见）' },
      { en: 'All to go', zh: '全部打包' }
    ],
    tipBonus: 5.0,
    expected: {
      orderType: 'togo',
      items: [
        { itemId: 'hot_dog', qty: 2, mods: ['extra_ketchup'] },
        { itemId: 'fries', qty: 1, mods: ['large', 'no_salt'] },
        { itemId: 'milkshake', qty: 1, mods: ['small'] }
      ]
    }
  },
  {
    id: 'diner-5',
    venue: 'diner',
    difficulty: 3,
    customer: { name: 'Tyler', role: '下班饥肠辘辘', gender: 'male', avatar: '🎧', mood: '改口+连读' },
    transcript: 'Yo! I will grab a cheeseburger—add bacon, hold the pickles, hold the onions. Wait, scratch the cola, give me a large diet cola with less ice and lemon instead, plus medium fries extra crispy. Pack it up to go!',
    zhTranslation: '哟！给我一个芝士汉堡，加培根，不要酸黄瓜也不要洋葱。等等，可乐不要了，换成大杯无糖可乐、少冰加柠檬，再加中份超脆薯条。打包带走！',
    clues: ['cheeseburger', 'add bacon', 'hold the pickles', 'hold the onions', 'scratch the cola', 'large diet cola', 'less ice', 'lemon', 'medium fries', 'extra crispy', 'to go'],
    keyPhrases: [
      { en: 'hold the pickles', zh: '不要酸黄瓜（hold the... = 不要放某配料！）' },
      { en: 'scratch the cola', zh: '把可乐划掉/取消（地道美式口语）' }
    ],
    tipBonus: 7.0,
    expected: {
      orderType: 'togo',
      items: [
        { itemId: 'cheeseburger', qty: 1, mods: ['add_bacon', 'no_pickles', 'no_onions'] },
        { itemId: 'diet_coke', qty: 1, mods: ['large', 'less_ice', 'with_lemon'] },
        { itemId: 'fries', qty: 1, mods: ['medium', 'extra_crispy'] }
      ]
    }
  },

  // ==================== BISTRO ORDERS ====================
  {
    id: 'bistro-1',
    venue: 'bistro',
    difficulty: 1,
    customer: { name: 'Claire', role: '商务晚宴客人', gender: 'female', avatar: '👩‍🦰', mood: '优雅礼貌' },
    transcript: 'Good evening. I would love the ribeye steak cooked medium rare, with sauce on the side, and a sparkling water with lemon, no ice. We are dining in, of course.',
    zhTranslation: '晚上好。我想要一份三分熟的肉眼牛排，酱汁另放，再来一杯气泡水加柠檬片、不要冰。当然是堂食。',
    clues: ['ribeye steak', 'medium rare', 'sauce on the side', 'sparkling water', 'with lemon', 'no ice', 'dining in'],
    keyPhrases: [
      { en: 'cooked medium rare', zh: '三分熟（西餐牛排最高频熟度）' },
      { en: 'sparkling water with lemon', zh: '加柠檬片的气泡水' }
    ],
    tipBonus: 6.0,
    expected: {
      orderType: 'dinein',
      items: [
        { itemId: 'ribeye', qty: 1, mods: ['medium_rare', 'sauce_side'] },
        { itemId: 'sparkling_water', qty: 1, mods: ['with_lemon', 'no_ice'] }
      ]
    }
  },
  {
    id: 'bistro-2',
    venue: 'bistro',
    difficulty: 2,
    customer: { name: 'David', role: '注重饮食健康', gender: 'male', avatar: '👨‍💼', mood: '讲究细节' },
    transcript: 'Hi! For me, a Caesar salad with dressing on the side, no croutons, and add grilled chicken. Also a still water, room temp. Dining in, thank you.',
    zhTranslation: '你好！我要一份凯撒沙拉，沙拉酱另放、不要面包丁、加烤鸡肉。再来一杯常温矿泉水。堂食，谢谢。',
    clues: ['Caesar salad', 'dressing on the side', 'no croutons', 'add grilled chicken', 'still water', 'room temp', 'Dining in'],
    keyPhrases: [
      { en: 'dressing on the side', zh: '沙拉酱另外装' },
      { en: 'still water, room temp', zh: '常温静水/矿泉水' }
    ],
    tipBonus: 6.5,
    expected: {
      orderType: 'dinein',
      items: [
        { itemId: 'caesar_salad', qty: 1, mods: ['dressing_side', 'no_croutons', 'add_chicken'] },
        { itemId: 'still_water', qty: 1, mods: ['room_temp'] }
      ]
    }
  },
  {
    id: 'bistro-3',
    venue: 'bistro',
    difficulty: 2,
    customer: { name: 'Elena', role: '美食博主', gender: 'female', avatar: '📸', mood: '热情健谈' },
    transcript: 'Everything looks amazing! I will do the grilled salmon—could we sub steamed veggies and make sure there is no garlic? Oh, I also have a nut allergy. And one house red wine, please. For here.',
    zhTranslation: '看起来都超棒！我点烤三文鱼——能把配菜换成清蒸时蔬并且不放蒜吗？哦，我还对坚果过敏。再来一杯店选红酒，堂食。',
    clues: ['grilled salmon', 'sub steamed veggies', 'no garlic', 'nut allergy', 'house red wine', 'For here'],
    keyPhrases: [
      { en: 'sub steamed veggies', zh: '把默认配菜换成时蔬（sub = substitute）' },
      { en: 'I have a nut allergy', zh: '我对坚果过敏（后厨必须备注！）' }
    ],
    tipBonus: 7.5,
    expected: {
      orderType: 'dinein',
      items: [
        { itemId: 'salmon', qty: 1, mods: ['sub_veggies', 'no_garlic', 'nut_allergy'] },
        { itemId: 'red_wine', qty: 1, mods: [] }
      ]
    }
  },
  {
    id: 'bistro-4',
    venue: 'bistro',
    difficulty: 3,
    customer: { name: 'Arthur', role: '庆生情侣', gender: 'male', avatar: '🤵', mood: '浪漫周到' },
    transcript: 'Good evening! We are celebrating a birthday here tonight. Could we get one truffle pasta, gluten-free with extra parmesan, one ribeye steak medium well, and a tiramisu with two spoons and a birthday candle? All for here, of course!',
    zhTranslation: '晚上好！我们今晚在这儿过生日。麻烦来一份无麸质松露意面、多加帕玛森芝士，一份七分熟肉眼牛排，还有一份提拉米苏，给两把勺子并插一根生日蜡烛。全都是堂食！',
    clues: ['truffle pasta', 'gluten-free', 'extra parmesan', 'ribeye steak', 'medium well', 'tiramisu', 'two spoons', 'birthday candle', 'for here'],
    keyPhrases: [
      { en: 'medium well', zh: '七分熟' },
      { en: 'with two spoons and a birthday candle', zh: '两把勺子加一根生日蜡烛' }
    ],
    tipBonus: 9.0,
    expected: {
      orderType: 'dinein',
      items: [
        { itemId: 'pasta', qty: 1, mods: ['gluten_free', 'extra_parmesan'] },
        { itemId: 'ribeye', qty: 1, mods: ['medium_well'] },
        { itemId: 'tiramisu', qty: 1, mods: ['two_spoons', 'birthday_candle'] }
      ]
    }
  },
  {
    id: 'bistro-5',
    venue: 'bistro',
    difficulty: 3,
    customer: { name: 'Rachel', role: '外带晚餐顾客', gender: 'female', avatar: '🧥', mood: '利落改口' },
    transcript: 'Hi there, I am grabbing dinner to take home. Can I get two tomato soups with no garlic—oh, actually, make that just one tomato soup, no garlic, and one truffle pasta with sauce on the side and extra parmesan? All to go, please.',
    zhTranslation: '你好，我买份晚餐带回家。给我两份不要蒜的番茄浓汤——哦其实只要一份番茄浓汤、不要蒜，再加一份松露意面，酱汁另放、多加帕玛森芝士。全部打包带走。',
    clues: ['take home', 'actually, make that just one', 'tomato soup', 'no garlic', 'truffle pasta', 'sauce on the side', 'extra parmesan', 'to go'],
    keyPhrases: [
      { en: 'grabbing dinner to take home', zh: '买晚餐带回家（= to go）' },
      { en: 'actually, make that just one', zh: '其实改成只要一份就好' }
    ],
    tipBonus: 8.0,
    expected: {
      orderType: 'togo',
      items: [
        { itemId: 'tomato_soup', qty: 1, mods: ['no_garlic'] },
        { itemId: 'pasta', qty: 1, mods: ['sauce_side', 'extra_parmesan'] }
      ]
    }
  }
];
