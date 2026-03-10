import fs from "fs";
import path from "path";
import { execFileSync, spawnSync } from "child_process";

const imagesDir = "./images";
const narrationFile = "./test.mp3";
const bgmFile = "./bgm.mp3";
const subtitleFile = "./subtitle.srt";

const tempListFile = "./images.txt";
const tempMixedAudio = "./mixed_audio.mp3";
const tempVideoFile = "./temp_video.mp4";
const outputFile = "./final_video.mp4";

// -------------------------
// 유틸
// -------------------------
function run(cmd, args) {
  console.log(`\n[RUN] ${cmd} ${args.join(" ")}`);
  const result = spawnSync(cmd, args, { stdio: "inherit" });
  if (result.status !== 0) {
    throw new Error(`${cmd} 실행 실패 (exit code: ${result.status})`);
  }
}

function getAudioDuration(file) {
  const output = execFileSync("ffprobe", [
    "-v", "error",
    "-show_entries", "format=duration",
    "-of", "csv=p=0",
    file
  ], { encoding: "utf8" });

  return parseFloat(output.trim());
}

// -------------------------
// 이미지 목록
// -------------------------
const imageFiles = fs
  .readdirSync(imagesDir)
  .filter((file) => /\.(png|jpg|jpeg)$/i.test(file))
  .sort();

if (imageFiles.length === 0) {
  throw new Error("images 폴더에 이미지가 없습니다.");
}

const narrationDuration = getAudioDuration(narrationFile);
const perImageDuration = narrationDuration / imageFiles.length;

console.log(`이미지 수: ${imageFiles.length}`);
console.log(`나레이션 길이: ${narrationDuration.toFixed(2)}초`);
console.log(`이미지 1장당 길이: ${perImageDuration.toFixed(2)}초`);

// -------------------------
// concat용 images.txt 생성
// -------------------------
let listContent = "";
for (const file of imageFiles) {
  const fullPath = path.resolve(imagesDir, file);
  listContent += `file '${fullPath}'\n`;
  listContent += `duration ${perImageDuration}\n`;
}
listContent += `file '${path.resolve(imagesDir, imageFiles[imageFiles.length - 1])}'\n`;

fs.writeFileSync(tempListFile, listContent, "utf8");
console.log("images.txt 생성 완료");

// -------------------------
// 1) 나레이션 + BGM 믹싱
// -------------------------
run("ffmpeg", [
  "-y",
  "-i", narrationFile,
  "-stream_loop", "-1",
  "-i", bgmFile,
  "-filter_complex", "[1:a]volume=0.10[bgm];[0:a][bgm]amix=inputs=2:duration=first:dropout_transition=2[a]",
  "-map", "[a]",
  "-c:a", "libmp3lame",
  "-q:a", "2",
  tempMixedAudio
]);

// -------------------------
// 2) 이미지 + 오디오 => 자막 없는 임시 영상
// -------------------------
run("ffmpeg", [
  "-y",
  "-f", "concat",
  "-safe", "0",
  "-i", tempListFile,
  "-i", tempMixedAudio,
  "-vf", "scale=1920:1080,format=yuv420p",
  "-c:v", "libx264",
  "-r", "30",
  "-c:a", "aac",
  "-shortest",
  "-pix_fmt", "yuv420p",
  tempVideoFile
]);

// -------------------------
// 3) 자막 입히기
// -------------------------
// 상대경로만 사용
const subtitlePathForFilter = "subtitle.srt";

run("ffmpeg", [
  "-y",
  "-i", tempVideoFile,
  "-vf", `subtitles=filename=${subtitlePathForFilter}`,
  "-c:v", "libx264",
  "-c:a", "copy",
  outputFile
]);

console.log(`\n완료: ${outputFile}`);