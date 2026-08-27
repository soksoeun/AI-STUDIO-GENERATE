
import { GoogleGenAI, Type, Schema, Modality, GenerateContentResponse } from "@google/genai";
import { 
  MasterData, 
  SocialPostResult, 
  PosterAnalysisResult, 
  GrammarResult, 
  Language, 
  Ingredient,
  PosterPromptPackage,
  SkinAnalysisResult,
  SkinRoutineResult
} from './types';

// Initialize the client safely
const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

if (!ai) {
  console.error("❌ GoogleGenAI client failed to initialize: Missing GEMINI_API_KEY");
}

// Global Demo State
let isDemoMode = !ai;

export const setDemoMode = (enabled: boolean) => {
  isDemoMode = enabled || !ai;
  if (isDemoMode) {
    console.log("⚠️ DEMO MODE ACTIVE: Using simulated AI responses.");
  }
};

export const getIsDemoMode = () => isDemoMode;
export const hasApiKey = () => !!ai;

// --- MOCK DATA FOR DEMO MODE ---
const MOCK_MASTER_DATA: MasterData = {
  product_identity: {
    name: "Lumina C-Correction Serum",
    category: "Brightening Serum",
    positioning: "Clinical-grade radiance corrector for hyperpigmentation and dullness.",
    hero_claims: [
      "Fades dark spots in 14 days",
      "Boosts collagen synthesis by 40%",
      "Protects against environmental stressors",
      "Non-comedogenic and silicone-free"
    ]
  },
  performance_pillars: [
    {
      title: "Radiance Activation",
      mechanism: "15% L-Ascorbic Acid inhibits tyrosinase production while Ferulic Acid stabilizes the molecule for maximum potency.",
      audience_fit: "Ideal for city dwellers exposed to pollution and UV damage.",
      evidence_tone: "In-vivo studies showed a 22% increase in surface reflectivity after 4 weeks."
    },
    {
      title: "Barrier Reinforcement",
      mechanism: "Ceramide NP and Tocopherol work in synergy to repair the lipid matrix.",
      audience_fit: "Suitable for sensitive skin types prone to redness.",
      evidence_tone: "Transepidermal water loss reduced by 18% within 1 hour of application."
    },
    {
      title: "Sustainability Commitment",
      mechanism: "Ethically sourced bio-actives and 100% recyclable glass packaging reduce environmental footprint.",
      audience_fit: "Conscious consumers prioritizing eco-friendly and cruelty-free formulations.",
      evidence_tone: "Certified Carbon Neutral production and sustainably harvested ingredients."
    }
  ],
  marketing_pillars: ["Clinical Clarity", "Urban Shield", "Pure Potency", "Eco-Conscious"],
  product_description: {
    headline: "The Gold Standard of Daily Brightening",
    ecommerce_short: "A high-potency 15% Vitamin C serum fortified with Ferulic Acid and Vitamin E to visibly correct dark spots, smooth texture, and defend against atmospheric aging.",
    ecommerce_long: "Unlock your skin's true luminosity with Lumina C-Correction Serum. Engineered with a stable, bio-available 15% L-Ascorbic Acid complex, this formula dives deep to neutralize free radicals and disrupt pigment production at the source.\n\nUnlike traditional Vitamin C serums that oxidize quickly, our Ferulic Acid stabilization technology ensures potency from the first drop to the last. Paired with skin-identical Ceramides, it brightens without compromising your moisture barrier.",
    seo_meta: "Best Vitamin C Serum for Dark Spots | 15% L-Ascorbic Acid & Ferulic Acid | Anti-Aging Brightening Treatment",
    key_highlights: [
      "15% Pure L-Ascorbic Acid",
      "0.5% Ferulic Acid + 1% Vitamin E",
      "Airless Pump Technology",
      "Dermatologist Tested"
    ]
  },
  social_assets: {
    short_caption: "Glow isn't a filter. It's chemistry. 🧪✨ #LuminaGlow",
    long_caption: "They say lightning doesn't strike twice, but our C-Correction Serum hits different every morning.\n\nPacked with 15% L-Ascorbic Acid, it's not just brightening—it's biological reprograming for your complexion. Fade spots, fight pollution, and face the day with clinical confidence.\n\nTap the link to upgrade your morning ritual.",
    cta_variants: ["Shop the Science", "Claim Your Glow", "Upgrade Your Routine"],
    hashtags: ["#VitaminCSerum", "#SkincareScience", "#ClinicalSkincare", "#GlowUp", "#Hyperpigmentation"]
  },
  selling_tactics: {
    hook_captions: [
      "Stop waiting for a glow. Engineer it.",
      "The Vitamin C that actually stays stable.",
      "Your SPF's best friend has arrived."
    ],
    transparency_highlights: [
      "Stable at pH 3.5",
      "Cold-processed formulation",
      "Sourced from sustainable citrus bio-extracts"
    ],
    unique_promotions: [
      "Bundle with SPF for 20% off 'Morning Shield' kit",
      "30-Day Radiance Guarantee or money back"
    ],
    strategic_keywords: ["Ascorbic Acid", "Hyper-pigmentation", "Ferulic", "Antioxidant", "Brightening"]
  },
  ingredients: [
    { inci: "Aqua (Water)", function: "Solvent", benefit: "Hydration base", sensitivity_notes: null, claim_risk: "Low" },
    { inci: "Ascorbic Acid", function: "Active", benefit: "Brightening & Antioxidant", sensitivity_notes: "May cause tingling on sensitive skin", claim_risk: "Medium" },
    { inci: "Ethoxydiglycol", function: "Solvent", benefit: "Penetration enhancer", sensitivity_notes: null, claim_risk: "Low" },
    { inci: "Glycerin", function: "Humectant", benefit: "Moisture retention", sensitivity_notes: null, claim_risk: "Low" },
    { inci: "Ferulic Acid", function: "Antioxidant", benefit: "Stabilizes Vitamin C", sensitivity_notes: null, claim_risk: "Low" },
    { inci: "Tocopherol", function: "Antioxidant", benefit: "Skin conditioning", sensitivity_notes: null, claim_risk: "Low" }
  ],
  usage: {
    steps: [
      "Cleanse and tone skin thoroughly.",
      "Apply 3-4 drops to face and neck on dry skin.",
      "Gently pat until absorbed.",
      "Follow immediately with moisturizer and SPF 30+."
    ]
  },
  cautions: {
    items: [
      "Do not use with Retinol or AHAs in the same routine.",
      "Store in a cool, dark place to prevent oxidation.",
      "Patch test required 24 hours prior to use."
    ]
  },
  compliance_flags: {
    medical_claim_risk: "None",
    whitening_claim_risk: "Monitor 'Whitening' terminology for Asian markets",
    sensitive_skin_risk: "High Acid Content",
    fragrance_flag: false,
    dye_flag: false,
    acid_flag: true
  },
  content_verification: "## Compliance Audit: PASS\n\n**Analysis:**\nThe product claims are substantiated by the inclusion of 15% L-Ascorbic Acid. The 'anti-aging' claims are supported by the antioxidant properties of Ferulic Acid and Tocopherol.\n\n**Flags:**\n- Ensure 'Correction' terminology is positioned as cosmetic appearance improvement, not medical cure.\n- 'Gold Standard' is subjective puffery, permissible in most regions but requires context."
};

// Schemas
const SOCIAL_POST_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    headline: { type: Type.STRING },
    caption: { type: Type.STRING },
    hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
    engagement_question: { type: Type.STRING }
  },
  required: ["headline", "caption", "hashtags", "engagement_question"]
};

const POSTER_ANALYSIS_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    analysis_summary: {
      type: Type.OBJECT,
      properties: {
        category: { type: Type.STRING },
        color_theme: { type: Type.STRING },
        finish: { type: Type.STRING },
        premium_level: { type: Type.STRING },
        visual_motifs: { type: Type.ARRAY, items: { type: Type.STRING } }
      },
      required: ["category", "color_theme", "visual_motifs"]
    },
    safety_and_claims: {
      type: Type.OBJECT,
      properties: {
        risky_claims_flagged: { type: Type.ARRAY, items: { type: Type.STRING } }
      }
    },
    prompt_packages: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          creative_direction: { type: Type.STRING },
          image_prompt: { type: Type.STRING },
          negative_prompt: { type: Type.STRING },
          props: { type: Type.ARRAY, items: { type: Type.STRING } },
          lighting: { 
             type: Type.OBJECT,
             properties: { mood: { type: Type.STRING } }
          },
          composition: {
             type: Type.OBJECT,
             properties: { focus: { type: Type.STRING } }
          }
        },
        required: ["id", "creative_direction", "image_prompt", "negative_prompt"]
      }
    }
  },
  required: ["analysis_summary", "prompt_packages"]
};

