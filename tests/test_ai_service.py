from backend.services.ai_service import FallbackSmartProvider, AIService
from config import Config

def test_fallback_provider_flask_query():
    provider = FallbackSmartProvider()
    messages = [{'role': 'user', 'content': 'Can you explain Flask?'}]
    response = provider.generate_response(messages)
    assert 'Flask' in response
    assert 'python' in response.lower()

def test_fallback_provider_ml_query():
    provider = FallbackSmartProvider()
    messages = [{'role': 'user', 'content': 'What is Machine Learning?'}]
    response = provider.generate_response(messages)
    assert 'Machine Learning' in response
    assert 'Supervised' in response

def test_ai_service_fallback():
    # Service without OpenAI key defaults or falls back gracefully
    ai_service = AIService(Config)
    res = ai_service.generate_response([{'role': 'user', 'content': 'Tell me about python code'}])
    assert len(res) > 20
    assert 'python' in res.lower()
