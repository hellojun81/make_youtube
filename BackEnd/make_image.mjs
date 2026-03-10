import "dotenv/config";
import fs from "fs";
import path from "path";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const outputDir = "./images";
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

const prompts = [
  "Cinematic realistic scene of a Middle East missile attack at night, explosions in the desert, war tension, dramatic news documentary style, 16:9",
  "Stock market crash panic, traders in shock, red falling charts everywhere, global economic fear, cinematic financial news style, 16:9",
  "A symbolic scene of smart money moving during crisis, desperate investors losing money while one confident investor searches for opportunity, dramatic cinematic style, 16:9",
  "South Korea represented as a rising powerful nation in a global crisis, Korean flag illuminated, advanced industry background, cinematic heroic style, 16:9",
  "High-tech South Korean missile defense system intercepting enemy missiles in the sky, modern defense technology, cinematic military documentary style, 16:9"
];

async function generateImages() {
  for (let i = 0; i < prompts.length; i++) {
    const prompt = prompts[i];

    console.log(`생성 중: scene_${String(i + 1).padStart(3, "0")}`);

    const result = await openai.images.generate({
      model: "gpt-image-1",
      prompt,
      size: "1536x1024"
    });

    const imageBase64 = result.data[0].b64_json;
    const buffer = Buffer.from(imageBase64, "base64");

    const filename = path.join(
      outputDir,
      `scene_${String(i + 1).padStart(3, "0")}.png`
    );

    fs.writeFileSync(filename, buffer);
    console.log(`저장 완료: ${filename}`);
  }

  console.log("모든 이미지 생성 완료");
}

generateImages().catch(console.error);