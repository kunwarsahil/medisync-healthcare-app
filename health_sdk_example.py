"""
Example usage of the generated healthcare Python SDK.
To run this script:
1. Ensure the FastAPI backend is running on http://localhost:8000
2. Install the generated SDK locally:
   pip install ./health_sdk
3. Run this script:
   python health_sdk_example.py
"""

from healthcare_appointment_booking_api_client import Client, AuthenticatedClient
from healthcare_appointment_booking_api_client.api.authentication import login_for_access_token_token_post
from healthcare_appointment_booking_api_client.api.doctors import get_doctors_doctors_get
from healthcare_appointment_booking_api_client.models import BodyLoginForAccessTokenTokenPost

def main():
    BASE_URL = "http://localhost:8000"

    print("1. Initializing unauthenticated client...")
    client = Client(base_url=BASE_URL)

    print("2. Attempting to log in as admin...")
    # Prepare form data for OAuth2 login
    login_data = BodyLoginForAccessTokenTokenPost(
        username="admin", 
        password="adminpassword"
    )

    try:
        # NOTE: If the server is not running, this will raise a ConnectError
        token_response = login_for_access_token_token_post.sync(client=client, body=login_data)
        
        if not token_response:
            print("Login failed! Ensure admin credentials are correct.")
            return
            
        access_token = token_response.access_token
        print(f"✅ Logged in successfully. Token: {access_token[:15]}...")

        print("\n3. Switching to AuthenticatedClient...")
        auth_client = AuthenticatedClient(base_url=BASE_URL, token=access_token)

        print("\n4. Fetching all doctors...")
        doctors = get_doctors_doctors_get.sync(client=auth_client)
        
        if doctors is not None:
            print(f"✅ Found {len(doctors)} doctor(s):")
            for doc in doctors:
                print(f"   - {doc.name} ({doc.specialization}) | Schedule: {doc.start_hour}:00 - {doc.end_hour}:00")
        else:
            print("❌ Failed to fetch doctors.")

    except Exception as e:
        print(f"\n⚠️ SDK Exception occurred: {e}")
        print("Please make sure your FastAPI backend is currently running on port 8000!")

if __name__ == "__main__":
    main()
