import { isId } from "../lib/checkId";
import { isFilled } from "../lib/isFilled";

const TABLE = "crm_picklists";
const TYPES = ["source", "industry", "service", "city", "lost_reason"];

// Some lists sort their values into categories. A new value gets the first one
const CATEGORIES = {
  source: ["inbound", "outbound", "referral"],
  lost_reason: ["both", "lost", "junk"],
};

const NOT_FOUND = { error: "This value was not found, or only admins can change it." };
const PICK_LIST = { error: "Pick a list to change." };

// "Chose Competitor!" becomes "chose_competitor". Leads hold the key, so it never changes
const toKey = (label) =>
  String(label)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

// Add a value at the end of a list: { type, label }
export async function createPicklistItem(req, res) {
  const { type, label } = req.body;
  if (!TYPES.includes(type)) return res.status(400).json(PICK_LIST);
  const key = isFilled(label) ? toKey(label) : "";
  if (!key) return res.status(400).json({ error: "Enter a label with letters or numbers." });

  const { supabase } = res.locals;
  const { data: items } = await supabase.from(TABLE).select("key, sort_order").eq("type", type).throwOnError();
  if (items.some((item) => item.key === key)) {
    return res.status(409).json({ error: "That value already exists — reactivate or rename it instead." });
  }

  const { error } = await supabase.from(TABLE).insert({
    type,
    key,
    label: label.trim(),
    sort_order: Math.max(0, ...items.map((item) => item.sort_order)) + 1,
    category: CATEGORIES[type]?.[0] ?? null,
  });
  // Someone else added the same value at the same moment
  if (error?.code === "23505") return res.status(409).json({ error: "That value already exists." });
  if (error) throw error;
  res.status(201).json({ success: true });
}

// Update a value: { label }, { active } or { category }. It is switched off, never deleted
export async function updatePicklistItem(req, res) {
  const { label, active, category } = req.body;
  if (label !== undefined && !isFilled(label)) return res.status(400).json({ error: "Enter a label." });
  if (active !== undefined && typeof active !== "boolean") return res.status(400).json({ error: "Pick on or off." });

  const { supabase } = res.locals;
  const { id } = req.params;
  if (category !== undefined) {
    const { data: item } = await supabase.from(TABLE).select("type").eq("id", id).maybeSingle().throwOnError();
    if (!item) return res.status(404).json(NOT_FOUND);
    if (!CATEGORIES[item.type]?.includes(category)) {
      return res.status(400).json({ error: "Pick a type from the list." });
    }
  }

  const { data } = await supabase
    .from(TABLE)
    .update({ label: label?.trim(), active, category })
    .eq("id", id)
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json(NOT_FOUND);
  res.json({ success: true });
}

// Save the order of a list: { type, ids }, with the id of every value in its new place
export async function updatePicklistOrder(req, res) {
  const { type, ids } = req.body;
  if (!TYPES.includes(type)) return res.status(400).json(PICK_LIST);
  if (!Array.isArray(ids) || !ids.every(isId)) return res.status(400).json({ error: "The request is not valid." });

  const { supabase } = res.locals;
  const { data: items } = await supabase.from(TABLE).select("id, sort_order").eq("type", type).throwOnError();
  if (items.length !== ids.length || !items.every((item) => ids.includes(item.id))) {
    return res.status(409).json({ error: "This list has changed. Reload the page and try again." });
  }

  // Save only the values that got another place
  const moved = items
    .map(({ id, sort_order }) => ({ id, old_order: sort_order, sort_order: ids.indexOf(id) + 1 }))
    .filter((item) => item.old_order !== item.sort_order);
  const answers = await Promise.all(
    moved.map(({ id, sort_order }) =>
      supabase.from(TABLE).update({ sort_order }).eq("id", id).select("id").throwOnError(),
    ),
  );
  if (answers.some(({ data }) => !data.length)) return res.status(404).json(NOT_FOUND);
  res.json({ success: true });
}
