from fastapi.testclient import TestClient
from app.main import app
from app.core.config import settings

client = TestClient(app)

def test_read_root():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "online"

def test_auth_register_and_login():
    # Test registration
    payload = {"email": "teststudent@example.com", "password": "securepassword123"}
    # Might already exist from previous test runs, which is fine
    response = client.post("/api/auth/register", json=payload)
    assert response.status_code in [201, 400]
    
    # Test Login
    response = client.post("/api/auth/login", json=payload)
    assert response.status_code == 200
    token = response.json()["access_token"]
    
    headers = {"Authorization": f"Bearer {token}"}
    
    # Check onboarding completion setup
    profile_update = {
        "name": "Alex Mercer",
        "current_class": "Class 10",
        "interests": ["Python Programming", "Machine Learning"],
        "skills": ["Python"],
        "favorite_subjects": ["Mathematics"],
        "weak_subjects": ["Physics"]
    }
    profile_response = client.put("/api/profile/", json=profile_update, headers=headers)
    assert profile_response.status_code == 200
    
    # 1. Test Schedule Slots
    slot_payload = {
        "subject_name": "Calculus Basics",
        "date": "2026-07-04",
        "start_time": "14:00",
        "duration": 60
    }
    slot_response = client.post("/api/learning/schedule", json=slot_payload, headers=headers)
    assert slot_response.status_code == 200
    assert slot_response.json()["subject_name"] == "Calculus Basics"
    slot_id = slot_response.json()["id"]
    
    # Update Slot
    update_response = client.put(f"/api/learning/schedule/{slot_id}", json={"completed": True}, headers=headers)
    assert update_response.status_code == 200
    assert update_response.json()["completed"] is True
    
    # Fetch Schedules
    fetch_response = client.get("/api/learning/schedule", headers=headers)
    assert fetch_response.status_code == 200
    assert len(fetch_response.json()) > 0
    
    # Delete Slot
    del_response = client.delete(f"/api/learning/schedule/{slot_id}", headers=headers)
    assert del_response.status_code == 200
    
    # 2. Test Dynamic Syllabus Generation
    syllabus_response = client.get("/api/learning/roadmap", headers=headers)
    assert syllabus_response.status_code == 200
    syllabus_data = syllabus_response.json()
    assert len(syllabus_data) > 0
    
    # Retrieve a resource ID for testing progress
    res_id = syllabus_data[0]["chapters"][0]["resources"][0]["id"]
    
    # 3. Test Progress Update with time_spent
    progress_payload = {
        "resource_id": res_id,
        "completed": True,
        "time_spent": 15
    }
    progress_response = client.post("/api/learning/progress", json=progress_payload, headers=headers)
    assert progress_response.status_code == 200
    assert progress_response.json()["completed"] is True
    assert progress_response.json()["time_spent"] >= 15

