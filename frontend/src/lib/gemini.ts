const GEMINI_API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

interface GeminiMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

/**
 * Cleans a raw Gemini response string and extracts valid JSON.
 * Handles markdown code fences (```json ... ```) and mixed text.
 * Returns the parsed object, or null if no valid JSON can be extracted.
 */
function cleanAndParseJSON(raw: string): any | null {
  // Step 1: Strip markdown code fences
  let cleaned = raw
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();
  console.log('[Cleaned Gemini Response] (first 300 chars):', cleaned.substring(0, 300));

  // Step 2: Try direct parse first (best case: entire response is valid JSON)
  try {
    const result = JSON.parse(cleaned);
    console.log('[Parsed Gemini JSON] Direct parse succeeded');
    return result;
  } catch {
    // Not pure JSON, try regex extraction
  }

  // Step 3: Extract the outermost JSON object via regex
  const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      const result = JSON.parse(jsonMatch[0]);
      console.log('[Parsed Gemini JSON] Regex extraction succeeded');
      return result;
    } catch (e) {
      console.error('[Gemini JSON Parse Error] Regex matched but parse failed:', e);

      const posMatch = String(e).match(/position (\d+)/);

      if (posMatch) {
        const pos = Number(posMatch[1]);

        console.log("====== ERROR AREA ======");
        console.log(
          jsonMatch[0].substring(
            Math.max(0, pos - 300),
            Math.min(jsonMatch[0].length, pos + 300)
          )
        );
        console.log("========================");
      }
    }
  }

  console.error('[Gemini JSON Extract Error] No valid JSON found in cleaned response');
  return null;
}

/**
 * Core function to call Gemini.
 * CRITICAL: gemini-2.5-flash is a "thinking" model. Its API response contains
 * multiple parts: thought parts (internal reasoning) and the actual output.
 * We must extract the LAST non-thought part, which contains the real answer.
 */
async function callGemini(messages: GeminiMessage[], systemInstruction?: string): Promise<string> {
  if (!GEMINI_API_KEY) {
    console.error('[Gemini] Missing NEXT_PUBLIC_GEMINI_API_KEY');
    throw new Error('AI_FALLBACK');
  }

  const body: any = {
    contents: messages,
    generationConfig: {
      temperature: 0.1,
      topK: 40,
      topP: 0.95,
      maxOutputTokens: 8192,
      responseMimeType: "application/json",
    },
  };

  if (systemInstruction) {
    body.systemInstruction = { parts: [{ text: systemInstruction }] };
  }

  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorText = await response.text();

      if (response.status === 503) {
        console.error('[Gemini] Service temporarily unavailable');
        throw new Error('SERVICE_UNAVAILABLE');
      }

      console.error(`[Gemini API Error] Status: ${response.status}. Details: ${errorText}`);
      throw new Error('AI_FALLBACK');
    }
    const data = await response.json();
    const parts = data.candidates?.[0]?.content?.parts;

    if (!parts || parts.length === 0) {
      console.error('[Gemini] No parts in response');
      throw new Error('AI_FALLBACK');
    }

    // For thinking models: find the LAST part that is NOT a thought.
    // Thought parts have { "thought": true, "text": "..." }
    // The actual answer is the last part without "thought: true".
    let answerText = '';
    for (let i = parts.length - 1; i >= 0; i--) {
      if (!parts[i].thought && parts[i].text) {
        answerText = parts[i].text;
        break;
      }
    }

    // Fallback: if no non-thought part found, use the last part with text
    if (!answerText) {
      for (let i = parts.length - 1; i >= 0; i--) {
        if (parts[i].text) {
          answerText = parts[i].text;
          break;
        }
      }
    }

    if (!answerText) {
      console.error('[Gemini] No text found in any part. Parts:', JSON.stringify(parts).substring(0, 300));
      throw new Error('AI_FALLBACK');
    }

    console.log(`[Gemini] Extracted answer from parts (${parts.length} parts total). Answer length: ${answerText.length}`);
    console.log("========== GEMINI RAW RESPONSE ==========");
    console.log(answerText);
    console.log("========================================");
    return answerText;
  } catch (error) {
    if (error instanceof Error && error.message !== 'AI_FALLBACK') {
      console.error('[Gemini Network/System Error]', error);
    }
    throw new Error('AI_FALLBACK');
  }
}

// ============================================================================
// AI Feature Wrappers with Graceful Fallbacks
// ============================================================================

