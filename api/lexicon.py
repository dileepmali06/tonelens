import math
import re

POSITIVE: dict[str, float] = {}

_POS_STRONG = """
zabardast jabardast zabardust jabardust shandar shaandaar shandaar shaandar behtareen behtreen behtarin
lajawab lajawaab lajwab kamaal kamal kamaaal dhamaal dhamal dhamakedar dhamakedaar mazedaar mazedar majedar
majedaar excellent excelent exellent awesome awsome awsm osm osum amazing amazng amazin outstanding superb
fantastic fantabulous perfect perfecto best bestest loved love lovely mindblowing brilliant briliant marvellous
marvelous wonderful wondrful terrific phenomenal incredible flawless topnotch firstclass
"""
_POS_CLEAR = """
accha achha acha achchha achcha acchaa achhaa accha acchi achhi achi achchhi acche achhe ache achche
badhiya badiya badia bdiya badiyaa badhia badhiyaa badiyaaa mast masst mazza maza mazaa majja maja
good gud goood nice nyc niceee great grt happy khush khushi khushh satisfied satisfy satisfying santusht
fast faster quick quickly speedy smooth smoothly fresh freshly tasty testy tasteful swadisht swadist
delicious yummy yum comfortable comfy aaramdayak sundar sunder khubsurat khoobsurat beautiful pretty
pyara pyaara pyari pyaari cute worth worthy worthit genuine authentic helpful polite cooperative courteous
friendly recommend recommended recommending affordable reasonable durable mazboot majboot sturdy solid
premium classy stylish elegant clean saaf safai neat tidy hygienic accurate correct proper properly
impressive impressed recommendable valuable useful upyogi kaamyaab successful reliable trustworthy
bharosemand imaandaar honest fair superfast lightweight sharp crisp bright clear loud powerful
efficient convenient easy aasaan asaan simple handy spacious soft softt stunning gorgeous
"""
_POS_MILD = """
theek thik thikk theekk fine ok okay okk okie sahi shi sahii decent alright
sasta saste sasti wah waah wow woww thanks thank thankyou thanku thnx thx dhanyawad dhanyavad
shukriya shukria original asli sufficient enough timely
"""

NEGATIVE: dict[str, float] = {}

_NEG_STRONG = """
bakwas bakwaas bakvas bakwass bekaar bekar bekaarr bekr ghatiya ghatia ghtiya ghatiyaa ghatiyaaa wahiyat
wahiyaat vahiyat bekaaar worst wrost worstt pathetic horrible horible terrible terible disgusting
disgusted gross fraud froud frod scam scammer scammed chor chori chorr dhoka dhokha dhokebaaz dhokebaj
dokha loot looot lootere lootera lutera bogus rubbish garbage trash kachra kachara useless faltu faaltu
falthu nalayak nikamma nikamme barbaad barbad barbaadi ruined awful nasty cheated cheating cheat
lootmaar fake fakee duplicate dupliate counterfeit hate hated nafrat irritating irritate irritated
annoying annoyed frustrating frustrated pakau pakaau sadela rotten spoiled spoilt
"""
_NEG_CLEAR = """
kharab khrab kharaab kharb khraab bad bekaarr poor waste wasted wastage late laate delay delayed
delays deri slow slowww slowly sluggish broken toota tuta tooti tuti toote tute phata phati fata fati
damaged damage defective faulty kharabi problem problems issue issues dikkat dikat pareshani pareshaan
pareshan pareshaani takleef taklif gussa naraz naraaz angry disappointed disappointing disappointment
disappoint regret regretted pachtava pachtaya mehenga mehnga mahanga mehanga mahenga costly overpriced
expensive overrated basi baasi stale undercooked uncooked kaccha kacha jala burnt burned soggy oily
crash crashes crashed crashing hang hangs hanging lag lags laggy lagging bug bugs buggy glitch glitches
error errors stuck freeze freezes frozen rude badtameez badtamiz badtameezi arrogant unprofessional
careless lazy ignore ignored ignoring wrong galat incorrect missing gayab cancel cancelled canceled
cancellation boring bore bored dull weak kamzor kamjor flimsy leaking leak leaks dirty
ganda gandi gande gandagi unhygienic smelly badboo badbu smell noisy heating overheating overheat
drain draining sad dukh dukhi udaas udas upset unhappy dissatisfied unsatisfied loss nuksaan nuksan
nukasan shikayat complaint complain complained uncomfortable tight loose fade faded faulty unsafe
dangerous risky misleading outdated spam
"""
_NEG_MILD = """
thanda thandi average avg ordinary mediocre meh lacking
confusing confused complicated difficult mushkil
"""


