window.TIDELINE_SPECIES = {
  "museum": "盐雾自然史馆",
  "site": "望汐湾（虚构）",
  "exhibit": "潮池展厅 03",
  "notice": "物种为真实常见名的展陈原型；潮窗与形态均为本单原创演示设定，不是实测生态记录或物种鉴定依据。",
  "species": [
    {
      "id": "barnacle",
      "number": 1,
      "name": "藤壶",
      "english": "BARNACLE",
      "zone": "高潮带",
      "rule": {
        "operator": "lte",
        "threshold": 2.05
      },
      "ruleText": "h ≤ 2.05 m",
      "position": {
        "x": 230,
        "y": 560,
        "markerX": 203,
        "markerY": 515
      },
      "behaviour": "sessile",
      "inactiveStyle": "dim",
      "summary": "壳口四周有一圈细密的接缝。退潮时它关紧壳口，把潮水留在里面；涨潮后蔓足伸出，在水里筛食。",
      "note": "它把壳长成一座小小的火山，专挑浪打得着、太阳也晒得到的高处。"
    },
    {
      "id": "chiton",
      "number": 2,
      "name": "石鳖",
      "english": "CHITON",
      "zone": "中潮带",
      "rule": {
        "operator": "lte",
        "threshold": 1.45
      },
      "ruleText": "h ≤ 1.45 m",
      "position": {
        "x": 366,
        "y": 662,
        "markerX": 337,
        "markerY": 625
      },
      "behaviour": "sessile",
      "inactiveStyle": "dim",
      "summary": "八块背板像瓦片一样排开，边缘压着一圈肉质的环带。它贴着岩面慢慢刮食藻类，被浪掀动时会把身体卷紧。",
      "note": "远看像一枚被海水磨圆的石子，细看才见背上八块甲片。"
    },
    {
      "id": "anemone",
      "number": 3,
      "name": "海葵",
      "english": "ANEMONE",
      "zone": "低潮带 · 小洼",
      "rule": {
        "operator": "lte",
        "threshold": 0.95
      },
      "ruleText": "h ≤ 0.95 m",
      "position": {
        "x": 274,
        "y": 769,
        "markerX": 247,
        "markerY": 731
      },
      "behaviour": "anemone",
      "inactiveStyle": "dim",
      "summary": "基盘固定在小洼里，触手随水摆动。水退后触手向中心收拢，像一小片皱起的绒；水一涨，又重新打开。",
      "note": "它不追潮，只等潮水把食物送到触手边。"
    },
    {
      "id": "hermit",
      "number": 4,
      "name": "寄居蟹",
      "english": "HERMIT CRAB",
      "zone": "低潮带",
      "rule": {
        "operator": "lte",
        "threshold": 0.62
      },
      "ruleText": "h ≤ 0.62 m",
      "position": {
        "x": 426,
        "y": 836,
        "markerX": 400,
        "markerY": 802
      },
      "behaviour": "crab",
      "inactiveStyle": "dim",
      "summary": "它背着借来的螺壳在潮线附近走动，遇到更大的壳会停下来打量。退潮时活动最频繁，受惊就缩进壳里。",
      "note": "壳不是它的，房子却挑得很仔细：轻一点、大一点、转转看合不合身。"
    },
    {
      "id": "egret",
      "number": 5,
      "name": "白鹭",
      "english": "LITTLE EGRET",
      "zone": "浅水 · 低潮",
      "rule": {
        "operator": "lte",
        "threshold": 0.7
      },
      "ruleText": "h ≤ 0.70 m",
      "position": {
        "x": 584,
        "y": 800,
        "markerX": 673,
        "markerY": 735
      },
      "behaviour": "bird",
      "inactiveStyle": "hide",
      "summary": "长腿、长颈和一根向后拖的饰羽。它在浅水里慢慢走，忽然低头，把小鱼从水面上叼起来。",
      "note": "它只在浅水边出现；水一深，就只剩一圈涟漪。"
    },
    {
      "id": "mullet",
      "number": 6,
      "name": "梭鱼",
      "english": "MULLET",
      "zone": "水面 · 高潮",
      "rule": {
        "operator": "gte",
        "threshold": 1.55
      },
      "ruleText": "h ≥ 1.55 m",
      "position": {
        "x": 548,
        "y": 742,
        "markerX": 570,
        "markerY": 706
      },
      "behaviour": "fish",
      "inactiveStyle": "hide",
      "summary": "成群贴着水面游动，背脊在光里一闪一闪。涨潮时才越过岩槛，进入潮池上方的浅水。",
      "note": "水涨到一定高度，它们才来；水退下去，又像从未来过。"
    }
  ]
};
