def test_signup_success(client):
    res = client.post('/api/auth/signup', json={
        'username': 'testuser',
        'email': 'test@example.com',
        'password': 'password123',
        'confirm_password': 'password123'
    })
    assert res.status_code == 201
    data = res.get_json()
    assert data['success'] is True
    assert data['user']['username'] == 'testuser'

def test_signup_duplicate_email(client):
    client.post('/api/auth/signup', json={
        'username': 'user1',
        'email': 'test@example.com',
        'password': 'password123',
        'confirm_password': 'password123'
    })
    res = client.post('/api/auth/signup', json={
        'username': 'user2',
        'email': 'test@example.com',
        'password': 'password123',
        'confirm_password': 'password123'
    })
    assert res.status_code == 409
    data = res.get_json()
    assert data['success'] is False

def test_login_success(client):
    client.post('/api/auth/signup', json={
        'username': 'loginuser',
        'email': 'login@example.com',
        'password': 'password123',
        'confirm_password': 'password123'
    })
    res = client.post('/api/auth/login', json={
        'email': 'login@example.com',
        'password': 'password123'
    })
    assert res.status_code == 200
    data = res.get_json()
    assert data['success'] is True
    assert data['user']['username'] == 'loginuser'

def test_login_invalid_credentials(client):
    res = client.post('/api/auth/login', json={
        'email': 'nonexistent@example.com',
        'password': 'wrongpassword'
    })
    assert res.status_code == 401
    data = res.get_json()
    assert data['success'] is False

def test_logout(client):
    client.post('/api/auth/signup', json={
        'username': 'logoutuser',
        'email': 'logout@example.com',
        'password': 'password123'
    })
    res = client.post('/api/auth/logout')
    assert res.status_code == 200
    data = res.get_json()
    assert data['success'] is True
