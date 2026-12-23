export type UserRole = 'PLAYER' | 'ADMIN';
export type LocationType = 'CITY' | 'DUNGEON' | 'HOUSE' | 'CASTLE' | 'HISTORIC';
export type EntityType = 'MONSTER' | 'NPC' | 'GOD' | 'DEMIGOD';
export type ItemType = 'WEAPON' | 'ARMOR' | 'ARTIFACT' | 'POTION';

export interface UserResponse {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthResponse {
  token: string;
  token_type: 'Bearer';
  expires_in: number;
  user: UserResponse;
}

// ============================================================================
// Characters (Fichas de Personagem D&D 5e) — API_CONTRACT.md
// ============================================================================

export interface AbilityScores {
  STR: number;
  DEX: number;
  CON: number;
  INT: number;
  WIS: number;
  CHA: number;
}

export interface MulticlassEntry {
  class: string;
  subclass?: string;
  level: number;
  hit_die_type?: string;
}

export interface SavingThrow {
  proficient: boolean;
  misc_bonus?: number;
  advantage_note?: string;
}

export interface SavingThrows {
  STR: SavingThrow;
  DEX: SavingThrow;
  CON: SavingThrow;
  INT: SavingThrow;
  WIS: SavingThrow;
  CHA: SavingThrow;
}

export interface SkillEntry {
  proficient: boolean;
  half_proficient?: boolean;
  expertise: boolean;
  misc_bonus?: number;
}

export interface CharacterSkills {
  acrobatics: SkillEntry;
  animal_handling: SkillEntry;
  arcana: SkillEntry;
  athletics: SkillEntry;
  deception: SkillEntry;
  history: SkillEntry;
  insight: SkillEntry;
  intimidation: SkillEntry;
  investigation: SkillEntry;
  medicine: SkillEntry;
  nature: SkillEntry;
  perception: SkillEntry;
  performance: SkillEntry;
  persuasion: SkillEntry;
  religion: SkillEntry;
  sleight_of_hand: SkillEntry;
  stealth: SkillEntry;
  survival: SkillEntry;
}

export interface MovementSpeeds {
  walk?: string;
  fly?: string;
  swim?: string;
  climb?: string;
  burrow?: string;
  hover?: boolean;
}

export interface HitDicePool {
  die_type: string;
  total: number;
  used: number;
}

export interface DeathSaves {
  successes: number; // 0..3
  failures: number; // 0..3
}

export interface ResourceTracker {
  name: string;
  current: number;
  max: number;
  reset_on?: 'SHORT_REST' | 'LONG_REST' | 'DAWN' | 'OTHER' | string;
  notes?: string;
}

export interface CharacterAttack {
  name: string;
  action_type?: 'ACTION' | 'BONUS_ACTION' | 'REACTION' | 'FREE' | string;
  ability?: 'STR' | 'DEX' | 'CON' | 'INT' | 'WIS' | 'CHA' | string;
  proficient?: boolean;
  attack_bonus?: string;
  range?: string;
  damage?: string;
  damage_type?: string;
  save_dc?: string;
  properties?: string;
  notes?: string;
}

export interface CharacterAction {
  name: string;
  action_type?: 'ACTION' | 'BONUS_ACTION' | 'REACTION' | 'SPECIAL' | string;
  description?: string;
  uses_max?: number;
  uses_current?: number;
  reset_on?: 'SHORT_REST' | 'LONG_REST' | 'DAWN' | 'PASSIVE' | string;
}

export interface SpellSlotLevel {
  total: number;
  used: number;
}

export interface SpellSlots {
  '1': SpellSlotLevel;
  '2': SpellSlotLevel;
  '3': SpellSlotLevel;
  '4': SpellSlotLevel;
  '5': SpellSlotLevel;
  '6': SpellSlotLevel;
  '7': SpellSlotLevel;
  '8': SpellSlotLevel;
  '9': SpellSlotLevel;
}

export interface PactMagicSlots {
  slot_level: number;
  total: number;
  used: number;
}

export interface SpellEntry {
  name: string;
  level: number; // 0..9
  school?: string;
  casting_time?: string;
  range?: string;
  components?: string;
  material_components?: string;
  duration?: string;
  ritual?: boolean;
  concentration?: boolean;
  prepared: boolean;
  always_prepared?: boolean;
  source?: string;
  description?: string;
  higher_levels?: string;
}

export interface Spellcasting {
  spellcasting_class?: string;
  spellcasting_ability?: string;
  spell_save_dc: number;
  spell_attack_bonus: number;
  max_prepared_spells?: number;
  spell_slots: SpellSlots;
  pact_magic?: PactMagicSlots | null;
  cantrips?: string[];
  spells?: SpellEntry[];
}

export interface Currency {
  cp: number;
  sp: number;
  ep: number;
  gp: number;
  pp: number;
}

export interface InventoryItem {
  name: string;
  category?:
    | 'WEAPON'
    | 'ARMOR'
    | 'SHIELD'
    | 'POTION'
    | 'SCROLL'
    | 'WONDROUS'
    | 'GEAR'
    | 'AMMUNITION'
    | 'TOOL'
    | 'TREASURE'
    | string;
  rarity?: string;
  quantity: number;
  weight?: string;
  value?: string;
  container?: string;
  equipped: boolean;
  requires_attunement?: boolean;
  attuned: boolean;
  charges_max?: number;
  charges_current?: number;
  description?: string;
}

export interface FeatureEntry {
  name: string;
  source?: string;
  level_gained?: number;
  description?: string;
  uses_max?: number;
  uses_current?: number;
  reset_on?: 'SHORT_REST' | 'LONG_REST' | 'DAWN' | 'PASSIVE' | string;
}

export interface CharacterAppearance {
  age?: string;
  gender?: string;
  pronouns?: string;
  height?: string;
  weight?: string;
  eyes?: string;
  skin?: string;
  hair?: string;
  distinguishing_marks?: string;
}

export interface CompanionEntry {
  name: string;
  type?: string;
  creature_type?: string;
  armor_class?: number;
  max_hp?: number;
  current_hp?: number;
  speed?: string;
  notes?: string;
}

export interface SessionNote {
  title: string;
  date?: string;
  content: string;
}

export interface CharacterSheetData {
  // 1. Identidade & Multiclasse
  player_name?: string;
  subrace?: string;
  background?: string;
  alignment?: string;
  size?: string;
  creature_type?: string;
  faith?: string;
  lifestyle?: string;
  xp?: number;
  inspiration?: boolean;
  multiclass?: MulticlassEntry[];

