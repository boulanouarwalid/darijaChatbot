// API Client for DarijaBot with fully integrated Local Mock Fallback

const BASE_URL = 'http://localhost:8000';

// Global state to track if we should use local mocks
let isBackendOffline = true;

// Quick check if backend is online
export async function checkBackendStatus() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1000); // 1s timeout
    
    const response = await fetch(`${BASE_URL}/health`, { signal: controller.signal });
    clearTimeout(timeoutId);
    
    if (response.ok) {
      isBackendOffline = false;
      console.log("🚀 Connected to DarijaBot FastAPI backend");
      return true;
    }
  } catch (error) {
    // Suppress error in console, fallback quietly
  }
  isBackendOffline = true;
  console.log("ℹ️ Using interactive Mock Mode (Backend offline)");
  return false;
}

// Check on load
checkBackendStatus();

// --- Mock Data ---
const MOCK_ORDERS = {
  "ORD-10001": {
    order_id: "ORD-10001",
    customer_name: "Customer_ORD-10001",
    status: "Delivered",
    carrier: "Aramex",
    origin_city: "Casablanca",
    destination_city: "Rabat",
    estimated_delivery: "2026-06-05",
    tracking_history: [
      { status: "Order placed", date: "2026-05-30 09:30", location: "Casablanca" },
      { status: "Processing at warehouse", date: "2026-05-31 11:20", location: "Casablanca" },
      { status: "Shipped", date: "2026-06-01 14:00", location: "Casablanca" },
      { status: "In transit", date: "2026-06-02 08:30", location: "Rabat Sorting Hub" },
      { status: "Delivered", date: "2026-06-03 16:45", location: "Rabat Home" }
    ]
  },
  "ORD-10002": {
    order_id: "ORD-10002",
    customer_name: "Customer_ORD-10002",
    status: "Out for delivery",
    carrier: "Chronopost",
    origin_city: "Marrakech",
    destination_city: "Agadir",
    estimated_delivery: "2026-06-04",
    tracking_history: [
      { status: "Order placed", date: "2026-06-01 10:15", location: "Marrakech" },
      { status: "Processing at warehouse", date: "2026-06-02 08:00", location: "Marrakech" },
      { status: "Shipped", date: "2026-06-03 07:30", location: "Marrakech" },
      { status: "In transit", date: "2026-06-03 14:00", location: "Agadir Sorting Hub" },
      { status: "Out for delivery", date: "2026-06-03 21:00", location: "Agadir City" }
    ]
  },
  "ORD-10003": {
    order_id: "ORD-10003",
    customer_name: "Customer_ORD-10003",
    status: "In transit",
    carrier: "Poste Maroc",
    origin_city: "Fes",
    destination_city: "Tangier",
    estimated_delivery: "2026-06-06",
    tracking_history: [
      { status: "Order placed", date: "2026-06-02 12:45", location: "Fes" },
      { status: "Processing at warehouse", date: "2026-06-03 09:00", location: "Fes" },
      { status: "Shipped", date: "2026-06-03 17:30", location: "Fes" }
    ]
  },
  "ORD-3990": {
    order_id: "ORD-3990",
    customer_name: "Customer_ORD-3990",
    status: "In transit",
    carrier: "Poste Maroc",
    origin_city: "Fes",
    destination_city: "Casablanca",
    estimated_delivery: "2026-06-05",
    tracking_history: [
      { status: "Order placed", date: "2026-06-02 14:00", location: "Fes" },
      { status: "Processing at warehouse", date: "2026-06-03 08:30", location: "Fes" },
      { status: "Shipped", date: "2026-06-03 15:45", location: "Fes" },
      { status: "In transit", date: "2026-06-03 21:10", location: "Between Fes and Casa" }
    ]
  }
};

