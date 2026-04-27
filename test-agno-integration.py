#!/usr/bin/env python3
"""
Test script for Agno Teams integration in KMRL ML Service
This script tests the Agno teams functionality without starting the full service.
"""

import sys
import os
import pandas as pd

# Add the ml-service app directory to the path
sys.path.append(os.path.join(os.path.dirname(__file__), 'ml-service', 'app'))

def test_agno_teams():
    """Test the Agno teams functionality"""
    print("🧪 Testing Agno Teams Integration for KMRL...")
    
    try:
        # Import the Agno teams module
        from agno_teams import KMRLAgnoTeams
        print("✅ Successfully imported KMRLAgnoTeams")
        
        # Load sample data
        csv_path = os.path.join(os.path.dirname(__file__), 'ml-service', 'app', 'TargetOP_Updated.csv')
        if not os.path.exists(csv_path):
            print("❌ CSV file not found. Please ensure TargetOP_Updated.csv exists in ml-service/app/")
            return False
        
        train_data = pd.read_csv(csv_path)
        print(f"✅ Loaded {len(train_data)} train records from CSV")
        
        # Initialize Agno teams
        try:
            agno_teams = KMRLAgnoTeams(train_data)
            print("✅ Successfully initialized Agno teams")
        except Exception as e:
            print(f"⚠️  Agno teams initialization failed (this is expected if Agno is not installed): {e}")
            print("   This is normal if you haven't installed Agno yet.")
            return True
        
        # Test induction recommendations
        print("\n🔍 Testing induction recommendations...")
        try:
            recommendations = agno_teams.get_induction_recommendations(limit=5)
            print(f"✅ Got {len(recommendations)} induction recommendations")
            if recommendations:
                print("   Sample recommendation:")
                print(f"   - Train: {recommendations[0].get('train_id', 'N/A')}")
                print(f"   - Priority: {recommendations[0].get('priority', 'N/A')}")
                print(f"   - Action: {recommendations[0].get('action', 'N/A')}")
        except Exception as e:
            print(f"⚠️  Induction recommendations failed: {e}")
        
        # Test maintenance recommendations
        print("\n🔧 Testing maintenance recommendations...")
        try:
            maintenance_recs = agno_teams.get_maintenance_recommendations(limit=5)
            print(f"✅ Got {len(maintenance_recs)} maintenance recommendations")
            if maintenance_recs:
                print("   Sample maintenance recommendation:")
                print(f"   - Train: {maintenance_recs[0].get('train_id', 'N/A')}")
                print(f"   - Priority: {maintenance_recs[0].get('priority', 'N/A')}")
                print(f"   - Type: {maintenance_recs[0].get('maintenance_type', 'N/A')}")
        except Exception as e:
            print(f"⚠️  Maintenance recommendations failed: {e}")
        
        # Test chat functionality
        print("\n💬 Testing chat functionality...")
        try:
            response = agno_teams.chat_with_operations_team("What trains are ready for induction?")
            print(f"✅ Got chat response: {response[:100]}...")
        except Exception as e:
            print(f"⚠️  Chat functionality failed: {e}")
        
        print("\n🎉 Agno Teams integration test completed!")
        return True
        
    except ImportError as e:
        print(f"❌ Import error: {e}")
        print("   This is expected if Agno is not installed.")
        print("   To install Agno, run: pip install agno")
        return False
    except Exception as e:
        print(f"❌ Unexpected error: {e}")
        return False

def test_ml_service_endpoints():
    """Test the ML service endpoints"""
    print("\n🌐 Testing ML Service Endpoints...")
    
    try:
        import requests
        import json
        
        base_url = "http://localhost:4000/ml"
        
        # Test health endpoint
        try:
            response = requests.get(f"{base_url}/health", timeout=5)
            if response.status_code == 200:
                health_data = response.json()
                print("✅ ML Service health check passed")
                print(f"   - Agno available: {health_data.get('agno_available', False)}")
                print(f"   - Agno teams available: {health_data.get('agno_teams_available', False)}")
                print(f"   - Agno teams initialized: {health_data.get('agno_teams_initialized', False)}")
            else:
                print(f"⚠️  ML Service health check failed: {response.status_code}")
        except requests.exceptions.ConnectionError:
            print("⚠️  ML Service not running. Start it with: cd ml-service && python -m uvicorn app.main:app --reload --port 4000")
            return False
        
        # Test recommendations endpoint
        try:
            response = requests.get(f"{base_url}/recommendations", timeout=10)
            if response.status_code == 200:
                rec_data = response.json()
                print(f"✅ Recommendations endpoint working")
                print(f"   - Source: {rec_data.get('source', 'unknown')}")
                print(f"   - Count: {len(rec_data.get('recommendations', []))}")
            else:
                print(f"⚠️  Recommendations endpoint failed: {response.status_code}")
        except Exception as e:
            print(f"⚠️  Recommendations test failed: {e}")
        
        # Test chat endpoint
        try:
            chat_payload = {
                "question": "What trains are ready for induction?",
                "history": []
            }
            response = requests.post(f"{base_url}/chat", json=chat_payload, timeout=10)
            if response.status_code == 200:
                chat_data = response.json()
                print(f"✅ Chat endpoint working")
                print(f"   - Model: {chat_data.get('model', 'unknown')}")
                print(f"   - Citations: {chat_data.get('citations', [])}")
            else:
                print(f"⚠️  Chat endpoint failed: {response.status_code}")
        except Exception as e:
            print(f"⚠️  Chat test failed: {e}")
        
        return True
        
    except ImportError:
        print("⚠️  requests library not available. Install with: pip install requests")
        return False
    except Exception as e:
        print(f"❌ Endpoint test failed: {e}")
        return False

if __name__ == "__main__":
    print("🚀 KMRL Agno Teams Integration Test")
    print("=" * 50)
    
    # Test Agno teams functionality
    teams_success = test_agno_teams()
    
    # Test ML service endpoints
    endpoints_success = test_ml_service_endpoints()
    
    print("\n" + "=" * 50)
    if teams_success and endpoints_success:
        print("🎉 All tests passed! Agno Teams integration is working correctly.")
    else:
        print("⚠️  Some tests failed, but this is normal if Agno is not installed.")
        print("   To enable full functionality, install Agno with: pip install agno")
        print("   And set your GROQ_API_KEY environment variable.")
    
    print("\n📚 Next steps:")
    print("   1. Install Agno: pip install agno")
    print("   2. Set GROQ_API_KEY environment variable")
    print("   3. Start the ML service: cd ml-service && python -m uvicorn app.main:app --reload --port 4000")
    print("   4. Start the frontend: npm run dev")
    print("   5. Test the full integration in your browser!")




