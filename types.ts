
export enum AppMode {
  UPLOAD = 'UPLOAD',
  ANALYSIS_RESULTS = 'ANALYSIS_RESULTS',
  SNAPSHOT = 'SNAPSHOT',
  INGREDIENT_ANALYSIS = 'INGREDIENT_ANALYSIS',
  PRODUCT_DESCRIPTION = 'PRODUCT_DESCRIPTION',
  USAGE_SAFETY = 'USAGE_SAFETY',
  MARKETING_COPY = 'MARKETING_COPY',
  SELLING_TACTICS = 'SELLING_TACTICS',
  CONTENT_VERIFICATION = 'CONTENT_VERIFICATION',
  VOICE_STUDIO = 'VOICE_STUDIO',
  POSTER_STUDIO = 'POSTER_STUDIO',
  SOCIAL_MEDIA = 'SOCIAL_MEDIA',
  FILE_TO_TEXT = 'FILE_TO_TEXT'
}

export type Language = 'en' | 'kh';
export type Theme = 'light' | 'dark' | 'high-contrast';

export interface ProductIdentity {
  name: string | null;
  category: string | null;
  positioning: string | null;
  hero_claims: string[];
}

export interface PerformancePillar {
  title: string;
  mechanism: string;
  audience_fit: string;
  evidence_tone: string;
}

export interface Ingredient {
  inci: string;
  function: string | null;
  benefit: string | null;
  sensitivity_notes: string | null;
  claim_risk: 'Low' | 'Medium' | 'High' | null;
}

export interface SocialAssets {
  short_caption: string | null;
  long_caption: string | null;
  cta_variants: string[];
  hashtags: string[];
}

export interface SellingTactics {
  hook_captions: string[];
  transparency_highlights: string[];
  unique_promotions: string[];
  strategic_keywords: string[];
}

export interface ProductDescription {
  headline: string;
  ecommerce_short: string;
  ecommerce_long: string;
  seo_meta: string;
  key_highlights: string[];
}

export type ContentVerificationResult = string;

export interface GrammarResult {
  original_text: string;
  corrected_text: string;
  improvements: string[];
  tone_shift: string;
}

export interface PosterPromptPackage {
  id: string;
  creative_direction: string;
  image_prompt: string;
  negative_prompt: string;
  props: string[];
  lighting: { mood: string };
  composition: { focus: string };
}

export interface PosterAnalysisResult {
  analysis_summary: {
    category: string;
    color_theme: string;
    finish: string;
    premium_level: string;
    visual_motifs: string[];
  };
  safety_and_claims: {
    risky_claims_flagged: string[];
  };
  prompt_packages: PosterPromptPackage[];
}

export interface SocialPostResult {
  headline: string;
  caption: string;
  hashtags: string[];
  engagement_question: string;
}

export interface MasterData {
  product_identity: ProductIdentity;
  performance_pillars: PerformancePillar[];
  marketing_pillars: string[];
  product_description: ProductDescription;
  social_assets: SocialAssets;
  selling_tactics: SellingTactics;
  ingredients: Ingredient[];
  usage: { steps: string[] };
  cautions: { items: string[] };
  compliance_flags: {
    medical_claim_risk: string | null;
    whitening_claim_risk: string | null;
    sensitive_skin_risk: string | null;
    fragrance_flag: boolean;
    dye_flag: boolean;
    acid_flag: boolean;
  };
  content_verification?: ContentVerificationResult | null;
  language?: Language;
}

export interface SkinAnalysisResult {
  skin_scores: {
    hydration: number;
    oiliness: number;
    pores: number;
    wrinkles: number;
    pigmentation: number;
    acne: number;
    redness: number;
    texture: number;
    skin_age: number;
  };
  detected_skin_type: 'dry' | 'oily' | 'combination' | 'normal' | 'sensitive';
  top_3_priorities: Array<{
    issue: string;
    severity: 'mild' | 'moderate' | 'severe';
    explanation: string;
  }>;
  key_ingredients_needed: string[];
  ingredients_to_avoid: string[];
  professional_summary: string;
}

export interface ProductStep {
  step_number: number;
  step_name: string;
  product_id: string;
  product_name: string;
  price_usd: number;
  why_recommended: string;
  key_ingredients_match: string[];
  usage_instructions: string;
}

export interface SkinRoutineResult {
  recommended_routine: {
    morning: ProductStep[];
    evening: ProductStep[];
  };
  total_estimated_cost_usd: number;
  expected_results_timeline: {
    week_2: string;
    week_4: string;
    week_8: string;
  };
}

