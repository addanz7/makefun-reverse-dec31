import { readFileSync } from "node:fs";

const inputPath = process.argv[2];
// Read as raw bytes so every line is reproduced exactly, including any
// CR characters that belong to a line's content (CRLF input).
const data: Buffer = readFileSync(inputPath);

if (data.length > 0) {
  // Collect [start, end) byte ranges for each line, excluding the \n
  // separator. A trailing \n terminates the last line rather than
  // starting an extra empty line, while a final line without a
  // trailing \n still counts as a line. Empty input yields no output.
  const ranges: Array<[number, number]> = [];
  let start = 0;
  for (let i = 0; i < data.length; i++) {
    if (data[i] === 0x0a) {
      ranges.push([start, i]);
      start = i + 1;
    }
  }
  if (start < data.length) {
    ranges.push([start, data.length]);
  }

  const newline = Buffer.from("\n");
  const parts: Buffer[] = [];
  for (let i = ranges.length - 1; i >= 0; i--) {
    const [s, e] = ranges[i];
    parts.push(data.subarray(s, e), newline);
  }
  process.stdout.write(Buffer.concat(parts));
}