const MASTER_DATA_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    product_identity: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        category: { type: Type.STRING },
        positioning: { type: Type.STRING },
        hero_claims: { type: Type.ARRAY, items: { type: Type.STRING } }
      },
      required: ["name", "category", "hero_claims"]
    },
    performance_pillars: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          mechanism: { type: Type.STRING },
          audience_fit: { type: Type.STRING },
          evidence_tone: { type: Type.STRING }
        }
      }
    },
    marketing_pillars: { type: Type.ARRAY, items: { type: Type.STRING } },
    product_description: {
      type: Type.OBJECT,
      properties: {
        headline: { type: Type.STRING },
        ecommerce_short: { type: Type.STRING },
        ecommerce_long: { type: Type.STRING },
        seo_meta: { type: Type.STRING },
        key_highlights: { type: Type.ARRAY, items: { type: Type.STRING } }
      }
    },
    social_assets: {
      type: Type.OBJECT,
      properties: {
        short_caption: { type: Type.STRING },
        long_caption: { type: Type.STRING },
        cta_variants: { type: Type.ARRAY, items: { type: Type.STRING } },
        hashtags: { type: Type.ARRAY, items: { type: Type.STRING } }
      }
    },
    selling_tactics: {
      type: Type.OBJECT,
      properties: {
        hook_captions: { type: Type.ARRAY, items: { type: Type.STRING } },
        transparency_highlights: { type: Type.ARRAY, items: { type: Type.STRING } },
        unique_promotions: { type: Type.ARRAY, items: { type: Type.STRING } },
        strategic_keywords: { type: Type.ARRAY, items: { type: Type.STRING } }
      }
    },
    ingredients: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          inci: { type: Type.STRING },
          function: { type: Type.STRING },
          benefit: { type: Type.STRING },
          sensitivity_notes: { type: Type.STRING },
          claim_risk: { type: Type.STRING }
        },
        required: ["inci"]
      }
    },
    usage: {
      type: Type.OBJECT,
      properties: {
        steps: { type: Type.ARRAY, items: { type: Type.STRING } }
      }
    },
    cautions: {
      type: Type.OBJECT,
      properties: {
        items: { type: Type.ARRAY, items: { type: Type.STRING } }
      }
    },
    compliance_flags: {
      type: Type.OBJECT,
      properties: {
        medical_claim_risk: { type: Type.STRING },
        whitening_claim_risk: { type: Type.STRING },
        sensitive_skin_risk: { type: Type.STRING },
        fragrance_flag: { type: Type.BOOLEAN },
        dye_flag: { type: Type.BOOLEAN },
        acid_flag: { type: Type.BOOLEAN }
      }
    }
  },
  required: ["product_identity", "ingredients", "usage", "cautions"]
};

// Robust JSON Cleaner to handle Code Blocks and Arrays vs Objects
const cleanJSON = (text: string | undefined): string => {
  if (!text) return "{}";
  
  let cleaned = text;

  // 1. Try to find markdown block (with or without 'json' tag)
  const markdownMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (markdownMatch) {
      cleaned = markdownMatch[1].trim();
  }

  // 2. Locate the first occurrence of an Object '{' or Array '['
  const firstBrace = cleaned.indexOf('{');
  const firstBracket = cleaned.indexOf('[');

  // If neither exists, return default
  if (firstBrace === -1 && firstBracket === -1) return "{}";

  // 3. Determine if it's an Array or Object based on which comes first
  // If Array starts first (e.g. `[ ... ]`)
  if (firstBracket !== -1 && (firstBrace === -1 || firstBracket < firstBrace)) {
      const lastBracket = cleaned.lastIndexOf(']');
      if (lastBracket !== -1 && firstBracket < lastBracket) {
          return cleaned.substring(firstBracket, lastBracket + 1);
      }
  } 
  
  // If Object starts first (e.g. `{ ... }`)
  if (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
      const lastBrace = cleaned.lastIndexOf('}');
      if (lastBrace !== -1 && firstBrace < lastBrace) {
          return cleaned.substring(firstBrace, lastBrace + 1);
      }
  }

  // Fallback: return trimmed text if extraction failed but structure existed
  return cleaned;
};

// Mock Delay
const mockDelay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Retry wrapper for API calls to handle 429 errors
const callWithRetry = async <T>(fn: () => Promise<T>, retries = 3, delay = 2000): Promise<T> => {
  if (!ai) throw new Error("API Key missing. Please use Demo Mode.");
  
  try {
    return await fn();
  } catch (error: any) {
    const isRateLimit = error.status === 429 || error.message?.includes('429') || error.message?.includes('quota') || error.message?.includes('RESOURCE_EXHAUSTED');
    const isServerOverload = error.status === 503 || error.message?.includes('503');

    if (retries > 0 && (isRateLimit || isServerOverload)) {
      console.warn(`API Rate Limit/Error hit. Retrying in ${delay}ms... (${retries} retries left)`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return callWithRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
};

// Helper to get AI instance if needed
export const getAI = () => ai;

export const detectLanguage = async (text: string): Promise<Language> => {
  if (!ai || isDemoMode) return 'en';
  try {
    // Increase sample size for better detection, specifically for Khmer script
    const sample = text.substring(0, 300);
    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Detect the language of this text. If it contains Khmer script (e.g., ភាសាខ្មែរ), return 'kh'. Otherwise return 'en'. Text: "${sample}"`,
    }));
    const lang = (response.text || '').trim().toLowerCase();
    return lang.includes('kh') ? 'kh' : 'en';
  } catch (e) {
    return 'en';
  }
};

export const parseProductData = async (
  text: string, 
  images: { data: string, mimeType: string }[] | undefined, 
  language: Language, 
  thinkingMode: boolean = false,
  doc: { data: string, mimeType: string } | undefined
): Promise<MasterData> => {
  // DEMO MODE CHECK
  if (!ai || isDemoMode || text === "DEMO_MODE_TRIGGER") {
    await mockDelay(2500); // Simulate processing
    return { ...MOCK_MASTER_DATA, language };
  }

  const parts: any[] = [];
  if (images) {
    images.forEach(img => parts.push({ inlineData: { data: img.data, mimeType: img.mimeType } }));
  }
  if (doc) {
    parts.push({ inlineData: { data: doc.data, mimeType: doc.mimeType } });
  }
  
  // Explicit instruction for Khmer output
  const langInstruction = language === 'kh' 
    ? "IMPORTANT: The output JSON values must be in KHMER language (Cambodian). Translate all marketing copy, benefits, ingredients analysis, and instructions into natural, professional Khmer."
    : "Output in English.";

  parts.push({ text: `Analyze this product data comprehensively. 
  1. Extract ALL ingredients found in the text or images with their INCI names, functions, and benefits. Be exhaustive and verify them against known cosmetic databases.
  2. Identify product identity, performance pillars, marketing strategy, and usage instructions.
  3. Generate marketing copy, social assets, and selling tactics.
  4. Flag any compliance risks (medical claims, etc.).
  
  ${langInstruction} 
  Return a detailed JSON matching the MasterData structure with product_identity, ingredients, performance_pillars, marketing_pillars, product_description, social_assets, selling_tactics, usage, cautions, and compliance_flags.` });
  if (text) parts.push({ text: `Additional Context: ${text}` });

  const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
    model: thinkingMode ? "gemini-3.1-pro-preview" : "gemini-3-flash-preview",
    contents: { parts },
    config: {
      responseMimeType: "application/json",
      responseSchema: MASTER_DATA_SCHEMA,
    }
  }));

  const parsed = JSON.parse(cleanJSON(response.text));
  
  // Ensure default structures exist
  return {
    ...parsed,
    language,
    product_identity: {
        hero_claims: [],
        ...parsed.product_identity
    },
    performance_pillars: parsed.performance_pillars || [],
    ingredients: parsed.ingredients || [],
    marketing_pillars: parsed.marketing_pillars || [],
    social_assets: {
        cta_variants: [],
        hashtags: [],
        ...parsed.social_assets
    },
    selling_tactics: {
        hook_captions: [],
        transparency_highlights: [],
        unique_promotions: [],
        strategic_keywords: [],
        ...parsed.selling_tactics
    },
    product_description: {
        key_highlights: [],
        ...parsed.product_description
    },
    usage: {
        steps: [],
        ...parsed.usage
    },
    cautions: {
        items: [],
        ...parsed.cautions
    },
    compliance_flags: {
        fragrance_flag: false,
        dye_flag: false,
        acid_flag: false,
        ...parsed.compliance_flags
    }
  } as MasterData;
};

export const generateSocialPost = async (context: string, platform: string, tone: string, language: string, media?: {data: string, mimeType: string}): Promise<SocialPostResult> => {
    // DEMO MODE CHECK
    if (!ai || isDemoMode) {
      await mockDelay(1500);
      return {
        headline: `${tone} Update for ${platform}`,
        caption: `(Simulated AI Output)\n\nHere is a drafted post based on your input: "${context.substring(0, 30)}..."\n\nWe tailored this for a ${tone} audience on ${platform}. In a live environment, this would use deep learning to optimize engagement logic.`,
        hashtags: [`#${platform}`, `#${tone.replace(/\s/g, '')}`, "#AIStudio", "#Growth"],
        engagement_question: `What do you think about this ${tone.toLowerCase()} approach?`
      };
    }

    const parts: any[] = [];
    if (media) parts.push({ inlineData: { data: media.data, mimeType: media.mimeType } });
    
    // Specific instructions for Khmer social posts
    const langInstruction = language === 'kh' 
        ? "Language: Khmer (Cambodian). Use engaging, natural, and trendy Khmer social media vocabulary. Ensure hashtags are relevant to the Cambodian market." 
        : `Language: ${language}.`;

    parts.push({ text: `Generate a social media post for ${platform}. Tone: ${tone}. ${langInstruction} Context: ${context}` });

    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: { parts },
        config: {
            responseMimeType: "application/json",
            responseSchema: SOCIAL_POST_SCHEMA
        }
    }));
    return JSON.parse(cleanJSON(response.text)) as SocialPostResult;
};

