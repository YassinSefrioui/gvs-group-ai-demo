const OPENERS = ["Got it —", "Sure thing —", "On it —", "Here's what I found —", "Looked into that —"];
const BODIES = [
  "I checked the relevant document and the key points line up with what you'd expect. I can go deeper into any section if useful.",
  "That's doable. I'll keep your original formatting and flag anything that looks inconsistent along the way.",
  "I cross-referenced this against your indexed documents and didn't find any conflicts — happy to add a summary if you want one saved to Documents.",
  "Done. I kept the changes minimal and reversible in case you want to compare against the original.",
  "I pulled the relevant sections and put together a short answer below — let me know if you want the full detail instead.",
  "This lines up with the Cahier des charges I have indexed for you — want me to cross-check the other documents too?",
];
const CLOSERS = [
  "Anything else you'd like me to check?",
  "Want me to save this to Documents?",
  "Let me know if you'd like more detail.",
  "I can run this again with different parameters if needed.",
  "",
];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateAssistantReply(userText) {
  const trimmed = userText.trim();
  const opener = pick(OPENERS);
  const body = pick(BODIES);
  const closer = pick(CLOSERS);
  const echo = trimmed.length > 0 && trimmed.length < 70 ? ` regarding "${trimmed.replace(/["\n]/g, "")}"` : "";
  return [`${opener}${echo ? echo + "." : ""} ${body}`, closer].filter(Boolean).join(" ");
}

function generateAutoPromptResponse(title, prompt) {
  const lead = title ? `${title}` : "Auto prompt result";
  const detail =
    prompt.length > 0
      ? `Based on "${prompt.slice(0, 90)}${prompt.length > 90 ? "…" : ""}", I compiled the relevant findings from your indexed documents and the web (where enabled). No blocking issues found — three items worth a quick look are highlighted below.`
      : "Compiled the relevant findings from your indexed documents.";
  return `${lead}\n\n${detail}`;
}

function titleFromMessage(text) {
  const clean = text.trim().replace(/\s+/g, " ");
  if (!clean) return "New conversation";
  return clean.length > 48 ? `${clean.slice(0, 48)}…` : clean;
}
