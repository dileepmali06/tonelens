export const LINKS = {
  github: "https://github.com/dileepmali06/tonelens",
  model:
    "https://huggingface.co/dileepmali06/tonelens-muril-hinglish-sentiment",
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

export const USE_CASES = [
  {
    tag: "E-commerce",
    title: "Product Reviews",
    text: "Find unhappy buyers among thousands of reviews and spot products with rising complaints.",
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
    a: "A fine-tuned version of Google's MuRIL (Multilingual Representations for Indian Languages). It was trained on 14,000 Hinglish tweets from the SentiMix corpus and was the best of six models compared, with 70.81% macro-F1.",
  },
  {
    q: "How accurate is it?",
    a: "About 70% on 3,000 unseen test tweets. It works best on everyday social media style text. Sarcasm and mixed feelings are the hardest cases, so ToneLens warns you when its confidence is low.",
  },
  {
    q: "Can I speak instead of typing?",
    a: "Yes. Press the microphone and speak in Hinglish. Voice typing uses your browser's speech recognition and works best in Chrome and Edge. It is set to English (India) so Hindi words come out in Roman letters, which is what the model understands.",
  },
  {
    q: "Does it store the text I enter?",
    a: "No. The text is analyzed in memory to produce the result and is not saved or used for training.",
  },
  {
    q: "Can I use it in my own app?",
    a: "Yes. The model is public on Hugging Face and the ToneLens API accepts a JSON request with your text and returns the sentiment, confidence and word scores.",
  },
] as const;
