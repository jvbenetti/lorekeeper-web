import type {
  AbilityScores,
  CharacterSheetData,
  CharacterSkills,
  Currency,
  DeathSaves,
  SavingThrows,
  SkillEntry,
  SpellSlots,
} from '@/types/api';

export type AbilityKey = keyof AbilityScores;
export type SkillKey = keyof CharacterSkills;

export const ABILITIES_META: {
  key: AbilityKey;
  short: string;
  label: string;
}[] = [
  { key: 'STR', short: 'FOR', label: 'Força' },
  { key: 'DEX', short: 'DES', label: 'Destreza' },
  { key: 'CON', short: 'CON', label: 'Constituição' },
  { key: 'INT', short: 'INT', label: 'Inteligência' },
  { key: 'WIS', short: 'SAB', label: 'Sabedoria' },
  { key: 'CHA', short: 'CAR', label: 'Carisma' },
];

export const SKILLS_META: {
  key: SkillKey;
  label: string;
  ability: AbilityKey;
}[] = [
  { key: 'acrobatics', label: 'Acrobacia', ability: 'DEX' },
  { key: 'animal_handling', label: 'Lidar com Animais', ability: 'WIS' },
  { key: 'arcana', label: 'Arcanismo', ability: 'INT' },
  { key: 'athletics', label: 'Atletismo', ability: 'STR' },
  { key: 'deception', label: 'Enganação', ability: 'CHA' },
  { key: 'history', label: 'História', ability: 'INT' },
  { key: 'insight', label: 'Intuição', ability: 'WIS' },
  { key: 'intimidation', label: 'Intimidação', ability: 'CHA' },
  { key: 'investigation', label: 'Investigação', ability: 'INT' },
  { key: 'medicine', label: 'Medicina', ability: 'WIS' },
  { key: 'nature', label: 'Natureza', ability: 'INT' },
  { key: 'perception', label: 'Percepção', ability: 'WIS' },
  { key: 'performance', label: 'Atuação', ability: 'CHA' },
  { key: 'persuasion', label: 'Persuasão', ability: 'CHA' },
  { key: 'religion', label: 'Religião', ability: 'INT' },
  { key: 'sleight_of_hand', label: 'Prestidigitação', ability: 'DEX' },
  { key: 'stealth', label: 'Furtividade', ability: 'DEX' },
  { key: 'survival', label: 'Sobrevivência', ability: 'WIS' },
];

export const DND_CLASSES = [
  'Artífice',
  'Bárbaro',
  'Bardo',
  'Bruxo',
  'Clérigo',
  'Druida',
  'Feiticeiro',
  'Guerreiro',
  'Ladino',
  'Mago',
  'Monge',
  'Paladino',
  'Patrulheiro',
];

export const DND_RACES = [
  'Humano',
  'Elfo',
  'Anão',
  'Meio-Elfo',
  'Meio-Orc',
  'Halfling',
  'Tiefling',
  'Draconato',
  'Gnomo',
  'Aasimar',
  'Dhampir',
  'Shadar-Kai',
];

export const DND_ALIGNMENTS = [
  'Leal e Bom',
  'Neutro e Bom',
  'Caótico e Bom',
  'Leal e Neutro',
  'Neutro',
  'Caótico e Neutro',
  'Leal e Mau',
  'Neutro e Mau',
  'Caótico e Mau',
];

export const DND_CONDITIONS = [
  'Agarrado',
  'Amedrontado',
  'Atordoado',
  'Caído',
  'Cego',
  'Enfeitiçado',
  'Envenenado',
  'Impedido',
  'Incapacitado',
  'Inconsciente',
  'Invisível',
  'Paralisado',
  'Petrificado',
  'Surdo',
];

export const RESET_LABELS: Record<string, string> = {
  SHORT_REST: 'Descanso Curto',
  LONG_REST: 'Descanso Longo',
  DAWN: 'Ao Amanhecer',
  PASSIVE: 'Passivo',
  OTHER: 'Outro',
};

export const ACTION_TYPE_LABELS: Record<string, string> = {
  ACTION: 'Ação',
  BONUS_ACTION: 'Ação Bônus',
  REACTION: 'Reação',
  FREE: 'Ação Livre',
  SPECIAL: 'Especial',
};

export const ITEM_CATEGORY_LABELS: Record<string, string> = {
  WEAPON: 'Arma',
  ARMOR: 'Armadura',
  SHIELD: 'Escudo',
  POTION: 'Poção',
  SCROLL: 'Pergaminho',
  WONDROUS: 'Item Maravilhoso',
  GEAR: 'Equipamento',
  AMMUNITION: 'Munição',
  TOOL: 'Ferramenta',
  TREASURE: 'Tesouro',
};

export function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;
  return Math.max(min, Math.min(max, value));
}

export function getAbilityModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

