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
      "id": "nane",
      "group": 1,
      "kind": "welcome",
      "label": "Նանե Ղազարյան",
      "people": [
        {
          "name": "Նանե Ղազարյան",
          "role": "ՀՀ կադաստրի կոմիտեի ղեկավարի տեղակալ",
          "photo": "nane",
          "focus": 0.3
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
      "label": "Արթուր Օհաննեսյան",
      "people": [
        {
          "name": "Արթուր Օհաննեսյան",
          "role": "",
          "photo": "",
          "focus": 0.3
        }
      ],
      "topic": "Լոնդոն"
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
          "role": "AAREA Խորհրդի անդամ · Հիմնադիր և տնօրեն – RED Invest Group",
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
          "name": "Գարեգին Խումարյան",
          "role": "AAREA տնօրեն",
          "photo": "garegin",
          "focus": 0.3
        },
        {
          "name": "Բաբկեն Թունյան",
          "role": "ՀՀ ԱԺ տնտեսական հարցերի մշտական հանձնաժողովի նախագահ",
          "photo": "babken",
          "focus": 0.54
        },
        {
          "name": "Նանե Ղազարյան",
          "role": "ՀՀ կադաստրի կոմիտեի ղեկավարի տեղակալ",
          "photo": "nane",
          "focus": 0.3
        },
        {
          "name": "Գուրգեն Գրիգորյան",
          "role": "Կառուցապատողների հայկական ասոցիացիայի նախագահ",
          "photo": "gurgen",
          "focus": 0.3
        },
        {
          "name": "Անդրանիկ Հարությունով",
          "role": "AAREA Խորհրդի անդամ · Հիմնադիր – Silver REA",
          "photo": "andranik",
          "focus": 0.3
        },
        {
          "name": "Արսեն Ավետիսյան",
          "role": "AAREA Խորհրդի անդամ · Հիմնադիր և տնօրեն – RED Invest Group",
          "photo": "arsen",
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
          "name": "Մերի Մովսիսյան",
          "role": "Հիմնադիր – MERI MOVS",
          "photo": "meri",
          "focus": 0.3
        },
        {
          "name": "Գոհար Հակոբյան",
          "role": "Գործառնական տնօրեն – Demar Real Estate",
          "photo": "gohar",
          "focus": 0.46
        },
        {
          "name": "Կիմա Վաղարշակյան",
          "role": "Բիզնեսի զարգացման տնօրեն – Domar Group",
          "photo": "kima",
          "focus": 0.61
        },
        {
          "name": "Վահրամ Գևորգյան",
          "role": "Երկարաժամկետ բանկինգի թրայբի ղեկավար – Ameriabank",
          "photo": "vahram",
          "focus": 0.1
        },
        {
          "name": "Համլետ Խնկոյան",
          "role": "Հիմնադիր – Toon Expo",
          "photo": "hamlet",
          "focus": 0.035
        },
        {
          "name": "Ռուստամ Գրիգորյան",
          "role": "Հիմնադիր – Calibri group",
          "photo": "rustam",
          "focus": 0.3
        },
        {
          "name": "Արսեն Ավետիսյան",
          "role": "AAREA Խորհրդի անդամ · Հիմնադիր և տնօրեն – RED Invest Group",
          "photo": "arsen",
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
      "label": "Ամերիաբանկ",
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
  "online": true,
  "alternatives": {
    "nane": {
      "id": "suren",
      "group": 1,
      "kind": "welcome",
      "label": "Սուրեն Թովմասյան",
      "people": [
        {
          "name": "Սուրեն Թովմասյան",
          "role": "ՀՀ կադաստրի կոմիտեի ղեկավար",
          "photo": "suren",
          "focus": 0.72
        }
      ],
      "topic": ""
    },
    "panel1": {
      "id": "panel1",
      "group": 4,
      "kind": "panel",
      "label": "Քննարկում 1",
      "topic": "Պետություն-մասնավոր փոխգործակցություն․ շուկան՝ նոր կարգավորումների համատեքստում",
      "people": [
        {
          "name": "Գարեգին Խումարյան",
          "role": "AAREA տնօրեն",
          "photo": "garegin",
          "focus": 0.3
        },
        {
          "name": "Սուրեն Թովմասյան",
          "role": "ՀՀ կադաստրի կոմիտեի ղեկավար",
          "photo": "suren",
          "focus": 0.72
        },
        {
          "name": "Գուրգեն Գրիգորյան",
          "role": "Կառուցապատողների հայկական ասոցիացիայի նախագահ",
          "photo": "gurgen",
          "focus": 0.3
        },
        {
          "name": "Անդրանիկ Հարությունով",
          "role": "AAREA Խորհրդի անդամ · Հիմնադիր – Silver REA",
          "photo": "andranik",
          "focus": 0.3
        },
        {
          "name": "Արսեն Ավետիսյան",
          "role": "AAREA Խորհրդի անդամ · Հիմնադիր և տնօրեն – RED Invest Group",
          "photo": "arsen",
          "focus": 0.3
        }
      ]
    }
  }
};
const CREDITS = {
  "babken": "https://www.parliament.am/hy/parliament-members/parliament-members/1587/biography/",
  "suren": "https://cadastre.gov.am/սուրեն-վլադիմիրի-թովմասյան",
  "arayik": "https://ar-go.am/team",
  "arsen": "https://www.redinvest.am/about",
  "meri": "https://www.merimovs.ru/ru/about",
  "andranik": "https://aarea.am/board",
  "ara": "https://aarea.am/board",
  "mnatsakanyan": "https://aarea.am/board",
  "garegin": "https://shamshyan.com/hy/article/2026/11/02/1315928",
  "gurgen": "https://employers.am/am/about-us/ruea-board-am",
  "rustam": "https://www.calibri.am/am/about",
  "vahram": "https://ameriabank.am/media-room/articleid/1890/loan-refinancing-part-2",
  "nane": "https://www.linkedin.com/posts/naneh-ghazaryan-9286b1230_im-happy-to-share-that-im-starting-a-new-activity-7104166211592073216-mCoa"
};