  // 2. Atributos Base
  attributes?: AbilityScores;

  // 3. Testes de Resistência
  saving_throws?: SavingThrows;
  saving_throw_notes?: string;

  // 4. Todas as 18 Perícias
  skills?: CharacterSkills;

  // 5. Combate, Defesas, Sentidos & Vitalidade
  armor_class?: number;
  armor_class_formula?: string;
  initiative_bonus?: number;
  speed?: string;
  speeds?: MovementSpeeds;
  proficiency_bonus?: number;
  max_hp?: number;
  current_hp?: number;
  temp_hp?: number;
  hit_dice_total?: number;
  hit_dice_used?: number;
  hit_die_type?: string;
  hit_dice_pools?: HitDicePool[];
  death_saves?: DeathSaves;
  exhaustion?: number; // 0..6
  passive_perception?: number;
  passive_investigation?: number;
  passive_insight?: number;
  senses?: string[];
  damage_resistances?: string[];
  damage_immunities?: string[];
  damage_vulnerabilities?: string[];
  condition_immunities?: string[];
  conditions?: string[];
  concentrating_on?: string;
  combat_resources?: ResourceTracker[];

  // 6. Ataques, Armas & Ações Especiais
  attacks?: CharacterAttack[];
  special_actions?: CharacterAction[];

  // 7. Magias (Spellcasting)
  spellcasting?: Spellcasting;

  // 8. Equipamento, Carga, Sintonização & Tesouro
  currency?: Currency;
  carrying_capacity_lb?: number;
  attunement_slots_max?: number;
  treasure?: string;
  inventory?: InventoryItem[];

  // 9. Características, Talentos & Proficiências
  background_feature?: FeatureEntry;
  racial_traits?: FeatureEntry[];
  class_features?: FeatureEntry[];
  feats?: FeatureEntry[];
  armor_proficiencies?: string[];
  weapon_proficiencies?: string[];
  tool_proficiencies?: string[];
  other_proficiencies?: string[];
  languages?: string[];

