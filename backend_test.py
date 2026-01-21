import requests
import sys
import json
from datetime import datetime

class StudentAICompanionTester:
    def __init__(self, base_url="https://bharatcampusai.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, timeout=30):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=timeout)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=timeout)

            print(f"   Status: {response.status_code}")
            
            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - {name}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                    return True, response_data
                except:
                    return True, response.text
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}...")
                self.failed_tests.append({
                    'test': name,
                    'expected': expected_status,
                    'actual': response.status_code,
                    'response': response.text[:200]
                })
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append({
                'test': name,
                'error': str(e)
            })
            return False, {}

    def test_health_check(self):
        """Test health endpoint"""
        return self.run_test("Health Check", "GET", "api/health", 200)

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root Endpoint", "GET", "api/", 200)

    def test_study_plan_generation(self):
        """Test study plan generation"""
        test_data = {
            "subjects": [
                {"name": "Mathematics", "hours": 10, "priority": 5, "difficulty": 4},
                {"name": "Physics", "hours": 8, "priority": 4, "difficulty": 5},
                {"name": "Chemistry", "hours": 6, "priority": 3, "difficulty": 3}
            ],
            "dailyHours": 4
        }
        return self.run_test("Study Plan Generation", "POST", "api/study-plan", 200, test_data)

    def test_study_plan_empty_subjects(self):
        """Test study plan with empty subjects"""
        test_data = {
            "subjects": [],
            "dailyHours": 4
        }
        return self.run_test("Study Plan - Empty Subjects", "POST", "api/study-plan", 400, test_data)

    def test_llm_chatbot(self):
        """Test LLM chatbot endpoint"""
        test_data = {
            "prompt": "Hello, I need help with time management for studies"
        }
        return self.run_test("LLM Chatbot", "POST", "api/llm", 200, test_data, timeout=45)

    def test_llm_with_context(self):
        """Test LLM with context"""
        test_data = {
            "prompt": "How can I improve my study habits?",
            "context": "I'm a college student struggling with procrastination"
        }
        return self.run_test("LLM with Context", "POST", "api/llm", 200, test_data, timeout=45)

    def test_summarize_text(self):
        """Test text summarization"""
        test_data = {
            "text": "Artificial Intelligence (AI) is a branch of computer science that aims to create intelligent machines that work and react like humans. Some of the activities computers with artificial intelligence are designed for include speech recognition, learning, planning, and problem-solving. AI is being used in various fields such as healthcare, finance, transportation, and education. Machine learning, a subset of AI, enables computers to learn automatically and improve from experience without being explicitly programmed. Deep learning, which is a subset of machine learning, uses neural networks with multiple layers to model and understand complex patterns in data."
        }
        return self.run_test("Text Summarization", "POST", "api/summarize", 200, test_data, timeout=45)

    def test_summarize_short_text(self):
        """Test summarization with text too short"""
        test_data = {
            "text": "Short text"
        }
        return self.run_test("Summarize - Short Text", "POST", "api/summarize", 400, test_data)

    def test_weekly_summary_generation(self):
        """Test weekly summary generation via LLM"""
        test_data = {
            "prompt": "Generate a motivational weekly study summary for a student with the following stats: Total tasks completed: 15, Total study hours: 12.5, Most productive day: Wed. Provide encouraging feedback and actionable tips for next week.",
            "context": "weekly_summary"
        }
        return self.run_test("Weekly Summary Generation", "POST", "api/llm", 200, test_data, timeout=45)

def main():
    print("🚀 Starting Student AI Companion Backend Tests")
    print("=" * 60)
    
    # Setup
    tester = StudentAICompanionTester()
    
    # Run all tests
    print("\n📋 Running API Tests...")
    
    # Basic connectivity tests
    tester.test_health_check()
    tester.test_root_endpoint()
    
    # Study planner tests
    tester.test_study_plan_generation()
    tester.test_study_plan_empty_subjects()
    
    # LLM/AI tests (these might use fallback if Ollama unavailable)
    tester.test_llm_chatbot()
    tester.test_llm_with_context()
    tester.test_weekly_summary_generation()
    
    # Summarizer tests
    tester.test_summarize_text()
    tester.test_summarize_short_text()
    
    # Print results
    print("\n" + "=" * 60)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} passed")
    
    if tester.failed_tests:
        print("\n❌ Failed Tests:")
        for failure in tester.failed_tests:
            print(f"   • {failure.get('test', 'Unknown')}")
            if 'error' in failure:
                print(f"     Error: {failure['error']}")
            else:
                print(f"     Expected: {failure.get('expected')}, Got: {failure.get('actual')}")
    
    success_rate = (tester.tests_passed / tester.tests_run) * 100 if tester.tests_run > 0 else 0
    print(f"\n🎯 Success Rate: {success_rate:.1f}%")
    
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())