export async function generateItinerary(params: {
  destination: string;
  duration: number;
  budget: number;
  currency: string;
  travelType: string;
  interests: string[];
  groupType: string;
  mood: string;
}) {
  const prompt = `You are THE JOURNEY, the world's most advanced travel intelligence system.
Generate a COMPLETE, ULTRA-DETAILED JSON travel itinerary.
CRITICAL: Ensure every single day contains completely UNIQUE activities, attractions, and restaurants. DO NOT repeat any locations or activities across the entire trip.

Destination: ${params.destination}
Duration: ${params.duration} days
Budget: ${params.currency} ${params.budget}
Travel Style: ${params.travelType}
Interests: ${params.interests.join(', ')}
Group Type: ${params.groupType}
Mood: ${params.mood}

Return ONLY valid JSON with this structure:
{
  "tripSummary": {
    "title": "cinematic trip title",
    "tagline": "inspiring tagline",
    "overview": "3-4 sentence overview",
    "bestTimeToVisit": "advice",
    "difficultyLevel": "Easy/Moderate/Challenging",
    "highlights": ["5 key highlights"]
  },
  "budget": {
    "total": ${params.budget},
    "breakdown": {"accommodation": 0, "food": 0, "transport": 0, "activities": 0, "shopping": 0, "emergency": 0},
    "dailyAverage": 0,
    "budgetTips": ["3 tips"]
  },
  "days": [
    {
      "day": 1, "title": "", "theme": "", "weather": "",
      "activities": [{"time": "09:00 AM", "activity": "", "description": "", "duration": "2h", "cost": 0, "category": "sightseeing", "tips": "", "rating": 4.5}],
      "meals": {"breakfast": {"place": "", "dish": "", "cost": 0}, "lunch": {"place": "", "dish": "", "cost": 0}, "dinner": {"place": "", "dish": "", "cost": 0}},
      "accommodation": {"name": "", "type": "", "cost": 0, "rating": 4.5},
      "transport": {"mode": "", "cost": 0, "duration": ""},
      "dailyCost": 0,
      "hiddenGems": ["1-2 secret spots"],
      "photoSpots": ["best photo spots"]
    }
  ],
  "accommodation": [{"name": "", "type": "", "location": "", "rating": 4.5, "pricePerNight": 0, "amenities": [], "whyChoose": ""}],
  "localFood": [{"dish": "", "description": "", "wherToTry": "", "price": 0, "mustTry": true}],
  "packingList": {"essentials": [], "clothing": [], "electronics": [], "documents": [], "healthSafety": []},
  "safetyTips": ["5 tips"],
  "emergencyNumbers": {"police": "", "ambulance": "", "tourist helpline": ""},
  "sustainabilityTips": ["3 eco tips"],
  "aiInsights": "personalized AI recommendation paragraph"
}
  IMPORTANT RULES:
- Return ONLY JSON.
- Do NOT wrap the JSON in \`\`\`json blocks.
- Do NOT add explanations before or after the JSON.
- Do NOT add comments.
- Do NOT add trailing commas.
- Ensure all arrays and objects are properly closed.
- Ensure the response is valid JSON that can be parsed directly using JSON.parse().
- For itineraries longer than 4 days, keep descriptions concise (1 sentence maximum).
- Limit each day to a maximum of 3-4 activities.
`;

  try {
    const response = await callGemini([{ role: 'user', parts: [{ text: prompt }] }]);
    console.log('[Raw Gemini Response] (first 500 chars):', response.substring(0, 500));
    const parsed = cleanAndParseJSON(response);
    if (parsed && !parsed.error) {
      console.log('[Parsed Gemini JSON] Itinerary parsed successfully for', params.destination);
      return parsed;
    }
    console.error('[Itinerary Parse Failed] cleanAndParseJSON returned:', parsed);
    throw new Error('AI_FALLBACK');
  } catch (err) {
    console.warn('[THE JOURNEY] Falling back to demo itinerary for', params.destination);
    // Fallback Mock Data
    return {
      tripSummary: {
        title: `The Ultimate ${params.destination} Experience`,
        tagline: `Discover the magic of ${params.destination} tailored for your ${params.mood} mood.`,
        overview: `A carefully curated ${params.duration}-day journey through ${params.destination}, balancing iconic sights with hidden local treasures. This itinerary maximizes your ${params.currency} ${params.budget} budget.`,
        bestTimeToVisit: "Spring or Autumn for optimal weather",
        difficultyLevel: "Moderate",
        highlights: ["Iconic city landmarks", "Local culinary tasting", "Scenic viewpoints", "Cultural immersion", "Hidden gem discoveries"]
      },
      budget: {
        total: params.budget,
        breakdown: { accommodation: params.budget * 0.4, food: params.budget * 0.3, transport: params.budget * 0.1, activities: params.budget * 0.15, shopping: params.budget * 0.05, emergency: 0 },
        dailyAverage: Math.round(params.budget / params.duration),
        budgetTips: ["Use public transit passes", "Eat at local markets", "Book attractions in advance"]
      },
      days: Array.from({ length: params.duration }).map((_, i) => ({
        day: i + 1,
        title: `Discovering ${params.destination} - Part ${i + 1}`,
        theme: i === 0 ? "Arrival & Orientation" : "Deep Dive Exploration",
        weather: "Sunny, 22°C",
        activities: [
          { time: "09:00 AM", activity: "Morning City Tour", description: `Explore the vibrant heart of ${params.destination}.`, duration: "3 hours", cost: 25, category: "sightseeing", tips: "Wear comfortable shoes", rating: 4.8 },
          { time: "02:00 PM", activity: "Cultural Immersion", description: "Visit a top-rated local museum or gallery.", duration: "2 hours", cost: 15, category: "culture", tips: "Book tickets online to skip the line", rating: 4.5 }
        ],
        meals: {
          breakfast: { place: "Local Bakery", dish: "Fresh pastry and coffee", cost: 10 },
          lunch: { place: "Street Food Market", dish: "Authentic local specialty", cost: 15 },
          dinner: { place: "Highly Rated Bistro", dish: "Chef's tasting menu", cost: 45 }
        },
        accommodation: { name: "Central Boutique Hotel", type: params.travelType, cost: 120, rating: 4.7 },
        transport: { mode: "Public Transit", cost: 10, duration: "30 mins" },
        dailyCost: 150,
        hiddenGems: ["Quiet neighborhood cafe", "Secret garden viewpoint"],
        photoSpots: ["Main square at golden hour"]
      })),
      accommodation: [
        { name: "Central Boutique Hotel", type: "boutique", location: "City Center", rating: 4.7, pricePerNight: 120, amenities: ["WiFi", "Breakfast", "Pool"], whyChoose: "Perfect central location." }
      ],
      localFood: [
        { dish: "Local Specialty", description: `The most famous dish in ${params.destination}`, wherToTry: "Central Market", price: 15, mustTry: true }
      ],
      packingList: {
        essentials: ["Passport", "Travel adapter", "Power bank"],
        clothing: ["Comfortable walking shoes", "Layered clothing", "Evening wear"],
        electronics: ["Camera", "Headphones"],
        documents: ["Travel insurance", "Booking confirmations"],
        healthSafety: ["Basic first aid", "Hand sanitizer"]
      },
      safetyTips: ["Keep valuables secure in crowded areas", "Use official taxis", "Learn basic local emergency phrases", "Stay hydrated", "Share your itinerary with family"],
      emergencyNumbers: { police: "112/911", ambulance: "112/911", "tourist helpline": "Local Tourist Office" },
      sustainabilityTips: ["Carry a reusable water bottle", "Support local businesses", "Respect local customs"],
      aiInsights: `This itinerary for ${params.destination} was generated in offline mode but still provides a structured, high-quality template for your ${params.duration}-day adventure!`
    };
  }
}

