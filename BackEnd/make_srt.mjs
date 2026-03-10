import "dotenv/config";
import fs from "fs";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

async function makeSubtitle() {
  const transcription = await openai.audio.transcriptions.create({
    file: fs.createReadStream("test.mp3"),
    model: "whisper-1",
    response_format: "srt"
  });

  fs.writeFileSync("subtitle.srt", transcription);
  console.log("SRT 생성 완료");
}

makeSubtitle().catch(console.error);