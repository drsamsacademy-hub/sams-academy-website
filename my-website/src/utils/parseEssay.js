export function parseEssay(content) {
  const sections = {};
  const parts = content.split(/===\s*([A-Z ]+?)\s*===/);
  // parts = [preamble, "SECTION NAME", body, "SECTION NAME", body, ...]
  for (let i = 1; i < parts.length; i += 2) {
    sections[parts[i].trim().toUpperCase()] = parts[i + 1].trim();
  }
  return {
    deconstruction: sections['DECONSTRUCTION'] || '',
    hook: sections['HOOK'] || '',
    pestle: sections['PESTLE'] || '',
    model: sections['MODEL ESSAY'] || '',
    fodder: sections['FODDER BANK'] || '',
  };
}