const MOCK_INTENT_RESPONSES = {
  "check_order": {
    response: "Let me check your order status. What's your order number? Try typing 'track order ORD-10002' or 'order ORD-3990'!",
    intent: "check_order",
    confidence: 0.95
  },
  "return_item": {
    response: "Returns are completely free within 14 days of receipt. Please provide your order ID (e.g. ORD-10001) to generate your prepaid return label.",
    intent: "return_item",
    confidence: 0.92
  },
  "check_promo": {
    response: "L'khbar zwina! We have a 20% discount on first orders with code 🔥 **WELCOME20**. Also, we offer free shipping across Morocco on all orders over 300 DH!",
    intent: "check_promo",
    confidence: 0.97
  },
  "complaint": {
    response: "Sm7 lina bzaf! I apologize for the inconvenience. Let me help you resolve this. Could you share your order number or detail your issue?",
    intent: "complaint",
    confidence: 0.88
  },
  "book_appointment": {
    response: "I can help you schedule a support call or in-store meeting. Would you prefer a morning (9:00 - 12:00) or afternoon (14:00 - 18:00) slot, and which city?",
    intent: "book_appointment",
    confidence: 0.91
  },
  "technical_support": {
    response: "I'll help you troubleshoot. Try clearing your browser cache and cookies, or reinstalling the mobile app. Are you using an iOS or Android device?",
    intent: "technical_support",
    confidence: 0.89
  },
  "payment_issue": {
    response: "Payment issues are frustrating. We accept CMI, Visa, Mastercard, and Cash on Delivery. Please check if your card is activated for online transactions or try COD.",
    intent: "payment_issue",
    confidence: 0.94
  },
  "feedback": {
    response: "Chokran bzaf for your feedback! We appreciate your support 😊 Is there anything else I can help you with today?",
    intent: "feedback",
    confidence: 0.96
  },
  "product_info": {
    response: "I can search our inventory. What product are you interested in? We offer beautiful Moroccan zellige art, leather bags, babouches, and argan oil cosmetics.",
    intent: "product_info",
    confidence: 0.93
  },
  "shipping_info": {
    response: "We ship to all Moroccan cities! Casablanca and Rabat take 24-48 hours. Other cities (Marrakech, Fes, Tangier, Agadir, Oujda) take 2-3 business days. Delivery is free for orders > 300dh.",
    intent: "shipping_info",
    confidence: 0.95
  },
  "local_knowledge": {
    response: "Marhaba bik f Casa! We have 3 specialized pickup stations in Casablanca (Maarif, Sidi Maarouf, and Center Ville). Our main warehouse is in Sidi Maarouf.",
    intent: "local_knowledge",
    confidence: 0.92
  },
  "other": {
    response: "Salama alaykum! How can I help you today? Please ask me about tracking order (ORD-3990), discounts, shipping, returns, or human handoff.",
    intent: "other",
    confidence: 0.70
  }
};

const MOCK_INTERACTION_FEED = [
  { id: 1, conversation: "Salama alaykum! Brit tseb oulad bzaf f maghreb...", sentiment: "positive", topic: "Travel", satisf: "95%" },
  { id: 2, conversation: "W'alaykum as-salam! Chno brit tekhdam...", sentiment: "neutral", topic: "Local Knowledge", satisf: "88%" },
  { id: 3, conversation: "Mmm, brit order bzaf mn fes...", sentiment: "positive", topic: "Shopping", satisf: "92%" },
  { id: 4, conversation: "Tbe'i mm hnaya, order n°3990 ousal!", sentiment: "positive", topic: "Order Status", satisf: "96%" },
  { id: 5, conversation: "Chouf r'map dialek...", sentiment: "neutral", topic: "Order Status", satisf: "90%" },
  { id: 6, conversation: "Tbe'i l'khedma ousal?", sentiment: "negative", topic: "Shopping", satisf: "45%" }
];

const MOCK_ANALYTICS = {
  overall: {
    total_feedback: 142,
    overall_rating: 4.7
  },
  intent_distribution: [
    { intent: "Local Knowledge", count: 42, percentage: 40 },
    { intent: "Travel", count: 32, percentage: 30 },
    { intent: "Shopping", count: 21, percentage: 20 },
    { intent: "Order Status", count: 11, percentage: 10 }
  ],
  rating_by_intent: [
    { intent: "Local Knowledge", avg_rating: 4.8 },
    { intent: "Travel", avg_rating: 4.7 },
    { intent: "Shopping", avg_rating: 4.5 },
    { intent: "Order Status", avg_rating: 4.6 }
  ],
  handoffs: {
    total: 17,
    resolved: 14,
    pending: 3
  },
  tracking: [
    { status: "Delivered", count: 4 },
    { status: "Out for delivery", count: 2 },
    { status: "In transit", count: 3 },
    { status: "Processing at warehouse", count: 1 }
  ],
  sentiment_trend: [
    { day: "Mon", rating: 4.5 },
    { day: "Tue", rating: 4.6 },
    { day: "Wed", rating: 4.4 },
    { day: "Thu", rating: 4.8 },
    { day: "Fri", rating: 4.7 },
    { day: "Sat", rating: 4.75 },
    { day: "Sun", rating: 4.7 }
  ]
};

