const OpenAI = require('openai');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Rule-based fallback scoring when LLM is unavailable.
 * Scores based on budget overlap and location keyword match.
 */
function fallbackScore(listing, tenantProfile) {
  let score = 0;
  const explanation = [];

  // Budget match (50 points)
  const { budgetMin = 0, budgetMax = Infinity } = tenantProfile;
  if (listing.rent >= budgetMin && listing.rent <= budgetMax) {
    score += 50;
    explanation.push('Rent is within budget range.');
  } else if (listing.rent < budgetMin) {
    const diff = ((budgetMin - listing.rent) / budgetMin) * 100;
    const pts = Math.max(0, 50 - diff);
    score += pts;
    explanation.push(`Rent is slightly below minimum budget (${Math.round(pts)} pts).`);
  } else {
    const diff = ((listing.rent - budgetMax) / budgetMax) * 100;
    const pts = Math.max(0, 50 - diff * 2);
    score += pts;
    explanation.push(`Rent exceeds budget by ${Math.round(diff)}% (${Math.round(pts)} pts).`);
  }

  // Location match (50 points)
  const listingLoc = (listing.location || '').toLowerCase();
  const preferredLoc = (tenantProfile.preferredLocation || '').toLowerCase();
  if (preferredLoc && listingLoc) {
    const words = preferredLoc.split(/\s+/);
    const matches = words.filter(w => listingLoc.includes(w)).length;
    const locationScore = Math.round((matches / words.length) * 50);
    score += locationScore;
    if (locationScore >= 40) explanation.push('Location is a strong match.');
    else if (locationScore >= 20) explanation.push('Location is a partial match.');
    else explanation.push('Location does not closely match preference.');
  }

  return {
    score: Math.min(100, Math.round(score)),
    explanation: explanation.join(' '),
    computedBy: 'fallback',
  };
}

/**
 * Compute compatibility score using LLM, falls back to rule-based on failure.
 */
async function computeCompatibilityScore(listing, tenantProfile) {
  const prompt = `Given this room listing: ${JSON.stringify({
    location: listing.location,
    rent: listing.rent,
    roomType: listing.roomType,
    furnishing: listing.furnishing,
    availableFrom: listing.availableFrom,
  })} and this tenant profile: ${JSON.stringify({
    preferredLocation: tenantProfile.preferredLocation,
    budgetMin: tenantProfile.budgetMin,
    budgetMax: tenantProfile.budgetMax,
    moveInDate: tenantProfile.moveInDate,
  })}, compute a compatibility score from 0 to 100 based on budget and location match. Return JSON: { "score": number, "explanation": string }`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 200,
      response_format: { type: 'json_object' },
    });

    const result = JSON.parse(response.choices[0].message.content);
    if (typeof result.score !== 'number' || !result.explanation) {
      throw new Error('Invalid LLM response shape');
    }

    return {
      score: Math.min(100, Math.max(0, Math.round(result.score))),
      explanation: result.explanation,
      computedBy: 'llm',
    };
  } catch (err) {
    console.warn('LLM scoring failed, using fallback:', err.message);
    return fallbackScore(listing, tenantProfile);
  }
}

module.exports = { computeCompatibilityScore };
