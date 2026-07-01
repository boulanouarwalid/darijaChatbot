import requests
import json

API_URL = "http://localhost:8000"

def test_chat():
    print("\n" + "=" * 50)
    print("🧪 TESTING CHAT ENDPOINT")
    print("=" * 50)
    test_messages = [
        "fin wasal talabiya ORD-10003?",
        "baghi nreturni produit",
        "ashmn kayn chi promotion?",
        "What is your return policy?",
        "I want to speak to a human",
    ]
    for msg in test_messages:
        r = requests.post(f"{API_URL}/chat", json={"message": msg})
        result = r.json()
        print(f"\n👤 User: {msg}")
        print(f"🤖 Bot [{result['response_type']}]: {result['response'][:100]}")

def test_tracking():
    print("\n" + "=" * 50)
    print("📦 TESTING ORDER TRACKING")
    print("=" * 50)
    for oid in ["ORD-10001", "ORD-10003", "ORD-99999"]:
        r = requests.get(f"{API_URL}/track-order/{oid}")
        print(f"\n📦 Order {oid}: {r.status_code}")
        if r.status_code == 200:
            data = r.json()
            print(f"   Status: {data['status']}")
            print(f"   Carrier: {data['carrier']}")
            print(f"   Route: {data['origin_city']} -> {data['destination_city']}")
            print(f"   History entries: {len(data['tracking_history'])}")

def test_handoff():
    print("\n" + "=" * 50)
    print("🆘 TESTING HANDOFF")
    print("=" * 50)
    payload = {
        "message": "I have a serious problem with my order and need to talk to someone",
        "user_contact": "user@example.com",
        "notes": "Urgent - payment charged twice"
    }
    r = requests.post(f"{API_URL}/handoff", json=payload)
    print(f"Response: {r.json()}")

def test_feedback():
    print("\n" + "=" * 50)
    print("⭐ TESTING FEEDBACK")
    print("=" * 50)
    ratings = [5, 3, 1, 4, 2]
    for i, rating in enumerate(ratings):
        payload = {
            "session_id": f"test-session-{i}",
            "intent": "check_order",
            "rating": rating,
            "comment": f"Test rating {rating}"
        }
        r = requests.post(f"{API_URL}/feedback", json=payload)
        print(f"Rating {rating}: {r.json()['status']}")

def test_analytics():
    print("\n" + "=" * 50)
    print("📊 TESTING ANALYTICS")
    print("=" * 50)
    r = requests.get(f"{API_URL}/analytics")
    data = r.json()
    print(f"Total feedback: {data['overall']['total_feedback']}")
    print(f"Overall rating: {data['overall']['overall_rating']}")
    print(f"Pending handoffs: {data['handoffs']['pending']}")
    print(f"Tracking entries: {sum(t['count'] for t in data['tracking'])}")

def test_admin():
    print("\n" + "=" * 50)
    print("👑 TESTING ADMIN")
    print("=" * 50)
    r = requests.get(f"{API_URL}/admin/handoffs", params={"resolved": False})
    handoffs = r.json()
    print(f"Pending handoffs: {len(handoffs)}")
    if handoffs:
        hid = handoffs[0]["id"]
        r2 = requests.post(f"{API_URL}/admin/handoffs/resolve", json={"handoff_id": hid})
        print(f"Resolve #{hid}: {r2.json()['status']}")

def test_dashboard():
    print("\n" + "=" * 50)
    print("🖥️  TESTING DASHBOARD")
    print("=" * 50)
    r = requests.get(f"{API_URL}/dashboard")
    print(f"Dashboard HTML: {len(r.text)} bytes ({r.status_code})")

if __name__ == "__main__":
    test_chat()
    test_tracking()
    test_handoff()
    test_feedback()
    test_analytics()
    test_admin()
    test_dashboard()
    print("\n" + "=" * 50)
    print("✅ ALL TESTS COMPLETE")
    print("=" * 50)
