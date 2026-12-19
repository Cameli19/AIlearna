import fs from "fs";
import path from "path";

// Test script to verify WCAG rule 'button-name' (discernible text)
const coachChatPath = path.resolve("src/components/CoachChat.tsx");
const coachChatContent = fs.readFileSync(coachChatPath, "utf-8");

// Check the submit button
const submitButtonRegex = /<button[^>]*type="submit"[^>]*>([\s\S]*?)<\/button>/;
const match = coachChatContent.match(submitButtonRegex);

if (!match) {
  console.error("FAIL: Could not find type='submit' button in CoachChat.tsx");
  process.exit(1);
}

const buttonTag = match[0];
const hasAriaLabel = /aria-label=["'][^"']+["']/.test(buttonTag);
const hasSrOnlyText = /<span[^>]*class(?:Name)?=["'][^"']*sr-only[^"']*["'][^>]*>([^<]+)<\/span>/.test(match[1]);

if (hasAriaLabel && hasSrOnlyText) {
  console.log("PASS: Submit button has discernible accessible text (both aria-label and sr-only span).");
  process.exit(0);
} else {
  console.error("FAIL: Submit button is missing aria-label or sr-only text:", buttonTag);
  process.exit(1);
}
