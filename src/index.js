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
