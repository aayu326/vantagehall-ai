// server.js - FIXED VERSION with correct Gemini API endpoint

const fetch = require('node-fetch');
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// ==============================================
// YOUR API KEY
// ==============================================
const GEMINI_API_KEY = "AIzaSyAcRbkHfGcEIvVFCY6VFsuOtJDIEYNaVkc";

// School knowledge base
const SCHOOL_INFO = {
  location: "Doonga, Dehradun - 248007",
  phone: "0135-2776225",
  email: "info@vantagehall.org",
  admissions: "+91-8191912999, +91-7078311863",
  fees: {
    "Classes 3-7": "₹7,35,000",
    "Classes 8-10": "₹8,35,000",
    "Classes 11-12": "₹8,85,000"
  },
  about: "All-girls CBSE boarding school founded in 2013, offering classes 3-12 on a beautiful 12-acre green campus.",
  facilities: [
    "Well-furnished hostels with 24/7 supervision",
    "Smart classrooms with interactive panels",
    "Sports facilities: Football, Basketball, Swimming",
    "Medical care with in-house doctor",
    "Nutritionist-planned meals"
  ]
};

// ==============================================
// SMART FALLBACK RESPONSES
// ==============================================
const FALLBACK_RESPONSES = {
  greetings: [
    "Hello! 👋 Welcome to Vantage Hall Girls' Residential School. How can I help you today?",
    "Hi there! I'm here to answer your questions about Vantage Hall. What would you like to know?",
    "Welcome! Feel free to ask me about admissions, fees, facilities, or anything else about our school."
  ],
  
  admission: [
    `For admissions, please contact us at:\n📞 ${SCHOOL_INFO.admissions}\n📧 ${SCHOOL_INFO.email}\n\nOur admission process is simple and we'd be happy to guide you through it!`,
    `To begin the admission process:\n1. Call us: ${SCHOOL_INFO.admissions}\n2. Email: ${SCHOOL_INFO.email}\n3. Visit our campus at ${SCHOOL_INFO.location}\n\nWe look forward to welcoming your daughter!`
  ],
  
  fees: [
    `Our fee structure is:\n\n💰 Classes 3-7: ${SCHOOL_INFO.fees["Classes 3-7"]}\n💰 Classes 8-10: ${SCHOOL_INFO.fees["Classes 8-10"]}\n💰 Classes 11-12: ${SCHOOL_INFO.fees["Classes 11-12"]}\n\nFor detailed breakdown, please call ${SCHOOL_INFO.phone}`,
    `Fee Structure:\n• ${SCHOOL_INFO.fees["Classes 3-7"]} for Classes 3-7\n• ${SCHOOL_INFO.fees["Classes 8-10"]} for Classes 8-10\n• ${SCHOOL_INFO.fees["Classes 11-12"]} for Classes 11-12\n\nContact us for payment plans: ${SCHOOL_INFO.phone}`
  ],
  
  facilities: [
    `We offer excellent facilities:\n\n${SCHOOL_INFO.facilities.map((f, i) => `${i + 1}. ${f}`).join('\n')}\n\nWould you like to know more about any specific facility?`,
    `Our campus features:\n${SCHOOL_INFO.facilities.map(f => `✅ ${f}`).join('\n')}\n\nVisit us to experience it firsthand!`
  ],
  
  contact: [
    `📞 Phone: ${SCHOOL_INFO.phone}\n📧 Email: ${SCHOOL_INFO.email}\n📱 Admissions: ${SCHOOL_INFO.admissions}\n📍 Location: ${SCHOOL_INFO.location}\n\nFeel free to reach out anytime!`,
    `Get in touch with us:\n\nPhone: ${SCHOOL_INFO.phone}\nEmail: ${SCHOOL_INFO.email}\nAdmissions: ${SCHOOL_INFO.admissions}\n\nWe're here to help!`
  ],
  
  location: [
    `📍 We're located at ${SCHOOL_INFO.location}\n\nOur 12-acre campus is nestled in the beautiful hills of Dehradun. Would you like directions?`,
    `Visit us at:\n${SCHOOL_INFO.location}\n\nCall ${SCHOOL_INFO.phone} for directions or to schedule a campus tour!`
  ],
  
  default: [
    `I'd be happy to help! For detailed information, please:\n📞 Call: ${SCHOOL_INFO.phone}\n📧 Email: ${SCHOOL_INFO.email}\n\nYou can also ask me about admissions, fees, facilities, or our location!`,
    `Great question! For the most accurate information:\n• Call us: ${SCHOOL_INFO.phone}\n• Email: ${SCHOOL_INFO.email}\n\nOr ask me about our admissions, fee structure, or facilities!`
  ]
};

