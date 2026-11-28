import { MongoClient } from "mongodb";
import path from "node:path";
import dotenv from "dotenv";

if (process.env.NODE_ENV !== "production") {
  dotenv.config({
    path: path.resolve(process.cwd(), ".env.development"),
    override: true,
  });
}

const dbUrl = process.env.DB_URL;

let scoresCollection;
let client;

export async function connectDb() {
  client = new MongoClient(dbUrl);

  try {
    await client.connect();
    console.log("sucesso ao conectar");

    const db = client.db("sentiment_analyzer");
    scoresCollection = db.collection("score");

    return {
      scoresCollection,
    };
  } catch (e) {
    console.error("erro ao conectar db", e.message);
    process.exit(1);
  }
}

export async function disconnectDb() {
  if (client) {
    try {
      await client.close();
      console.log("Conexão com o MongoDB encerrada com sucesso!");
    } catch (e) {
      console.error("Erro ao desconectar do banco:", e.message);
    }
  }
}