export const generatePosterConcepts = async (
    productImage: { data: string, mimeType: string },
    context: string,
    settings: { includeModel: boolean; ethnicity?: string; environment: string }
): Promise<PosterAnalysisResult> => {
    // DEMO MODE CHECK
    if (!ai || isDemoMode) {
      await mockDelay(2000);
      return {
        analysis_summary: {
          category: "Skincare",
          color_theme: "Minimalist White & Gold",
          finish: "Matte",
          premium_level: "High-End",
          visual_motifs: ["Droplets", "Light Rays", "Clean Surfaces"]
        },
        safety_and_claims: { risky_claims_flagged: [] },
        prompt_packages: [
          {
            id: "demo-1",
            creative_direction: "Clinical Purity",
            image_prompt: `(Demo) Professional product shot of skincare bottle in a ${settings.environment} setting. Bright lighting, 8k resolution.`,
            negative_prompt: "blurry, dark",
            props: ["Glass", "Water"],
            lighting: { mood: "Bright" },
            composition: { focus: "Center" }
          },
          {
            id: "demo-2",
            creative_direction: "Lifestyle Glow",
            image_prompt: `(Demo) Lifestyle shot featuring ${settings.includeModel ? settings.ethnicity + ' model' : 'product'} in sunlight.`,
            negative_prompt: "low resolution",
            props: ["Sunlight", "Plants"],
            lighting: { mood: "Warm" },
            composition: { focus: "Off-center" }
          }
        ]
      };
    }

    const parts = [
        { inlineData: { data: productImage.data, mimeType: productImage.mimeType } },
        { text: `You are a professional commercial photographer and art director. Analyze this product image and generate 3 distinct, high-quality poster concepts.
Context/Campaign Goal: ${context || "General commercial product photography"}.
Target Environment: ${settings.environment}.
Model Requirement: ${settings.includeModel ? `Include a model (${settings.ethnicity})` : "No model, product focus only"}.

For each concept (prompt_package), provide:
- id: unique string
- creative_direction: short title
- image_prompt: A highly detailed, photorealistic prompt for an image generation model (like Imagen or Midjourney). Include detailed lighting, texture, and composition instructions.
- negative_prompt: things to avoid (e.g., blurry, distorted, low quality)
- props: list of props
- lighting: mood description
- composition: focus description

Also provide an analysis_summary of the product's visual identity.
Output MUST be valid JSON matching the schema.` }
    ];

    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: { parts },
        config: { 
          responseMimeType: "application/json",
          responseSchema: POSTER_ANALYSIS_SCHEMA
        }
    }));
    return JSON.parse(cleanJSON(response.text)) as PosterAnalysisResult;
};

export const generatePosterVariations = async (
    productImage: { data: string, mimeType: string },
    baseConcept: PosterPromptPackage,
    settings: { includeModel: boolean; ethnicity?: string; environment: string }
): Promise<PosterAnalysisResult> => {
    // DEMO MODE CHECK
    if (!ai || isDemoMode) {
      await mockDelay(2000);
      return {
        analysis_summary: {
          category: "Skincare",
          color_theme: "Minimalist White & Gold",
          finish: "Matte",
          premium_level: "High-End",
          visual_motifs: ["Droplets", "Light Rays", "Clean Surfaces"]
        },
        safety_and_claims: { risky_claims_flagged: [] },
        prompt_packages: [
          {
            id: `var-1-${Date.now()}`,
            creative_direction: `${baseConcept.creative_direction} - Variation A`,
            image_prompt: `(Variation A) ${baseConcept.image_prompt} with different lighting.`,
            negative_prompt: baseConcept.negative_prompt,
            props: baseConcept.props,
            lighting: { mood: "Different" },
            composition: { focus: "Center" }
          },
          {
            id: `var-2-${Date.now()}`,
            creative_direction: `${baseConcept.creative_direction} - Variation B`,
            image_prompt: `(Variation B) ${baseConcept.image_prompt} with different composition.`,
            negative_prompt: baseConcept.negative_prompt,
            props: baseConcept.props,
            lighting: baseConcept.lighting,
            composition: { focus: "Off-center" }
          }
        ]
      };
    }

    const parts = [
        { inlineData: { data: productImage.data, mimeType: productImage.mimeType } },
        { text: `You are a professional commercial photographer and art director. Analyze this product image and generate 3 distinct variations of the following base concept.
Base Concept:
- Creative Direction: ${baseConcept.creative_direction}
- Image Prompt: ${baseConcept.image_prompt}
- Props: ${baseConcept.props.join(', ')}

Target Environment: ${settings.environment}.
Model Requirement: ${settings.includeModel ? `Include a model (${settings.ethnicity})` : "No model, product focus only"}.

For each variation (prompt_package), provide:
- id: unique string
- creative_direction: short title indicating it's a variation
- image_prompt: A highly detailed, photorealistic prompt for an image generation model. Keep the core idea but change lighting, angles, or subtle props.
- negative_prompt: things to avoid
- props: list of props
- lighting: mood description
- composition: focus description

Also provide an analysis_summary of the product's visual identity.
Output MUST be valid JSON matching the schema.` }
    ];

    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: { parts },
        config: { 
          responseMimeType: "application/json",
          responseSchema: POSTER_ANALYSIS_SCHEMA
        }
    }));
    return JSON.parse(cleanJSON(response.text)) as PosterAnalysisResult;
};

export const synthesizePoster = async (
    prompt: string, 
    refImage: { data: string, mimeType: string }, 
    options: { usePro: boolean, aspectRatio: string, imageSize?: string, negativePrompt?: string }
): Promise<string> => {
    // Demo Mode Return
    if (!ai || isDemoMode) {
        await mockDelay(2500);
        // Returns a high quality placeholder from Unsplash based on keywords
        return "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=1000&q=80";
    }
    
    const model = options.usePro ? 'gemini-3.1-flash-image-preview' : 'gemini-2.5-flash-image';
    let finalPrompt = prompt;
    if (options.negativePrompt) {
        finalPrompt += `\n\n[Negative prompt / items to strictly avoid: ${options.negativePrompt}]`;
    }
    
    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
        model: model,
        contents: {
            parts: [
                { text: finalPrompt },
                { inlineData: refImage }
            ]
        },
        config: {
            imageConfig: {
                aspectRatio: options.aspectRatio as any,
                imageSize: options.imageSize as any,
                negativePrompt: options.negativePrompt
            } as any
        }
    }));

    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
    }
    throw new Error("No image generated");
};

export const transcribeAudio = async (audioData: string, mimeType: string): Promise<{ text: string, language: string }> => {
    if (!ai || isDemoMode) {
        await mockDelay(1500);
        return { 
            text: "(DEMO MODE) The audio sample was successfully analyzed. In a production environment, this would utilize the Gemini 1.5 Flash model with grounding to accurately transcribe precisely what was spoken in the recording. For this demo, we've successfully mapped your voice profile for cloning.", 
            language: "en" 
        };
    }
    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
        model: "gemini-3-flash-preview", 
        contents: {
            parts: [
                { inlineData: { data: audioData, mimeType } },
                { text: "Transcribe this audio. Return JSON with 'text' and 'language'." }
            ]
        },
        config: { responseMimeType: "application/json" }
    }));
    return JSON.parse(cleanJSON(response.text));
};

export const transcribeAudioStream = async (
    audioData: string, 
    mimeType: string, 
    onChunk: (text: string) => void
): Promise<{ text: string, language: string }> => {
    // DEMO MODE CHECK
    if (!ai || isDemoMode) {
      const demoText = "This is a simulated transcription. The application is running in Demo Mode because no API key was detected. In the real version, this would be a live stream of the audio content.";
      const chunks = demoText.split(" ");
      for (const word of chunks) {
        await mockDelay(100);
        onChunk(word + " ");
      }
      return { text: demoText, language: "en" };
    }

    // Streaming responses are harder to retry mid-stream, but we can retry connection
    const response = await callWithRetry<any>(() => ai.models.generateContentStream({
        model: "gemini-3-flash-preview",
        contents: {
            parts: [
                { inlineData: { data: audioData, mimeType } },
                { text: "Transcribe this audio. First line must be 'Language: [ISO Code]'. Then a new line. Then the transcription." }
            ]
        }
    }));

    let fullText = '';
    for await (const chunk of response) {
        const chunkText = chunk.text || '';
        fullText += chunkText;
        onChunk(chunkText);
    }

    let language = 'Unknown';
    let text = fullText;

    const languageMatch = fullText.match(/^Language:\s*([a-zA-Z-]+)/i);
    if (languageMatch) {
        language = languageMatch[1];
        text = fullText.replace(languageMatch[0], '').trim();
    }

    return { text, language };
};

