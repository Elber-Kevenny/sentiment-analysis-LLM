import natural from "natural";
import dictionary from "dictionary-pt";
import Typo from "typo-js";
import pkgLangPt from "@nlpjs/lang-pt";
import prompt from "prompt";
import asciichart from "asciichart";

const chartConfig = {
  min: -1,
  max: 1,
  height: 10,
};

const decoder = new TextDecoder("utf-8");
const affString = decoder.decode(dictionary.aff);
const dicString = decoder.decode(dictionary.dic);
const stemmer = natural.PorterStemmerPt;
const { StopwordsPt } = pkgLangPt.default || pkgLangPt;
const stopWords = new StopwordsPt();
const { SentimentAnalyzer } = natural;

// 2. Instancia o motor do Typo
const tokenizer = new natural.AggressiveTokenizerPt();
const spellchecker = new Typo("pt_BR", affString, dicString);

class SentimentJournal {
  constructor(scoresCollection, initialScores = []) {
    this.scoresCollection = scoresCollection;
    this.sentiment = new SentimentAnalyzer("Portuguese", stemmer, "afinn");
    this.scores = initialScores;
    this.entry = "";
    this.normalizedScore = 0;
  }

  tokenizeInput(inputString) {
    return tokenizer.tokenize(inputString);
  }

  correctSpelling(inputString) {
    const words = inputString.trim().toLowerCase().split(/\s+/);
    const corrections = [];

    for (let word of words) {
      const cleanWord = word.replace(
        /^[^\wáàâãéèêíóòôõúç]+|[^\wáàâãéèêíóòôõúç]+$/gi,
        "",
      );
      if (!spellchecker.check(cleanWord)) {
        const options = spellchecker.suggest(cleanWord);
        corrections.push(options[0] || cleanWord);
      } else {
        corrections.push(cleanWord || word);
      }
    }

    return corrections.join(" ");
  }

  async fetchEntries() {
    const doc = await this.scoresCollection.findOne({ type: "score" });
    if (doc && Array.isArray(doc.scores)) {
      this.scores = doc.scores;
    } else {
      this.scores = [];
    }
    return this.scores;
  }

  async analyzeSentiment() {
    if (!this.entry || this.entry === "") return "";
    const token = this.tokenizeInput(this.entry);
    console.log("tokens", token);
    const cleanTokens = stopWords.removeStopwords(token);
    console.log("cleantokens", cleanTokens);
    const score = this.sentiment.getSentiment(cleanTokens);
    console.log("score", score);

    this.normalizedScore = Math.min(Math.max(score / 10, -1), 1);

    console.log("tokens que permaneceram", cleanTokens);
    const updateDoc = await this.scoresCollection.findOneAndUpdate(
      { type: "score" },
      { $push: { scores: this.normalizedScore } },
      { returnDocument: "after", upsert: true },
    );

    if (updateDoc && updateDoc.scores) {
      this.scores = updateDoc.scores;
    } else {
      await this.fetchEntries();
    }
  }
  setChartColor() {
    if (!this.scores.length) return;
    const recentScore = this.scores[this.scores.length - 1];

    if (recentScore < 0) {
      chartConfig.colors = [asciichart.red];
    } else {
      chartConfig.colors = [asciichart.green];
    }
  }

  async printChart() {
    // console.clear();
    if (!this.scores.length) {
      console.log("Sem pontuações registradas ainda");
      return;
    }

    this.setChartColor();
    console.log(asciichart.plot([this.scores], chartConfig));

    if (this.normalizedScore >= 0.01) {
      console.log("Emoções positivas");
      console.log(this.normalizedScore);
    } else if (this.normalizedScore <= -0.01) {
      console.log("Emoções negativas");
      console.log(this.normalizedScore);
    } else {
      console.log("Emoções neutras");
      console.log(this.normalizedScore || 0);
    }
  }
  async promptEntry() {
    const { response } = await prompt.get([
      {
        name: "response",
        description: "Como você se sente? ",
      },
    ]);
    const words = this.correctSpelling(response.toLowerCase());
    this.entry = words;

    console.log("palavra:", response);
    console.log("palavra corrigida:", words);
  }
}
export default SentimentJournal;