// --- API Calls ---

export async function sendMessage(message, userId = "user-123") {
  await checkBackendStatus();
  
  if (isBackendOffline) {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Process input locally
    const lowerMsg = message.toLowerCase();
    
    // Check if user is asking for order tracking
    const orderMatch = lowerMsg.match(/(ord[-]?\d+|order\s*n°?\s*\d+)/);
    if (orderMatch) {
      let orderId = orderMatch[1].toUpperCase().replace(/\s+/g, '');
      if (orderId.includes("N°")) orderId = "ORD-" + orderId.replace("N°", "");
      if (orderId.includes("ORDER")) orderId = "ORD-" + orderId.replace("ORDER", "");
      if (!orderId.startsWith("ORD-") && !isNaN(orderId)) orderId = "ORD-" + orderId;
      
      // Let's standardise ORD-3990
      if (orderId === "ORD-3990" || orderId === "3990" || lowerMsg.includes("3990")) {
        orderId = "ORD-3990";
      }
      
      const order = MOCK_ORDERS[orderId] || MOCK_ORDERS["ORD-10002"];
      const last = order.tracking_history[order.tracking_history.length - 1];
      
      return {
        response: `📦 **Order ${order.order_id}**\n\nStatus: **${order.status}**\nCarrier: ${order.carrier}\nFrom: ${order.origin_city} → ${order.destination_city}\nEstimated: ${order.estimated_delivery}\nLatest update: **${last.status}** at ${last.location}`,
        intent: "check_order",
        confidence: 0.99,
        response_type: "database",
        source: `tracking:${order.order_id}`,
        similarity: 1.0,
        orderData: order // Extra tag for frontend to render custom Map
      };
    }
    
    // Predict intent based on keyword match
    let intent = "other";
    if (lowerMsg.includes("promo") || lowerMsg.includes("code") || lowerMsg.includes("discount") || lowerMsg.includes("takhfid")) {
      intent = "check_promo";
    } else if (lowerMsg.includes("return") || lowerMsg.includes("refund") || lowerMsg.includes("irja")) {
      intent = "return_item";
    } else if (lowerMsg.includes("support") || lowerMsg.includes("technical") || lowerMsg.includes("error") || lowerMsg.includes("bug")) {
      intent = "technical_support";
    } else if (lowerMsg.includes("pay") || lowerMsg.includes("card") || lowerMsg.includes("carte") || lowerMsg.includes("cmi")) {
      intent = "payment_issue";
    } else if (lowerMsg.includes("product") || lowerMsg.includes("leather") || lowerMsg.includes("babouche") || lowerMsg.includes("price")) {
      intent = "product_info";
    } else if (lowerMsg.includes("shipping") || lowerMsg.includes("deliver") || lowerMsg.includes("livraison")) {
      intent = "shipping_info";
    } else if (lowerMsg.includes("appointment") || lowerMsg.includes("book") || lowerMsg.includes("rendez")) {
      intent = "book_appointment";
    } else if (lowerMsg.includes("chokran") || lowerMsg.includes("thanks") || lowerMsg.includes("thank you")) {
      intent = "feedback";
    } else if (lowerMsg.includes("bad") || lowerMsg.includes("angry") || lowerMsg.includes("slow") || lowerMsg.includes("mochkila")) {
      intent = "complaint";
    } else if (lowerMsg.includes("casa") || lowerMsg.includes("marrakech") || lowerMsg.includes("fes") || lowerMsg.includes("rabat") || lowerMsg.includes("darija")) {
      intent = "local_knowledge";
    }
    
    // Specific replies matching caht design.png conversations
    if (lowerMsg.includes("salama alaykum") || lowerMsg.includes("salama")) {
      return {
        response: "W'alaykum as-salam! Marhaba bik. L'khbar moujoud... Chno brit tekhdam excatement f Casa? (Local Knowledge)",
        intent: "local_knowledge",
        confidence: 0.95,
        response_type: "database",
        source: "kb_match"
      };
    }
    
    if (lowerMsg.includes("brit order") || lowerMsg.includes("fes")) {
      return {
        response: "Tbe'i mm hnaya, order n°3990 ousal! (Real time Order Tracking)\n\nChouf r'map dialek...",
        intent: "check_order",
        confidence: 0.98,
        response_type: "database",
        source: "kb_match",
        orderData: MOCK_ORDERS["ORD-3990"]
      };
    }
    
    if (lowerMsg.includes("tbe'i") || lowerMsg.includes("khedma ousal")) {
      return {
        response: "Tbe'i l'khedma ousal? (Voice Input active)",
        intent: "feedback",
        confidence: 0.85,
        response_type: "template",
        source: "default"
      };
    }
    
    const mockReply = MOCK_INTENT_RESPONSES[intent];
    return {
      response: mockReply.response,
      intent: mockReply.intent,
      confidence: mockReply.confidence,
      response_type: "template",
      source: "local_mock"
    };
  }
  
  // Real API Call
  try {
    const response = await fetch(`${BASE_URL}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, user_id: userId })
    });
    
    if (!response.ok) throw new Error("API request failed");
    const data = await response.json();
    
    // Check if the response returned tracking info to parse order
    if (data.source && data.source.startsWith("tracking:")) {
      const orderId = data.source.split(":")[1];
      try {
        const orderData = await trackOrder(orderId);
        data.orderData = orderData;
      } catch (e) {}
    }
    
    return data;
  } catch (error) {
    console.error("Backend request failed, falling back to mock:", error);
    isBackendOffline = true;
    return sendMessage(message, userId); // retry with mock
  }
}

export async function trackOrder(orderId) {
  await checkBackendStatus();
  
  if (isBackendOffline) {
    await new Promise(resolve => setTimeout(resolve, 500));
    const order = MOCK_ORDERS[orderId.toUpperCase().trim()];
    if (!order) {
      throw new Error(`Order ${orderId} not found`);
    }
    return order;
  }
  
  const response = await fetch(`${BASE_URL}/track-order/${orderId}`);
  if (!response.ok) throw new Error(`Failed to track order: ${orderId}`);
  return response.json();
}

export async function submitHandoff(message, contact = "No contact details provided", notes = "Request from frontend console", intent = "other", confidence = 0.5) {
  await checkBackendStatus();
  
  if (isBackendOffline) {
    await new Promise(resolve => setTimeout(resolve, 600));
    return {
      status: "handoff_created",
      session_id: "mock-sess-" + Math.floor(Math.random()*100000),
      message: "A human agent will contact you shortly. Your request has been logged in the pending queue."
    };
  }
  
  const response = await fetch(`${BASE_URL}/handoff`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, user_contact: contact, notes, intent, confidence })
  });
  
  if (!response.ok) throw new Error("Handoff request failed");
  return response.json();
}

export async function submitFeedback(rating, comment = "", intent = "other", sessionId = "sess-123") {
  await checkBackendStatus();
  
  if (isBackendOffline) {
    await new Promise(resolve => setTimeout(resolve, 500));
    return { status: "success", message: "Feedback recorded locally. Thank you!" };
  }
  
  const response = await fetch(`${BASE_URL}/feedback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ session_id: sessionId, rating, comment, intent })
  });
  
  if (!response.ok) throw new Error("Feedback submission failed");
  return response.json();
}

