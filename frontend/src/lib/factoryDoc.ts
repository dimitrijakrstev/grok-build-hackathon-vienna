// Reads the factory definition the bridge and the optimizer already share.
// Shapes come from factory/factory.yaml and factory/guardrails.yaml in SPEC § 3.

export type FactoryStage = { id: string; role: string; goal: string };
export type FactoryRole = { id: string; model: string; agent: string };
export type FactoryScorer = { id: string; kind: string; model: string };
export type FactoryRule = { id: string; tool: string; message: string };

function bodyOf(content: string, key: string): string {
  const lines = content.split(/\r?\n/);
  const start = lines.findIndex((line) => line.startsWith(`${key}:`));
  if (start < 0) return "";
  const inline = lines[start].slice(key.length + 1).trim();
  const rest: string[] = [];
  for (let i = start + 1; i < lines.length; i++) {
    if (/^[A-Za-z0-9_]+:/.test(lines[i])) break;
    rest.push(lines[i]);
  }
  return [inline, ...rest].filter((line) => line !== "").join("\n");
}

function blocks(body: string): string[] {
  return body
    .split(/\n(?= {0,2}- )/)
    .map((block) => block.trim())
    .filter((block) => block.startsWith("-"));
}

function field(block: string, key: string): string {
  const match = block.match(new RegExp(`(?:^|\\n)\\s*-?\\s*${key}:\\s*(.+)`));
  return match?.[1]?.replace(/^['"]|['"]$/g, "").trim() ?? "";
}

export function parseStages(content: string): FactoryStage[] {
  const body = bodyOf(content, "stages");
  const inline = body.match(/^\[([^\]]+)\]/);
  if (inline) {
    return inline[1]
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean)
      .map((id) => ({ id, role: id, goal: "" }));
  }
  return blocks(body).map((block) => ({
    id: field(block, "id"),
    role: field(block, "role") || field(block, "id"),
    goal: field(block, "goal"),
  })).filter((stage) => stage.id);
}

export function parseRoles(content: string): FactoryRole[] {
  const body = bodyOf(content, "roles");
  const roles: FactoryRole[] = [];
  let current: FactoryRole | null = null;
  for (const line of body.split(/\r?\n/)) {
    const named = line.match(/^ {2}([A-Za-z0-9_-]+):\s*$/);
    if (named) {
      if (current) roles.push(current);
      current = { id: named[1], model: "", agent: "" };
      continue;
    }
    if (!current) continue;
    const model = line.match(/model:\s*(\S+)/);
    const agent = line.match(/agent:\s*(\S+)/);
    if (model) current.model = model[1];
    if (agent) current.agent = agent[1];
  }
  if (current) roles.push(current);
  return roles;
}

export function parseScorers(content: string): FactoryScorer[] {
  const body = bodyOf(content, "scorers");
  const inline = body.match(/^\[([^\]]+)\]/);
  if (inline) {
    return inline[1]
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean)
      .map((id) => ({ id, kind: "", model: "" }));
  }
  return blocks(body).map((block) => ({
    id: field(block, "id"),
    kind: field(block, "kind"),
    model: field(block, "model"),
  })).filter((scorer) => scorer.id);
}

export function parseRules(content: string): FactoryRule[] {
  const body = bodyOf(content, "rules") || content;
  return blocks(body).map((block) => ({
    id: field(block, "id"),
    tool: field(block, "tool"),
    message: field(block, "message").replace(/\s+/g, " "),
  })).filter((rule) => rule.id);
}