def _load(target: dict[str, float], text: str, weight: float) -> None:
    for word in text.split():
        target.setdefault(word.lower(), weight)


_load(POSITIVE, _POS_STRONG, 3.0)
_load(POSITIVE, _POS_CLEAR, 2.0)
_load(POSITIVE, _POS_MILD, 1.0)
_load(NEGATIVE, _NEG_STRONG, 3.0)
_load(NEGATIVE, _NEG_CLEAR, 2.0)
_load(NEGATIVE, _NEG_MILD, 1.0)

_DEFECTS = """
scratch scratches scratched scratchy dent dents dented crack cracks cracked chipped peeling creak creaks
creaking creaky squeak squeaks squeaking squeaky noisy loose dheela dheeli dheele wobbly wobble shaky
leak leaks leaking leakage rust rusted rusty jang stain stains stained daag dag badbu smelly stinks
incomplete missing gayab nakli fake duplicate refurbished torn ripped faded bent tedha tedhi tedhe
flimsy kamzor substandard inferior lowgrade unfinished uneven rough malfunction malfunctioning
"""
_load(NEGATIVE, _DEFECTS, 2.0)

PHRASES: dict[str, float] = {
    "paisa vasool": 3,
    "paise vasool": 3,
    "paisa wasool": 3,
    "paisa vasul": 3,
    "value for money": 3,
    "worth the money": 3,
    "worth it": 2.5,
    "maza aa gaya": 3,
    "mazaa aa gaya": 3,
    "maja aa gaya": 3,
    "mazza aa gaya": 3,
    "dil khush": 3,
    "dil jeet liya": 3,
    "must buy": 3,
    "must watch": 3,
    "must try": 3,
    "highly recommend": 3,
    "highly recommended": 3,
    "time pe": 2,
    "time par": 2,
    "time se": 2,
    "on time": 2,
    "jaldi aa gaya": 2.5,
    "jaldi aaya": 2,
    "jaldi mila": 2,
    "before time": 2.5,
    "time se pehle": 2.5,
    "good quality": 2.5,
    "best quality": 3,
    "quality achhi": 2.5,
    "quality accha": 2.5,
    "top class": 3,
    "first class": 3,
    "ek number": 3,
    "no complaints": 2.5,
    "no complaint": 2.5,
    "koi shikayat nahi": 2.5,
    "koi dikkat nahi": 2,
    "koi problem nahi": 2,
    "no issues": 2,
    "no issue": 2,
    "works fine": 2,
    "working fine": 2,
    "kaam karta hai": 1.5,
    "sahi kaam": 2,
    "badhiya kaam": 2.5,
    "bahut pasand": 3,
    "pasand aaya": 2.5,
    "pasand aayi": 2.5,
    "love it": 3,
    "loved it": 3,
    "five star": 3,
    "5 star": 3,
    "thumbs up": 2,
    "full marks": 3,
    "10/10": 3,
    "10 out of 10": 3,
    "worth every penny": 3,
    "kabhi mat lena": -3,
    "kabhi mat lo": -3,
    "mat lena": -2.5,
    "mat lo": -2,
    "mat kharido": -3,
    "mat kharidna": -3,
    "never again": -3,
    "never buy": -3,
    "dont buy": -3,
    "don't buy": -3,
    "do not buy": -3,
    "paisa barbaad": -3,
    "paise barbaad": -3,
    "paisa barbad": -3,
    "paisa waste": -3,
    "paise waste": -3,
    "waste of money": -3,
    "money waste": -3,
    "time waste": -3,
    "waste of time": -3,
    "time barbaad": -3,
    "nahi aaya": -2,
    "nahi aayi": -2,
    "nahi aaye": -2,
    "nahi mila": -2,
    "nahi mili": -2,
    "nahi mile": -2,
    "abhi tak nahi": -2.5,
    "ab tak nahi": -2.5,
    "kaam nahi karta": -2.5,
    "kaam nahi karti": -2.5,
    "kaam nahi kar raha": -2.5,
    "kaam nahi kar rahi": -2.5,
    "not working": -2.5,
    "stopped working": -3,
    "band ho gaya": -2,
    "band ho gayi": -2,
    "phone nahi uthate": -2.5,
    "phone nahi uthata": -2.5,
    "phone hi nahi uthate": -3,
    "nahi uthate": -2.5,
    "nahi uthata": -2.5,
    "call hi nahi": -2.5,
    "call nahi uthate": -2.5,
    "reply nahi": -2,
    "jawab nahi diya": -2,
    "koi jawab nahi": -2.5,
    "response nahi": -2,
    "no response": -2.5,
    "no reply": -2.5,
    "refund nahi": -3,
    "refund abhi tak": -2.5,
    "return nahi": -2.5,
    "replace nahi": -2.5,
    "wrong product": -3,
    "galat product": -3,
    "galat item": -3,
    "wrong item": -3,
    "wrong size": -2.5,
    "galat size": -2.5,
    "size chhota": -1.5,
    "size bada": -1.5,
    "bahut late": -2.5,
    "der se aaya": -2.5,
    "der se aayi": -2.5,
    "late aaya": -2.5,
    "late aayi": -2.5,
    "late delivery": -2.5,
    "delivery late": -2.5,
    "late hua": -2,
    "late ho gaya": -2.5,
    "ghante wait": -2.5,
    "din lag gaye": -2,
    "hafte lag gaye": -2.5,
    "cold food": -2,
    "khana thanda": -2.5,
    "thanda khana": -2.5,
    "bad quality": -3,
    "poor quality": -3,
    "cheap quality": -2.5,
    "quality kharab": -3,
    "quality bekaar": -3,
    "quality achhi nahi": -2.5,
    "not good": -2,
    "not worth": -2.5,
    "not happy": -2.5,
    "not satisfied": -2.5,
    "dobara nahi": -2.5,
    "dubara nahi": -2.5,
    "one star": -3,
    "1 star": -3,
    "zero star": -3,
    "thumbs down": -2,
    "customer care bekaar": -3,
    "service bekaar": -3,
    "battery jaldi khatam": -2.5,
    "battery drain": -2.5,
    "garam ho jata": -2,
    "heat hota": -2,
    "hang hota": -2,
    "crash hota": -2.5,
    "otp nahi": -2,
    "price zyada": -2,
    "price jyada": -2,
    "price bahut zyada": -2.5,
    "price high": -2,
    "price bahut high": -2.5,
    "rate zyada": -2,
    "daam zyada": -2,
    "zyada mehenga": -2.5,
    "jyada mehenga": -2.5,
    "zyada paise": -2,
    "bahut mehenga": -2.5,
    "too costly": -2.5,
    "too expensive": -2.5,
    "overcharged": -3,
    "extra charge": -2,
    "hidden charges": -2.5,
    "price kam": 2,
    "kam price": 2,
    "sasta aur accha": 3,
    "reasonable price": 2.5,
    "best price": 2.5,
    "achha discount": 2,
    "good discount": 2,
    "low grade": -2.5,
    "low quality": -3,
    "quality low": -2.5,
    "quality bilkul low": -3,
    "proper nahi": -2.5,
    "fitting kharab": -2.5,
    "fitting loose": -2.5,
    "loose fitting": -2.5,
    "fitting proper nahi": -3,
    "awaaz aati": -2,
    "awaz aati": -2,
    "aawaz aati": -2,
    "awaaz aata": -2,
    "awaaz karta": -2,
    "awaaz karti": -2,
    "awaz karta": -2,
    "awaz karti": -2,
    "shor karta": -2,
    "shor karti": -2,
    "chu chu": -2,
    "hilta hai": -2,
    "hilti hai": -2,
    "hil raha": -2,
    "hil rahi": -2,
    "tut gaya": -3,
    "toot gaya": -3,
    "tut gayi": -3,
    "toot gayi": -3,
    "tuta hua": -3,
    "toota hua": -3,
    "phat gaya": -2.5,
    "phat gayi": -2.5,
    "parts missing": -2.5,
    "part missing": -2.5,
    "poore nahi": -2,
    "pure nahi": -2,
    "poora nahi": -2,
    "pura nahi": -2,
    "parts nahi": -2,
    "koi madad nahi": -2.5,
    "madad nahi mili": -2.5,
    "help nahi": -2,
    "no help": -2.5,
    "recommend nahi": -3,
    "recommend nahi karunga": -3,
    "recommend nahi karungi": -3,
    "not recommend": -3,
    "bad experience": -3,
    "worst experience": -3,
    "bura experience": -3,
    "experience kharab": -3,
    "experience bura": -3,
    "used product": -2.5,
    "purana maal": -2.5,
    "pehle se toota": -3,
    "badi galti": -3,
    "galti ki": -2.5,
    "galti kar di": -2.5,
    "galti ho gayi": -2.5,
    "galti thi": -2.5,
    "pachtava": -2.5,
    "pachta raha": -2.5,
    "dhang se kaam nahi": -2.5,
    "dhang se nahi": -2,
    "kaam nahi kar paya": -2,
    "kaam nahi kiya": -2,
    "polish utri": -2,
    "polish utar": -2,
    "rang utar": -2,
    "aawaz aane": -2,
    "awaaz aane": -2,
    "awaz aane": -2,
    "aawaz karta": -2,
    "kaafi bada": 2,
    "kafi bada": 2,
    "bahut bada": 1.5,
    "space bada": 2,
    "storage bada": 2,
    "kaafi space": 2,
    "kafi space": 2,
    "bahut space": 2,
    "space kaafi": 2,
    "storage space": 1,
    "kaafi jagah": 2,
    "bahut jagah": 2,
    "jagah kaafi": 2,
    "kaafi roomy": 2,
    "space kam": -2,
    "jagah kam": -2,
    "storage kam": -2,
    "bahut chhota": -1.5,
    "hisaab se nahi": -2.5,
    "hisab se nahi": -2.5,
    "expectations se kam": -2.5,
    "expectation se kam": -2.5,
    "umeed se kam": -2.5,
    "ummeed se kam": -2.5,
    "below expectations": -2.5,
    "below expectation": -2.5,
    "not as expected": -2.5,
    "expected nahi": -2,
    "socha tha waisa nahi": -2.5,
    "jaisa socha waisa nahi": -2.5,
    "not up to the mark": -2.5,
    "up to the mark nahi": -2.5,
    "mark tak nahi": -2.5,
    "khara nahi": -2.5,
    "not as described": -2.5,
    "description se alag": -2.5,
    "photo se alag": -2.5,
    "picture se alag": -2.5,
    "paise ke layak nahi": -3,
    "price ke layak nahi": -3,
    "price ke hisaab se nahi": -3,
    "better options": -2.5,
    "better option": -2.5,
    "better alternatives": -2.5,
    "better alternative": -2.5,
    "behtar options": -2.5,
    "behtar option": -2.5,
    "isse better": -2.5,
    "isse accha": -2,
    "isse achha": -2,
    "isse acha": -2,
    "dusra le lo": -2.5,
    "doosra le lo": -2.5,
    "kuch aur le lo": -2.5,
    "isse better nahi": 2.5,
    "better option nahi": 2,
    "better options nahi": 2,
    "isse accha nahi": 2,
    "sasta maal": -2.5,
    "saste maal": -2.5,
    "sasta samaan": -2.5,
    "sasta saman": -2.5,
    "local maal": -2,
    "third class": -2.5,
    "3rd class": -2.5,
    "thard class": -2.5,
    "second class": -2,
    "original ke naam pe": -3,
    "original ke naam par": -3,
    "asli ke naam pe": -3,
    "asli ke naam par": -3,
    "ek star bhi nahi": -3,
    "ek star bhi dene ka mann nahi": -3,
    "star bhi dene layak nahi": -3,
    "time pass kar rahe": -2.5,
    "time pass kar raha": -2.5,
    "time pass karte": -2,
    "usse bilkul alag": -2.5,
    "dikhaya usse alag": -2.5,
    "karne nahi aa raha": -2.5,
    "karne nahi aaya": -2.5,
    "lene nahi aa raha": -2.5,
    "lene nahi aaya": -2.5,
}