export async function chatWithAI(messages: { role: 'user' | 'assistant'; content: string }[], userMessage: string) {
  const systemInstruction = `You are ARIA...`; // Using truncated prompt
  const history: GeminiMessage[] = messages.map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));
  history.push({ role: 'user', parts: [{ text: userMessage }] });

  try {
    return await callGemini(history, systemInstruction);
  } catch (err) {
    console.warn('[THE JOURNEY] Chat fallback triggered.');
    return "🌍 **ARIA Offline Mode**\n\nI'm currently operating in fallback mode due to high server demand. I can't process custom requests right now, but I encourage you to check out our Explore page or use the pre-generated features!";
  }
}

export async function generateTravelBlog(destination: string, highlights: string[]): Promise<string> {
  const prompt = `Write a breathtaking travel blog post about ${destination} highlighting: ${highlights.join(', ')}.`;

  try {
    return await callGemini([{ role: 'user', parts: [{ text: prompt }] }]);
  } catch (err) {
    console.warn('[THE JOURNEY] Blog fallback triggered for', destination);
    return `# A Journey Through ${destination}\n\nThere is a certain magic to ${destination} that simply cannot be captured in photographs. From the moment you arrive, the vibrant energy of the city wraps around you.\n\n## The Highlights\n\nExploring ${highlights.length > 0 ? highlights.join(', ') : 'the local culture'} was an absolute dream. Every corner turned revealed a new story, a new flavor, a new memory waiting to be made.\n\n*Note: This is a demo blog post generated because the AI service is currently at capacity.*`;
  }
}