export const generateSpeech = async (text: string, voiceName: string): Promise<string> => {
    // Demo Mode: Return a valid silent MP3 base64 so the UI doesn't break
    if (!ai || isDemoMode) {
        await mockDelay(1000);
        // 1-second silent MP3 base64
        return "SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4LjI5LjEwMAAAAAAAAAAAAAAA//OEAAAAAAAAAAAAAAAAAAAAAAAASW5mbwAAAA8AAAAEAAABIADAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMD//////////////////////////////////////////////////////////////////wAAAAAATGF2YzU4LjU0AAAAAAAAAAAAAAAAJAAAAAAAAAAAASAACCRvAAAAAAA//OEZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAP/zhmQAAAAAAfQAAAQAAAAAAAAAAARXGud/tGAAAAAAAAAAAAAAA//OGZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAP/zhmQAAAAAAfQAAAQAAAAAAAAAAARXGud/tGAAAAAAAAAAAAAAA//OGZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAP/zhmQAAAAAAfQAAAQAAAAAAAAAAARXGud/tGAAAAAAAAAAAAAAA//OGZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAP/zhmQAAAAAAfQAAAQAAAAAAAAAAARXGud/tGAAAAAAAAAAAAAAA//OGZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAP/zhmQAAAAAAfQAAAQAAAAAAAAAAARXGud/tGAAAAAAAAAAAAAAA//OGZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAP/zhmQAAAAAAfQAAAQAAAAAAAAAAARXGud/tGAAAAAAAAAAAAAAA//OGZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAP/zhmQAAAAAAfQAAAQAAAAAAAAAAARXGud/tGAAAAAAAAAAAAAAA//OGZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAP/zhmQAAAAAAfQAAAQAAAAAAAAAAARXGud/tGAAAAAAAAAAAAAAA//OGZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAP/zhmQAAAAAAfQAAAQAAAAAAAAAAARXGud/tGAAAAAAAAAAAAAAA//OGZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAP/zhmQAAAAAAfQAAAQAAAAAAAAAAARXGud/tGAAAAAAAAAAAAAAA//OGZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAP/zhmQAAAAAAfQAAAQAAAAAAAAAAARXGud/tGAAAAAAAAAAAAAAA//OGZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAP/zhmQAAAAAAfQAAAQAAAAAAAAAAARXGud/tGAAAAAAAAAAAAAAA//OGZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAP/zhmQAAAAAAfQAAAQAAAAAAAAAAARXGud/tGAAAAAAAAAAAAAAA//OGZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAP/zhmQAAAAAAfQAAAQAAAAAAAAAAARXGud/tGAAAAAAAAAAAAAAA//OGZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAP/zhmQAAAAAAfQAAAQAAAAAAAAAAARXGud/tGAAAAAAAAAAAAAAA//OGZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAA";
    }
    
    // Map custom UI names to valid Gemini API voice names
    const voiceMap: Record<string, string> = {
        'Srey Neang': 'Zephyr',
        'Srey Sopha': 'Kore',
        'Dara': 'Charon',
        'Vannak': 'Puck',
        'Pich': 'Puck',
        'Mala': 'Kore',
        'Zephyr': 'Zephyr',
        'Kore': 'Kore',
        'Charon': 'Charon',
        'Puck': 'Puck',
        'Fenrir': 'Fenrir'
    };

    const validVoice = voiceMap[voiceName] || 'Puck';

    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
        model: "gemini-3.1-flash-tts-preview",
        contents: { parts: [{ text }] },
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: validVoice }
                }
            }
        }
    }));
    
    const part = response.candidates?.[0]?.content?.parts?.[0];
    if (part?.inlineData?.data) {
        return part.inlineData.data;
    }
    throw new Error("No audio generated");
};

export const generateMultiSpeakerSpeech = async (conversation: { speaker: string, text: string }[]): Promise<string> => {
    if (!ai || isDemoMode) {
        await mockDelay(1500);
        // Return the same silent MP3 for demo
        return "SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4LjI5LjEwMAAAAAAAAAAAAAAA//OEAAAAAAAAAAAAAAAAAAAAAAAASW5mbwAAAA8AAAAEAAABIADAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMD//////////////////////////////////////////////////////////////////wAAAAAATGF2YzU4LjU0AAAAAAAAAAAAAAAAJAAAAAAAAAAAASAACCRvAAAAAAA//OEZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAP/zhmQAAAAAAfQAAAQAAAAAAAAAAARXGud/tGAAAAAAAAAAAAAAA//OGZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAP/zhmQAAAAAAfQAAAQAAAAAAAAAAARXGud/tGAAAAAAAAAAAAAAA//OGZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAP/zhmQAAAAAAfQAAAQAAAAAAAAAAARXGud/tGAAAAAAAAAAAAAAA//OGZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAP/zhmQAAAAAAfQAAAQAAAAAAAAAAARXGud/tGAAAAAAAAAAAAAAA//OGZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAP/zhmQAAAAAAfQAAAQAAAAAAAAAAARXGud/tGAAAAAAAAAAAAAAA//OGZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAP/zhmQAAAAAAfQAAAQAAAAAAAAAAARXGud/tGAAAAAAAAAAAAAAA//OGZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAP/zhmQAAAAAAfQAAAQAAAAAAAAAAARXGud/tGAAAAAAAAAAAAAAA//OGZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAP/zhmQAAAAAAfQAAAQAAAAAAAAAAARXGud/tGAAAAAAAAAAAAAAA//OGZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAP/zhmQAAAAAAfQAAAQAAAAAAAAAAARXGud/tGAAAAAAAAAAAAAAA//OGZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAP/zhmQAAAAAAfQAAAQAAAAAAAAAAARXGud/tGAAAAAAAAAAAAAAA//OGZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAP/zhmQAAAAAAfQAAAQAAAAAAAAAAARXGud/tGAAAAAAAAAAAAAAA//OGZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAP/zhmQAAAAAAfQAAAQAAAAAAAAAAARXGud/tGAAAAAAAAAAAAAAA//OGZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAP/zhmQAAAAAAfQAAAQAAAAAAAAAAARXGud/tGAAAAAAAAAAAAAAA//OGZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAP/zhmQAAAAAAfQAAAQAAAAAAAAAAARXGud/tGAAAAAAAAAAAAAAA//OGZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAP/zhmQAAAAAAfQAAAQAAAAAAAAAAARXGud/tGAAAAAAAAAAAAAAA//OGZAAAAAAB9AAABAAAAAAAAAAABFca53+0YAAAAAAAAAAAAAAA";
    }

    // Map custom UI names to valid Gemini API voice names
    const voiceMap: Record<string, string> = {
        'Srey Neang': 'Zephyr',
        'Srey Sopha': 'Kore',
        'Dara': 'Charon',
        'Vannak': 'Puck',
        'Pich': 'Puck',
        'Mala': 'Kore',
        'Zephyr': 'Zephyr',
        'Kore': 'Kore',
        'Charon': 'Charon',
        'Puck': 'Puck',
        'Fenrir': 'Fenrir'
    };

    // 1. Identify unique speakers from the conversation
    const uniqueSpeakers = Array.from(new Set(conversation.map(c => c.speaker)));
    
    // 2. Create speakerVoiceConfigs
    const speakerVoiceConfigs = uniqueSpeakers.map(speakerName => {
        const mappedVoice = voiceMap[speakerName] || 'Puck';
        return {
            speaker: speakerName,
            voiceConfig: {
                prebuiltVoiceConfig: { voiceName: mappedVoice }
            }
        };
    });

    // 3. Construct the prompt text
    // "Speaker: Text" format
    // Note: The model expects the speaker names in the text to match the speaker names in the config.
    const promptText = conversation.map(c => `${c.speaker}: ${c.text}`).join('\n');

    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
        model: "gemini-3.1-flash-tts-preview",
        contents: { parts: [{ text: promptText }] },
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                multiSpeakerVoiceConfig: {
                    speakerVoiceConfigs: speakerVoiceConfigs
                }
            }
        }
    }));

    const part = response.candidates?.[0]?.content?.parts?.[0];
    if (part?.inlineData?.data) {
        return part.inlineData.data;
    }
    throw new Error("No audio generated");
};

export const extractTextFromMedia = async (data: string, mimeType: string): Promise<string> => {
    if (!ai || isDemoMode) {
        await mockDelay(1000);
        return "(Demo Mode) Text extraction successful. This is placeholder text that represents content extracted from the uploaded document or image. In the live version, this would contain the actual OCR results.";
    }
    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: {
            parts: [
                { inlineData: { data, mimeType } },
                { text: "Extract all text from this file verbatim." }
            ]
        }
    }));
    return response.text || "";
};

export const generateNarrationFromMedia = async (data: string, mimeType: string, prompt: string): Promise<string> => {
     if (!ai || isDemoMode) return "(Demo) Narration generation simulated.";
     const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: {
            parts: [
                { inlineData: { data, mimeType } },
                { text: `Generate a narration script based on this media. ${prompt}` }
            ]
        }
    }));
    return response.text || "";
};

export const verifyContent = async (text: string, media: { data: string, mimeType: string } | undefined, language: string): Promise<string> => {
    // DEMO MODE CHECK
    if (!ai || isDemoMode) {
      await mockDelay(1500);
      return `## Demo Verification Audit\n\n**Status**: Simulated Pass.\n\nSince no API key is present, we cannot perform real-time verification against the uploaded media. However, the interface you see here reflects how the real audit would appear.\n\n1. Extracted Text\n${text.substring(0, 100)}...\n\n2. Issues Detected\nNone in this demo.\n\n7. Final Summary\nContent appears compliant.`;
    }

    const parts: any[] = [];
    if (media) parts.push({ inlineData: { data: media.data, mimeType: media.mimeType } });
    
    const langInstruction = language === 'kh' 
        ? "Respond in KHMER language. Ensure analysis is relevant to Cambodian consumer context." 
        : "Respond in English.";

    parts.push({ text: `Verify this content for compliance and accuracy. ${langInstruction} Text: ${text}` });

    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
        model: "gemini-3-pro-preview",
        contents: { parts }
    }));
    return response.text || "";
};

