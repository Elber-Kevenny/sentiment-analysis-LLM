// import natural from "natural";
// import dictionary from "dictionary-pt";
// import Typo from "typo-js";
// import pkgLangPt from "@nlpjs/lang-pt";
// import prompt from "prompt";
// import { connectDb } from "./db/db.js";

// prompt.start({});
// prompt.message = "";

// const noStemmer = {
//   stem: (token) => token,
// };

// // 1. Converte os dados do dicionário para String UTF-8 no topo da aplicação (executa só uma vez)
// const decoder = new TextDecoder("utf-8");
// const affString = decoder.decode(dictionary.aff);
// const dicString = decoder.decode(dictionary.dic);
// const stemmer = natural.PorterStemmerPt;
// const { StopwordsPt } = pkgLangPt.default || pkgLangPt;
// const stopWords = new StopwordsPt();
// const { SentimentAnalyzer } = natural;

// // 2. Instancia o motor do Typo
// const tokenizer = new natural.AggressiveTokenizerPt();
// const spellchecker = new Typo("pt_BR", affString, dicString);

// const data = await connectDb();

// const tokenizeInput = (inputString) => {
//   return tokenizer.tokenize(inputString);
// };

// export function correctSpelling(inputString) {
//   const words = inputString.trim().toLowerCase().split(/\s+/);
//   const corrections = [];

//   for (let word of words) {
//     const cleanWord = word.replace(/^[^\wáàâãéèêíóòôõúç]+|[^\wáàâãéèêíóòôõúç]+$/gi, "");
//     if (!spellchecker.check(cleanWord)) {
//       const options = spellchecker.suggest(cleanWord);
//       corrections.push(options[0] || cleanWord);
//     } else {
//       corrections.push(cleanWord || word);
//     }
//   }

//   return corrections.join(" ");
// }

// const sentiment = (tokens) => {
//   const analyzer = new SentimentAnalyzer("Portuguese", stemmer, "afinn");
//   const cleanTokens = stopWords.removeStopwords(tokens);
//   console.log("tokens que permaneceram", cleanTokens);

//   return analyzer.getSentiment(cleanTokens);
// };

// (async () => {
//   try {
//     const { inputString } = await prompt.get([
//       {
//         name: "inputString",
//         description: "Como você se sente? ",
//       },
//     ]);
//     const correctedSpelling = correctSpelling(inputString);
//     const tokens = tokenizeInput(correctedSpelling);

//     const stt = sentiment(tokens);
//     console.log(stt);
//   } catch (e) {
//     console.error("Erro no prompt", e.message);

//   }
// })();

import SentimentJournal from "./sentimentjournal.js";
import { connectDb } from "./db/db.js";

let data = await connectDb();
const { scoresCollection } = data;
const existDoc = await scoresCollection.findOne({ type: "score" });
const initialScores = existDoc?.scores || [];

const journal = new SentimentJournal(scoresCollection, initialScores);

while (true) {
  await journal.printChart();
  await journal.promptEntry();
  await journal.analyzeSentiment();
}
