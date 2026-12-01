# Gemini Agents Coding Workflow

This guide maps common coding tasks to the right Google Antigravity surface, workflow command, and Gemini 4 model/agent tier so you can balance speed, reasoning depth, and quota usage.

Google's coding stack centers on **Antigravity** (**Antigravity IDE**, **Antigravity 2.0**, and the **`agy` CLI**—including the async/background workflows formerly in Jules), while **Gemini Code Assist** covers traditional IDEs such as IntelliJ, Android Studio, and standard VS Code.

## Available Gemini 4 Models & Agents

- **Gemini 4 Hydrogen** — Fastest, most efficient tier. Best for quick explanations, boilerplate, routine subagent work, and mechanical edits.
- **Gemini 4 Neon** — Balanced daily driver ("sweet spot"). Best for repo-level feature development, debugging, refactors, and standard planning.
- **Gemini 4 Carbon** — Top-tier frontier reasoning model. Best for deep architectural design, ambiguous problem solving, subtle cross-system bugs, and long-horizon engineering.
- **Orchestrator (Gemini 4 Neon High)** — Dynamic multi-model mode that plans and recovers from errors with **Gemini 4 Neon High** while delegating rapid edits and test runs to **Gemini 4 Hydrogen**, saving latency and quota across multi-step sessions.

## Task-to-Agent Mapping

| Task                                        | Best Surface / Modality                                                   | Recommended Model / Agent                                                                                                                                                                         | Workflow & Slash Commands                                                                                                                                                                             |
| :------------------------------------------ | :------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1. Auto complete**                        | **Antigravity Tab** (or **Gemini Code Assist** in other IDEs)             | Built-in low-latency autocomplete model (automatic); **Gemini 4 Hydrogen (Medium)** for quick inline `Ctrl+I` completions                                                                         | Passive ghost-text (`Tab` to accept, `Ctrl+→` word-by-word), **Supercomplete** (multi-line diffs), **Tab to Jump**, **Tab to Import**.                                                                |
| **2. Explaining / Understanding**           | **Inline Code Lenses / `Ctrl+I`** (local) or **Sidebar Chat** (repo-wide) | **Gemini 4 Hydrogen (Medium)** for quick lookups; **Gemini 4 Neon (High)** for multi-file flows; **Gemini 4 Carbon (Medium/High)** for complex architecture or subtle bugs                        | Highlight code and press `Ctrl+I` or click **Explain Code** for local questions. Use Sidebar Chat with `@` file/folder mentions to trace flows across modules.                                        |
| **3. Developing features**                  | **Inline Command (`Ctrl+I`)** (small) or **Agent Mode** (multi-file)      | **Gemini 4 Neon (High)** or **Orchestrator (Gemini 4 Neon High)** for multi-file features; **Gemini 4 Hydrogen (Medium)** for straightforward single-file edits                                   | Use `Ctrl+I` for single-file refactors, docstrings, or targeted generation. Use **Agent Mode** (IDE sidebar, Antigravity 2.0, or `agy` CLI) when changes span multiple files or need build/test runs. |
| **4. Coworker brainstorming & task design** | **Sidebar Chat / Antigravity 2.0** in **Planning Mode**                   | **Gemini 4 Carbon (Medium/High)** for complex or ambiguous design; **Gemini 4 Neon (High)** for routine feature planning                                                                          | Start with `/grill-me` so the agent interviews you to clarify requirements and edge cases, then `/plan` to produce a step-by-step design. Use `/boost` for hard architectural trade-offs.             |
| **5. Implementing the planned task**        | **Agent Mode** (IDE, Antigravity 2.0, or `agy` CLI)                       | **Orchestrator (Gemini 4 Neon High)** as default; **Gemini 4 Carbon (Medium/High)** for high-risk or complex implementations; **Gemini 4 Hydrogen (Medium)** for mechanical, well-specified plans | Execute the approved plan in **Agent Mode**. Use `/goal` for thorough end-to-end execution, `/teamwork` for large multi-module work across parallel agents, or `/browser` to verify web UI changes.   |

## End-to-End Workflow Tips

1. **Separate thinking from doing:**
   - Start new tasks in **Planning Mode** (or with `/grill-me` followed by `/plan`) before editing files. This pairs naturally with the repository's `AGENTS.md` rule requiring an approved plan before changes.
   - Once the plan is finalized, either execute it in the same thread (run `/compact` first if the discussion grew long) or pass the plan into a fresh **Agent Mode** session for a clean context window.
2. **Use the lightest surface and model that fits:**
   - Avoid opening a full agent loop for something **Antigravity Tab** or **`Ctrl+I`** handles in seconds.
   - Default to **Gemini 4 Hydrogen** for quick answers/mechanical edits, **Gemini 4 Neon** or **Orchestrator** for daily multi-file work, and reserve **Gemini 4 Carbon** for high-leverage design and deep debugging.
3. **Keep persistent context out of prompts:**
   - Store recurring repo conventions, architecture rules, and workflows in `AGENTS.md` or `.agents/` rules and skills so every session starts aligned with your standards.
   - Use `/learn` whenever you correct an agent on a tricky setup or pattern you want preserved for future tasks.