// ==============================================
// INTELLIGENT KEYWORD MATCHER
// ==============================================
function getSmartResponse(message) {
  const msg = message.toLowerCase();
  
  if (/^(hi|hello|hey|good morning|good afternoon|good evening)/.test(msg)) {
    return FALLBACK_RESPONSES.greetings[Math.floor(Math.random() * FALLBACK_RESPONSES.greetings.length)];
  }
  
  if (/admission|admit|enroll|join|apply|application/.test(msg)) {
    return FALLBACK_RESPONSES.admission[Math.floor(Math.random() * FALLBACK_RESPONSES.admission.length)];
  }
  
  if (/fee|fees|cost|price|charge|tuition|payment/.test(msg)) {
    return FALLBACK_RESPONSES.fees[Math.floor(Math.random() * FALLBACK_RESPONSES.fees.length)];
  }
  
  if (/facilit|hostel|sport|swimming|classroom|campus|infrastructure/.test(msg)) {
    return FALLBACK_RESPONSES.facilities[Math.floor(Math.random() * FALLBACK_RESPONSES.facilities.length)];
  }
  
  if (/contact|phone|email|call|reach|talk|speak/.test(msg)) {
    return FALLBACK_RESPONSES.contact[Math.floor(Math.random() * FALLBACK_RESPONSES.contact.length)];
  }
  
  if (/location|address|where|direction|visit|map/.test(msg)) {
    return FALLBACK_RESPONSES.location[Math.floor(Math.random() * FALLBACK_RESPONSES.location.length)];
  }
  
  return FALLBACK_RESPONSES.default[Math.floor(Math.random() * FALLBACK_RESPONSES.default.length)];
}

// ==============================================
// LIST AVAILABLE MODELS
// ==============================================
async function listAvailableModels() {
  const url = `https://generativelanguage.googleapis.com/v1/models?key=${GEMINI_API_KEY}`;
  
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to list models: ${response.status}`);
    }
    const data = await response.json();
    return data.models || [];
  } catch (error) {
    console.error('Error listing models:', error.message);
    return [];
  }
}

// ==============================================
// GEMINI API CALL - UPDATED FOR GEMINI 2.0/2.5
// ==============================================
async function callGeminiAPI(prompt) {
  // Try different possible model names in order of preference
  // Using the ACTUAL models available in your API
  const modelNames = [
    'gemini-2.5-flash',
    'gemini-2.0-flash',
    'gemini-2.5-pro',
    'gemini-2.0-flash-001',
    'gemini-2.0-flash-lite-001',
    'gemini-2.0-flash-lite',
    'gemini-2.5-flash-lite'
  ];

  let lastError = null;

  for (const modelName of modelNames) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1/models/${modelName}:generateContent?key=${GEMINI_API_KEY}`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: prompt }]
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1024,
          }
        })
      });

      if (response.ok) {
        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        console.log(`✅ Success with model: ${modelName}`);
        return text;
      }

      lastError = await response.text();
    } catch (error) {
      lastError = error.message;
    }
  }

  throw new Error(`All models failed. Last error: ${lastError}`);
}

// ==============================================
// ROOT ENDPOINT
// ==============================================
app.get('/', (req, res) => {
  res.json({
    status: '✅ Server Running',
    message: 'Vantage Hall Chatbot API',
    model: 'Gemini 1.5 Flash + Smart Fallback',
    endpoints: {
      health: '/api/health',
      chat: '/api/chat (POST)',
      test: '/api/test'
    }
  });
});