EMOJI_SCORE: dict[str, float] = {
    "😍": 3,
    "🥰": 3,
    "😘": 2,
    "😊": 2,
    "🙂": 1,
    "😃": 2,
    "😄": 2,
    "😁": 2,
    "😀": 2,
    "🤩": 3,
    "👍": 2,
    "👌": 2,
    "💯": 3,
    "🔥": 2,
    "❤": 3,
    "❤️": 3,
    "💖": 3,
    "💕": 2,
    "🙌": 2,
    "👏": 2,
    "✅": 1,
    "⭐": 1,
    "🌟": 2,
    "😡": -3,
    "😠": -3,
    "🤬": -3,
    "😤": -2,
    "👎": -2,
    "💩": -3,
    "😞": -2,
    "😔": -2,
    "😢": -2,
    "😭": -2,
    "😒": -2,
    "🙄": -2,
    "😩": -2,
    "😫": -2,
    "🤮": -3,
    "🤢": -3,
    "💔": -2,
    "❌": -2,
    "😑": -1,
    "😐": -1,
}

NEGATORS = set(
    """nahi nahin nhi nai nahii nahee na mat not no never dont don't didnt didn't doesnt doesn't isnt isn't
    wasnt wasn't wont won't cant can't cannot without bina""".split()
)
INTENSIFIERS = set(
    """bahut bohot bhot bht bahot bahuut bahutt ekdum ekdam bilkul very too so really super kaafi kafi itna
    itni itne sabse most extremely highly atyant behad full ultra totally completely""".split()
)
DIMINISHERS = set("thoda thodi thode slightly little kuch halka halki somewhat bit".split())


