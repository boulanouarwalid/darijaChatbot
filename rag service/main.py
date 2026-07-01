# complete_rag_api_hybrid.py
import os
import json
import psycopg2
from psycopg2.extras import RealDictCursor
from pgvector.psycopg2 import register_vector
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sentence_transformers import SentenceTransformer
import torch
from typing import Optional
import numpy as np
from transformers import pipeline
import uuid
from datetime import datetime, timedelta
import random
from fastapi.responses import HTMLResponse
import re

# ============================================
# CONFIGURATION
# ============================================
DB_CONFIG = {
    "host": "localhost",
    "port": "5433",
    "database": "chatbot_db",
    "user": "postgres",
    "password": "2163"
}

# ============================================
# MOCK TRACKING DATA
# ============================================
MOROCCAN_CITIES = ["Casablanca", "Rabat", "Marrakech", "Fes", "Tangier", "Agadir", "Oujda", "Kenitra", "Tetouan", "Safi"]
CARRIERS = ["Aramex", "Chronopost", "Poste Maroc", "DHL Express"]
TRACKING_STATUSES = [
    "Order placed",
    "Processing at warehouse",
    "Shipped",
    "In transit",
    "Arrived at sorting center",
    "Out for delivery",
    "Delivered"
]

MODEL_PATH = "./final_darija_intent_model"
EMBEDDER_MODEL = "paraphrase-multilingual-MiniLM-L12-v2"
USE_AI_GENERATION = True  # Set to False to use only templates

# ============================================
# FASTAPI SETUP
# ============================================
app = FastAPI(title="Darija Customer Support RAG API - Hybrid")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================
# LOAD MODELS
# ============================================
print("=" * 50)
print("🚀 LOADING MODELS...")
print("=" * 50)

# Load intent model
print("📖 Loading intent model...")
from transformers import AutoTokenizer, AutoModelForSequenceClassification
intent_tokenizer = AutoTokenizer.from_pretrained(MODEL_PATH)
intent_model = AutoModelForSequenceClassification.from_pretrained(MODEL_PATH)
intent_model.eval()

with open(os.path.join(MODEL_PATH, "label_mapping.json"), "r") as f:
    label_map = json.load(f)
id2label = label_map["id2label"]

print(f"✅ Intent model loaded with {len(id2label)} classes")

# Load embedding model
print("📖 Loading embedding model...")
embedder = SentenceTransformer(EMBEDDER_MODEL)
print(f"✅ Embedding model loaded (dimension: {embedder.get_embedding_dimension()})")

# Load AI response generator (Hybrid)
if USE_AI_GENERATION:
    print("📖 Loading AI response generator...")
    try:
        # Use smaller model for CPU
        response_generator = pipeline(
            "text-generation", 
            model="microsoft/DialoGPT-small",
            device=-1,  # -1 for CPU
            max_new_tokens=50
        )
        print("✅ AI generator loaded")
    except Exception as e:
        print(f"⚠️ AI generator failed: {e}")
        print("Falling back to template-only mode")
        USE_AI_GENERATION = False

device = "cuda" if torch.cuda.is_available() else "cpu"
intent_model = intent_model.to(device)
print(f"💻 Using device: {device}")

# ============================================
# DATABASE FUNCTIONS
# ============================================
def get_db_connection():
    conn = psycopg2.connect(**DB_CONFIG)
    register_vector(conn)
    return conn