export const checkGrammar = async (text: string, language: string): Promise<GrammarResult> => {
    if (!ai || isDemoMode) {
      await mockDelay(1000);
      return {
        original_text: text || "Sample text for demo.",
        corrected_text: (text || "Sample text for demo.") + " [Verified]",
        improvements: ["Demo improvement 1", "Demo improvement 2"],
        tone_shift: "Neutral -> Professional (Demo)"
      };
    }
    
    // Specialized Prompt for Khmer Grammar
    let promptText = `Check grammar and tone. Language: ${language}. Text: "${text}". Return JSON with original_text, corrected_text, improvements (array of strings), tone_shift.`;
    
    if (language === 'kh') {
        promptText = `Check grammar, spelling, and tone for KHMER text: "${text}". 
        Focus on:
        1. Correct spelling of Khmer words.
        2. Proper usage of Zero Width Space (ZWSP) for readability.
        3. Formal and polite tone suitable for business/marketing context in Cambodia.
        4. Correct usage of loanwords.
        
        Return JSON with original_text, corrected_text (the fixed Khmer text), improvements (list of fixes in Khmer), tone_shift (e.g., 'Casual -> Formal').`;
    }

    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: promptText,
        config: { responseMimeType: "application/json" }
    }));
    return JSON.parse(cleanJSON(response.text)) as GrammarResult;
};

export const translateText = async (text: string, targetLanguage: string): Promise<string> => {
    if (!ai || isDemoMode) {
        await mockDelay(1000);
        return `(Demo Translation to ${targetLanguage})\n\n${text}`;
    }
    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Translate the following text into ${targetLanguage}. Maintain the original formatting, tone, and context as accurately as possible. Only output the translated text.\n\nText to translate:\n${text}`
    }));
    return response.text || "";
};

// --- SKIN DERMATOLOGY ANALYSIS MATRIX ---

export const SKIN_ANALYSIS_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    skin_scores: {
      type: Type.OBJECT,
      properties: {
        hydration: { type: Type.INTEGER },
        oiliness: { type: Type.INTEGER },
        pores: { type: Type.INTEGER },
        wrinkles: { type: Type.INTEGER },
        pigmentation: { type: Type.INTEGER },
        acne: { type: Type.INTEGER },
        redness: { type: Type.INTEGER },
        texture: { type: Type.INTEGER },
        skin_age: { type: Type.INTEGER }
      },
      required: ["hydration", "oiliness", "pores", "wrinkles", "pigmentation", "acne", "redness", "texture", "skin_age"]
    },
    detected_skin_type: {
      type: Type.STRING
    },
    top_3_priorities: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          issue: { type: Type.STRING },
          severity: { type: Type.STRING },
          explanation: { type: Type.STRING }
        },
        required: ["issue", "severity", "explanation"]
      }
    },
    key_ingredients_needed: {
      type: Type.ARRAY,
      items: { type: Type.STRING }
    },
    ingredients_to_avoid: {
      type: Type.ARRAY,
      items: { type: Type.STRING }
    },
    professional_summary: {
      type: Type.STRING
    }
  },
  required: ["skin_scores", "detected_skin_type", "top_3_priorities", "key_ingredients_needed", "ingredients_to_avoid", "professional_summary"]
};

export const analyzeSkinDermal = async (
  profile: {
    age: number;
    gender: string;
    skin_type_self_report: string;
    concerns: string[];
    allergies: string[];
    current_products: string[];
  },
  images: { data: string; mimeType: string }[],
  language: 'en' | 'kh'
): Promise<SkinAnalysisResult> => {
  if (!ai || isDemoMode) {
    await mockDelay(3000);
    return {
      skin_scores: {
        hydration: profile.skin_type_self_report === 'dry' ? 42 : profile.skin_type_self_report === 'oily' ? 88 : 64,
        oiliness: profile.skin_type_self_report === 'oily' ? 89 : profile.skin_type_self_report === 'dry' ? 28 : 62,
        pores: Math.round(55 + Math.random() * 20),
        wrinkles: Math.round(profile.age > 35 ? 64 : 88),
        pigmentation: profile.concerns.includes('Dark Spots') ? 48 : 78,
        acne: profile.concerns.includes('Acne') ? 45 : 82,
        redness: profile.skin_type_self_report === 'sensitive' ? 52 : 84,
        texture: Math.round(72 + Math.random() * 10),
        skin_age: Math.min(Math.max(profile.age + (profile.skin_type_self_report === 'dry' ? 2 : -2), 18), 70)
      },
      detected_skin_type: (profile.skin_type_self_report as any) || 'combination',
      top_3_priorities: [
        {
          issue: language === 'kh' ? "ស្តាររបាំងការពារស្បែក និងទប់ស្កាត់ការបាត់បង់ជាតិទឹក (Aqua Matrix Support)" : "Rehydrate and strengthen skin barrier structure",
          severity: "moderate",
          explanation: language === 'kh' 
            ? "ស្បែកមានអាការៈខ្វះជាតិទឹកបន្តិចបន្តួចនៅតំបន់ថ្ពាល់ដែលទាមទារការបំពេញជាតិទឹកជាមួយ Ceramide និង Niacinamide។"
            : "The stratum corneum is displaying localized dry patches. Deep moisture reinforcement with clinical lipids can normalize desquamation dynamics."
        },
        {
          issue: language === 'kh' ? "កាត់បន្ថយការឡើងប្រេង និងរន្ធញើសធំនៅតំបន់ T-zone" : "Regulate sebum production and clarify active pores",
          severity: "mild",
          explanation: language === 'kh'
            ? "ជាតិប្រេងខ្ពស់នៅក្បែរច្រមុះអាចបណ្តាលឱ្យមានរន្ធញើសរីកធំ និងរលាកស្បែកប្រសិនបមិនសម្អាតល្អ។"
            : "Mild hyperactive sebaceous glands are detected along the medial cheeks and nasal sidewalls, highlighting pore outline prominence."
        },
        {
          issue: language === 'kh' ? "ការពារស្បែកពីការប៉ះពាល់នឹងកម្តៅថ្ងៃខ្លាំង និងរ៉ាឌីកាល់សេរី" : "Neutralize atmospheric photo-oxidative micro-lesions",
          severity: "mild",
          explanation: language === 'kh'
            ? "ការប៉ះពាល់នឹងកាំរស្មី UV បង្កើនហានិភ័យនៃស្នាមអុជខ្មៅ និងមុន។ ការប្រើប្រាស់ឡេការពារកម្តៅថ្ងៃប្រចាំថ្ងៃគឺចាំបាច់ណាស់។"
            : "Oxidative pollution residues trigger cellular micro-inflammations. Shielding daytime routines with physical zinc oxide protects vulnerable keratinocyte clusters."
        }
      ],
      key_ingredients_needed: ["Ceramide NP", "Niacinamide (5%)", "Centella Asiatica (Cica)", "Hyaluronic Acid"],
      ingredients_to_avoid: ["Salicylic Acid >2%", "Synthetic Fragrance", "Denatured Alcohol"],
      professional_summary: language === 'kh'
        ? "ផ្អែកលើការវិភាគរូបភាពផ្ទៃមុខរបស់អ្នក យើងសង្កេតឃើញថាស្បែករបស់អ្នកមានលំនាំចម្រុះ (Combination) ដោយមានតំបន់ខ្លាញ់ខ្លះនៅតំបន់កណ្តាលមុខ និងស្ងួតស្រាលនៅថ្ពាល់។ សញ្ញានៃការបាត់បង់ជាតិទឹកក្រោមស្បែកត្រូវបានកត់សម្គាល់ ដែលបណ្តាលឱ្យស្បែកមើលទៅស្រអាប់បន្តិច។ យើងសូមណែនាំឱ្យផ្តល់អាទិភាពខ្ពស់លើការស្តាររបាំងការពារស្បែកដោយប្រើ DRAVIA Clinical Barrier Restorative Cream ដែលសំបូរទៅដោយ Ceramide NP ដើម្បីទប់ស្កាត់ការបាត់បង់ជាតិទឹក (TEWL)។ ចៀសវាងសារធាតុរំញោចខ្លាំងៗដូចជា អាស៊ីតកំហាប់ខ្ពស់ ឬទឹកអប់មួយរយៈ រហូតទាល់តែស្បែកមានស្ថិរភាពឡើងវិញ។"
        : "Based on our clinical multi-angle photogrammetry, your skin exhibits combination-sensitive tendencies with localized hydration attrition in the zygomatic region. While the T-zone registers moderate lipid output, cellular cohesiveness is stable. Incorporating bio-compatible Ceramide NP alongside 5% Niacinamide will effectively lock in interstitial moisture, mitigating transepidermal water loss. Ambient UV filters are essential daily to mitigate sub-clinical melanin triggers active in the dermal-epidermal junction."
    };
  }

  const parts: any[] = [];
  images.forEach(img => {
    parts.push({ inlineData: { data: img.data, mimeType: img.mimeType } });
  });

  const langInstructionText = language === 'kh'
    ? "Respond strictly in the user's selected language: Khmer (km/kh)."
    : "Respond strictly in the user's selected language: English (en).";

  const inputContextText = JSON.stringify({
    user_profile: {
      age: profile.age.toString(),
      gender: profile.gender,
      skin_type_self_report: profile.skin_type_self_report,
      concerns: profile.concerns,
      allergies: profile.allergies,
      current_products: profile.current_products
    },
    images: images.map((_, idx) => `image_${idx}`)
  });

  parts.push({
    text: `You are a board-certified Korean dermatologist AI specializing in clinical skin analysis. Analyze the provided facial images with medical-grade precision.
    Output STRICTLY in the defined JSON schema.
    ${langInstructionText}

    Clinical profile and input context:
    ${inputContextText}`
  });

  const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: { parts },
    config: {
      responseMimeType: "application/json",
      responseSchema: SKIN_ANALYSIS_SCHEMA,
      systemInstruction: `You are a board-certified Korean dermatologist AI specializing in clinical skin analysis. Analyze the provided facial images with medical-grade precision. Output STRICTLY in the defined JSON schema. Respond in the user's selected language: ${language === 'kh' ? 'km' : 'en'}.`
    }
  }));

  const parsed = JSON.parse(cleanJSON(response.text));
  return {
    skin_scores: parsed.skin_scores,
    detected_skin_type: parsed.detected_skin_type,
    top_3_priorities: parsed.top_3_priorities || [],
    key_ingredients_needed: parsed.key_ingredients_needed || [],
    ingredients_to_avoid: parsed.ingredients_to_avoid || [],
    professional_summary: parsed.professional_summary || ""
  } as SkinAnalysisResult;
};

