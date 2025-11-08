"""
Weather API Service
Fetches real-time weather data including rainfall, humidity, and temperature
"""
import os
import requests
from typing import Dict, Optional, Tuple
from datetime import datetime

# Free Weather API - OpenWeatherMap (you can get a free API key at https://openweathermap.org/api)
# Replace with your API key
WEATHER_API_KEY = os.getenv('OPENWEATHER_API_KEY', 'your_api_key_here')
WEATHER_API_BASE_URL = "https://api.openweathermap.org/data/2.5/weather"

def get_weather_by_location(city: str, state: Optional[str] = None, country: str = "IN") -> Dict:
    """
    Fetch weather data for a specific location
    
    Args:
        city: City name
        state: State name (optional)
        country: Country code (default: IN for India)
    
    Returns:
        Dictionary containing weather data
    """
    try:
        # Build location query
        if state:
            location = f"{city},{state},{country}"
        else:
            location = f"{city},{country}"
        
        # API request parameters
        params = {
            'q': location,
            'appid': WEATHER_API_KEY,
            'units': 'metric'  # Celsius, meters/sec for wind
        }
        
        print(f"🌤️ Fetching weather data for: {location}")
        
        response = requests.get(WEATHER_API_BASE_URL, params=params, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            
            # Extract relevant weather information
            weather_data = {
                'success': True,
                'location': {
                    'city': data['name'],
                    'country': data['sys']['country'],
                    'coordinates': {
                        'lat': data['coord']['lat'],
                        'lon': data['coord']['lon']
                    }
                },
                'temperature': {
                    'current': round(data['main']['temp'], 1),
                    'feels_like': round(data['main']['feels_like'], 1),
                    'min': round(data['main']['temp_min'], 1),
                    'max': round(data['main']['temp_max'], 1),
                    'unit': '°C'
                },
                'humidity': {
                    'value': data['main']['humidity'],
                    'unit': '%'
                },
                'rainfall': {
                    'last_1h': data.get('rain', {}).get('1h', 0),
                    'last_3h': data.get('rain', {}).get('3h', 0),
                    'unit': 'mm'
                },
                'weather': {
                    'main': data['weather'][0]['main'],
                    'description': data['weather'][0]['description'],
                    'icon': data['weather'][0]['icon']
                },
                'wind': {
                    'speed': round(data['wind']['speed'], 1),
                    'unit': 'm/s'
                },
                'pressure': {
                    'value': data['main']['pressure'],
                    'unit': 'hPa'
                },
                'visibility': {
                    'value': data.get('visibility', 0) / 1000,  # Convert to km
                    'unit': 'km'
                },
                'clouds': {
                    'coverage': data['clouds']['all'],
                    'unit': '%'
                },
                'timestamp': datetime.fromtimestamp(data['dt']).strftime('%Y-%m-%d %H:%M:%S'),
                'sunrise': datetime.fromtimestamp(data['sys']['sunrise']).strftime('%H:%M:%S'),
                'sunset': datetime.fromtimestamp(data['sys']['sunset']).strftime('%H:%M:%S')
            }
            
            print(f"✓ Weather data retrieved successfully for {data['name']}")
            return weather_data
            
        elif response.status_code == 401:
            print("❌ Invalid API key")
            return {
                'success': False,
                'error': 'Invalid API key. Please configure a valid OpenWeatherMap API key.',
                'error_code': 'INVALID_API_KEY'
            }
        elif response.status_code == 404:
            print(f"❌ Location not found: {location}")
            return {
                'success': False,
                'error': f'Location "{location}" not found. Please check the city name.',
                'error_code': 'LOCATION_NOT_FOUND'
            }
        else:
            print(f"❌ Weather API error: {response.status_code}")
            return {
                'success': False,
                'error': f'Weather API error: {response.status_code}',
                'error_code': 'API_ERROR'
            }
            
    except requests.exceptions.Timeout:
        print("❌ Weather API timeout")
        return {
            'success': False,
            'error': 'Request timeout. Please try again.',
            'error_code': 'TIMEOUT'
        }
    except requests.exceptions.ConnectionError:
        print("❌ Connection error")
        return {
            'success': False,
            'error': 'Cannot connect to weather service. Please check your internet connection.',
            'error_code': 'CONNECTION_ERROR'
        }
    except Exception as e:
        print(f"❌ Error fetching weather data: {str(e)}")
        return {
            'success': False,
            'error': f'Error fetching weather data: {str(e)}',
            'error_code': 'UNKNOWN_ERROR'
        }


def get_weather_by_coordinates(lat: float, lon: float) -> Dict:
    """
    Fetch weather data using coordinates
    
    Args:
        lat: Latitude
        lon: Longitude
    
    Returns:
        Dictionary containing weather data
    """
    try:
        params = {
            'lat': lat,
            'lon': lon,
            'appid': WEATHER_API_KEY,
            'units': 'metric'
        }
        
        print(f"🌤️ Fetching weather data for coordinates: {lat}, {lon}")
        
        response = requests.get(WEATHER_API_BASE_URL, params=params, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            
            weather_data = {
                'success': True,
                'location': {
                    'city': data['name'],
                    'country': data['sys']['country'],
                    'coordinates': {
                        'lat': data['coord']['lat'],
                        'lon': data['coord']['lon']
                    }
                },
                'temperature': {
                    'current': round(data['main']['temp'], 1),
                    'feels_like': round(data['main']['feels_like'], 1),
                    'min': round(data['main']['temp_min'], 1),
                    'max': round(data['main']['temp_max'], 1),
                    'unit': '°C'
                },
                'humidity': {
                    'value': data['main']['humidity'],
                    'unit': '%'
                },
                'rainfall': {
                    'last_1h': data.get('rain', {}).get('1h', 0),
                    'last_3h': data.get('rain', {}).get('3h', 0),
                    'unit': 'mm'
                },
                'weather': {
                    'main': data['weather'][0]['main'],
                    'description': data['weather'][0]['description'],
                    'icon': data['weather'][0]['icon']
                },
                'wind': {
                    'speed': round(data['wind']['speed'], 1),
                    'unit': 'm/s'
                },
                'pressure': {
                    'value': data['main']['pressure'],
                    'unit': 'hPa'
                },
                'visibility': {
                    'value': data.get('visibility', 0) / 1000,
                    'unit': 'km'
                },
                'clouds': {
                    'coverage': data['clouds']['all'],
                    'unit': '%'
                },
                'timestamp': datetime.fromtimestamp(data['dt']).strftime('%Y-%m-%d %H:%M:%S'),
                'sunrise': datetime.fromtimestamp(data['sys']['sunrise']).strftime('%H:%M:%S'),
                'sunset': datetime.fromtimestamp(data['sys']['sunset']).strftime('%H:%M:%S')
            }
            
            print(f"✓ Weather data retrieved successfully")
            return weather_data
        else:
            return {
                'success': False,
                'error': f'Weather API error: {response.status_code}',
                'error_code': 'API_ERROR'
            }
            
    except Exception as e:
        print(f"❌ Error fetching weather data: {str(e)}")
        return {
            'success': False,
            'error': f'Error fetching weather data: {str(e)}',
            'error_code': 'UNKNOWN_ERROR'
        }


def get_user_location_weather(db, user_id: str) -> Dict:
    """
    Fetch weather data based on user's profile location
    
    Args:
        db: MongoDB database connection
        user_id: User's Clerk ID
    
    Returns:
        Dictionary containing weather data or error
    """
    try:
        # Try both collection names
        user_profile = db.user_profiles.find_one({"userId": user_id})
        if not user_profile:
            user_profile = db.userprofiles.find_one({"clerkId": user_id})
        
        if not user_profile:
            return {
                'success': False,
                'error': 'User profile not found',
                'error_code': 'USER_NOT_FOUND'
            }
        
        # Extract location from profile
        address = user_profile.get('address', {})
        city = address.get('city')
        state = address.get('state')
        country = address.get('country', 'IN')
        
        if not city:
            return {
                'success': False,
                'error': 'Location not set in profile. Please update your profile with your city.',
                'error_code': 'LOCATION_NOT_SET',
                'needs_location_input': True
            }
        
        # Fetch weather data
        return get_weather_by_location(city, state, country)
        
    except Exception as e:
        print(f"❌ Error getting user location weather: {str(e)}")
        return {
            'success': False,
            'error': f'Error: {str(e)}',
            'error_code': 'UNKNOWN_ERROR'
        }


def get_annual_rainfall(lat: float, lon: float) -> Dict:
    """
    Fetch annual rainfall data using OpenWeather History API
    Calculates total rainfall for the past 365 days
    
    Args:
        lat: Latitude
        lon: Longitude
    
    Returns:
        Dictionary containing annual rainfall data
    """
    try:
        from datetime import datetime, timedelta
        import time
        
        # Calculate timestamps for past year
        end_time = datetime.utcnow()
        start_time = end_time - timedelta(days=365)
        
        # Convert to Unix timestamps
        end_unix = int(end_time.timestamp())
        start_unix = int(start_time.timestamp())
        
        # History API URL
        history_url = "https://history.openweathermap.org/data/2.5/history/city"
        
        params = {
            'lat': lat,
            'lon': lon,
            'type': 'hour',
            'start': start_unix,
            'end': end_unix,
            'appid': WEATHER_API_KEY,
            'units': 'metric'
        }
        
        print(f"🌧️ Fetching annual rainfall data for coordinates: {lat}, {lon}")
        print(f"   Period: {start_time.strftime('%Y-%m-%d')} to {end_time.strftime('%Y-%m-%d')}")
        
        response = requests.get(history_url, params=params, timeout=30)
        
        if response.status_code == 200:
            data = response.json()
            
            # Calculate total rainfall from historical data
            total_rainfall = 0
            rain_days = 0
            
            if 'list' in data:
                for entry in data['list']:
                    # Check for rain data
                    if 'rain' in entry:
                        # Add rainfall from 1h or 3h period
                        if '1h' in entry['rain']:
                            total_rainfall += entry['rain']['1h']
                            rain_days += 1
                        elif '3h' in entry['rain']:
                            total_rainfall += entry['rain']['3h']
                            rain_days += 1
            
            return {
                'success': True,
                'annual_rainfall': round(total_rainfall, 2),
                'rain_days': rain_days,
                'unit': 'mm',
                'period': {
                    'start': start_time.strftime('%Y-%m-%d'),
                    'end': end_time.strftime('%Y-%m-%d'),
                    'days': 365
                },
                'location': {
                    'lat': lat,
                    'lon': lon
                }
            }
            
        elif response.status_code == 401:
            print("❌ Invalid API key or subscription required for History API")
            return {
                'success': False,
                'error': 'History API requires Professional or higher subscription plan',
                'error_code': 'SUBSCRIPTION_REQUIRED',
                'fallback_available': True
            }
        else:
            print(f"❌ History API error: {response.status_code}")
            return {
                'success': False,
                'error': f'History API error: {response.status_code}',
                'error_code': 'API_ERROR'
            }
            
    except Exception as e:
        print(f"❌ Error fetching annual rainfall: {str(e)}")
        return {
            'success': False,
            'error': f'Error: {str(e)}',
            'error_code': 'UNKNOWN_ERROR'
        }


def estimate_annual_rainfall_from_current(city: str, state: Optional[str] = None, country: str = "IN") -> Dict:
    """
    Estimate annual rainfall based on current weather data and climate averages
    This is a fallback when History API is not available
    
    Args:
        city: City name
        state: State name (optional)
        country: Country code
    
    Returns:
        Dictionary with estimated annual rainfall
    """
    try:
        # Get current weather first
        current_weather = get_weather_by_location(city, state, country)
        
        if not current_weather.get('success'):
            return current_weather
        
        # Climate-based estimates for Indian states (average annual rainfall in mm)
        state_rainfall_averages = {
            'Maharashtra': 1200,
            'Karnataka': 1000,
            'Tamil Nadu': 1000,
            'Kerala': 3000,
            'Andhra Pradesh': 900,
            'Telangana': 900,
            'Gujarat': 800,
            'Rajasthan': 550,
            'Madhya Pradesh': 1100,
            'Uttar Pradesh': 1000,
            'Bihar': 1200,
            'West Bengal': 1600,
            'Odisha': 1500,
            'Jharkhand': 1400,
            'Chhattisgarh': 1400,
            'Punjab': 650,
            'Haryana': 600,
            'Uttarakhand': 1500,
            'Himachal Pradesh': 1600,
            'Assam': 2800,
            'Meghalaya': 11000,
            'Nagaland': 2000,
            'Manipur': 1500,
            'Mizoram': 2500,
            'Tripura': 2100,
            'Arunachal Pradesh': 2800,
            'Sikkim': 3500,
            'Goa': 2900,
            'Jammu and Kashmir': 1100,
            'Ladakh': 100
        }
        
        # Get estimated rainfall based on state
        estimated_rainfall = 1000  # Default for India
        
        if state and state in state_rainfall_averages:
            estimated_rainfall = state_rainfall_averages[state]
        
        return {
            'success': True,
            'annual_rainfall': estimated_rainfall,
            'unit': 'mm',
            'estimation_method': 'climate_average',
            'note': 'This is an estimated average based on climate data. For accurate historical data, Professional API subscription is required.',
            'location': current_weather['location'],
            'current_weather': {
                'temperature': current_weather['temperature']['current'],
                'humidity': current_weather['humidity']['value'],
                'recent_rain': current_weather['rainfall']['last_1h']
            }
        }
        
    except Exception as e:
        print(f"❌ Error estimating annual rainfall: {str(e)}")
        return {
            'success': False,
            'error': f'Error: {str(e)}',
            'error_code': 'UNKNOWN_ERROR'
        }


# Test function
def test_weather_service():
    """Test the weather service with sample data"""
    print("\n" + "="*60)
    print("TESTING WEATHER SERVICE")
    print("="*60 + "\n")
    
    # Test with a known location
    result = get_weather_by_location("Mumbai", "Maharashtra", "IN")
    
    if result['success']:
        print(f"\n✅ Weather Data Retrieved:")
        print(f"Location: {result['location']['city']}, {result['location']['country']}")
        print(f"Temperature: {result['temperature']['current']}{result['temperature']['unit']}")
        print(f"Humidity: {result['humidity']['value']}{result['humidity']['unit']}")
        print(f"Rainfall (1h): {result['rainfall']['last_1h']}{result['rainfall']['unit']}")
        print(f"Weather: {result['weather']['description']}")
    else:
        print(f"\n❌ Error: {result['error']}")
    
    print("\n" + "="*60 + "\n")


if __name__ == "__main__":
    test_weather_service()