def init_database():
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        
        cur.execute("DROP TABLE IF EXISTS knowledge_base CASCADE")
        
        cur.execute("""
            CREATE TABLE knowledge_base (
                id SERIAL PRIMARY KEY,
                question TEXT NOT NULL,
                answer TEXT NOT NULL,
                intent VARCHAR(50),
                embedding VECTOR(384),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        cur.execute("""
            CREATE INDEX IF NOT EXISTS idx_embedding 
            ON knowledge_base USING ivfflat (embedding vector_cosine_ops)
        """)
        
        cur.execute("""
            CREATE TABLE IF NOT EXISTS order_tracking (
                id SERIAL PRIMARY KEY,
                order_id VARCHAR(50) UNIQUE NOT NULL,
                customer_name VARCHAR(100),
                status VARCHAR(50) NOT NULL,
                carrier VARCHAR(50),
                origin_city VARCHAR(100),
                destination_city VARCHAR(100),
                estimated_delivery DATE,
                tracking_history JSONB DEFAULT '[]',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        cur.execute("""
            CREATE TABLE IF NOT EXISTS handoff_queue (
                id SERIAL PRIMARY KEY,
                session_id VARCHAR(100),
                user_message TEXT NOT NULL,
                intent VARCHAR(50),
                confidence FLOAT,
                user_contact VARCHAR(100),
                notes TEXT,
                resolved BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        cur.execute("""
            CREATE TABLE IF NOT EXISTS feedback (
                id SERIAL PRIMARY KEY,
                session_id VARCHAR(100),
                message_hash VARCHAR(64),
                intent VARCHAR(50),
                rating INTEGER CHECK (rating >= 1 AND rating <= 5),
                comment TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        conn.commit()
        cur.close()
        conn.close()
        print("✅ Database initialized with all tables")
    except Exception as e:
        print(f"⚠️ Database init warning: {e}")

# ============================================
# SEED TRACKING DATA
# ============================================
def seed_tracking_data():
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute("SELECT COUNT(*) FROM order_tracking")
        count = cur.fetchone()[0]
        if count > 0:
            cur.close()
            conn.close()
            return
        
        sample_orders = [
            {"order_id": "ORD-10001", "status": "Delivered", "carrier": "Aramex", "origin": "Casablanca", "dest": "Rabat"},
            {"order_id": "ORD-10002", "status": "Out for delivery", "carrier": "Chronopost", "origin": "Marrakech", "dest": "Agadir"},
            {"order_id": "ORD-10003", "status": "In transit", "carrier": "Poste Maroc", "origin": "Fes", "dest": "Tangier"},
            {"order_id": "ORD-10004", "status": "Processing at warehouse", "carrier": "DHL Express", "origin": "Casablanca", "dest": "Oujda"},
            {"order_id": "ORD-10005", "status": "Shipped", "carrier": "Aramex", "origin": "Kenitra", "dest": "Marrakech"},
            {"order_id": "ORD-10006", "status": "Arrived at sorting center", "carrier": "Chronopost", "origin": "Tangier", "dest": "Fes"},
            {"order_id": "ORD-10007", "status": "Order placed", "carrier": "Poste Maroc", "origin": "Rabat", "dest": "Casablanca"},
            {"order_id": "ORD-10008", "status": "Delivered", "carrier": "DHL Express", "origin": "Agadir", "dest": "Marrakech"},
            {"order_id": "ORD-10009", "status": "In transit", "carrier": "Aramex", "origin": "Oujda", "dest": "Tetouan"},
            {"order_id": "ORD-10010", "status": "Out for delivery", "carrier": "Chronopost", "origin": "Safi", "dest": "Casablanca"},
        ]
        
        for o in sample_orders:
            est = (datetime.now() + timedelta(days=random.randint(1, 5))).strftime("%Y-%m-%d")
            history = [
                {"status": "Order placed", "date": (datetime.now() - timedelta(days=random.randint(3, 7))).strftime("%Y-%m-%d %H:%M"), "location": o["origin"]},
                {"status": "Processing at warehouse", "date": (datetime.now() - timedelta(days=random.randint(1, 3))).strftime("%Y-%m-%d %H:%M"), "location": o["origin"]},
            ]
            if o["status"] != "Order placed":
                history.append({"status": "Shipped", "date": (datetime.now() - timedelta(hours=random.randint(12, 48))).strftime("%Y-%m-%d %H:%M"), "location": o["origin"]})
            if o["status"] in ["In transit", "Arrived at sorting center", "Out for delivery", "Delivered"]:
                history.append({"status": "In transit", "date": (datetime.now() - timedelta(hours=random.randint(4, 24))).strftime("%Y-%m-%d %H:%M"), "location": f"Between {o['origin']} and {o['dest']}"})
            if o["status"] in ["Arrived at sorting center", "Out for delivery", "Delivered"]:
                history.append({"status": "Arrived at sorting center", "date": (datetime.now() - timedelta(hours=random.randint(1, 4))).strftime("%Y-%m-%d %H:%M"), "location": o["dest"]})
            if o["status"] in ["Out for delivery", "Delivered"]:
                history.append({"status": "Out for delivery", "date": (datetime.now() - timedelta(minutes=random.randint(15, 90))).strftime("%Y-%m-%d %H:%M"), "location": o["dest"]})
            if o["status"] == "Delivered":
                history.append({"status": "Delivered", "date": datetime.now().strftime("%Y-%m-%d %H:%M"), "location": o["dest"]})
            
            cur.execute("""
                INSERT INTO order_tracking (order_id, customer_name, status, carrier, origin_city, destination_city, estimated_delivery, tracking_history)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                ON CONFLICT (order_id) DO NOTHING
            """, (o["order_id"], f"Customer_{o['order_id']}", o["status"], o["carrier"], o["origin"], o["dest"], est, json.dumps(history)))
        
        conn.commit()
        cur.close()
        conn.close()
        print("✅ Tracking data seeded (10 sample orders)")
    except Exception as e:
        print(f"⚠️ Seed warning: {e}")


# ============================================
# HELPER: UPDATE TRACKING
# ============================================
def advance_tracking():
    """Simulate tracking progression (called per request for realism)"""
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute("SELECT order_id, status, tracking_history FROM order_tracking WHERE status != 'Delivered' ORDER BY RANDOM() LIMIT 1")
        row = cur.fetchone()
        if not row:
            cur.close()
            conn.close()
            return
        order_id, current_status, history = row
        status_idx = TRACKING_STATUSES.index(current_status)
        if status_idx < len(TRACKING_STATUSES) - 1:
            new_status = TRACKING_STATUSES[status_idx + 1]
            if not history:
                history = []
            history.append({"status": new_status, "date": datetime.now().strftime("%Y-%m-%d %H:%M"), "location": random.choice(MOROCCAN_CITIES)})
            cur.execute("""
                UPDATE order_tracking SET status = %s, tracking_history = %s, updated_at = NOW()
                WHERE order_id = %s
            """, (new_status, json.dumps(history), order_id))
            conn.commit()
        cur.close()
        conn.close()
    except Exception:
        pass


# ============================================
# HYBRID RESPONSE GENERATOR
# ============================================
class HybridResponseGenerator:
    def __init__(self, use_ai=True):
        self.use_ai = use_ai
        self.conversation_history = {}
        
        # Template responses (fast, reliable)
        self.templates = {
            "check_order": [
                "I can help track your order. Could you please provide your order number?",
                "Let me check your order status. What's your order number?",
                "To track your order, I need your order number starting with #"
            ],
            "return_item": [
                "I understand you want to return an item. Please share your order number and reason.",
                "Returns are free within 14 days. What's your order number?",
                "Let me help with your return. Can you provide the order number?"
            ],
            "complaint": [
                "I'm really sorry to hear that. Could you share more details so I can help?",
                "I apologize for the inconvenience. Let me escalate this to our team.",
                "I understand your frustration. Can you tell me what happened?"
            ],
            "check_promo": [
                "We have a 20% discount on first orders with code: WELCOME20",
                "Current promotion: Free shipping on orders over 300dh!",
                "Let me check our latest offers... We have a special Ramadan discount!"
            ],
            "book_appointment": [
                "I can help schedule an appointment. What day works best for you?",
                "Would you prefer a morning or afternoon appointment?",
                "Let me check available slots. When would you like to come?"
            ],
            "technical_support": [
                "I'll help troubleshoot. Can you describe the issue step by step?",
                "First, try clearing your app cache. Did that work?",
                "What device are you using? Phone or computer?"
            ],
            "payment_issue": [
                "I understand payment issues are frustrating. Let me check your transaction.",
                "Please verify your card details. Is the billing address correct?",
                "Try using a different payment method or contact your bank."
            ],
            "feedback": [
                "Thank you for your feedback! We really appreciate it 😊",
                "Thanks for sharing! We'll use this to improve our service.",
                "I'm glad to hear that! Is there anything else I can help with?"
            ],
            "product_info": [
                "Let me get you the product information. What specific feature are you interested in?",
                "I can help with product details. Which product are you asking about?",
                "Check our website for full specifications and prices."
            ],
            "shipping_info": [
                "Shipping takes 2-3 business days within Morocco.",
                "Free shipping on orders over 300dh. Express delivery available.",
                "Your package will arrive within 48 hours after shipping confirmation."
            ],
            "account_management": [
                "I can help with your account. What would you like to change?",
                "To reset your password, click 'Forgot Password' on the login page.",
                "You can update your profile in the 'My Account' section."
            ],
            "cancellation": [
                "I can help cancel your order. Please provide your order number.",
                "Orders can be cancelled within 1 hour of placement.",
                "Let me check if your order is still eligible for cancellation."
            ],
            "other": [
                "How can I help you today? Please tell me more.",
                "I'm here to assist. Could you please rephrase your question?",
                "Let me connect you with a human agent for this request."
            ]
        }
    
    def generate_template_response(self, intent):
        """Return random template response"""
        import random
        responses = self.templates.get(intent, self.templates["other"])
        return random.choice(responses)
    
    def generate_ai_response(self, user_message, intent, confidence):
        """Generate response using AI model"""
        if not self.use_ai:
            return self.generate_template_response(intent)
        
        try:
            # Create context-aware prompt
            prompt = f"""Customer support conversation:
User intent: {intent}
Confidence: {confidence:.0%}
Customer message: {user_message}
Support agent response:"""
            
            result = response_generator(
                prompt, 
                max_length=100, 
                temperature=0.7,
                do_sample=True,
                pad_token_id=50256
            )
            
            ai_response = result[0]['generated_text']
            # Extract only the response part
            ai_response = ai_response.replace(prompt, "").strip()
            
            # Fallback to template if AI response is empty
            if len(ai_response) < 10:
                return self.generate_template_response(intent)
            
            return ai_response
            
        except Exception as e:
            print(f"AI generation failed: {e}")
            return self.generate_template_response(intent)
    
    def get_response(self, user_message, intent, confidence, has_kb_match=False):
        """Hybrid response selection"""
        
        # High confidence + KB match = Use KB answer
        if has_kb_match and confidence > 0.8:
            return None  # Will use KB answer
        
        # Medium confidence = Use template (reliable)
        elif confidence > 0.6:
            return self.generate_template_response(intent)
        
        # Low confidence or no KB = Try AI generation
        elif self.use_ai and confidence < 0.6:
            return self.generate_ai_response(user_message, intent, confidence)
        
        # Fallback
        else:
            return self.generate_template_response(intent)

# Initialize hybrid generator
hybrid_gen = HybridResponseGenerator(use_ai=USE_AI_GENERATION)

# ============================================
# REQUEST/RESPONSE MODELS
# ============================================
class ChatRequest(BaseModel):
    message: str
    user_id: Optional[str] = None

class IngestRequest(BaseModel):
    question: str
    answer: str
    intent: str

class ChatResponse(BaseModel):
    response: str
    intent: str
    confidence: float
    response_type: str  # "database", "template", or "ai_generated"
    source: Optional[str] = None
    similarity: Optional[float] = None

class TrackRequest(BaseModel):
    order_id: str

class HandoffRequest(BaseModel):
    message: str
    user_contact: Optional[str] = None
    notes: Optional[str] = None
    intent: Optional[str] = None
    confidence: Optional[float] = None

class FeedbackRequest(BaseModel):
    session_id: Optional[str] = None
    message_hash: Optional[str] = None
    intent: Optional[str] = None
    rating: int
    comment: Optional[str] = None

class HandoffResolveRequest(BaseModel):
    handoff_id: int

# ============================================
# HELPER FUNCTIONS
# ============================================
def predict_intent(text: str):
    """Predict intent using trained model"""
    inputs = intent_tokenizer(text, return_tensors="pt", truncation=True, max_length=128)
    inputs = {k: v.to(device) for k, v in inputs.items()}
    
    with torch.no_grad():
        outputs = intent_model(**inputs)
        probs = torch.softmax(outputs.logits, dim=-1)
        confidence, pred_id = torch.max(probs, dim=-1)
        
    intent = id2label[str(pred_id.item())]
    return intent, confidence.item()

def search_knowledge_base(query: str, intent: str):
    """Search for relevant answer in knowledge base"""
    try:
        query_embedding = embedder.encode([query]).tolist()[0]
        
        conn = get_db_connection()
        cur = conn.cursor()
        
        search_query = """
            SELECT question, answer, intent,
                   1 - (embedding <=> %s::vector) as similarity
            FROM knowledge_base
            WHERE intent = %s
            ORDER BY embedding <=> %s::vector
            LIMIT 1
        """
        
        cur.execute(search_query, (query_embedding, intent, query_embedding))
        result = cur.fetchone()
        
        cur.close()
        conn.close()
        
        return result
        
    except Exception as e:
        print(f"Search error: {e}")
        return None

# ============================================
# API ENDPOINTS
# ============================================

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "models_loaded": True,
        "hybrid_mode": USE_AI_GENERATION,
        "embedding_dim": embedder.get_embedding_dimension()
    }

@app.post("/ingest")
def ingest_knowledge(data: IngestRequest):
    """Add new knowledge to database"""
    try:
        embedding = embedder.encode([data.question]).tolist()[0]
        
        conn = get_db_connection()
        cur = conn.cursor()
        
        cur.execute("""
            INSERT INTO knowledge_base (question, answer, intent, embedding)
            VALUES (%s, %s, %s, %s)
            ON CONFLICT (question) DO UPDATE 
            SET answer = EXCLUDED.answer, intent = EXCLUDED.intent, embedding = EXCLUDED.embedding
        """, (data.question, data.answer, data.intent, embedding))
        
        conn.commit()
        cur.close()
        conn.close()
        
        return {"status": "success", "message": f"Added: {data.question[:50]}"}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Main chat endpoint with hybrid responses"""
    try:
        # Step 1: Predict intent
        intent, confidence = predict_intent(request.message)
        print(f"\n📝 User: {request.message[:50]}...")
        print(f"🎯 Intent: {intent} ({confidence:.2%})")
        
        # Step 2: Auto-resolve tracking if order intent
        if intent == "check_order":
            match = re.search(r'(ORD[-]?\d+|#\d+)', request.message)
            if match:
                oid = match.group(1).lstrip('#')
                try:
                    conn = get_db_connection()
                    cur = conn.cursor(cursor_factory=RealDictCursor)
                    cur.execute("SELECT * FROM order_tracking WHERE order_id = %s", (oid,))
                    track = cur.fetchone()
                    cur.close()
                    conn.close()
                    if track:
                        history = track["tracking_history"]
                        last = history[-1] if history else {}
                        response = (
                            f"📦 Order {track['order_id']}\n"
                            f"Status: {track['status']}\n"
                            f"Carrier: {track['carrier']}\n"
                            f"From: {track['origin_city']} → {track['destination_city']}\n"
                            f"Estimated: {track['estimated_delivery']}\n"
                            f"Latest: {last.get('status', 'N/A')} at {last.get('location', 'N/A')}"
                        )
                        return ChatResponse(
                            response=response,
                            intent=intent,
                            confidence=confidence,
                            response_type="database",
                            source=f"tracking:{track['order_id']}",
                            similarity=1.0
                        )
                except Exception:
                    pass
        
        # Step 3: Search knowledge base
        result = search_knowledge_base(request.message, intent)
        
        # Step 4: Generate response using hybrid approach
        if result and confidence > 0.8:
            response = result[1]
            response_type = "database"
            source = result[0]
            similarity = result[3]
            print(f"📚 Using database answer (sim: {similarity:.2f})")
        else:
            has_kb = result is not None
            response = hybrid_gen.get_response(request.message, intent, confidence, has_kb)
            response_type = "ai_generated" if (USE_AI_GENERATION and confidence < 0.6) else "template"
            source = None
            similarity = None
            print(f"🤖 Using {response_type} response")
        
        return ChatResponse(
            response=response,
            intent=intent,
            confidence=confidence,
            response_type=response_type,
            source=source,
            similarity=similarity
        )
        
    except Exception as e:
        print(f"❌ Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/batch-ingest")
def batch_ingest():
    """Add sample data"""
    sample_data = [
        ("How to track my order?", "Use your tracking number on our website. Orders take 2-3 days.", "check_order"),
        ("I want to return my item", "Returns accepted within 14 days. Contact support for label.", "return_item"),
        ("Any discounts?", "20% off first order with code: WELCOME20", "check_promo"),
        ("Service is bad", "I apologize. Please share your order number so we can help.", "complaint"),
        ("Thanks for your help", "You're welcome! Happy to help 😊", "feedback"),
    ]
    
    for question, answer, intent in sample_data:
        try:
            embedding = embedder.encode([question]).tolist()[0]
            conn = get_db_connection()
            cur = conn.cursor()
            cur.execute("""
                INSERT INTO knowledge_base (question, answer, intent, embedding)
                VALUES (%s, %s, %s, %s)
            """, (question, answer, intent, embedding))
            conn.commit()
            cur.close()
            conn.close()
        except Exception as e:
            print(f"Error: {e}")
    
    return {"status": "success", "message": f"Added {len(sample_data)} items"}

# ============================================
# TRACKING ENDPOINT
# ============================================
@app.get("/track-order/{order_id}")
def track_order(order_id: str):
    """Real-time order tracking"""
    advance_tracking()
    try:
        conn = get_db_connection()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute("SELECT * FROM order_tracking WHERE order_id = %s", (order_id,))
        result = cur.fetchone()
        cur.close()
        conn.close()
        if not result:
            raise HTTPException(status_code=404, detail=f"Order {order_id} not found")
        return dict(result)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ============================================
# HANDOFF ENDPOINT
# ============================================
@app.post("/handoff")
def create_handoff(data: HandoffRequest):
    """Request human agent handoff"""
    intent = data.intent
    confidence = data.confidence
    if not intent or confidence is None:
        intent, confidence = predict_intent(data.message)
    
    session_id = str(uuid.uuid4())
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute("""
            INSERT INTO handoff_queue (session_id, user_message, intent, confidence, user_contact, notes)
            VALUES (%s, %s, %s, %s, %s, %s)
        """, (session_id, data.message, intent, confidence, data.user_contact, data.notes))
        conn.commit()
        cur.close()
        conn.close()
        return {
            "status": "handoff_created",
            "session_id": session_id,
            "message": "A human agent will contact you shortly. Your session ID is: " + session_id[:8] + "..."
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ============================================
# FEEDBACK ENDPOINT
# ============================================
@app.post("/feedback")
def submit_feedback(data: FeedbackRequest):
    """Submit feedback / rating for a bot response"""
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute("""
            INSERT INTO feedback (session_id, message_hash, intent, rating, comment)
            VALUES (%s, %s, %s, %s, %s)
        """, (data.session_id, data.message_hash, data.intent, data.rating, data.comment))
        conn.commit()
        cur.close()
        conn.close()
        return {"status": "success", "message": "Feedback recorded. Thank you!"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ============================================
# ANALYTICS ENDPOINT
# ============================================
@app.get("/analytics")
def get_analytics():
    """Return dashboard analytics data"""
    try:
        conn = get_db_connection()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        # Intent distribution
        cur.execute("""
            SELECT intent, COUNT(*) as count
            FROM feedback
            GROUP BY intent
            ORDER BY count DESC
        """)
        intent_dist = cur.fetchall()
        
        # Average rating per intent
        cur.execute("""
            SELECT intent, ROUND(AVG(rating)::numeric, 2) as avg_rating, COUNT(*) as count
            FROM feedback
            GROUP BY intent
            ORDER BY avg_rating DESC
        """)
        rating_by_intent = cur.fetchall()
        
        # Overall stats
        cur.execute("SELECT COUNT(*) as total_feedback, ROUND(AVG(rating)::numeric, 2) as overall_rating FROM feedback")
        overall = cur.fetchone()
        
        # Ratings distribution
        cur.execute("""
            SELECT rating, COUNT(*) as count
            FROM feedback
            GROUP BY rating
            ORDER BY rating
        """)
        rating_dist = cur.fetchall()
        
        # Handoff stats
        cur.execute("SELECT COUNT(*) FROM handoff_queue")
        total_handoffs = cur.fetchone()["count"]
        cur.execute("SELECT COUNT(*) FROM handoff_queue WHERE resolved = TRUE")
        resolved_handoffs = cur.fetchone()["count"]
        
        # Tracking stats
        cur.execute("SELECT status, COUNT(*) as count FROM order_tracking GROUP BY status")
        tracking_stats = cur.fetchall()
        
        cur.close()
        conn.close()
        
        return {
            "overall": dict(overall) if overall else {"total_feedback": 0, "overall_rating": 0},
            "intent_distribution": [dict(r) for r in intent_dist],
            "rating_by_intent": [dict(r) for r in rating_by_intent],
            "rating_distribution": [dict(r) for r in rating_dist],
            "handoffs": {"total": total_handoffs, "resolved": resolved_handoffs, "pending": total_handoffs - resolved_handoffs},
            "tracking": [dict(r) for r in tracking_stats]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ============================================
# ADMIN: LIST PENDING HANDOFFS
# ============================================
@app.get("/admin/handoffs")
def list_handoffs(resolved: Optional[bool] = None):
    """List handoff requests (filter by resolved status)"""
    try:
        conn = get_db_connection()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        if resolved is not None:
            cur.execute("SELECT * FROM handoff_queue WHERE resolved = %s ORDER BY created_at DESC", (resolved,))
        else:
            cur.execute("SELECT * FROM handoff_queue ORDER BY created_at DESC")
        results = cur.fetchall()
        cur.close()
        conn.close()
        return [dict(r) for r in results]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/admin/handoffs/resolve")
def resolve_handoff(data: HandoffResolveRequest):
    """Mark a handoff as resolved"""
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute("UPDATE handoff_queue SET resolved = TRUE WHERE id = %s", (data.handoff_id,))
        conn.commit()
        cur.close()
        conn.close()
        return {"status": "success", "message": f"Handoff #{data.handoff_id} marked resolved"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ============================================
# ANALYTICS DASHBOARD
# ============================================
DASHBOARD_HTML = """
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Darija Bot - Analytics Dashboard</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/chartjs-plugin-datalabels@2"></script>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; font-family: 'Segoe UI', Tahoma, sans-serif; }
        body { background: #0f172a; color: #e2e8f0; padding: 20px; }
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; padding: 20px; background: #1e293b; border-radius: 12px; }
        .header h1 { font-size: 24px; }
        .header span { color: #94a3b8; font-size: 14px; }
        .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 30px; }
        .stat-card { background: #1e293b; padding: 20px; border-radius: 12px; text-align: center; }
        .stat-card h3 { color: #94a3b8; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; }
        .stat-card .value { font-size: 36px; font-weight: 700; margin: 8px 0; }
        .stat-card .sub { color: #94a3b8; font-size: 12px; }
        .charts-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); gap: 20px; margin-bottom: 30px; }
        .chart-card { background: #1e293b; padding: 20px; border-radius: 12px; }
        .chart-card h3 { margin-bottom: 15px; color: #94a3b8; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; }
        .chart-card canvas { max-height: 300px; }
        .blue { color: #60a5fa; } .green { color: #34d399; } .yellow { color: #fbbf24; } .red { color: #f87171; } .purple { color: #a78bfa; }
        @media (max-width: 768px) { .charts-grid { grid-template-columns: 1fr; } }
    </style>
</head>
<body>
    <div class="header">
        <h1>🔥 Darija Bot Analytics</h1>
        <span id="last-update">Loading...</span>
    </div>

    <div class="stats-grid" id="stats-grid">
        <div class="stat-card"><h3>Total Feedback</h3><div class="value blue" id="total-feedback">--</div></div>
        <div class="stat-card"><h3>Overall Rating</h3><div class="value green" id="overall-rating">--</div></div>
        <div class="stat-card"><h3>Pending Handoffs</h3><div class="value yellow" id="pending-handoffs">--</div></div>
        <div class="stat-card"><h3>Resolved Handoffs</h3><div class="value green" id="resolved-handoffs">--</div></div>
        <div class="stat-card"><h3>Total Orders Tracked</h3><div class="value purple" id="total-orders">--</div></div>
    </div>

    <div class="charts-grid" id="charts-grid"></div>

    <script>
        const COLORS = ['#60a5fa','#34d399','#fbbf24','#f87171','#a78bfa','#f472b6','#2dd4bf','#fb923c','#818cf8','#e879f9','#4ade80','#facc15','#38bdf8'];

        async function loadAnalytics() {
            try {
                document.getElementById('last-update').textContent = new Date().toLocaleString();
                const res = await fetch('/analytics');
                const data = await res.json();

                document.getElementById('total-feedback').textContent = data.overall.total_feedback;
                document.getElementById('overall-rating').textContent = data.overall.overall_rating + ' / 5';
                document.getElementById('pending-handoffs').textContent = data.handoffs.pending;
                document.getElementById('resolved-handoffs').textContent = data.handoffs.resolved;
                document.getElementById('total-orders').textContent = data.tracking.reduce((a, b) => a + b.count, 0);

                const grid = document.getElementById('charts-grid');
                grid.innerHTML = '';

                // Rating distribution
                if (data.rating_distribution.length) {
                    const div = document.createElement('div'); div.className = 'chart-card';
                    div.innerHTML = '<h3>Ratings Distribution</h3><canvas id="chart-ratings"></canvas>';
                    grid.appendChild(div);
                    new Chart(document.getElementById('chart-ratings'), {
                        type: 'bar',
                        data: {
                            labels: data.rating_distribution.map(r => r.rating + ' Star' + (r.rating > 1 ? 's' : '')),
                            datasets: [{
                                label: 'Count',
                                data: data.rating_distribution.map(r => r.count),
                                backgroundColor: COLORS.slice(0, data.rating_distribution.length)
                            }]
                        },
                        options: { responsive: true, plugins: { legend: { display: false } },
                            scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } }
                    });
                }

                // Intent distribution
                if (data.intent_distribution.length) {
                    const div = document.createElement('div'); div.className = 'chart-card';
                    div.innerHTML = '<h3>Intent Distribution (from feedback)</h3><canvas id="chart-intents"></canvas>';
                    grid.appendChild(div);
                    new Chart(document.getElementById('chart-intents'), {
                        type: 'doughnut',
                        data: {
                            labels: data.intent_distribution.map(r => r.intent),
                            datasets: [{
                                data: data.intent_distribution.map(r => r.count),
                                backgroundColor: COLORS
                            }]
                        },
                        options: { responsive: true, plugins: { legend: { position: 'right', labels: { color: '#e2e8f0' } } } }
                    });
                }

                // Rating by intent
                if (data.rating_by_intent.length) {
                    const div = document.createElement('div'); div.className = 'chart-card';
                    div.innerHTML = '<h3>Avg Rating by Intent</h3><canvas id="chart-ratings-intent"></canvas>';
                    grid.appendChild(div);
                    new Chart(document.getElementById('chart-ratings-intent'), {
                        type: 'bar',
                        data: {
                            labels: data.rating_by_intent.map(r => r.intent),
                            datasets: [{
                                label: 'Avg Rating',
                                data: data.rating_by_intent.map(r => r.avg_rating),
                                backgroundColor: COLORS.slice(0, data.rating_by_intent.length)
                            }]
                        },
                        options: { responsive: true, plugins: { legend: { display: false } },
                            scales: { y: { min: 1, max: 5, ticks: { stepSize: 1 } } } }
                    });
                }

                // Tracking status
                if (data.tracking.length) {
                    const div = document.createElement('div'); div.className = 'chart-card';
                    div.innerHTML = '<h3>Order Tracking Status</h3><canvas id="chart-tracking"></canvas>';
                    grid.appendChild(div);
                    new Chart(document.getElementById('chart-tracking'), {
                        type: 'pie',
                        data: {
                            labels: data.tracking.map(r => r.status),
                            datasets: [{
                                data: data.tracking.map(r => r.count),
                                backgroundColor: COLORS.slice(0, data.tracking.length)
                            }]
                        },
                        options: { responsive: true, plugins: { legend: { position: 'right', labels: { color: '#e2e8f0' } } } }
                    });
                }

            } catch (e) {
                document.getElementById('stats-grid').innerHTML = '<div class="stat-card"><h3>Error</h3><div class="value red">Failed to load analytics</div></div>';
            }
        }

        loadAnalytics();
        setInterval(loadAnalytics, 15000);
    </script>
</body>
</html>
"""

@app.get("/dashboard", response_class=HTMLResponse)
def analytics_dashboard():
    return DASHBOARD_HTML


# ============================================
# STARTUP
# ============================================
@app.on_event("startup")
def startup_event():
    print("=" * 50)
    print("🚀 STARTING HYBRID RAG API SERVER")
    print("=" * 50)
    init_database()
    seed_tracking_data()
    print(f"✅ Hybrid mode: {'ON (AI generation enabled)' if USE_AI_GENERATION else 'OFF'}")
    print(f"✅ Ready at http://localhost:8000")
    print(f"📊 Dashboard at http://localhost:8000/dashboard")
    print("=" * 50)

# ============================================
# MAIN
# ============================================
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=False)