  // 10. Roleplay, Aparência, Companheiros & Diário
  personality_traits?: string;
  ideals?: string;
  bonds?: string;
  flaws?: string;
  appearance?: CharacterAppearance;
  backstory?: string;
  organization_name?: string;
  organization_symbol_url?: string;
  allies_and_organizations?: string;
  companions?: CompanionEntry[];
  quests?: string[];
  session_notes?: SessionNote[];
  notes?: string;
}

export interface CharacterSummaryResponse {
  id: number;
  user_id: number;
  name: string;
  class: string;
  subclass: string;
  race: string;
  level: number;
  avatar_url: string;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface CharacterResponse extends CharacterSummaryResponse {
  sheet_data: CharacterSheetData | null;
}

export interface CreateCharacterRequest {
  name: string;
  class?: string;
  subclass?: string;
  race?: string;
  level?: number;
  avatar_url?: string;
  is_public?: boolean;
  sheet_data?: CharacterSheetData | null;
}

export type UpdateCharacterRequest = Partial<CreateCharacterRequest>;

export interface MinimalResource {
  id: number;
  name: string;
  type: string;
}

export interface Action {
  name: string;
  type?: string;
  hit?: string;
  reach?: string;
  damage?: string;
  effect?: string;
}

export interface LegendaryAction {
  name: string;
  effect: string;
}

export interface MonsterStats {
  armor_class?: number;
  hit_points?: string;
  speed?: string;
  attributes?: Record<string, number>; // Ex: { STR: 10, DEX: 14, CON: 12, INT: 16, WIS: 14, CHA: 18 }
  saving_throws?: string[];
  skills?: string[];
  damage_resistances?: string[];
  damage_immunities?: string[];
  condition_immunities?: string[];
  senses?: string[];
  languages?: string[];
  challenge_rating?: string;
  actions?: Action[];
  legendary_actions?: LegendaryAction[];
}

export interface SpecialEffect {
  name: string;
  description: string;
}

export interface ItemProperties {
  weapon_type?: string;
  subtype?: string;
  rarity?: string;
  attunement_required?: boolean;
  damage?: string;
  damage_type?: string;
  weight?: string; // IMPORTANTE: enviar como string (ex: "2.5 lb.")
  magic_bonus?: string;
  special_effects?: SpecialEffect[];
  curse?: string;
}

export interface EntityResponse {
  id: number;
  name: string;
  type: EntityType;
  lore: string;
  image_url: string;
  stats: MonsterStats | null;
  locations: MinimalResource[];
  drops: MinimalResource[];
}

export interface LocationResponse {
  id: number;
  name: string;
  type: LocationType;
  lore: string;
  image_url: string;
  sub_areas: MinimalResource[];
  entities: MinimalResource[];
  hidden_items: MinimalResource[];
  entity_drops: MinimalResource[];
}

export interface ItemResponse {
  id: number;
  name: string;
  type: ItemType;
  lore: string;
  image_url: string;
  properties: ItemProperties | null;
  locations: MinimalResource[];
  dropped_by: MinimalResource[];
}

// Health Check & Auth & Standard Payloads conforme API_CONTRACT.md
export interface HealthCheckResponse {
  status: string;
  world: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export type LoginResponse = AuthResponse;

export interface ApiErrorResponse {
  error: string;
}

export interface ApiMessageResponse {
  message: string;
}

// Request Payloads
export interface CreateEntityRequest {
  name: string;
  type: EntityType;
  lore: string;
  image_url: string;
  stats: MonsterStats;
}

export type UpdateEntityRequest = Partial<CreateEntityRequest>;

export interface CreateLocationRequest {
  name: string;
  type: LocationType;
  lore: string;
  image_url: string;
  parent_id?: number | null;
}

export type UpdateLocationRequest = Partial<CreateLocationRequest>;

export interface CreateItemRequest {
  name: string;
  type: ItemType;
  lore: string;
  image_url: string;
  properties: ItemProperties;
}

export type UpdateItemRequest = Partial<CreateItemRequest>;
