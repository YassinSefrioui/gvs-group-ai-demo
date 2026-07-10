function uid(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

/* ---------------------------------------------------------------- */
/* Seed data                                                         */
/* ---------------------------------------------------------------- */

const HOUR = 3_600_000;

function msg(role, content, at) {
  return { id: uid("msg"), role, content, createdAt: at };
}

function buildSeedChats() {
  const t = Date.now();

  const chat1 = {
    id: uid("chat"),
    title: "Merge: Lab3 Arrays & functions-2.py",
    status: "processing",
    createdAt: t - 3.3 * HOUR,
    updatedAt: t - 3.1 * HOUR,
    webSearchEnabled: false,
    knowledgeEnabled: true,
    messages: [
      msg("user", "Can you merge Lab3_Arrays.py and functions-2.py into one clean module?", t - 3.3 * HOUR),
      msg("assistant", "Sure — I pulled the array helpers from Lab3_Arrays.py and the utility functions from functions-2.py into a single module, deduplicated two overlapping helpers, and kept your original function signatures intact.", t - 3.28 * HOUR),
      msg("user", "Keep the docstrings and add type hints where obvious.", t - 3.2 * HOUR),
      msg("assistant", "Added type hints to all top-level functions and preserved every docstring — three functions were missing one, so I drafted concise ones from the surrounding logic.", t - 3.18 * HOUR),
      msg("user", "Also sort the functions alphabetically please.", t - 3.15 * HOUR),
      msg("assistant", "Done — functions are now alphabetically ordered, imports consolidated at the top, no behavior changes.", t - 3.13 * HOUR),
      msg("user", "Great, generate the merged file so I can download it.", t - 3.11 * HOUR),
      msg("assistant", "Merged file is ready — I'm finishing the final syntax pass now, it'll land in Documents as soon as it's done.", t - 3.1 * HOUR),
    ],
  };

  const chat2 = {
    id: uid("chat"),
    title: "Analyzing: Lab8file.pdf",
    status: "done",
    createdAt: t - 2.9 * HOUR,
    updatedAt: t - 2.6 * HOUR,
    webSearchEnabled: false,
    knowledgeEnabled: true,
    messages: [
      msg("user", "Extract the C source listings from Lab8file.pdf and package them as separate files.", t - 2.9 * HOUR),
      msg("assistant", "I found 4 C source listings in Lab8file.pdf (lab8_stack.c, lab8_queue.c, lab8_main.c, lab8_utils.h) and packaged them into Lab8_C_Files.zip, indexed in your Documents.", t - 2.87 * HOUR),
      msg("user", "Do the files compile as-is?", t - 2.8 * HOUR),
      msg("assistant", "lab8_main.c depends on a header the PDF didn't include a signature for — I reconstructed a matching lab8_utils.h from the call sites, and the set compiles cleanly against a standard C99 toolchain.", t - 2.78 * HOUR),
      msg("user", "Summarize what the stack implementation does in two lines.", t - 2.7 * HOUR),
      msg("assistant", "It's a fixed-capacity array-backed stack with push/pop/peek and an is_full guard; overflow calls exit(1) instead of returning an error code.", t - 2.68 * HOUR),
      msg("user", "Thanks, that's exactly what I needed.", t - 2.62 * HOUR),
      msg("assistant", "Glad it helped — the zip and a short report are both in Documents if you want to revisit this later.", t - 2.6 * HOUR),
    ],
  };

  const chat3 = {
    id: uid("chat"),
    title: "Analyzing: Logical EX.xlsx",
    status: "done",
    createdAt: t - 2.4 * HOUR,
    updatedAt: t - 2.05 * HOUR,
    webSearchEnabled: false,
    knowledgeEnabled: true,
    messages: [
      msg("user", "Check Logical EX.xlsx for inconsistent formulas across the answer sheet.", t - 2.4 * HOUR),
      msg("assistant", "I scanned all 5 sheets — found 3 rows where the AND/OR truth-table formulas don't match the header logic, and 2 blank cells that should contain FALSE per the pattern. Flagged them in Logical_EX_Corrections.xlsx.", t - 2.36 * HOUR),
      msg("user", "Fill in the blanks and fix the mismatches directly.", t - 2.28 * HOUR),
      msg("assistant", "Applied the fixes and filled the blanks — saved as Logical_EX_Filled.xlsx so your original stays untouched.", t - 2.24 * HOUR),
      msg("user", "Can you also write a short report explaining each correction?", t - 2.16 * HOUR),
      msg("assistant", "Written up — Deep_Report_Logical_EX_Session.pdf walks through each of the 5 fixes with the original vs corrected formula side by side.", t - 2.12 * HOUR),
      msg("user", "Perfect, that covers it.", t - 2.07 * HOUR),
      msg("assistant", "All three files are indexed in Documents — filled sheet, corrections sheet, and the report.", t - 2.05 * HOUR),
    ],
  };

  const chat4 = {
    id: uid("chat"),
    title: "Analyzing: Cahier_des_charges.pdf",
    status: "done",
    createdAt: t - 1.6 * HOUR,
    updatedAt: t - 1.3 * HOUR,
    webSearchEnabled: false,
    knowledgeEnabled: true,
    messages: [
      msg("user", "Pull out the functional requirements from Cahier_des_charges.pdf into a checklist.", t - 1.6 * HOUR),
      msg("assistant", "Extracted 18 functional requirements across 4 sections (Auth, Data, Reporting, Integrations) and formatted them as a checklist you can paste into a tracker.", t - 1.56 * HOUR),
      msg("user", "Which ones are marked as mandatory vs optional?", t - 1.48 * HOUR),
      msg("assistant", "14 are marked mandatory (MUST) and 4 optional (SHOULD/COULD) — the optional ones are all in the Reporting section.", t - 1.44 * HOUR),
      msg("user", "Any ambiguous requirements I should flag with the client?", t - 1.36 * HOUR),
      msg("assistant", "Two stand out: REQ-07 doesn't specify a response-time threshold for the export feature, and REQ-12 references an 'existing SSO provider' without naming one.", t - 1.32 * HOUR),
      msg("user", "Good catch, add those as open questions in the doc.", t - 1.31 * HOUR),
      msg("assistant", "Added an 'Open Questions' section at the end of the checklist with both items.", t - 1.3 * HOUR),
    ],
  };

  return [chat1, chat2, chat3, chat4];
}

function buildSeedDocuments() {
  const t = Date.now();
  return [
    { id: uid("doc"), name: "merged-2.pdf", type: "PDF", sizeBytes: 2.4 * 1024 * 1024, status: "indexed", source: "uploaded", createdAt: t - 3.05 * HOUR },
    { id: uid("doc"), name: "Lab8_C_Files.zip", type: "ZIP", sizeBytes: 2.3 * 1024, status: "indexed", source: "ai-generated", generatedFrom: "Analyzing: Lab8file.pdf", createdAt: t - 2.6 * HOUR },
    { id: uid("doc"), name: "Logical EX.xlsx", type: "XLSX", sizeBytes: 12 * 1024, status: "indexed", source: "uploaded", createdAt: t - 2.4 * HOUR },
    { id: uid("doc"), name: "Deep_Report_Logical_EX_Session.pdf", type: "PDF", sizeBytes: 68 * 1024, status: "indexed", source: "ai-generated", generatedFrom: "Analyzing: Logical EX.xlsx", createdAt: t - 2.05 * HOUR },
    { id: uid("doc"), name: "Logical_EX_Filled.xlsx", type: "XLSX", sizeBytes: 7.7 * 1024, status: "indexed", source: "ai-generated", generatedFrom: "Analyzing: Logical EX.xlsx", createdAt: t - 2.2 * HOUR },
    { id: uid("doc"), name: "Logical_EX_Corrections.xlsx", type: "XLSX", sizeBytes: 7.7 * 1024, status: "indexed", source: "ai-generated", generatedFrom: "Analyzing: Logical EX.xlsx", createdAt: t - 2.32 * HOUR },
  ];
}

function buildSeedSkills() {
  const t = Date.now();
  return [
    {
      id: uid("skill"), name: "Summarize", description: "Condense any document into key bullet points.",
      promptTemplate: "Summarize the attached document into 5-8 concise bullet points, highlighting decisions, numbers and action items.",
      category: "Writing", trigger: "/summarize", isPublic: true, isBuiltIn: false, createdAt: t - 6 * HOUR,
    },
    {
      id: uid("skill"), name: "Translate", description: "Translate text or a document into another language.",
      promptTemplate: "Translate the following content faithfully, preserving tone and formatting. Ask for the target language if not specified.",
      category: "Writing", trigger: "/translate, traduire, en anglais", isPublic: true, isBuiltIn: false, createdAt: t - 5.5 * HOUR,
    },
    {
      id: uid("skill"), name: "Weekly Report", description: "Turn this week's chats and documents into a status report.",
      promptTemplate: "Compile a weekly status report from the conversations and documents touched this week: what was done, what's pending, and any risks.",
      category: "Productivity", trigger: "/weekly-report, rapport hebdo", isPublic: false, isBuiltIn: false, createdAt: t - 5 * HOUR,
    },
  ];
}

function buildInitialState() {
  return {
    chats: buildSeedChats(),
    documents: buildSeedDocuments(),
    skills: buildSeedSkills(),
    autoPrompts: [],
    memories: [],
    projects: [],
    profile: { position: "", department: "", description: "", displayName: "yassine.sefrioui05", role: "EMPLOYEE" },
    googleDriveConnected: false,
    quota: 100_000,
  };
}

function inferDocType(name) {
  const ext = (name.split(".").pop() || "").toLowerCase();
  if (ext === "pdf") return "PDF";
  if (["doc", "docx"].includes(ext)) return "DOCX";
  if (["xls", "xlsx"].includes(ext)) return "XLSX";
  if (ext === "csv") return "CSV";
  if (ext === "zip") return "ZIP";
  if (["png", "jpg", "jpeg", "gif", "webp", "svg"].includes(ext)) return "PNG";
  return "OTHER";
}

/* ---------------------------------------------------------------- */
/* Store                                                             */
/* ---------------------------------------------------------------- */

const Store = {
  state: null,
  _timers: [],

  init() {
    try {
      const raw = localStorage.getItem("gvs.appdata");
      if (raw) {
        this.state = JSON.parse(raw);
      } else {
        this.state = buildInitialState();
        this.save();
      }
    } catch {
      this.state = buildInitialState();
    }
    return this.state;
  },

  save() {
    try {
      localStorage.setItem("gvs.appdata", JSON.stringify(this.state));
    } catch {
      /* storage unavailable — app still works in-memory */
    }
  },

  emit(type, detail) {
    this.save();
    window.dispatchEvent(new CustomEvent("gvs:store", { detail: { type, ...detail } }));
  },

  schedule(fn, delay) {
    const id = window.setTimeout(fn, delay);
    this._timers.push(id);
    return id;
  },

  createChat() {
    const id = uid("chat");
    const chat = {
      id, title: "New conversation", status: "done",
      createdAt: Date.now(), updatedAt: Date.now(),
      webSearchEnabled: false, knowledgeEnabled: true, messages: [],
    };
    this.state.chats.unshift(chat);
    this.emit("chat:create", { id });
    return id;
  },

  sendMessage(chatId, content) {
    const trimmed = content.trim();
    if (!trimmed) return;
    const chat = this.state.chats.find((c) => c.id === chatId);
    if (!chat) return;

    const userMsg = { id: uid("msg"), role: "user", content: trimmed, createdAt: Date.now() };
    if (chat.messages.length === 0) chat.title = titleFromMessage(trimmed);
    chat.status = "processing";
    chat.updatedAt = Date.now();
    chat.messages.push(userMsg);
    this.emit("message:user", { chatId });

    const delay = 650 + Math.random() * 900;
    this.schedule(() => {
      const replyText = generateAssistantReply(trimmed);
      const assistantMsg = { id: uid("msg"), role: "assistant", content: replyText, createdAt: Date.now() };
      const c = this.state.chats.find((x) => x.id === chatId);
      if (!c) return;
      c.status = "done";
      c.updatedAt = Date.now();
      c.messages.push(assistantMsg);
      this.emit("message:assistant", { chatId });
    }, delay);
  },

  deleteChat(chatId) {
    this.state.chats = this.state.chats.filter((c) => c.id !== chatId);
    this.emit("chat:delete", { chatId });
  },

  toggleChatFlag(chatId, key) {
    const chat = this.state.chats.find((c) => c.id === chatId);
    if (!chat) return;
    chat[key] = !chat[key];
    this.emit("chat:flag", { chatId });
  },

  addDocuments(files) {
    const newDocs = files.map((f) => ({
      id: uid("doc"), name: f.name, type: inferDocType(f.name), sizeBytes: f.sizeBytes,
      status: "indexing", source: "uploaded", createdAt: Date.now(),
    }));
    this.state.documents.unshift(...newDocs);
    this.emit("documents:add");
    newDocs.forEach((doc) => {
      this.schedule(() => {
        const d = this.state.documents.find((x) => x.id === doc.id);
        if (d) d.status = "indexed";
        this.emit("documents:indexed", { id: doc.id });
      }, 1200 + Math.random() * 1000);
    });
  },

  removeDocument(id) {
    this.state.documents = this.state.documents.filter((d) => d.id !== id);
    this.emit("documents:remove", { id });
  },

  addSkill(skill) {
    const newSkill = { ...skill, id: uid("skill"), isBuiltIn: false, createdAt: Date.now() };
    this.state.skills.unshift(newSkill);
    this.emit("skills:add");
    return newSkill.id;
  },

  removeSkill(id) {
    this.state.skills = this.state.skills.filter((s) => s.id !== id);
    this.emit("skills:remove", { id });
  },

  addAutoPrompt(ap) {
    const newAp = { ...ap, id: uid("ap"), createdAt: Date.now() };
    this.state.autoPrompts.unshift(newAp);
    this.emit("autoprompt:add");
    return newAp.id;
  },

  removeAutoPrompt(id) {
    this.state.autoPrompts = this.state.autoPrompts.filter((a) => a.id !== id);
    this.emit("autoprompt:remove", { id });
  },

  runAutoPrompt(id) {
    const ap = this.state.autoPrompts.find((a) => a.id === id);
    if (!ap) return;
    ap.running = true;
    this.emit("autoprompt:running", { id });
    this.schedule(() => {
      const a = this.state.autoPrompts.find((x) => x.id === id);
      if (!a) return;
      a.running = false;
      a.lastRunAt = Date.now();
      a.lastResponse = generateAutoPromptResponse(a.title, a.prompt);
      this.emit("autoprompt:done", { id });
    }, 1100 + Math.random() * 900);
  },

  addMemory(text) {
    this.state.memories.unshift({ id: uid("mem"), text, createdAt: Date.now() });
    this.emit("memory:add");
  },

  removeMemory(id) {
    this.state.memories = this.state.memories.filter((m) => m.id !== id);
    this.emit("memory:remove", { id });
  },

  addProject(p) {
    this.state.projects.unshift({ ...p, id: uid("proj"), createdAt: Date.now(), chatIds: [] });
    this.emit("projects:add");
  },

  removeProject(id) {
    this.state.projects = this.state.projects.filter((p) => p.id !== id);
    this.emit("projects:remove", { id });
  },

  updateProfile(p) {
    this.state.profile = { ...this.state.profile, ...p };
    this.emit("profile:update");
  },

  setGoogleDriveConnected(v) {
    this.state.googleDriveConnected = v;
    this.emit("drive:toggle");
  },
};

Store.init();
