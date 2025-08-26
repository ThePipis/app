#!/usr/bin/env python3
"""
Comprehensive Backend API Tests for Spotify AI Music Clone
Tests all backend APIs as specified in the review request
"""

import asyncio
import aiohttp
import json
import os
from datetime import datetime
from dotenv import load_dotenv
from pathlib import Path

# Load environment variables
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / 'frontend' / '.env')

# Get backend URL from environment
BACKEND_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://ai-spotify-19.preview.emergentagent.com')
API_BASE = f"{BACKEND_URL}/api"

class BackendTester:
    def __init__(self):
        self.session = None
        self.test_results = []
        self.failed_tests = []
        
    async def __aenter__(self):
        self.session = aiohttp.ClientSession()
        return self
        
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        if self.session:
            await self.session.close()
    
    def log_result(self, test_name, success, details="", response_data=None):
        """Log test result"""
        result = {
            'test': test_name,
            'success': success,
            'details': details,
            'timestamp': datetime.now().isoformat()
        }
        if response_data:
            result['response_data'] = response_data
            
        self.test_results.append(result)
        
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} - {test_name}")
        if details:
            print(f"    Details: {details}")
        if not success:
            self.failed_tests.append(test_name)
    
    async def make_request(self, method, endpoint, data=None, params=None):
        """Make HTTP request with error handling"""
        url = f"{API_BASE}{endpoint}"
        try:
            if method.upper() == 'GET':
                async with self.session.get(url, params=params) as response:
                    return response.status, await response.json()
            elif method.upper() == 'POST':
                async with self.session.post(url, json=data, params=params) as response:
                    return response.status, await response.json()
            elif method.upper() == 'PUT':
                async with self.session.put(url, json=data) as response:
                    return response.status, await response.json()
            elif method.upper() == 'DELETE':
                async with self.session.delete(url) as response:
                    return response.status, await response.json()
        except Exception as e:
            return 500, {"error": str(e)}
    
    async def test_basic_api(self):
        """Test basic API endpoint"""
        print("\n🔍 Testing Basic API...")
        
        status, data = await self.make_request('GET', '/')
        
        if status == 200 and 'message' in data:
            self.log_result(
                "GET /api/ - Basic API Status", 
                True, 
                f"API running: {data.get('message', 'Unknown')}"
            )
        else:
            self.log_result(
                "GET /api/ - Basic API Status", 
                False, 
                f"Status: {status}, Response: {data}"
            )
    
    async def test_tracks_api(self):
        """Test all tracks API endpoints"""
        print("\n🎵 Testing Tracks API...")
        
        # Test GET /api/tracks
        status, data = await self.make_request('GET', '/tracks')
        if status == 200 and isinstance(data, list):
            self.log_result(
                "GET /api/tracks - Get all tracks", 
                True, 
                f"Retrieved {len(data)} tracks"
            )
            # Store first track ID for later tests
            self.test_track_id = data[0]['id'] if data else None
        else:
            self.log_result(
                "GET /api/tracks - Get all tracks", 
                False, 
                f"Status: {status}, Response: {data}"
            )
            self.test_track_id = None
        
        # Test GET /api/tracks/featured
        status, data = await self.make_request('GET', '/tracks/featured')
        if status == 200 and isinstance(data, list):
            self.log_result(
                "GET /api/tracks/featured - Get featured tracks", 
                True, 
                f"Retrieved {len(data)} featured tracks"
            )
        else:
            self.log_result(
                "GET /api/tracks/featured - Get featured tracks", 
                False, 
                f"Status: {status}, Response: {data}"
            )
        
        # Test GET /api/tracks/recent
        status, data = await self.make_request('GET', '/tracks/recent')
        if status == 200 and isinstance(data, list):
            self.log_result(
                "GET /api/tracks/recent - Get recent tracks", 
                True, 
                f"Retrieved {len(data)} recent tracks"
            )
        else:
            self.log_result(
                "GET /api/tracks/recent - Get recent tracks", 
                False, 
                f"Status: {status}, Response: {data}"
            )
        
        # Test track like functionality if we have a track ID
        if self.test_track_id:
            like_data = {"userId": "test-user-123"}
            status, data = await self.make_request('POST', f'/tracks/{self.test_track_id}/like', like_data)
            if status == 200 and 'id' in data:
                self.log_result(
                    f"POST /api/tracks/{self.test_track_id}/like - Toggle like", 
                    True, 
                    "Like toggled successfully"
                )
            else:
                self.log_result(
                    f"POST /api/tracks/{self.test_track_id}/like - Toggle like", 
                    False, 
                    f"Status: {status}, Response: {data}"
                )
            
            # Test track play recording
            status, data = await self.make_request('POST', f'/tracks/{self.test_track_id}/play', {"userId": "test-user-123"})
            if status == 200 and 'message' in data:
                self.log_result(
                    f"POST /api/tracks/{self.test_track_id}/play - Record play", 
                    True, 
                    "Play recorded successfully"
                )
            else:
                self.log_result(
                    f"POST /api/tracks/{self.test_track_id}/play - Record play", 
                    False, 
                    f"Status: {status}, Response: {data}"
                )
        
        # Test search functionality
        status, data = await self.make_request('GET', '/tracks/search/', params={'q': 'AI'})
        if status == 200 and 'tracks' in data:
            self.log_result(
                "GET /api/tracks/search/?q=AI - Search tracks", 
                True, 
                f"Found {len(data['tracks'])} tracks matching 'AI'"
            )
        else:
            self.log_result(
                "GET /api/tracks/search/?q=AI - Search tracks", 
                False, 
                f"Status: {status}, Response: {data}"
            )
    
    async def test_genres_api(self):
        """Test genres API endpoints"""
        print("\n🎭 Testing Genres API...")
        
        # Test GET /api/genres
        status, data = await self.make_request('GET', '/genres')
        if status == 200 and isinstance(data, list):
            self.log_result(
                "GET /api/genres - Get all genres", 
                True, 
                f"Retrieved {len(data)} genres"
            )
            # Store first genre ID for later tests
            self.test_genre_id = data[0]['id'] if data else None
        else:
            self.log_result(
                "GET /api/genres - Get all genres", 
                False, 
                f"Status: {status}, Response: {data}"
            )
            self.test_genre_id = None
        
        # Test GET /api/genres/{genre_id}/tracks if we have a genre ID
        if self.test_genre_id:
            status, data = await self.make_request('GET', f'/genres/{self.test_genre_id}/tracks')
            if status == 200 and isinstance(data, list):
                self.log_result(
                    f"GET /api/genres/{self.test_genre_id}/tracks - Get tracks by genre", 
                    True, 
                    f"Retrieved {len(data)} tracks for genre"
                )
            else:
                self.log_result(
                    f"GET /api/genres/{self.test_genre_id}/tracks - Get tracks by genre", 
                    False, 
                    f"Status: {status}, Response: {data}"
                )
    
    async def test_playlists_api(self):
        """Test playlists API endpoints"""
        print("\n📋 Testing Playlists API...")
        
        # Test GET /api/playlists
        status, data = await self.make_request('GET', '/playlists')
        if status == 200 and isinstance(data, list):
            self.log_result(
                "GET /api/playlists - Get user playlists", 
                True, 
                f"Retrieved {len(data)} playlists"
            )
            # Store first playlist ID for later tests
            self.test_playlist_id = data[0]['id'] if data else None
        else:
            self.log_result(
                "GET /api/playlists - Get user playlists", 
                False, 
                f"Status: {status}, Response: {data}"
            )
            self.test_playlist_id = None
        
        # Test POST /api/playlists - Create new playlist
        new_playlist_data = {
            "name": "Test Playlist AI",
            "description": "Playlist creada para testing",
            "isPublic": True
        }
        status, data = await self.make_request('POST', '/playlists', new_playlist_data)
        if status == 200 and 'id' in data:
            self.log_result(
                "POST /api/playlists - Create new playlist", 
                True, 
                f"Created playlist: {data.get('name', 'Unknown')}"
            )
            self.created_playlist_id = data['id']
        else:
            self.log_result(
                "POST /api/playlists - Create new playlist", 
                False, 
                f"Status: {status}, Response: {data}"
            )
            self.created_playlist_id = None
        
        # Test GET /api/playlists/{playlist_id}/tracks if we have a playlist ID
        test_id = self.test_playlist_id or self.created_playlist_id
        if test_id:
            status, data = await self.make_request('GET', f'/playlists/{test_id}/tracks')
            if status == 200 and isinstance(data, list):
                self.log_result(
                    f"GET /api/playlists/{test_id}/tracks - Get playlist tracks", 
                    True, 
                    f"Retrieved {len(data)} tracks from playlist"
                )
            else:
                self.log_result(
                    f"GET /api/playlists/{test_id}/tracks - Get playlist tracks", 
                    False, 
                    f"Status: {status}, Response: {data}"
                )
    
    async def test_generate_api(self):
        """Test AI generation API endpoints"""
        print("\n🤖 Testing AI Generation API...")
        
        # Test GET /api/generate/generators
        status, data = await self.make_request('GET', '/generate/generators')
        if status == 200 and isinstance(data, list):
            self.log_result(
                "GET /api/generate/generators - Get AI generators", 
                True, 
                f"Retrieved {len(data)} AI generators"
            )
            # Store first generator ID for later tests
            self.test_generator_id = data[0]['id'] if data else None
        else:
            self.log_result(
                "GET /api/generate/generators - Get AI generators", 
                False, 
                f"Status: {status}, Response: {data}"
            )
            self.test_generator_id = None
        
        # Test POST /api/generate - Create generation request
        if self.test_generator_id:
            generation_request = {
                "prompt": "Una melodía relajante de piano con elementos ambientales",
                "generatorId": self.test_generator_id,
                "genre": "Ambient AI",
                "duration": 180
            }
            status, data = await self.make_request('POST', '/generate', generation_request)
            if status == 200 and 'id' in data:
                self.log_result(
                    "POST /api/generate - Create generation request", 
                    True, 
                    f"Created generation request: {data.get('id', 'Unknown')}"
                )
                self.test_generation_id = data['id']
            else:
                self.log_result(
                    "POST /api/generate - Create generation request", 
                    False, 
                    f"Status: {status}, Response: {data}"
                )
                self.test_generation_id = None
            
            # Test GET /api/generate/{generation_id} - Get generation status
            if self.test_generation_id:
                # Wait a moment for the generation to process
                await asyncio.sleep(2)
                
                status, data = await self.make_request('GET', f'/generate/{self.test_generation_id}')
                if status == 200 and 'status' in data:
                    self.log_result(
                        f"GET /api/generate/{self.test_generation_id} - Get generation status", 
                        True, 
                        f"Generation status: {data.get('status', 'Unknown')}"
                    )
                else:
                    self.log_result(
                        f"GET /api/generate/{self.test_generation_id} - Get generation status", 
                        False, 
                        f"Status: {status}, Response: {data}"
                    )
    
    async def test_data_validation(self):
        """Test data validation and error handling"""
        print("\n🔍 Testing Data Validation...")
        
        # Test invalid track ID
        status, data = await self.make_request('GET', '/tracks/invalid-track-id')
        if status == 404:
            self.log_result(
                "GET /api/tracks/invalid-id - Invalid track ID handling", 
                True, 
                "Correctly returned 404 for invalid track ID"
            )
        else:
            self.log_result(
                "GET /api/tracks/invalid-id - Invalid track ID handling", 
                False, 
                f"Expected 404, got {status}"
            )
        
        # Test invalid search query (empty)
        status, data = await self.make_request('GET', '/tracks/search/', params={'q': ''})
        if status in [400, 422]:  # Should return validation error
            self.log_result(
                "GET /api/tracks/search/?q= - Empty search query validation", 
                True, 
                "Correctly rejected empty search query"
            )
        else:
            self.log_result(
                "GET /api/tracks/search/?q= - Empty search query validation", 
                False, 
                f"Expected validation error, got {status}"
            )
        
        # Test invalid playlist creation (missing required fields)
        invalid_playlist = {}
        status, data = await self.make_request('POST', '/playlists', invalid_playlist)
        if status in [400, 422]:  # Should return validation error
            self.log_result(
                "POST /api/playlists - Invalid playlist data validation", 
                True, 
                "Correctly rejected invalid playlist data"
            )
        else:
            self.log_result(
                "POST /api/playlists - Invalid playlist data validation", 
                False, 
                f"Expected validation error, got {status}"
            )
    
    async def run_all_tests(self):
        """Run all backend tests"""
        print("🚀 Starting Spotify AI Music Clone Backend Tests")
        print(f"🌐 Testing against: {API_BASE}")
        print("=" * 60)
        
        # Run all test suites
        await self.test_basic_api()
        await self.test_tracks_api()
        await self.test_genres_api()
        await self.test_playlists_api()
        await self.test_generate_api()
        await self.test_data_validation()
        
        # Print summary
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        
        total_tests = len(self.test_results)
        passed_tests = sum(1 for result in self.test_results if result['success'])
        failed_tests = total_tests - passed_tests
        
        print(f"Total Tests: {total_tests}")
        print(f"✅ Passed: {passed_tests}")
        print(f"❌ Failed: {failed_tests}")
        print(f"Success Rate: {(passed_tests/total_tests)*100:.1f}%")
        
        if self.failed_tests:
            print(f"\n❌ Failed Tests:")
            for test in self.failed_tests:
                print(f"  - {test}")
        
        return {
            'total': total_tests,
            'passed': passed_tests,
            'failed': failed_tests,
            'success_rate': (passed_tests/total_tests)*100,
            'failed_tests': self.failed_tests,
            'all_results': self.test_results
        }

async def main():
    """Main test runner"""
    async with BackendTester() as tester:
        results = await tester.run_all_tests()
        
        # Save results to file
        with open('/app/backend_test_results.json', 'w') as f:
            json.dump(results, f, indent=2, default=str)
        
        print(f"\n💾 Test results saved to: /app/backend_test_results.json")
        
        # Return exit code based on test results
        return 0 if results['failed'] == 0 else 1

if __name__ == "__main__":
    exit_code = asyncio.run(main())
    exit(exit_code)