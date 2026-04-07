import requests
import sys
import json
import os
from datetime import datetime
from typing import Dict, List, Any

class WeddingAPITester:
    def __init__(self, base_url=None):
        self.base_url = base_url or os.environ.get('BACKEND_URL', 'http://localhost:8001')
        self.api_url = f"{self.base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_result(self, test_name: str, passed: bool, details: str = ""):
        """Log test result"""
        self.tests_run += 1
        if passed:
            self.tests_passed += 1
            print(f"✅ {test_name} - PASSED")
        else:
            print(f"❌ {test_name} - FAILED: {details}")
        
        self.test_results.append({
            "test": test_name,
            "passed": passed,
            "details": details,
            "timestamp": datetime.now().isoformat()
        })

    def test_api_root(self):
        """Test API root endpoint"""
        try:
            response = requests.get(f"{self.api_url}/")
            if response.status_code == 200:
                data = response.json()
                if "message" in data and "Wedding Website API" in data["message"]:
                    self.log_result("API Root Endpoint", True)
                    return True
                else:
                    self.log_result("API Root Endpoint", False, f"Unexpected response: {data}")
                    return False
            else:
                self.log_result("API Root Endpoint", False, f"Status code: {response.status_code}")
                return False
        except Exception as e:
            self.log_result("API Root Endpoint", False, str(e))
            return False

    def test_rsvp_validation_empty_data(self):
        """Test RSVP validation with empty data"""
        try:
            response = requests.post(f"{self.api_url}/rsvp", json={})
            # Should return validation error (422 Unprocessable Entity)
            if response.status_code == 422:
                self.log_result("RSVP Validation (Empty Data)", True)
                return True
            else:
                self.log_result("RSVP Validation (Empty Data)", False, f"Expected 422, got {response.status_code}")
                return False
        except Exception as e:
            self.log_result("RSVP Validation (Empty Data)", False, str(e))
            return False

    def test_rsvp_validation_invalid_email(self):
        """Test RSVP validation with invalid email"""
        test_data = {
            "primary_guest": {
                "name": "Test User",
                "email": "invalid-email",  # Invalid email format
                "contact": "+1234567890",
                "status": "coming"
            },
            "additional_guests": []
        }
        
        try:
            response = requests.post(f"{self.api_url}/rsvp", json=test_data)
            # Should return validation error (422 Unprocessable Entity)
            if response.status_code == 422:
                self.log_result("RSVP Validation (Invalid Email)", True)
                return True
            else:
                self.log_result("RSVP Validation (Invalid Email)", False, f"Expected 422, got {response.status_code}")
                return False
        except Exception as e:
            self.log_result("RSVP Validation (Invalid Email)", False, str(e))
            return False

    def test_rsvp_submission_single_guest(self):
        """Test RSVP submission with single guest"""
        test_data = {
            "primary_guest": {
                "name": f"Test User {datetime.now().strftime('%H%M%S')}",
                "email": f"test{datetime.now().strftime('%H%M%S')}@example.com",
                "contact": "+1234567890",
                "status": "coming"
            },
            "additional_guests": []
        }
        
        try:
            response = requests.post(f"{self.api_url}/rsvp", json=test_data)
            if response.status_code == 200:
                data = response.json()
                # Verify response structure
                if (data.get("id") and 
                    data.get("primary_guest") and 
                    "timestamp" in data and
                    isinstance(data.get("additional_guests"), list)):
                    self.log_result("RSVP Submission (Single Guest)", True)
                    return True, data["id"]
                else:
                    self.log_result("RSVP Submission (Single Guest)", False, "Invalid response structure")
                    return False, None
            else:
                self.log_result("RSVP Submission (Single Guest)", False, f"Status code: {response.status_code}, Response: {response.text}")
                return False, None
        except Exception as e:
            self.log_result("RSVP Submission (Single Guest)", False, str(e))
            return False, None

    def test_rsvp_submission_multiple_guests(self):
        """Test RSVP submission with multiple guests"""
        timestamp = datetime.now().strftime('%H%M%S')
        test_data = {
            "primary_guest": {
                "name": f"Primary Guest {timestamp}",
                "email": f"primary{timestamp}@example.com",
                "contact": "+1234567890",
                "status": "coming"
            },
            "additional_guests": [
                {
                    "name": f"Guest 1 {timestamp}",
                    "email": f"guest1{timestamp}@example.com",
                    "contact": "+1234567891",
                    "status": "coming"
                },
                {
                    "name": f"Guest 2 {timestamp}",
                    "email": f"guest2{timestamp}@example.com",
                    "contact": "+1234567892",
                    "status": "not_coming"
                }
            ]
        }
        
        try:
            response = requests.post(f"{self.api_url}/rsvp", json=test_data)
            if response.status_code == 200:
                data = response.json()
                # Verify response structure and guest count
                if (data.get("id") and 
                    data.get("primary_guest") and 
                    len(data.get("additional_guests", [])) == 2):
                    self.log_result("RSVP Submission (Multiple Guests)", True)
                    return True, data["id"]
                else:
                    self.log_result("RSVP Submission (Multiple Guests)", False, "Invalid response structure or guest count")
                    return False, None
            else:
                self.log_result("RSVP Submission (Multiple Guests)", False, f"Status code: {response.status_code}")
                return False, None
        except Exception as e:
            self.log_result("RSVP Submission (Multiple Guests)", False, str(e))
            return False, None

    def test_get_rsvp_submissions(self):
        """Test retrieving RSVP submissions"""
        try:
            response = requests.get(f"{self.api_url}/rsvp")
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_result("Get RSVP Submissions", True, f"Retrieved {len(data)} submissions")
                    return True
                else:
                    self.log_result("Get RSVP Submissions", False, "Response is not a list")
                    return False
            else:
                self.log_result("Get RSVP Submissions", False, f"Status code: {response.status_code}")
                return False
        except Exception as e:
            self.log_result("Get RSVP Submissions", False, str(e))
            return False

    def test_cors_headers(self):
        """Test CORS headers are properly set"""
        try:
            response = requests.options(f"{self.api_url}/rsvp")
            headers = response.headers
            
            # Check for CORS headers
            cors_headers = ['Access-Control-Allow-Origin', 'Access-Control-Allow-Methods']
            missing_headers = []
            
            for header in cors_headers:
                if header not in headers:
                    missing_headers.append(header)
            
            if not missing_headers:
                self.log_result("CORS Headers", True)
                return True
            else:
                self.log_result("CORS Headers", False, f"Missing headers: {missing_headers}")
                return False
        except Exception as e:
            self.log_result("CORS Headers", False, str(e))
            return False

    def run_all_tests(self):
        """Run all backend API tests"""
        print("🧪 Starting Wedding Website Backend API Tests")
        print("=" * 50)
        
        # Test API root
        self.test_api_root()
        
        # Test validation
        self.test_rsvp_validation_empty_data()
        self.test_rsvp_validation_invalid_email()
        
        # Test RSVP submissions
        success_single, rsvp_id = self.test_rsvp_submission_single_guest()
        success_multiple, rsvp_id2 = self.test_rsvp_submission_multiple_guests()
        
        # Test retrieval (only if we have submissions)
        if success_single or success_multiple:
            self.test_get_rsvp_submissions()
        
        # Test CORS
        self.test_cors_headers()
        
        # Print summary
        print("\n" + "=" * 50)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All backend tests passed!")
            return True
        else:
            print(f"❌ {self.tests_run - self.tests_passed} tests failed")
            
            # Print failed tests
            failed_tests = [r for r in self.test_results if not r["passed"]]
            if failed_tests:
                print("\n❌ Failed Tests:")
                for test in failed_tests:
                    print(f"   - {test['test']}: {test['details']}")
            
            return False

def main():
    """Main test runner"""
    tester = WeddingAPITester()
    success = tester.run_all_tests()
    
    # Save test results to file
    with open('/app/test_reports/backend_test_results.json', 'w') as f:
        json.dump({
            "test_run_timestamp": datetime.now().isoformat(),
            "total_tests": tester.tests_run,
            "passed_tests": tester.tests_passed,
            "success_rate": f"{(tester.tests_passed/tester.tests_run*100):.1f}%" if tester.tests_run > 0 else "0%",
            "results": tester.test_results
        }, f, indent=2)
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())