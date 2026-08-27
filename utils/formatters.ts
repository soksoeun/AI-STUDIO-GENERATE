
import { MasterData, AppMode, Language } from '../types';
import { t } from '../translations';

export const generateReport = (data: MasterData, mode: AppMode, language: Language = 'en'): string => {
  const { product_identity, performance_pillars, compliance_flags, ingredients, usage, cautions, social_assets, selling_tactics, product_description } = data;

  const headerLabel = t(
    mode === AppMode.SNAPSHOT ? 'product_snapshot' :
    mode === AppMode.INGREDIENT_ANALYSIS ? 'ingredient_analysis' :
    mode === AppMode.PRODUCT_DESCRIPTION ? 'product_description' :
    mode === AppMode.USAGE_SAFETY ? 'usage_safety' :
    mode === AppMode.MARKETING_COPY ? 'marketing_copy' : 'selling_tactics',
    language
  ).toUpperCase();

  switch (mode) {
    case AppMode.SNAPSHOT: {
      const heroBullets = Array.isArray(product_identity?.hero_claims) ? product_identity.hero_claims.slice(0, 3) : [];
      const pillars = Array.isArray(performance_pillars) ? performance_pillars : [];
      const bestFor = pillars.map(p => p.audience_fit).filter(Boolean).slice(0, 2);
      
      const notIdealFor = [];
      if (compliance_flags.fragrance_flag) notIdealFor.push(t('not_ideal', language) + ": " + t('fragrance_sensitive', language));
      if (compliance_flags.dye_flag) notIdealFor.push(t('not_ideal', language) + ": " + t('dye_sensitive', language));
      
      const pillarsText = pillars.map((p, i) => `
${i + 1}. ${p.title}
   Mechanism: ${p.mechanism}
   Evidence: ${p.evidence_tone}`).join('\n');

      return `
[${headerLabel}]
${product_identity?.name || 'Unnamed Product'}
------------------------------------------------------------
${t('positioning', language)}: ${product_identity?.positioning || ''}

${t('hero_benefits', language)}:
${heroBullets.map(claim => `- ${claim}`).join('\n')}

${t('best_for', language)}:
${bestFor.map(item => `- ${item}`).join('\n')}

[FORMULA LOGIC]
${pillarsText}
      `.trim();
    }

    case AppMode.INGREDIENT_ANALYSIS: {
      const ingredientLines = ingredients?.map((ing, index) => {
        return `${ing.inci}\n- ${ing.benefit || t('na', language)}`;
      }).join('\n\n') || '';

      return `
[${headerLabel}]
${product_identity?.name || 'Unnamed Product'}
------------------------------------------------------------
${t('inci_warning', language)}

${ingredientLines}
      `.trim();
    }

    case AppMode.PRODUCT_DESCRIPTION: {
      return `
[${headerLabel}]
------------------------------------------------------------
HEADLINE: ${product_description.headline}

[ECOMMERCE SHORT (Brief)]
${product_description.ecommerce_short}

[ECOMMERCE LONG (Full)]
${product_description.ecommerce_long}

[SEO META]
${product_description.seo_meta}

[KEY HIGHLIGHTS]
${(product_description.key_highlights || []).map(h => `- ${h}`).join('\n')}
      `.trim();
    }

    case AppMode.USAGE_SAFETY: {
      return `
[${headerLabel}]
------------------------------------------------------------
${t('steps', language)}:
${(usage.steps || []).map((step, i) => `${i + 1}. ${step}`).join('\n')}

${t('cautions_title', language)}:
${(cautions.items || []).map(item => `* ${item}`).join('\n')}
      `.trim();
    }

    case AppMode.MARKETING_COPY: {
      return `
[${headerLabel}]
------------------------------------------------------------
${t('short', language)}: ${social_assets.short_caption}
${t('long', language)}: ${social_assets.long_caption}
${t('hashtags', language)}: ${(social_assets.hashtags || []).join(' ')}
      `.trim();
    }

    case AppMode.SELLING_TACTICS: {
      return `
[${headerLabel}]
------------------------------------------------------------
${t('hook_captions_title', language)}:
${(selling_tactics.hook_captions || []).map(h => `- "${h}"`).join('\n')}

${t('transparency_highlights_title', language)}:
${(selling_tactics.transparency_highlights || []).map(t => `- ${t}`).join('\n')}

${t('hashtags_keywords_title', language)}: ${(selling_tactics.strategic_keywords || []).join(', ')}
      `.trim();
    }

    default:
      return "No report generated.";
  }
};

export const generateFullReport = (data: MasterData, language: Language = 'en'): string => {
  const sections = [
    { title: t('product_snapshot', language).toUpperCase(), mode: AppMode.SNAPSHOT },
    { title: t('ingredient_analysis', language).toUpperCase(), mode: AppMode.INGREDIENT_ANALYSIS },
    { title: t('product_description', language).toUpperCase(), mode: AppMode.PRODUCT_DESCRIPTION },
    { title: t('usage_safety', language).toUpperCase(), mode: AppMode.USAGE_SAFETY },
    { title: t('marketing_copy', language).toUpperCase(), mode: AppMode.MARKETING_COPY },
    { title: t('selling_tactics', language).toUpperCase(), mode: AppMode.SELLING_TACTICS }
  ];

  const header = `
============================================================
${t('report_title', language)}
Product: ${data.product_identity?.name || 'Analysis Result'}
${t('generated_on', language)}: ${new Date().toLocaleString()}
============================================================
  `.trim();

  const body = sections.map(sec => {
    return `
[${t('section', language)}: ${sec.title}]
${generateReport(data, sec.mode, language)}
------------------------------------------------------------
    `;
  }).join('\n');

  return `${header}\n${body}\n\n[${t('end_of_report', language)}]`;
};