export async function generateAICaption(location: string, mood: string): Promise<string> {
  const prompt = `Generate 5 creative travel captions for ${location} with a ${mood} mood.`;

  try {
    return await callGemini([{ role: 'user', parts: [{ text: prompt }] }]);
  } catch (err) {
    console.warn('[THE JOURNEY] Caption fallback triggered.');
    return `1. Lost in the beauty of ${location} ✨🌍\n2. Embracing the ${mood} vibes today! ✈️\n3. Collecting moments, not things in ${location} 📸\n4. Out of office. 🌴\n5. ${location} has my heart ❤️ (AI Offline Fallback)`;
  }
}

export async function getMoodBasedDestinations(mood: string, budget: string, duration: string): Promise<any> {
  const prompt = `Recommend 6 perfect travel destinations for someone feeling ${mood}...`;

  try {
    const response = await callGemini([{ role: 'user', parts: [{ text: prompt }] }]);
    const parsed = cleanAndParseJSON(response);
    if (parsed) return parsed;
    throw new Error('AI_FALLBACK');
  } catch (err) {
    console.warn('[THE JOURNEY] Mood destinations fallback triggered.');
    return {
      destinations: [
        { name: "Kyoto", country: "Japan", tagline: "Serenity meets tradition", matchScore: 98, whyPerfect: `Matches your ${mood} mood perfectly.`, bestFor: ["Culture", "Food"], estimatedCost: budget, bestSeason: "Spring", vibeKeywords: ["Peaceful", "Historic", "Scenic"], imageSearch: "kyoto temples" },
        { name: "Bali", country: "Indonesia", tagline: "Island paradise", matchScore: 95, whyPerfect: "Ultimate relaxation and adventure.", bestFor: ["Beaches", "Wellness"], estimatedCost: budget, bestSeason: "Summer", vibeKeywords: ["Tropical", "Spiritual"], imageSearch: "bali rice terraces" },
        { name: "Reykjavik", country: "Iceland", tagline: "Land of fire and ice", matchScore: 92, whyPerfect: "Awe-inspiring nature escapes.", bestFor: ["Nature", "Adventure"], estimatedCost: budget, bestSeason: "Winter", vibeKeywords: ["Wild", "Epic"], imageSearch: "iceland waterfalls" },
        { name: "Rome", country: "Italy", tagline: "The eternal city", matchScore: 90, whyPerfect: "Immersive history and cuisine.", bestFor: ["History", "Food"], estimatedCost: budget, bestSeason: "Autumn", vibeKeywords: ["Classic", "Romantic"], imageSearch: "rome colosseum" },
        { name: "Banff", country: "Canada", tagline: "Majestic mountain peaks", matchScore: 88, whyPerfect: "Breathtaking outdoor exploration.", bestFor: ["Hiking", "Photography"], estimatedCost: budget, bestSeason: "Summer", vibeKeywords: ["Alpine", "Fresh"], imageSearch: "banff national park" },
        { name: "Marrakech", country: "Morocco", tagline: "Vibrant colors and spices", matchScore: 85, whyPerfect: "Sensory overload in the best way.", bestFor: ["Culture", "Shopping"], estimatedCost: budget, bestSeason: "Spring", vibeKeywords: ["Exotic", "Bustling"], imageSearch: "marrakech medina" }
      ]
    };
  }
}

