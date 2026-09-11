def test_send_empty_message(client):
    res = client.post('/api/chat', json={'message': ''})
    assert res.status_code == 400
    data = res.get_json()
    assert data['success'] is False

def test_send_valid_message(client):
    res = client.post('/api/chat', json={'message': 'Hello AI, explain Flask!'})
    assert res.status_code == 200
    data = res.get_json()
    assert data['success'] is True
    assert 'conversation_id' in data
    assert 'Flask' in data['response']['content']

def test_conversation_history_and_deletion(client):
    # Send message to create conversation
    res1 = client.post('/api/chat', json={'message': 'First message'})
    conv_id = res1.get_json()['conversation_id']

    # Get conversation details
    res2 = client.get(f'/api/conversations/{conv_id}')
    assert res2.status_code == 200
    data2 = res2.get_json()
    assert data2['success'] is True
    assert len(data2['data']['messages']) == 2 # 1 user, 1 assistant

    # Delete conversation
    res3 = client.delete(f'/api/conversations/{conv_id}')
    assert res3.status_code == 200
    assert res3.get_json()['success'] is True

    # Verify deleted
    res4 = client.get(f'/api/conversations/{conv_id}')
    assert res4.status_code == 404

def test_search_conversations(client):
    client.post('/api/chat', json={'message': 'Searching for Machine Learning'})
    res = client.get('/api/conversations/search?q=Machine')
    assert res.status_code == 200
    data = res.get_json()
    assert data['success'] is True
    assert len(data['data']) >= 1