export async function getAnalytics() {
  await checkBackendStatus();
  
  if (isBackendOffline) {
    await new Promise(resolve => setTimeout(resolve, 400));
    return {
      ...MOCK_ANALYTICS,
      liveFeed: MOCK_INTERACTION_FEED
    };
  }
  
  try {
    const response = await fetch(`${BASE_URL}/analytics`);
    if (!response.ok) throw new Error("Failed to fetch analytics");
    const data = await response.json();
    
    // Adapt backend analytics to fit the dashboard's graphical charts
    const adapted = {
      overall: data.overall || MOCK_ANALYTICS.overall,
      intent_distribution: data.intent_distribution.map(d => ({
        intent: d.intent.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase()),
        count: d.count,
        percentage: Math.round((d.count / (data.overall.total_feedback || 1)) * 100)
      })) || MOCK_ANALYTICS.intent_distribution,
      rating_by_intent: data.rating_by_intent.map(d => ({
        intent: d.intent.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase()),
        avg_rating: d.avg_rating
      })) || MOCK_ANALYTICS.rating_by_intent,
      handoffs: data.handoffs || MOCK_ANALYTICS.handoffs,
      tracking: data.tracking || MOCK_ANALYTICS.tracking,
      sentiment_trend: MOCK_ANALYTICS.sentiment_trend, // fallback trend since backend doesn't aggregate by day yet
      liveFeed: MOCK_INTERACTION_FEED
    };
    
    return adapted;
  } catch (error) {
    console.warn("Error loading live analytics, falling back to mock:", error);
    return {
      ...MOCK_ANALYTICS,
      liveFeed: MOCK_INTERACTION_FEED
    };
  }
}
