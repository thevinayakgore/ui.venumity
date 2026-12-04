// scripts/contributors.ts
import fs from "node:fs";
import path from "node:path";
import { getContributorUsernames } from "../registry/registry-utils";

const README_PATH = path.join(process.cwd(), "README.md");
const START_MARKER = "<!-- CONTRIBUTORS:START -->";
const END_MARKER = "<!-- CONTRIBUTORS:END -->";

function renderContributorsBlock(usernames: string[]): string {
  if (usernames.length === 0) {
    return "_No contributors listed yet._";
  }

  const avatars = usernames
    .map(
      (username) =>
        `<a href="https://github.com/${username}" title="@${username}"><img src="https://github.com/${username}.png?size=64" width="48" height="48" alt="@${username}" /></a>`,
    )
    .join("\n  ");

  return `<p align="left">\n  ${avatars}\n</p>`;
}

function main() {
  const usernames = getContributorUsernames();
  const readme = fs.readFileSync(README_PATH, "utf-8");
  const block = renderContributorsBlock(usernames);

  const startIdx = readme.indexOf(START_MARKER);
  const endIdx = readme.indexOf(END_MARKER);

  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    throw new Error(
      `Missing ${START_MARKER} / ${END_MARKER} markers in README.md`,
    );
  }

  const updated =
    readme.slice(0, startIdx + START_MARKER.length) +
    "\n" +
    block +
    "\n" +
    readme.slice(endIdx);

  fs.writeFileSync(README_PATH, updated, "utf-8");
  console.log(`Updated README.md with ${usernames.length} contributor(s).`);
}

main();