_TOKEN = re.compile(r"[a-z0-9']+|[^\sa-z0-9']", re.IGNORECASE)
_REPEATS = re.compile(r"(.)\1{2,}")
_MAX_PHRASE = max(len(p.split()) for p in PHRASES)


def _normalise(token: str) -> str:
    return _REPEATS.sub(r"\1", token.lower())


_FILLERS = {"hi", "hee", "hii", "to", "toh"}


def _before(tokens: list[str], i: int) -> str:
    j = i - 1
    if j >= 1 and tokens[j] in _FILLERS:
        j -= 1
    return tokens[j] if j >= 0 else ""


_NONE_BETTER = re.compile(
    r"\b(?:isse|isase|is se|isse koi|koi)\s+(?:better|accha|achha|acha|behtar|badhiya)\b"
    r"(?:\s+[\w']+){0,6}?\s+(?:nahi|nhi|nahin)\s+"
    r"(?:milega|milegi|milenge|milta|milti|mil sakta|mil sakti|mil skta|hai|hoga|ho sakta)\b",
    re.IGNORECASE,
)


def _negated_before(tokens: list[str], i: int) -> bool:
    j = i - 1
    while j >= 0 and i - j <= 3 and (tokens[j] in INTENSIFIERS or tokens[j] in _FILLERS):
        j -= 1
    return j >= 0 and i - j <= 3 and tokens[j] in NEGATORS


