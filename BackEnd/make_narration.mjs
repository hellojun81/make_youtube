import 'dotenv/config';
import fs from "fs";
import OpenAI from "openai";
console.log('tt')
const openai = new OpenAI({
   apiKey: process.env.OPENAI_API_KEY
});

async function testTTS() {
  const speech = await openai.audio.speech.create({
    model: "gpt-4o-mini-tts",
    voice: "alloy",
  input: `2026년 현재, 중동의 화약고에 다시 불이 붙었습니다. 이란과 이스라엘의 전면전 가능성, 그리고 호르무즈 해협 봉쇄 위기. 뉴스는 연일 '3차 오일쇼크'와 '글로벌 경제 붕괴'를 경고합니다. 실제로 원·달러 환율은 1,400원을 돌파했고, 기름값은 자고 나면 올라있습니다. 우리의 자산 가치는 힘없이 녹아내리고 있죠.

하지만 여러분, 역사는 우리에게 다른 이면을 보여줍니다. 자본주의의 거대한 흐름 속에서 누군가의 비극은 누군가에게는 절실한 필요가 되고, 그 필요는 곧 천문학적인 자본의 이동을 만들어냅니다. 전 세계 스마트 머니는 지금 공포에 질려 도망치는 것이 아니라, 이 위기를 해결해 줄 '실력자'를 찾아 급박하게 움직이고 있습니다.

그 실력자가 누구냐고요? 바로 대한민국입니다. 오늘 영상에서는 단순한 희망 고문이 아니라, 왜 이란 전쟁이라는 비극적 상황이 한국의 방산, 건설, 조선업에 향후 10년을 책임질 '황금기'를 가져다줄 수밖에 없는지, 그 소름 돋는 데이터와 역사적 근거를 낱낱이 파헤쳐 보겠습니다. 7,000자의 방대한 분석을 통해, 여러분은 이 위기 속에서 생존을 넘어 도약할 수 있는 통찰을 얻게 되실 겁니다.`
  });

  const buffer = Buffer.from(await speech.arrayBuffer());
  fs.writeFileSync("test.mp3", buffer);

  console.log("TTS 생성 완료");
}

testTTS();