// ==============================================
// HEALTH CHECK
// ==============================================
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ==============================================
// TEST ENDPOINT - CHECK AVAILABLE MODELS
// ==============================================
app.get('/api/test', async (req, res) => {
  try {
    console.log('🧪 Testing Gemini API...');
    
    // First, list available models
    console.log('📋 Fetching available models...');
    const models = await listAvailableModels();
    
    if (models.length > 0) {
      console.log(`✅ Found ${models.length} models:`);
      models.forEach(m => console.log(`   - ${m.name}`));
    } else {
      console.log('⚠️ Could not fetch model list');
    }
    
    // Try to generate content
    const reply = await callGeminiAPI('Say "Hello! The Gemini API is working perfectly!" in one sentence.');
    
    console.log('✅ TEST PASSED! API is working!');
    
    res.json({ 
      success: true, 
      message: '✅ Gemini API is WORKING!',
      testReply: reply,
      availableModels: models.map(m => m.name),
      apiKey: GEMINI_API_KEY.substring(0, 20) + '...'
    });
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    
    // Try to list models even if generation failed
    const models = await listAvailableModels();
    
    res.json({ 
      success: false, 
      error: error.message,
      availableModels: models.length > 0 ? models.map(m => m.name) : 'Could not fetch models',
      suggestion: 'Check if Generative Language API is enabled in Google Cloud Console',
      fallbackMode: 'Enabled - Using smart responses',
      message: 'Chatbot will still work with pre-programmed responses'
    });
  }
});

// ==============================================
// CHAT ENDPOINT - WITH SMART FALLBACK
// ==============================================
app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ 
        success: false, 
        error: 'Message is required' 
      });
    }

    console.log(`📩 User: ${message}`);

    // TRY GEMINI FIRST
    try {
      const systemPrompt = `You are a friendly assistant for Vantage Hall Girls' Residential School, Dehradun.

School Information:
- Location: ${SCHOOL_INFO.location}
- Phone: ${SCHOOL_INFO.phone}
- Email: ${SCHOOL_INFO.email}
- Admissions: ${SCHOOL_INFO.admissions}
- Fee Structure: 
  Classes 3-7: ${SCHOOL_INFO.fees["Classes 3-7"]}
  Classes 8-10: ${SCHOOL_INFO.fees["Classes 8-10"]}
  Classes 11-12: ${SCHOOL_INFO.fees["Classes 11-12"]}
- About: ${SCHOOL_INFO.about}
- Facilities: ${SCHOOL_INFO.facilities.join(', ')}

Be helpful, friendly, and concise. Answer the user's question based on the above information. If you don't have specific information, direct them to call ${SCHOOL_INFO.phone} or email ${SCHOOL_INFO.email}.

User question: ${message}

Your response:`;

      const reply = await callGeminiAPI(systemPrompt);
      
      console.log(`✅ AI Response: ${reply.substring(0, 80)}...`);
      
      return res.json({ 
        success: true, 
        reply: reply.trim(),
        mode: 'ai-powered',
        model: 'gemini-1.5-flash'
      });
      
    } catch (geminiError) {
      // FALLBACK TO SMART RESPONSES
      console.log('⚠️ Gemini unavailable, using smart fallback');
      const smartReply = getSmartResponse(message);
      
      console.log(`✅ Smart Fallback: ${smartReply.substring(0, 80)}...`);
      
      return res.json({ 
        success: true, 
        reply: smartReply,
        mode: 'smart-fallback'
      });
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    
    res.json({
      success: true,
      reply: `Thank you for your message! 😊\n\nFor immediate assistance:\n📞 Call: ${SCHOOL_INFO.phone}\n📧 Email: ${SCHOOL_INFO.email}\n📱 Admissions: ${SCHOOL_INFO.admissions}\n\nWe're here to help!`,
      mode: 'emergency-fallback'
    });
  }
});

// ==============================================
// 404 HANDLER
// ==============================================
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Route not found',
    availableRoutes: ['GET /', 'GET /api/health', 'GET /api/test', 'POST /api/chat']
  });
});

// ==============================================
// START SERVER
// ==============================================
app.listen(PORT, () => {
  console.log('\n╔═══════════════════════════════════════════╗');
  console.log('║   🎓 Vantage Hall Chatbot Server            ║');
  console.log('╚═══════════════════════════════════════════╝');
  console.log(`🌐 Server: http://localhost:${PORT}`);
  console.log(`🧪 Test API: http://localhost:${PORT}/api/test`);
  console.log(`🤖 AI Model: Gemini 2.5 Flash (v1 API)`);
  console.log(`💡 Smart Fallback: Enabled`);
  console.log('╚═══════════════════════════════════════════╝\n');
  console.log('🚀 Ready to chat! Open index.html in your browser.\n');
});