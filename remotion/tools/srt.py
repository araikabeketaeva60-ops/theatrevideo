"""SUBTITLES_KZ.srt — сөйлеген сөзге дәл сәйкес."""
import sys
from timeline import words as w
L=[(0,w["bere"],"ЖИ сізге әлсіз жауап"),(w["bere"],50,"бере ме?"),(w["masele1"],w["masele2"]-3,"Мәселе ЖИ-де емес."),(w["masele2"],140,"Мәселе — промптта."),
(w["sondyqtan"],w["mugalimderge"],"Сондықтан мен"),(w["mugalimderge"],w["elu"],"мұғалімдерге арналған"),(w["elu"],268,"50 дайын промпт жинадым."),
(w["qmj"],w["test"],"ҚМЖ,"),(w["test"],w["bagalau"],"тест,"),(w["bagalau"],w["jumys"],"бағалау, көрнекілік,"),(w["jumys"],w["tipti"],"жұмыс парағы, видео,"),(w["tipti"],432,"тіпті сайт жасауға дейін."),
(w["koshiresiz"],w["jaqsha"]-2,"Көшіресіз,"),(w["jaqsha"],w["auys"],"жақшадағыны өз сабағыңызға"),(w["auys"],549,"ауыстырасыз, болды."),
(w["jinaq"],580,"Жинақ тегін."),(w["pikirge"],w["men2"],"Пікірге “ПРОМПТ” деп жазыңыз,"),(w["men2"],669,"мен Direct-ке жіберемін.")]
def t(f): ms=round(f*1000/30); return f"{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}"
open(sys.argv[1],"w",encoding="utf-8").write("\n".join(f"{i}\n{t(a)} --> {t(b)}\n{x}\n" for i,(a,b,x) in enumerate(L,1)))