def lexicon_score(text: str) -> tuple[float, list[dict]]:
    text = re.sub(r"(?<=[a-z])-(?=[a-z])", " ", text, flags=re.IGNORECASE)
    score = 0.0
    cues: list[dict] = []
    for match in _NONE_BETTER.finditer(text):
        score += 3.0
        cues.append({"word": match.group(0).lower(), "effect": "positive"})
    text = _NONE_BETTER.sub(" ", text)
    tokens = [_normalise(t) for t in _TOKEN.findall(text)]
    used = [False] * len(tokens)

    for size in range(_MAX_PHRASE, 1, -1):
        for i in range(len(tokens) - size + 1):
            if any(used[i : i + size]):
                continue
            phrase = " ".join(tokens[i : i + size])
            if phrase in PHRASES:
                weight = PHRASES[phrase]
                if _before(tokens, i) in INTENSIFIERS:
                    weight *= 1.5
                after = [k for k in range(i + size, min(i + size + 2, len(tokens))) if not used[k]]
                if _negated_before(tokens, i) or any(tokens[k] in NEGATORS for k in after):
                    weight *= -0.8
                score += weight
                cues.append({"word": phrase, "effect": "positive" if weight > 0 else "negative"})
                for j in range(i, i + size):
                    used[j] = True

    for i, token in enumerate(tokens):
        if used[i]:
            continue
        if token in EMOJI_SCORE:
            weight = EMOJI_SCORE[token]
        elif token in POSITIVE:
            weight = POSITIVE[token]
        elif token in NEGATIVE:
            weight = -NEGATIVE[token]
        else:
            continue
        if _before(tokens, i) in INTENSIFIERS:
            weight *= 1.5
        elif _before(tokens, i) in DIMINISHERS:
            weight *= 0.6
        if token not in EMOJI_SCORE:
            window = tokens[max(0, i - 2) : i] + tokens[i + 1 : i + 3]
            if any(t in NEGATORS for t in window):
                weight *= -0.8
        score += weight
        cues.append({"word": token, "effect": "positive" if weight > 0 else "negative"})

    return score, cues


def squash(score: float) -> float:
    return math.tanh(score / 2)
