const EVENT = {
  "times": [
    "19:00",
    "20:00",
    "20:15",
    "20:50",
    "21:00",
    "22:00",
    "—"
  ],
  "groups": [
    "Նեթվորքինգ",
    "Պաշտոնական բացում",
    "Զեկուցումներ",
    "Ստորագրում",
    "Պանելային քննարկումներ",
    "Մեգա փարթի",
    "Առանց ֆիքսված ժամի"
  ],
  "cues": [
    {
      "id": "network",
      "group": 0,
      "kind": "loop",
      "label": "AAREA և հովանավորներ"
    },
    {
      "id": "anthem",
      "group": 1,
      "kind": "flag",
      "label": "ՀՀ օրհներգ"
    },
    {
      "id": "babken",
      "group": 1,
      "kind": "welcome",
      "label": "Բաբկեն Թունյան",
      "people": [
        {
          "name": "Բաբկեն Թունյան",
          "role": "ՀՀ ԱԺ տնտեսական հարցերի մշտական հանձնաժողովի նախագահ",
          "photo": "babken",
          "focus": 0.54
        }
      ],
      "topic": ""
    },
    {
      "id": "suren",
      "group": 1,
      "kind": "welcome",
      "label": "Սուրեն Թովմասյան",
      "people": [
        {
          "name": "Սուրեն Թովմասյան",
          "role": "ՀՀ Կադաստրի կոմիտեի նախագահ",
          "photo": "suren",
          "focus": 0.72
        }
      ],
      "topic": ""
    },
    {
      "id": "mnatsakanyan",
      "group": 1,
      "kind": "video",
      "label": "Արթուր Մնացականյան",
      "people": [
        {
          "name": "Արթուր Մնացականյան",
          "role": "AAREA Խորհրդի նախագահ",
          "photo": "mnatsakanyan",
          "focus": 0.3
        }
      ],
      "topic": "ԱՄՆ"
    },
    {
      "id": "london",
      "group": 1,
      "kind": "video",
      "label": "Տեսաուղերձ",
      "people": [
        {
          "name": "",
          "role": "",
          "photo": "",
          "focus": 0.3
        }
      ],
      "topic": ""
    },
    {
      "id": "andranik",
      "group": 2,
      "kind": "talk",
      "label": "Անդրանիկ Հարությունով",
      "people": [
        {
          "name": "Անդրանիկ Հարությունով",
          "role": "AAREA Խորհրդի անդամ · Հիմնադիր – Silver REA",
          "photo": "andranik",
          "focus": 0.3
        }
      ],
      "topic": "Աշխատանք պետական մարմինների հետ․ պետություն-մասնավոր երկխոսության ներուժը"
    },
    {
      "id": "arayik",
      "group": 2,
      "kind": "talk",
      "label": "Արայիկ Գոջաբաշյան",
      "people": [
        {
          "name": "Արայիկ Գոջաբաշյան",
          "role": "Հիմնադիր – ARGO Realty",
          "photo": "arayik",
          "focus": 0.3
        }
      ],
      "topic": "Անշարժ գույքի շուկան արհեստական բանականության դարաշրջանում"
    },
    {
      "id": "ara",
      "group": 2,
      "kind": "talk",
      "label": "Արա Ջուջուկյան",
      "people": [
        {
          "name": "Արա Ջուջուկյան",
          "role": "AAREA Խորհրդի անդամ · Տնօրեն – Banali",
          "photo": "ara",
          "focus": 0.12
        }
      ],
      "topic": "Անշարժ գույքի շուկա․ էկոհամակարգային մոտեցումը՝ զարգացման նոր փուլ"
    },
    {
      "id": "arsen",
      "group": 2,
      "kind": "talk",
      "label": "Արսեն Ավետիսյան",
      "people": [
        {
          "name": "Արսեն Ավետիսյան",
          "role": "AAREA Խորհրդի անդամ · Տնօրեն – Red Invest Group",
          "photo": "arsen",
          "focus": 0.3
        }
      ],
      "topic": "Անշարժ գույքի շուկայի վերլուծություն, տարվա ամփոփում, զարգացման միտումներ"
    },
    {
      "id": "meri",
      "group": 2,
      "kind": "talk",
      "label": "Մերի Մովսիսյան",
      "people": [
        {
          "name": "Մերի Մովսիսյան",
          "role": "Հիմնադիր – MERI MOVS",
          "photo": "meri",
          "focus": 0.3
        }
      ],
      "topic": "Անշարժ գույք առանց սահմանների․ միջազգային ներդրումների ներգրավման մեխանիկան"
    },
    {
      "id": "signing",
      "group": 3,
      "kind": "title",
      "label": "Հանդիսավոր ստորագրում",
      "topic": "Անդամակցության համաձայնագրերի հանդիսավոր ստորագրում"
    },
    {
      "id": "panel1",
      "group": 4,
      "kind": "panel",
      "label": "Քննարկում 1",
      "topic": "Պետություն-մասնավոր փոխգործակցություն․ շուկան՝ նոր կարգավորումների համատեքստում",
      "people": [
        {
          "name": "",
          "role": "",
          "photo": "",
          "focus": 0.3
        },
        {
          "name": "",
          "role": "",
          "photo": "",
          "focus": 0.3
        },
        {
          "name": "",
          "role": "",
          "photo": "",
          "focus": 0.3
        },
        {
          "name": "",
          "role": "",
          "photo": "",
          "focus": 0.3
        }
      ]
    },
    {
      "id": "panel2",
      "group": 4,
      "kind": "panel",
      "label": "Քննարկում 2",
      "topic": "Հայաստանն անշարժ գույքի միջազգային ներդրումների քարտեզի վրա",
      "people": [
        {
          "name": "",
          "role": "",
          "photo": "",
          "focus": 0.3
        },
        {
          "name": "",
          "role": "",
          "photo": "",
          "focus": 0.3
        },
        {
          "name": "",
          "role": "",
          "photo": "",
          "focus": 0.3
        },
        {
          "name": "",
          "role": "",
          "photo": "",
          "focus": 0.3
        }
      ]
    },
    {
      "id": "party",
      "group": 5,
      "kind": "loop",
      "label": "AAREA և հովանավորներ"
    },
    {
      "id": "ameria",
      "group": 6,
      "kind": "talk",
      "label": "Լրացուցիչ ելույթ",
      "people": [
        {
          "name": "",
          "role": "",
          "photo": "",
          "focus": 0.3
        }
      ],
      "topic": ""
    }
  ],
  "online": true
};
const CREDITS = {
  "babken": "https://www.parliament.am/hy/parliament-members/parliament-members/1587/biography/",
  "suren": "https://cadastre.gov.am/սուրեն-վլադիմիրի-թովմասյան",
  "arayik": "https://ar-go.am/team",
  "arsen": "https://www.redinvest.am/about",
  "meri": "https://www.merimovs.ru/ru/about",
  "andranik": "https://aarea.am/board",
  "ara": "https://aarea.am/board",
  "mnatsakanyan": "https://aarea.am/board"
};
