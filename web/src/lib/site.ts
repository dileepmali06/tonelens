export const LINKS = {
  github: "https://github.com/dileepmali06/tonelens",
  model:
    "https://huggingface.co/dileepmali06/tonelens-muril-hinglish-sentiment-v3",
  reviewTestSet: "https://huggingface.co/datasets/ai4bharat/IndicSentiment",
  dataset: "https://zenodo.org/records/3974927",
  linkedin: "https://www.linkedin.com/in/dileep-mali",
  apiDocs: "https://tonelens-api-dileep.azurewebsites.net/docs",
  paper: "https://arxiv.org/abs/2008.04277",
  githubProfile: "https://github.com/dileepmali06",
  huggingfaceProfile: "https://huggingface.co/dileepmali06",
} as const;

export const NAV_ITEMS = [
  { label: "Features", href: "/#features" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Results", href: "/#results" },
  { label: "Use Cases", href: "/#use-cases" },
  { label: "FAQ", href: "/#faq" },
] as const;

export const EXAMPLES = [
  "Product accha hai but delivery bahut late thi",
  "Yaar ye movie ekdum mast thi, maza aa gaya 😍",
  "Bakwas service, paisa waste, kabhi mat lena",
  "Kal meeting 10 baje hai office mein",
  "Customer care wale phone hi nahi uthate 😡",
] as const;

export const MODEL_SCORES = [
  { name: "MuRIL", score: 70.81, best: true },
  { name: "Linear SVM", score: 69.3, best: false },
  { name: "mBERT", score: 68.69, best: false },
  { name: "Logistic Regression", score: 68.19, best: false },
  { name: "BiLSTM", score: 66.82, best: false },
  { name: "Naive Bayes", score: 65.97, best: false },
] as const;

export const MODEL_OVERALL = {
  v1: 46.3,
  latest: 74.6,
  tests: 9616,
  training: 70791,
  tricky: 80.8,
  trickyBefore: 61.7,
};

export const MODEL_RESULTS = [
  {
    name: "Unseen Hinglish reviews",
    source: "IndicSentiment",
    v1: 20.5,
    v2: 77.4,
    v3: 78.4,
  },
  {
    name: "Unseen English reviews",
    source: "IndicSentiment",
    v1: 35.9,
    v2: 71.4,
    v3: 84.6,
  },
  {
    name: "Hinglish product reviews",
    source: "IITP, in Roman letters",
    v1: 44.8,
    v2: 79.1,
    v3: 76.8,
  },
  {
    name: "Hindi product reviews",
    source: "IITP",
    v1: 55.3,
    v2: 80.1,
    v3: 80.9,
  },
  {
    name: "English product reviews",
    source: "Amazon",
    v1: 46.3,
    v2: 68.8,
    v3: 69.6,
  },
  {
    name: "Hinglish tweets",
    source: "SentiMix",
    v1: 68.6,
    v2: 69.1,
    v3: 69.2,
  },
] as const;

export const USE_CASES = [
  {
    tag: "E-commerce",
    title: "Product Reviews",
    text: "Find unhappy buyers among thousands of reviews and see what they complain about: product, delivery or price.",
    example: "Packing achhi thi aur product bhi original nikla",
    mood: "positive",
  },
  {
    tag: "Customer Support",
    title: "Ticket Prioritization",
    text: "Move angry messages to the top of the queue so they get answered first.",
    example: "Customer care wale phone hi nahi uthate 😡",
    mood: "negative",
  },
  {
    tag: "Social Media",
    title: "Brand Monitoring",
    text: "Track how people feel about a brand, launch or campaign across tweets and comments.",
    example: "Naya ad ekdum mast hai yaar",
    mood: "positive",
  },
  {
    tag: "Apps",
    title: "App Store Feedback",
    text: "Separate bug reports and frustration from praise in Play Store and in-app feedback.",
    example: "App baar baar crash ho raha hai",
    mood: "negative",
  },
  {
    tag: "Food and Delivery",
    title: "Order Experience",
    text: "Catch delivery and quality issues early from rating comments and chat messages.",
    example: "Khana thanda tha aur late bhi aaya",
    mood: "negative",
  },
  {
    tag: "Research",
    title: "Public Opinion",
    text: "Measure the tone of public conversation on topics and events in Hinglish social media.",
    example: "Is baar ka budget theek hai",
    mood: "neutral",
  },
] as const;

export const FAQS = [
  {
    q: "What is Hinglish code-mixed text?",
    a: 'Text that mixes Hindi and English in one sentence, usually with Hindi written in Roman letters, like "Product accha hai but delivery late thi". It is how a large share of Indian users write online.',
  },
  {
    q: "Which AI model does ToneLens use?",
    a: "A fine-tuned version of Google's MuRIL (Multilingual Representations for Indian Languages). It first beat five other models on 14,000 Hinglish tweets. The current version learned from 70,791 texts: tweets, Amazon and Yelp reviews, Hindi product and movie reviews with copies in Roman letters, Hinglish YouTube comments, and examples of praise and complaints that use “nahi”.",
  },
  {
    q: "How accurate is it?",
    a: "74.6% across 9,616 test texts from six kinds of reviews and tweets, up from 46.3% for the tweets-only model. On Hinglish reviews it never saw during training it gets 78.4% right, and on tricky lines like “isse better nahi milega” 80.8%. Sarcasm is still the hardest case, so ToneLens tells you when it is not sure.",
  },
  {
    q: "What if a review praises one thing and complains about another?",
    a: 'ToneLens splits the review at words like "but" and "lekin" and gives each part its own mood and topic, such as Product: positive, Delivery: negative. If most parts clearly point one way, the overall answer follows them.',
  },
  {
    q: "Does it understand Hindi script and English too?",
    a: "Yes. It reads Hinglish in Roman letters, Hindi in Devanagari and plain English. It also marks every word as Hindi or English and shows how mixed the text is with the Code-Mixing Index.",
  },
  {
    q: "Can I speak instead of typing?",
    a: "Yes. Press the microphone and speak in Hinglish. Voice typing uses your browser's speech recognition and works best in Chrome and Edge. It is set to English (India) so Hindi words come out in Roman letters, which is what the model understands best.",
  },
  {
    q: "Does it store the text I enter?",
    a: "No. The text is analyzed in memory to produce the result and is not saved or used for training. Your chat history stays only in your own browser.",
  },
  {
    q: "Can I use it in my own app?",
    a: "Yes. The model is public on Hugging Face and the ToneLens API takes a JSON request with your text and returns the mood, confidence, word scores, the mood of each part and the language of each word.",
  },
] as const;