export async function generateHiddenGems(destination: string): Promise<any> {
  const prompt = `Discover 8 extraordinary hidden gems and secret spots in ${destination}...`;

  try {
    const response = await callGemini([{ role: 'user', parts: [{ text: prompt }] }]);
    const parsed = cleanAndParseJSON(response);
    if (parsed) return parsed;
    throw new Error('AI_FALLBACK');
  } catch (err) {
    console.warn('[THE JOURNEY] Hidden gems fallback triggered.');
    return {
      gems: [
        { name: "Old Town Hidden Courtyard", type: "viewpoint", description: "A stunning quiet courtyard away from the crowds.", whySecret: "Only known to locals.", bestTime: "Early morning", howToGet: "Alleyway behind the main square", insiderTip: "Bring a camera", rating: 4.9, category: "culture" },
        { name: "Secret Underground Cafe", type: "cafe", description: "Delicious local brews in a historic basement.", whySecret: "No street sign.", bestTime: "Afternoon", howToGet: "Knock on the blue door", insiderTip: "Try their signature pastry", rating: 4.8, category: "food" },
        { name: "Panoramic Sunset Hill", type: "nature", description: "The best view of the city skyline.", whySecret: "Requires a 20-min hike.", bestTime: "Sunset", howToGet: "Trail starts at the north park", insiderTip: "Bring a blanket", rating: 5.0, category: "nature" }
      ]
    };
  }
}

export async function analyzePackingList(destination: string, duration: number, activities: string[]): Promise<any> {
  const prompt = `Generate a comprehensive packing list for ${destination}...`;

  try {
    const response = await callGemini([{ role: 'user', parts: [{ text: prompt }] }]);
    const parsed = cleanAndParseJSON(response);
    if (parsed) return parsed;
    throw new Error('AI_FALLBACK');
  } catch (err) {
    console.warn('[THE JOURNEY] Packing list fallback triggered.');
    return {
      packingScore: 90,
      categories: [
        {
          name: "Essentials", icon: "🎒",
          items: [
            { item: "Passport/ID", quantity: 1, priority: "essential", tip: "Keep a digital copy" },
            { item: "Universal Adapter", quantity: 1, priority: "essential", tip: "For charging" }
          ]
        },
        {
          name: "Clothing", icon: "👕",
          items: [
            { item: "Comfortable Shoes", quantity: 2, priority: "essential", tip: "Break them in before trip" },
            { item: "Weather-appropriate layers", quantity: duration, priority: "recommended", tip: "Check forecast" }
          ]
        }
      ],
      weightEstimate: "10-15 kg",
      bagRecommendation: "Standard Carry-on or Medium Checked Bag",
      smartTips: ["Roll clothes to save space", "Use packing cubes", "Wear bulkiest items on the plane"]
    };
  }
}

export async function translateText(text: string, targetLanguage: string): Promise<string> {
  const prompt = `Translate to ${targetLanguage}: ${text}`;

  try {
    return await callGemini([{ role: 'user', parts: [{ text: prompt }] }]);
  } catch (err) {
    console.warn('[THE JOURNEY] Translate fallback triggered.');
    return `[AI Offline - Translation Unavailable for: "${text}"]`;
  }
}

export async function getLocalFoodRecommendations(destination: string, preferences: string[]): Promise<any> {
  const prompt = `Recommend food in ${destination}...`;

  try {
    const response = await callGemini([{ role: 'user', parts: [{ text: prompt }] }]);
    const parsed = cleanAndParseJSON(response);
    if (parsed) return parsed;
    throw new Error('AI_FALLBACK');
  } catch (err) {
    console.warn('[THE JOURNEY] Food fallback triggered.');
    return {
      foods: [
        { name: "Famous Local Dish", type: "restaurant", description: `The signature dish of ${destination}.`, ingredients: ["Local spices", "Fresh produce"], price: "$15", spiceLevel: "medium", vegetarian: false, bestPlace: "Central Food Market", mustTry: true, localTip: "Go early to avoid the line" },
        { name: "Sweet Street Snack", type: "street food", description: "Perfect quick bite while exploring.", ingredients: ["Sugar", "Dough"], price: "$3", spiceLevel: "mild", vegetarian: true, bestPlace: "Old Town Carts", mustTry: true, localTip: "Best eaten hot!" }
      ]
    };
  }
}

export async function generateTravelSummary(tripData: any): Promise<string> {
  const prompt = `Generate a cinematic travel memory summary...`;

  try {
    return await callGemini([{ role: 'user', parts: [{ text: prompt }] }]);
  } catch (err) {
    console.warn('[THE JOURNEY] Travel summary fallback triggered.');
    return `Looking back at this incredible journey, every moment was a testament to the joy of exploration. From the bustling streets to the serene quiet moments in between, the memories made here will last a lifetime. (Generated in AI Fallback Mode)`;
  }
}

export { callGemini };
