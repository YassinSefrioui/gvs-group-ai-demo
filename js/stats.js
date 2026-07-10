const DAY_MS = 86_400_000;

function computeTotals(chats) {
  let messagesSent = 0;
  let aiResponses = 0;
  let inputTokens = 0;
  let outputTokens = 0;

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  let monthInputTokens = 0;
  let monthOutputTokens = 0;

  for (const chat of chats) {
    for (const m of chat.messages) {
      const tokens = estimateTokens(m.content);
      if (m.role === "user") {
        messagesSent++;
        inputTokens += tokens;
        if (m.createdAt >= monthStart) monthInputTokens += tokens;
      } else {
        aiResponses++;
        outputTokens += tokens;
        if (m.createdAt >= monthStart) monthOutputTokens += tokens;
      }
    }
  }

  return {
    conversations: chats.length,
    messagesSent,
    aiResponses,
    inputTokens,
    outputTokens,
    tokensThisMonth: monthInputTokens + monthOutputTokens,
    cost: estimateCost(monthInputTokens, monthOutputTokens),
  };
}

function computeConversationsPerDay(chats, days) {
  days = days || 30;
  const now = Date.now();
  const todayStart = new Date().setHours(0, 0, 0, 0);
  const buckets = new Map();

  for (let i = days - 1; i >= 0; i--) {
    buckets.set(formatShortDate(todayStart - i * DAY_MS), 0);
  }
  for (const chat of chats) {
    if (now - chat.createdAt > days * DAY_MS) continue;
    const key = formatShortDate(chat.createdAt);
    if (buckets.has(key)) buckets.set(key, buckets.get(key) + 1);
  }
  return Array.from(buckets.entries()).map(([label, count]) => ({ label, count }));
}

function computeHourlyActivity(chats, days) {
  days = days || 7;
  const now = Date.now();
  const counts = new Array(24).fill(0);
  for (const chat of chats) {
    for (const m of chat.messages) {
      if (now - m.createdAt > days * DAY_MS) continue;
      counts[new Date(m.createdAt).getHours()]++;
    }
  }
  return counts.map((count, hour) => ({ hour: `${hour}h`, count }));
}