export function formatModifier(mod: number): string {
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

export function getProficiencyBonusByLevel(level: number): number {
  const safeLevel = clamp(Math.floor(level || 1), 1, 20);
  return Math.ceil(safeLevel / 4) + 1;
}

export function getSkillTotalBonus(
  abilityScore: number,
  proficiencyBonus: number,
  skill?: SkillEntry
): number {
  const baseMod = getAbilityModifier(abilityScore);
  const profMult = skill?.expertise
    ? 2
    : skill?.proficient
      ? 1
      : skill?.half_proficient
        ? 0.5
        : 0;
  return (
    baseMod +
    Math.floor(proficiencyBonus * profMult) +
    (skill?.misc_bonus ?? 0)
  );
}

export function getSavingThrowTotal(
  abilityScore: number,
  proficiencyBonus: number,
  proficient: boolean,
  miscBonus = 0
): number {
  return (
    getAbilityModifier(abilityScore) +
    (proficient ? proficiencyBonus : 0) +
    miscBonus
  );
}

export function createDefaultAttributes(): AbilityScores {
  return { STR: 10, DEX: 10, CON: 10, INT: 10, WIS: 10, CHA: 10 };
}

export function createDefaultSavingThrows(): SavingThrows {
  return {
    STR: { proficient: false },
    DEX: { proficient: false },
    CON: { proficient: false },
    INT: { proficient: false },
    WIS: { proficient: false },
    CHA: { proficient: false },
  };
}

export function createDefaultSkills(): CharacterSkills {
  return {
    acrobatics: { proficient: false, expertise: false },
    animal_handling: { proficient: false, expertise: false },
    arcana: { proficient: false, expertise: false },
    athletics: { proficient: false, expertise: false },
    deception: { proficient: false, expertise: false },
    history: { proficient: false, expertise: false },
    insight: { proficient: false, expertise: false },
    intimidation: { proficient: false, expertise: false },
    investigation: { proficient: false, expertise: false },
    medicine: { proficient: false, expertise: false },
    nature: { proficient: false, expertise: false },
    perception: { proficient: false, expertise: false },
    performance: { proficient: false, expertise: false },
    persuasion: { proficient: false, expertise: false },
    religion: { proficient: false, expertise: false },
    sleight_of_hand: { proficient: false, expertise: false },
    stealth: { proficient: false, expertise: false },
    survival: { proficient: false, expertise: false },
  };
}

export function createDefaultSpellSlots(): SpellSlots {
  return {
    '1': { total: 0, used: 0 },
    '2': { total: 0, used: 0 },
    '3': { total: 0, used: 0 },
    '4': { total: 0, used: 0 },
    '5': { total: 0, used: 0 },
    '6': { total: 0, used: 0 },
    '7': { total: 0, used: 0 },
    '8': { total: 0, used: 0 },
    '9': { total: 0, used: 0 },
  };
}

export function createDefaultCurrency(): Currency {
  return { cp: 0, sp: 0, ep: 0, gp: 0, pp: 0 };
}

export function createDefaultDeathSaves(): DeathSaves {
  return { successes: 0, failures: 0 };
}

export function normalizeSheetData(
  sheet: CharacterSheetData | null | undefined,
  level = 1
): CharacterSheetData {
  const safeLevel = clamp(level, 1, 20);
  const defaultProf = getProficiencyBonusByLevel(safeLevel);
  const attrs: AbilityScores = {
    ...createDefaultAttributes(),
    ...(sheet?.attributes ?? {}),
  };

  const saves: SavingThrows = {
    STR: { proficient: false, ...(sheet?.saving_throws?.STR ?? {}) },
    DEX: { proficient: false, ...(sheet?.saving_throws?.DEX ?? {}) },
    CON: { proficient: false, ...(sheet?.saving_throws?.CON ?? {}) },
    INT: { proficient: false, ...(sheet?.saving_throws?.INT ?? {}) },
    WIS: { proficient: false, ...(sheet?.saving_throws?.WIS ?? {}) },
    CHA: { proficient: false, ...(sheet?.saving_throws?.CHA ?? {}) },
  };

  const baseSkills = createDefaultSkills();
  const skills: CharacterSkills = { ...baseSkills };
  for (const meta of SKILLS_META) {
    skills[meta.key] = {
      ...baseSkills[meta.key],
      ...(sheet?.skills?.[meta.key] ?? {}),
    };
  }

  const baseSlots = createDefaultSpellSlots();
  const mergedSlots: SpellSlots = {
    '1': { ...baseSlots['1'], ...(sheet?.spellcasting?.spell_slots?.['1'] ?? {}) },
    '2': { ...baseSlots['2'], ...(sheet?.spellcasting?.spell_slots?.['2'] ?? {}) },
    '3': { ...baseSlots['3'], ...(sheet?.spellcasting?.spell_slots?.['3'] ?? {}) },
    '4': { ...baseSlots['4'], ...(sheet?.spellcasting?.spell_slots?.['4'] ?? {}) },
    '5': { ...baseSlots['5'], ...(sheet?.spellcasting?.spell_slots?.['5'] ?? {}) },
    '6': { ...baseSlots['6'], ...(sheet?.spellcasting?.spell_slots?.['6'] ?? {}) },
    '7': { ...baseSlots['7'], ...(sheet?.spellcasting?.spell_slots?.['7'] ?? {}) },
    '8': { ...baseSlots['8'], ...(sheet?.spellcasting?.spell_slots?.['8'] ?? {}) },
    '9': { ...baseSlots['9'], ...(sheet?.spellcasting?.spell_slots?.['9'] ?? {}) },
  };

  return {
    ...sheet,
    size: sheet?.size ?? 'Medium',
    attributes: attrs,
    saving_throws: saves,
    skills,
    armor_class: sheet?.armor_class ?? 10,
    initiative_bonus: sheet?.initiative_bonus ?? getAbilityModifier(attrs.DEX),
    speed: sheet?.speed ?? '30 ft.',
    proficiency_bonus: sheet?.proficiency_bonus ?? defaultProf,
    max_hp: sheet?.max_hp ?? 10,
    current_hp: sheet?.current_hp ?? sheet?.max_hp ?? 10,
    temp_hp: sheet?.temp_hp ?? 0,
    hit_dice_total: sheet?.hit_dice_total ?? safeLevel,
    hit_dice_used: sheet?.hit_dice_used ?? 0,
    hit_die_type: sheet?.hit_die_type ?? 'd8',
    death_saves: {
      successes: clamp(sheet?.death_saves?.successes ?? 0, 0, 3),
      failures: clamp(sheet?.death_saves?.failures ?? 0, 0, 3),
    },
    exhaustion: clamp(sheet?.exhaustion ?? 0, 0, 6),
    passive_perception: sheet?.passive_perception ?? 10,
    passive_investigation: sheet?.passive_investigation ?? 10,
    passive_insight: sheet?.passive_insight ?? 10,
    attunement_slots_max: sheet?.attunement_slots_max ?? 3,
    currency: {
      ...createDefaultCurrency(),
      ...(sheet?.currency ?? {}),
    },
    spellcasting: {
      spellcasting_class: sheet?.spellcasting?.spellcasting_class ?? '',
      spellcasting_ability: sheet?.spellcasting?.spellcasting_ability ?? 'INT',
      spell_save_dc: sheet?.spellcasting?.spell_save_dc ?? 8 + defaultProf,
      spell_attack_bonus: sheet?.spellcasting?.spell_attack_bonus ?? defaultProf,
      max_prepared_spells: sheet?.spellcasting?.max_prepared_spells,
      spell_slots: mergedSlots,
      pact_magic: sheet?.spellcasting?.pact_magic ?? null,
      cantrips: sheet?.spellcasting?.cantrips ?? [],
      spells: sheet?.spellcasting?.spells ?? [],
    },
    appearance: sheet?.appearance ?? {},
    multiclass: sheet?.multiclass ?? [],
    senses: sheet?.senses ?? [],
    damage_resistances: sheet?.damage_resistances ?? [],
    damage_immunities: sheet?.damage_immunities ?? [],
    damage_vulnerabilities: sheet?.damage_vulnerabilities ?? [],
    condition_immunities: sheet?.condition_immunities ?? [],
    conditions: sheet?.conditions ?? [],
    combat_resources: sheet?.combat_resources ?? [],
    attacks: sheet?.attacks ?? [],
    special_actions: sheet?.special_actions ?? [],
    inventory: sheet?.inventory ?? [],
    racial_traits: sheet?.racial_traits ?? [],
    class_features: sheet?.class_features ?? [],
    feats: sheet?.feats ?? [],
    armor_proficiencies: sheet?.armor_proficiencies ?? [],
    weapon_proficiencies: sheet?.weapon_proficiencies ?? [],
    tool_proficiencies: sheet?.tool_proficiencies ?? [],
    other_proficiencies: sheet?.other_proficiencies ?? [],
    languages: sheet?.languages ?? [],
    companions: sheet?.companions ?? [],
    quests: sheet?.quests ?? [],
    session_notes: sheet?.session_notes ?? [],
  };
}

export function isValidHttpUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function sanitizeSheetDataForApi(
  sheet: CharacterSheetData
): CharacterSheetData {
  const cleaned: CharacterSheetData = {
    ...sheet,
    exhaustion: clamp(sheet.exhaustion ?? 0, 0, 6),
    death_saves: {
      successes: clamp(sheet.death_saves?.successes ?? 0, 0, 3),
      failures: clamp(sheet.death_saves?.failures ?? 0, 0, 3),
    },
    multiclass: (sheet.multiclass ?? [])
      .filter((m) => m.class.trim().length > 0)
      .map((m) => ({
        ...m,
        class: m.class.trim(),
        level: clamp(Math.floor(m.level || 1), 1, 20),
      })),
  };

  if (cleaned.spellcasting) {
    cleaned.spellcasting = {
      ...cleaned.spellcasting,
      spells: (cleaned.spellcasting.spells ?? []).map((sp) => ({
        ...sp,
        level: clamp(Math.floor(sp.level || 0), 0, 9),
      })),
    };
  }

  if (
    !cleaned.organization_symbol_url ||
    !cleaned.organization_symbol_url.trim()
  ) {
    delete cleaned.organization_symbol_url;
  } else {
    cleaned.organization_symbol_url = cleaned.organization_symbol_url.trim();
  }

  return cleaned;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