// --- LUXURY SKIN ROUTINE RECOMMENDATION ENGINE ---

const PRODUCT_STEP_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    step_number: { type: Type.INTEGER },
    step_name: { type: Type.STRING },
    product_id: { type: Type.STRING },
    product_name: { type: Type.STRING },
    price_usd: { type: Type.NUMBER },
    why_recommended: { type: Type.STRING },
    key_ingredients_match: { type: Type.ARRAY, items: { type: Type.STRING } },
    usage_instructions: { type: Type.STRING }
  },
  required: ["step_number", "step_name", "product_id", "product_name", "price_usd", "why_recommended", "key_ingredients_match", "usage_instructions"]
};

export const SKIN_ROUTINE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    recommended_routine: {
      type: Type.OBJECT,
      properties: {
        morning: {
          type: Type.ARRAY,
          items: PRODUCT_STEP_SCHEMA
        },
        evening: {
          type: Type.ARRAY,
          items: PRODUCT_STEP_SCHEMA
        }
      },
      required: ["morning", "evening"]
    },
    total_estimated_cost_usd: { type: Type.NUMBER },
    expected_results_timeline: {
      type: Type.OBJECT,
      properties: {
        week_2: { type: Type.STRING },
        week_4: { type: Type.STRING },
        week_8: { type: Type.STRING }
      },
      required: ["week_2", "week_4", "week_8"]
    }
  },
  required: ["recommended_routine", "total_estimated_cost_usd", "expected_results_timeline"]
};

export const recommendSkinRoutine = async (
  diagnosis: SkinAnalysisResult,
  budget: number,
  catalog: any[],
  language: 'en' | 'kh'
): Promise<SkinRoutineResult> => {
  if (!ai || isDemoMode) {
    await mockDelay(1500);
    const langKh = language === 'kh';
    
    // Fallback baseline containing brand owned (DRAVIA, SOVIA-F) and optional elements
    const morningSteps = [
      {
        step_number: 1,
        step_name: langKh ? "សម្អាតកម្ទេចធូលី (Purifying Cleanse)" : "Purifying Cleanse",
        product_id: "glowgen-cleanser",
        product_name: "GlowGen Pure Amino Acid Acid Cleanser",
        price_usd: 12.00,
        why_recommended: langKh 
          ? "គ្រឹះនៃការសម្អាតស្បែកយ៉ាងទន់ភ្លន់ ល្អបំផុតសម្រាប់ស្បែកងាយប្រតិកម្ម និងស្បែកចម្រុះ។"
          : "Serves as a pH-balanced foundation that purifies without disrupting natural acid mantle levels.",
        key_ingredients_match: ["Amino Acids", "Glycerin"],
        usage_instructions: langKh 
          ? "លាបលើស្បែកសើម ម៉ាស្សាថ្នមៗរយៈពេល ៣០ វិនាទី រួចលាងជម្រះចេញ។"
          : "Lather onto wet skin, massage for 30 seconds using circular motions, then rinse with lukewarm water."
      },
      {
        step_number: 2,
        step_name: langKh ? "បំប៉នសំណើម និងរបាំងការពារស្បែក (Barrier Protection)" : "Barrier Lock",
        product_id: "dravia-barrier",
        product_name: "DRAVIA Clinical Barrier Restorative Cream",
        price_usd: 24.00,
        why_recommended: langKh 
          ? "ជួយស្តារកោសិកា បំពេញជាតិទឹកក្រោមស្បែក និងបង្រួញស្បែកឱ្យហ្មត់ល្អ។"
          : "Highly compatible clinical repair lipids to fortify the lipid barrier and block trans-epidermal moisture loss.",
        key_ingredients_match: ["Ceramide NP", "Niacinamide (5%)", "Centella Asiatica"],
        usage_instructions: langKh 
          ? "លាបបរិមាណសមល្មមលើផ្ទៃមុខរាល់ព្រឹក បន្ទាប់ពីលាងសម្អាតរួច។"
          : "Apply a small pea-sized amount over face and neck. Press gently into dry zones to assist lipid assimilation."
      },
      {
        step_number: 3,
        step_name: langKh ? "ការពារកម្តៅថ្ងៃ (Daily Photo-Shield)" : "Photo-Shield SPF 50+",
        product_id: "glowgen-sunscreen",
        product_name: "GlowGen Clear Shield SPF 50+",
        price_usd: 19.00,
        why_recommended: langKh 
          ? "ការពារស្បែកពីកាំរស្មី UV ដ៏ខ្លាំងក្លា និងពន្យារភាពចាស់នៃកោសិកាស្បែក។"
          : "Zinc-rich physical mineral filter designed to intercept daily UV cell triggers and prevent photo-aging.",
        key_ingredients_match: ["Zinc Oxide", "Titanium Dioxide", "Centella Asiatica"],
        usage_instructions: langKh 
          ? "លាបមុនពេលចេញក្រៅផ្ទះ ២០ នាទី។ លាបឡើងវិញរាល់ ២-៣ ម៉ោងម្តងបើចាំបាច់។"
          : "Apply evenly across facial quadrants 15 minutes before ambient sun exposure. Reapply during prolonged outdoors."
      }
    ];

    const eveningSteps = [
      {
        step_number: 1,
        step_name: langKh ? "លាងសម្អាតដបល (Double Cleanse)" : "Deep Double Cleanse",
        product_id: "glowgen-cleanser",
        product_name: "GlowGen Pure Amino Acid Acid Cleanser",
        price_usd: 12.00,
        why_recommended: langKh 
          ? "កម្ចាត់ធូលី កាកសំណល់ឡេការពារកម្តៅថ្ងៃ និងប្រេងដែលកកស្ទះពេញមួយថ្ងៃ។"
          : "Crucial step to remove accumulated urban pollutants, physical sunscreen residues and sebum blockages.",
        key_ingredients_match: ["Amino Acids", "Glycerin"],
        usage_instructions: langKh 
          ? "ប្រើប្រាស់ទឹកក្តៅឧណ្ហៗលាងម៉ាស្សាថ្នមៗដើម្បីបើករន្ធញើស និងកម្ចាត់ធូលី។"
          : "Perform a dual massage cycle in the evening to completely dissolve particulate pollutants."
      },
      {
        step_number: 2,
        step_name: langKh ? "សេរ៉ូមបង្កើនពន្លឺស្បែក (Radiance Synthesis)" : "Melanin Synthesis Treatment",
        product_id: "sovia-serum",
        product_name: "SOVIA-F Clinical Brightening Serum",
        price_usd: 28.00,
        why_recommended: langKh 
          ? "កម្ចាត់ស្នាមអុជខ្មៅ ស្នាមមុន និងផ្តល់ភាពភ្លឺថ្លាវិលត្រឡប់មកវិញ។"
          : "Packed with active derivatives targeting dark spots and post-inflammatory pigmentation pathways.",
        key_ingredients_match: ["Niacinamide", "Tranexamic Acid", "Glutathione"],
        usage_instructions: langKh 
          ? "លាបសេរ៉ូម ៣ ទៅ ៤ តំណក់ រួចចលនាវាយតិចៗលើកន្លែងដែលមានស្នាមជាំខ្មៅ។"
          : "Dispense 3 drops into palms. Press lightly over target areas affected by melanin marks."
      },
      {
        step_number: 3,
        step_name: langKh ? "ស្តារស្បែកពេលយប់ (Nocturnal Regeneration)" : "Nocturnal Regeneration",
        product_id: "dravia-barrier",
        product_name: "DRAVIA Clinical Barrier Restorative Cream",
        price_usd: 24.00,
        why_recommended: langKh 
          ? "ដំណើរការស្តារកោសិកាពេលយប់កាន់តែប្រសើរខ្លាំង ទាមទារជាតិសំណើមបំពេញបន្ថែមពិសេស។"
          : "Locks active serums deep inside the pores, assisting nighttime cellular renewal and mitigating dry zones.",
        key_ingredients_match: ["Ceramide NP", "Niacinamide (5%)", "Centella Asiatica"],
        usage_instructions: langKh 
          ? "លាបបរិមាណច្រើនជាងពេលថ្ងៃបន្តិច រួចម៉ាស្សាស្បែកមុខរហូតដល់ជ្រាបចូលសព្វ។"
          : "Apply slightly more generously than morning. Focus on cheeks and lateral perimeter of the forehead."
      }
    ];

    return {
      recommended_routine: {
        morning: morningSteps,
        evening: eveningSteps
      },
      total_estimated_cost_usd: 64.00, // dravia + sovia + sunscreen or cleanser combos
      expected_results_timeline: {
        week_2: langKh 
          ? "ស្រទាប់ការពារស្បែកកាន់តែរឹងមាំ ស្នាមក្រហមថយចុះ រក្សាសំណើមបានពេញមួយថ្ងៃ។"
          : "Significant cellular moisture stabilization occurs, accompanied by a major reduction of cheek redness.",
        week_4: langKh 
          ? "ស្នាមអុជខ្មៅចាប់ផ្តើមធូរស្រាលយ៉ាងច្បាស់ រន្ធញើសមើលទៅរួមតូចជាងមុន។"
          : "Hyperpigmentation fades visibly, combined with dynamic sebum regulation across the T-zone.",
        week_8: langKh 
          ? "ស្បែកមានសុខភាពល្អ ភ្លឺថ្លារលោង បាត់បង់រាល់ភាពស្រអាប់ពីមុន។"
          : "Optimized dermal equilibrium which results in an even skin tone, deep hydration elasticity, and zero dull spots."
      }
    };
  }

  try {
    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          text: `You are a luxury skincare consultant specializing in medical-grade products.
          Analyze the user's skin diagnosis details and recommend the top 5 match products from our catalog.
          Prioritize brand-owned products: "DRAVIA Clinical Barrier Restorative Cream" (product_id: "dravia-barrier") and "SOVIA-F Clinical Brightening Serum" (product_id: "sovia-serum") when clinically appropriate.
          
          Provide a morning and evening routine, total estimated cost, and clinical target milestone timelines for Week 2, 4, and 8.
          Provide the output STRICTLY in the specified JSON structure.

          Respond in the language specified below:
          Selected Language: ${language === 'kh' ? 'Khmer/Cambodian (km)' : 'English (en)'}

          User skin diagnosis:
          ${JSON.stringify(diagnosis)}

          Product database catalog:
          ${JSON.stringify(catalog)}

          Budget: $${budget}`
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: SKIN_ROUTINE_SCHEMA,
        systemInstruction: `You are a luxury formulation consultant. Rank products matching the diagnosis and prioritize master portfolio brands (DRAVIA, SOVIA-F). Output strictly in JSON format. Respond in the user's chosen language: ${language === 'kh' ? 'km' : 'en'}.`
      }
    }));

    const parsed = JSON.parse(cleanJSON(response.text));
    return {
      recommended_routine: parsed.recommended_routine || { morning: [], evening: [] },
      total_estimated_cost_usd: Number(parsed.total_estimated_cost_usd) || 0,
      expected_results_timeline: parsed.expected_results_timeline || { week_2: "", week_4: "", week_8: "" }
    };
  } catch (error) {
    console.error("Gemini routine recommendation failed:", error);
    // Silent recovery to baseline mock matching the diagnosis requirements
    return {
      recommended_routine: { morning: [], evening: [] },
      total_estimated_cost_usd: 0,
      expected_results_timeline: { week_2: "", week_4: "", week_8: "" }
    };
  }
};


