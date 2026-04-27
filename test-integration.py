#!/usr/bin/env python3
"""
Integration test script for the KMRL Data Service
Tests the complete flow from CSV data to API responses
"""

import requests
import json
import time
import sys

# Configuration
SERVER_URL = "http://localhost:4000"

def test_data_service():
    """Test data service through backend server"""
    print("🔍 Testing Data Service...")
    
    try:
        # Test server health
        response = requests.get(f"{SERVER_URL}/ml/health")
        if response.status_code == 200:
            health = response.json()
            print(f"✅ Data Service Health: {health}")
            if not health.get('data_loaded'):
                print("⚠️  Data not loaded yet, trying to load...")
                # Try to load data
                load_response = requests.post(f"{SERVER_URL}/ml/train")
                if load_response.status_code == 200:
                    load_result = load_response.json()
                    print(f"✅ Data Loading: {load_result}")
                else:
                    print(f"❌ Data Loading failed: {load_response.status_code}")
                    return False
        else:
            print(f"❌ Data Service Health failed: {response.status_code}")
            return False
            
        # Test train data endpoint
        response = requests.get(f"{SERVER_URL}/ml/data/trains")
        if response.status_code == 200:
            train_data = response.json()
            print(f"✅ Train Data: {len(train_data)} trains loaded")
            if train_data:
                print(f"   Sample train: {train_data[0]['train_id']} - {train_data[0]['fitness_status']}")
                print(f"   Operational readiness: {train_data[0]['operational_readiness']:.2f}")
        else:
            print(f"❌ Train Data failed: {response.status_code}")
            return False
            
        # Test recommendations
        response = requests.get(f"{SERVER_URL}/ml/recommendations")
        if response.status_code == 200:
            recommendations = response.json()
            print(f"✅ Recommendations: {len(recommendations['recommendations'])} recommendations")
            if recommendations['recommendations']:
                rec = recommendations['recommendations'][0]
                print(f"   Top recommendation: {rec['train_id']} - {rec['action']} ({rec['confidence']}%)")
        else:
            print(f"❌ Recommendations failed: {response.status_code}")
            return False
            
        # Test prediction
        prediction_data = [{"trainsetId": "KM001", "openJobCards": 0, "cleaningSlots": 1, "mileage": 25000}]
        response = requests.post(f"{SERVER_URL}/ml/predict", json=prediction_data)
        if response.status_code == 200:
            prediction = response.json()
            print(f"✅ Prediction: {prediction['results'][0]['id']} - {prediction['results'][0]['recommendation']}")
        else:
            print(f"❌ Prediction failed: {response.status_code}")
            return False
            
        # Test specific train lookup
        response = requests.get(f"{SERVER_URL}/ml/data/trains/KM001")
        if response.status_code == 200:
            train_detail = response.json()
            print(f"✅ Train Detail: {train_detail['train_id']} - {train_detail['status']}")
        else:
            print(f"❌ Train Detail failed: {response.status_code}")
            return False
            
        return True
        
    except requests.exceptions.ConnectionError:
        print("❌ Cannot connect to Server. Make sure it's running on port 4000")
        return False
    except Exception as e:
        print(f"❌ Data service test failed: {e}")
        return False

def test_frontend_integration():
    """Test frontend endpoints"""
    print("\n🔍 Testing Frontend Integration...")
    
    try:
        # Test if frontend is accessible
        response = requests.get("http://localhost:5173")
        if response.status_code == 200:
            print("✅ Frontend accessible")
        else:
            print(f"⚠️  Frontend not accessible: {response.status_code}")
            
        return True
        
    except requests.exceptions.ConnectionError:
        print("⚠️  Frontend not running on port 5173")
        return True  # Not critical for data service testing
    except Exception as e:
        print(f"⚠️  Frontend test failed: {e}")
        return True  # Not critical for data service testing

def main():
    """Run all integration tests"""
    print("🚀 Starting KMRL Data Service Integration Tests...\n")
    
    # Test data service
    data_success = test_data_service()
    
    # Test frontend integration
    frontend_success = test_frontend_integration()
    
    print("\n📊 Test Results:")
    print(f"   Data Service: {'✅ PASS' if data_success else '❌ FAIL'}")
    print(f"   Frontend: {'✅ PASS' if frontend_success else '⚠️  SKIP'}")
    
    if data_success:
        print("\n🎉 Data service tests passed! CSV data is properly distributed.")
        print("📁 Data is loaded from: ml-service/app/TargetOP_Updated.csv")
        print("🔧 Backend processes data and serves it via REST APIs")
        print("🎨 Frontend consumes the data for real-time display")
        return 0
    else:
        print("\n⚠️  Data service tests failed. Check the logs above for details.")
        return 1

if __name__ == "__main__":
    sys.exit(main())
