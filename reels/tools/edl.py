# -*- coding: utf-8 -*-
"""Edit Decision List: which parts of the source take are kept, and what is said in each.

Times are seconds in the ORIGINAL phone recording (IMG_0573.mp4).
Pauses, breaths and the filler "деген сияқты" are removed; the speech itself is untouched.
`words` are the spoken words as captions should show them; `say` (optional) is how a
word sounds, used only for forced alignment (e.g. "7-сыныпқа" is spoken "жетінші сыныпқа").
"""

SEGMENTS = [
    # id,  src_in, src_out, text
    ("hook",     1.45,  5.30, "Осы уақытқа дейін мен ЖИ-ге қате жазып келген екен."),
    ("before1",  5.60,  7.33, "Мен бұлай жазатынмын:"),
    ("before2",  7.53,  9.38, "«7-сыныпқа тест құрастырып бер»."),
    ("before3", 10.12, 14.88, "Бұл тест сұрақтың жауабы жалпыға бірдей, кез келген сыныпқа жарай беретін тест сұрақтары."),
    ("problem", 15.78, 19.42, "Ал ЖИ менің сыныбымды, тақырыбымды, уақытымды білмейді ғой?"),
    ("hack1",   20.18, 22.68, "Енді соңына бір ғана сөйлем қосамын:"),
    ("hack2",   23.13, 26.17, "«Бастамас бұрын 3 нақтылау сұрағын қой»."),
    ("ask",     26.85, 30.92, "Ол өзі сұрайды: қай тақырып, қандай деңгей, неше минут."),
    ("answer",  31.98, 33.22, "Мен жауап беремін."),
    ("result",  33.68, 37.15, "Нәтижесі — дәл менің сыныбыма керекті тест."),
    ("cta1",    38.03, 41.42, "Осындай дайын промпттарды мұғалімдерге арнап тегін жинап жатырмын,"),
    ("cta2",    41.64, 45.60, "әзірге осы бір сөйлемді сақтап алыңыз."),
]

# How some written tokens are pronounced (for the aligner only)
SAY = {
    "«7-сыныпқа": "жетінші сыныпқа",
    "3": "үш",
    "ЖИ-ге": "жиге",
    "ЖИ": "жи",
}

TRANSLIT = {
    'а': 'a', 'ә': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'ғ': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo',
    'ж': 'zh', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'қ': 'q', 'л': 'l', 'м': 'm', 'н': 'n',
    'ң': 'n', 'о': 'o', 'ө': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ұ': 'u',
    'ү': 'u', 'ф': 'f', 'х': 'h', 'һ': 'h', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'sh', 'ъ': '',
    'ы': 'y', 'і': 'i', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya',
}


def romanize(word: str) -> str:
    w = SAY.get(word, word)
    out = []
    for ch in w.lower():
        if ch in TRANSLIT:
            out.append(TRANSLIT[ch])
        elif 'a' <= ch <= 'z':
            out.append(ch)
        elif ch == ' ':
            out.append('')
    return ''.join(out)