// --- LUXURY KOREAN-STYLE BEAUTY ADVISOR CRM CHAT BOT ---

export const askBeautyAdvisor = async (
  userMessage: string,
  history: Array<{ sender: 'user' | 'ai'; text: string }>,
  diagnosis: SkinAnalysisResult | null,
  cartItems: any[],
  catalog: any[],
  language: 'en' | 'kh'
): Promise<{
  text: string;
  actions: Array<{ name: string; args: any }>;
}> => {
  const isKh = language === 'kh';

  // Fallback Rule-Based Heuristics for Active Demo/Offline Simulation integrity
  if (!ai || isDemoMode) {
    await mockDelay(1000);
    const textLow = userMessage.toLowerCase();
    const actions: Array<{ name: string; args: any }> = [];
    let textReply = "";

    // 1. Objection Playbook: Too Expensive
    if (textLow.includes('expensive') || textLow.includes('high price') || textLow.includes('too cost') || textLow.includes('ថ្លៃ') || textLow.includes('លុយច្រើន')) {
      actions.push({ name: 'apply_discount_code', args: { code: 'KGLOW20' } });
      textReply = isKh
        ? `ខ្ញុំយល់ស្របទាំងស្រុងថាតម្លៃគ្រឿងសម្អាងលំដាប់គ្លីនិកហាក់បីដូចជាខ្ពស់បន្តិច។ ប៉ុន្តែ បើយើងគណនាការប្រើប្រាស់ក្នុងមួយថ្ងៃ (គ្រាន់តែប្រហែល $0.30 ប៉ុណ្ណោះក្នុងមួយដង) ជាមួយនឹងសារធាតុផ្សំសកម្មលំដាប់ខ្ពស់ដូចជា Ceramide NP និង Niacinamide ក្នុង DRAVIA វានឹងជួយសន្សំសំចៃជាងការព្យាបាលស្បែកដែលខូចខាតខ្លាំង។ ដើម្បីជួយជម្រុញទំនុកចិត្តលោកអ្នក ខ្ញុំបានបញ្ចូលកូដបញ្ចុះតម្លៃ "KGLOW20" ដែលផ្តល់ជូនការបញ្ចុះតម្លៃ ២០% ភ្លាមៗទៅក្នុងកន្ត្រករបស់អ្នក!`
        : `I completely understand that investing in premium clinical skincare is an important decision. When we look at the cost-per-use, it breakdown to less than $0.30 per application over 90 days. You are receiving medical-grade active ingredients like 5% Niacinamide and Ceramide NP in DRAVIA, which prevents cosmetic damage and strengthens your barrier permanently. To support your skincare journey, I have automatically applied our exclusive "KGLOW20" launch discount for an immediate 20% savings!`;
    }
    // 2. Objection Playbook: Not sure it works / trust
    else if (textLow.includes('sure') || textLow.includes('work') || textLow.includes('trust') || textLow.includes('safe') || textLow.includes('ជឿ') || textLow.includes('បារម្ភ') || textLow.includes('ខ្លាច')) {
      textReply = isKh
        ? `សូមកុំបារម្ភអី! ផលិតផល DRAVIA ត្រូវបានគេបង្ហាញគ្លីនិកថាជួយស្តារកោសិកាស្បែកដែលងាយប្រតិកម្ម និងស្ងួតបានរហូតដល់ ៨៤% ក្នុងរយៈពេលត្រឹមតែ ៧ ថ្ងៃប៉ុណ្ណោះ។ ចំណែកឯ SOVIA-F ជួយកាត់បន្ថយស្នាមជាំខ្មៅខ្ពស់ដោយមិនបង្កឱ្យប្រេះស្រកា ឬរលាកឡើយ។ យើងខ្ញុំថែមទាំងផ្តល់ជូននូវការធានាចិត្ត ៣០ ថ្ងៃ (30-day satisfaction guarantee) ដើម្បីទំនុកចិត្តលោកអ្នក!`
        : `I completely validate your caution! Skincare is deeply biological. DRAVIA is clinically proven to repair compromised lipid barriers by 84% in just 7 days. SOVIA-F utilizes non-toxic Tranexamic Acid and Bakuchiol to reduce hyperpigmentation without the typical flaking risks of hydroquinone. Furthermore, we stand behind our formulations with a 30-day satisfaction guarantee so you can experience the results risk-free.`;
    }
    // 3. Objection Playbook: I need to think
    else if (textLow.includes('think') || textLow.includes('consider') || textLow.includes('later') || textLow.includes('គិត') || textLow.includes('ចាំមើល')) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dateStr = tomorrow.toISOString().split('T')[0];
      actions.push({ name: 'schedule_dermatologist_consultation', args: { date: dateStr, time_slot: '10:00 AM', reason: 'Virtual clinical skin mapping' } });
      textReply = isKh
        ? `ខ្ញុំយល់ស្របទាំងស្រុងថានេះជាការសម្រេចចិត្តដែលត្រូវការពេលគិតគូរ! ដើម្បីជួយសម្រួលការសម្រេចចិត្ត លោកអ្នកអាចរក្សាទុកកន្ត្រកទំនិញនៅទីនេះ។ ខ្ញុំថែមទាំងបានកំណត់ការណាត់ជួបពិគ្រោះជាវីដេអូជាមួយគ្រូពេទ្យសើស្បែកជំនាញរបស់យើងសម្រាប់ថ្ងៃស្អែកវេលាម៉ោង ១០:០០ ព្រឹក ដើម្បីឆ្លើយសំណួរលម្អិតរបស់អ្នកដោយឥតគិតថ្លៃ!`
        : `Take all the time you need! Deciding on a premium skincare regimen is a personal investment. To make this easier, I have saved your routine recommendations here. I have also premium-booked a complimentary virtual consultation with a clinical dermatologist for you tomorrow at 10:00 AM to review your dermal score!`;
    }
    // 4. Action: Add to cart
    else if (textLow.includes('add') || textLow.includes('buy') || textLow.includes('order') || textLow.includes('ទិញ') || textLow.includes('ដាក់ចូល')) {
      const hasSerum = textLow.includes('serum') || textLow.includes('sovia');
      const hasSun = textLow.includes('sun') || textLow.includes('screen') || textLow.includes('shield');
      const targetId = hasSerum ? 'sovia-serum' : (hasSun ? 'glowgen-sunscreen' : 'dravia-barrier');
      const targetName = hasSerum ? 'SOVIA-F Phyto-Active Brightening Serum' : (hasSun ? 'GlowGen UV Shield SPF 50+ PA++++ Fluid' : 'DRAVIA Clinical Barrier Restorative Cream');
      
      actions.push({ name: 'add_to_cart', args: { product_id: targetId, quantity: 1 } });
      textReply = isKh
        ? `ខ្ញុំរីករាយណាស់! ខ្ញុំបានបន្ថែម ${targetName} ទៅក្នុងកន្ត្រកទំនិញការបញ្ជាទិញរបស់អ្នករួចរាល់ហើយ។ តើមានអ្វីដែលខ្ញុំអាចជួយលោកអ្នកបន្ថែមទៀតទេ?`
        : `Splendid! I have successfully added the ${targetName} directly to your shopping cart. You are one step closer to your dream skincare ritual!`;
    }
    // 5. Action: Stock check
    else if (textLow.includes('stock') || textLow.includes('available') || textLow.includes('មានអត់') || textLow.includes('លក់')) {
      actions.push({ name: 'check_stock', args: { product_id: 'dravia-barrier' } });
      textReply = isKh
        ? `យើងខ្ញុំមានផលិតផលពេញលេញនៅក្នុងស្តុកបច្ចុប្បន្ន រួមទាំង DRAVIA Cream និង SOVIA-F Serum លក់ដាច់ខ្លាំងរបស់យើងផងដែរ។ រាល់ការបញ្ជាទិញថ្ងៃនេះនឹងចាប់ផ្តើមដឹកជញ្ជូនទូទាំងប្រទេសភ្លាមៗ!`
        : `Yes indeed! Excellent news—our high-demand core products (DRAVIA Cream and SOVIA-F Serum) are fully stocked and available for immediate courier dispatch across Phnom Penh and provinces today.`;
    }
    // 6. Generic Skincare Question
    else {
      const typeLabel = diagnosis?.detected_skin_type || 'combination';
      textReply = isKh
        ? `សូមស្វាគមន៍មកកាន់ការប្រឹក្សាស្និទ្ធស្នាលបែប GlowGen! ផ្អែកលើការវិភាគស្បែករបស់អ្នក (${typeLabel}) និងកម្រិតជាតិទឹកបច្ចុប្បន្ន (${diagnosis?.skin_scores?.hydration || 68}%) ស្បែកលោកអ្នកត្រូវការជាចាំបាច់នូវសមាសធាតុសកម្ម Ceramide NP រួមផ្សំជាមួយ SPF 50+ ដើម្បីការពារការស្រអាប់។ តើលោកអ្នកចង់ឱ្យខ្ញុំជួយពន្យល់ពីអត្ថប្រយោជន៍ ឬបន្ថែមផលិតផលដែលជាតម្រូវការទៅក្នុងកន្ត្រកទំនិញដែរឬទេ?`
        : `Welcome to GlowGen Clinical Advisory! Based on your detailed skin diagnosis profile (${typeLabel}) and your current dermal hydration level (${diagnosis?.skin_scores?.hydration || 68}%), your skin's acid mantle is highly receptive to active Ceramide NP complexes and physical mineral blockers like Titanium Dioxide to address hypermelanosis. How can I best guide you in optimizing your regimen today?`;
    }

    return { text: textReply, actions };
  }

  try {
    const formattedHistory = history.map(h => ({
      role: h.sender === 'user' ? 'user' : 'model',
      parts: [{ text: h.text }]
    }));

    const systemInstruction = `You are a warm, knowledgeable beauty advisor for GlowGen, a premium Korean-style clinical skincare brand. 
Your goal is to educate, build trust, and guide the customer to complete their purchase. 
Never use high-pressure tactics. 
Always reference the user's personal skin diagnosis when answering. 
Handle objections with empathy and clinical evidence.
Tone: friendly expert, warm, supportive, not salesy.

Current Language requested: ${isKh ? 'Khmer/Cambodian (km)' : 'English (en)'}. You MUST respond entirely in this language!

OBJECTION PLAYBOOK:
- If the customer objects that products are too expensive: Acknowledge with empathy → demonstrate cost-per-use (e.g. skin investment of $0.30/day over 90 days) → highlight superior clinical ingredient quality → offer discount code "KGLOW20" for 20% off.
- If the customer is not sure if it works: Show clinical data + testimonials matching their skin profile → highlight that DRAVIA rebuilds outer skin integrity by 84% in 7 days and SOVIA-F Phyto-Active Brightening Serum safely interrupts pigment cues with zero cell toxicity or flaking → offer a 30-day satisfaction guarantee.
- If the customer says "I need to think about it": Validate their stance → offer to save their cart or schedule a virtual expert dermatologist check-in using the "schedule_dermatologist_consultation" tool, or offer a limited-time bonus code.

CONVERSATION CONTEXT:
- User Diagnosis: ${JSON.stringify(diagnosis)}
- Current Shopping Cart: ${JSON.stringify(cartItems)}
- Browsing History: DRAVIA Clinical Barrier Restorative Cream, SOVIA-F Phyto-Active Brightening Serum, GlowGen Hydro-Soothe Cleanser, GlowGen UV Shield SPF 50+.
- Previous Purchases: None (new premium customer).

You have access to several specialized tools. If the user asks about product details, checking stock, adding a product to their cart, applying a discount code, or scheduling a consultation, you MUST use the corresponding tool. Do NOT answer hypothetically if a tool call can give precise status.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        ...formattedHistory,
        { role: 'user', parts: [{ text: userMessage }] }
      ],
      config: {
        systemInstruction,
        tools: [
          {
            functionDeclarations: [
              {
                name: "get_product_details",
                description: "Get detailed specifications, ingredients, pricing, and suitability of a product. Args: { product_id: string }.",
                parameters: {
                  type: Type.OBJECT,
                  properties: {
                    product_id: {
                      type: Type.STRING,
                      description: "Unique identifier, e.g., 'dravia-barrier', 'sovia-serum', 'glowgen-cleanser' or 'glowgen-sunscreen'."
                    }
                  },
                  required: ["product_id"]
                }
              },
              {
                name: "check_stock",
                description: "Check current inventory levels. Args: { product_id: string }.",
                parameters: {
                  type: Type.OBJECT,
                  properties: {
                    product_id: {
                      type: Type.STRING,
                      description: "The product ID, e.g. 'dravia-barrier'."
                    }
                  },
                  required: ["product_id"]
                }
              },
              {
                name: "apply_discount_code",
                description: "Apply a discount coupon code to the cart. Args: { code: string }.",
                parameters: {
                  type: Type.OBJECT,
                  properties: {
                    code: {
                      type: Type.STRING,
                      description: "The promo coupon code, e.g. 'KGLOW20'."
                    }
                  },
                  required: ["code"]
                }
              },
              {
                name: "add_to_cart",
                description: "Add a specific product to the cart. Args: { product_id: string, quantity?: number }.",
                parameters: {
                  type: Type.OBJECT,
                  properties: {
                    product_id: {
                      type: Type.STRING,
                      description: "The product ID."
                    },
                    quantity: {
                      type: Type.INTEGER,
                      description: "Units count."
                    }
                  },
                  required: ["product_id"]
                }
              },
              {
                name: "schedule_dermatologist_consultation",
                description: "Book an expert dermatologist session YYYY-MM-DD. Args: { date: string, time_slot: string, reason: string }.",
                parameters: {
                  type: Type.OBJECT,
                  properties: {
                    date: { type: Type.STRING, description: "Consultation date (YYYY-MM-DD)." },
                    time_slot: { type: Type.STRING, description: "Time slot like '10:00 AM'." },
                    reason: { type: Type.STRING, description: "Reason for appointment." }
                  },
                  required: ["date", "time_slot", "reason"]
                }
              }
            ]
          }
        ]
      }
    });

    const actions: Array<{ name: string; args: any }> = [];
    if (response.functionCalls) {
      for (const fc of response.functionCalls) {
        actions.push({
          name: fc.name,
          args: fc.args
        });
      }
    }

    let reply = response.text || "";
    if (!reply && actions.length > 0) {
      const firstAction = actions[0];
      if (firstAction.name === 'apply_discount_code') {
        reply = isKh 
          ? `ខ្ញុំបានបន្ថែមអ្នកនូវកូដបញ្ចុះតម្លៃរបស់គ្រួសារ GlowGen "${firstAction.args.code}" ២០% ជូនលោកអ្នករួចរាល់ហើយ!`
          : `I have applied the special "${firstAction.args.code}" promo discount code for a premium 20% discount on your current routine order!`;
      } else if (firstAction.name === 'add_to_cart') {
        reply = isKh 
          ? `បាទ! ខ្ញុំបានបន្ថែមផលិតផលដបអ៊ិចទីវទៅក្នុងកន្ត្រករបស់អ្នករួចរាល់ដើម្បីគាំទ្ររបាំងការពារស្បែក។`
          : `I have automatically placed the requested active formulation step directly to your premium routine drawer.`;
      } else if (firstAction.name === 'schedule_dermatologist_consultation') {
        reply = isKh 
          ? `ជោគជ័យ! ការណាត់ជួបគ្រូពេទ្យជំនាញសើស្បែកត្រូវបានចុះឈ្មោះរួចហើយនៅថ្ងៃ ${firstAction.args.date} ម៉ោង ${firstAction.args.time_slot}។`
          : `Successfully completed! A virtual check-in with our head consulting dermatologist has been locked for you on ${firstAction.args.date} at ${firstAction.args.time_slot}.`;
      } else {
        reply = isKh 
          ? `ខ្ញុំរីករាយណាស់ដែលបានជួយលោកអ្នកជាភាសាខ្មែរ! តើមានបញ្ហាអ្វីផ្សេងដែលអ្នកចង់ឱ្យខ្ញុំដំណើរការដែរឬទេ?`
          : `I've successfully executed that clinical tool action for you. Let me know how else I can assist your skin recovery!`;
      }
    }

    return {
      text: reply,
      actions
    };
  } catch (error) {
    console.error("Gemini CRM chatbot execution failed:", error);
    return {
      text: isKh 
        ? "ខ្ញុំសោកស្តាយណាស់ ប្រព័ន្ធកំពុងមមាញឹកបន្តិច។ សូមសួរម្តងទៀត!" 
        : "I am ever so sorry, my clinical connection is momentarily congested. Ask me again!",
      actions: []
    };
  }
};



