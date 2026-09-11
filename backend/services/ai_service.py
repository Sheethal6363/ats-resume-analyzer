import os
import logging
from abc import ABC, abstractmethod
from pathlib import Path

logger = logging.getLogger(__name__)


class BaseAIProvider(ABC):
    """Abstract Base Class for AI Providers."""
    
    @abstractmethod
    def generate_response(self, messages: list, system_prompt: str = None) -> str:
        """Generate response given conversation messages and optional system prompt."""
        pass


class OpenAIProvider(BaseAIProvider):
    """OpenAI API Provider implementation using official OpenAI SDK."""

    def __init__(self, api_key: str = None, model: str = 'gpt-4o-mini'):
        self.api_key = api_key or os.environ.get('OPENAI_API_KEY', '')
        self.model = model or os.environ.get('OPENAI_MODEL', 'gpt-4o-mini')

    def generate_response(self, messages: list, system_prompt: str = None) -> str:
        if not self.api_key:
            raise ValueError("OPENAI_API_KEY is not configured.")

        try:
            from openai import OpenAI
            client = OpenAI(api_key=self.api_key)

            formatted_messages = []
            if system_prompt:
                formatted_messages.append({"role": "system", "content": system_prompt})

            for msg in messages:
                formatted_messages.append({
                    "role": msg.get("role", "user"),
                    "content": msg.get("content", "")
                })

            response = client.chat.completions.create(
                model=self.model,
                messages=formatted_messages,
                temperature=0.7,
                max_tokens=1000
            )

            return response.choices[0].message.content.strip()

        except Exception as e:
            logger.error(f"OpenAI API Error: {str(e)}")
            raise RuntimeError(f"OpenAI API Error: {str(e)}")


class FallbackSmartProvider(BaseAIProvider):
    """
    Intelligent simulated AI Provider that generates context-aware, 
    rich Markdown responses when no active API key is provided.
    Ensures seamless execution & testing for college demos.
    """

    def generate_response(self, messages: list, system_prompt: str = None) -> str:
        if not messages:
            return "Hello! How can I assist you today?"

        last_user_msg = messages[-1].get("content", "").strip()
        lower_msg = last_user_msg.lower()

        # Context awareness logic
        if "flask" in lower_msg:
            return (
                "### 🌶️ Flask Web Framework Overview\n\n"
                "**Flask** is a lightweight WSGI web application framework in Python. "
                "It is designed to make getting started quick and easy, with the ability to scale up to complex applications.\n\n"
                "#### Key Features:\n"
                "- **Micro-framework**: Comes with minimal dependencies (Werkzeug WSGI & Jinja2 template engine).\n"
                "- **Extensible**: Easily integrate ORMs like SQLAlchemy, authentication, and REST APIs.\n"
                "- **Built-in Dev Server**: Includes an interactive debugger.\n\n"
                "#### Quick Example:\n"
                "```python\n"
                "from flask import Flask\n\n"
                "app = Flask(__name__)\n\n"
                "@app.route('/')\n"
                "def hello_world():\n"
                "    return {'message': 'Hello, World!', 'status': 'success'}\n\n"
                "if __name__ == '__main__':\n"
                "    app.run(debug=True)\n"
                "```\n\n"
                "Is there a specific feature of Flask you would like to explore, such as routing, blueprints, or database integration?"
            )

        elif "machine learning" in lower_msg or "ml" in lower_msg:
            return (
                "### 🤖 Machine Learning in Simple Terms\n\n"
                "**Machine Learning (ML)** is a subset of Artificial Intelligence where computers learn patterns from data to make decisions or predictions without being explicitly programmed for every scenario.\n\n"
                "#### 3 Main Types of Machine Learning:\n"
                "1. **Supervised Learning**: The algorithm learns from labeled data (e.g., predicting house prices based on size and location).\n"
                "2. **Unsupervised Learning**: The algorithm finds hidden patterns or groups in unlabeled data (e.g., customer segmentation).\n"
                "3. **Reinforcement Learning**: An agent learns through trial and error using rewards and penalties (e.g., game-playing AI like AlphaGo).\n\n"
                "#### Popular Python Libraries:\n"
                "```python\n"
                "# Example using Scikit-Learn\n"
                "from sklearn.linear_model import LinearRegression\n"
                "import numpy as np\n\n"
                "# Training data\n"
                "X = np.array([[1], [2], [3], [4]])\n"
                "y = np.array([2, 4, 6, 8])\n\n"
                "# Create and train model\n"
                "model = LinearRegression().fit(X, y)\n"
                "prediction = model.predict([[5]])\n"
                "print(f'Prediction for 5: {prediction[0]}') # Output: 10.0\n"
                "```"
            )

        elif "code" in lower_msg or "python" in lower_msg:
            return (
                "### 🐍 Python Helper & Code Example\n\n"
                "Python is renowned for its clean syntax and readability. Here is an example of an asynchronous task or clean object-oriented class structure:\n\n"
                "```python\n"
                "class TaskManager:\n"
                "    def __init__(self, owner: str):\n"
                "        self.owner = owner\n"
                "        self.tasks = []\n\n"
                "    def add_task(self, task_name: str):\n"
                "        self.tasks.append({'name': task_name, 'completed': False})\n"
                "        print(f\"Task '{task_name}' added for {self.owner}.\")\n\n"
                "    def get_summary(self):\n"
                "        total = len(self.tasks)\n"
                "        return f\"{self.owner}'s Manager: {total} active task(s).\"\n\n"
                "# Usage\n"
                "manager = TaskManager('Developer')\n"
                "manager.add_task('Build Flask Chatbot')\n"
                "print(manager.get_summary())\n"
                "```\n\n"
                "What kind of script or algorithm would you like to build today?"
            )

        elif "project ideas" in lower_msg or "project" in lower_msg:
            return (
                "### 💡 Recommended Portfolio & College Project Ideas\n\n"
                "1. **AI Chatbot with Web Search Integration**: An intelligent assistant using Flask, SQLite, and external APIs.\n"
                "2. **Real-time Collaborative Whiteboard**: WebSocket-based application with Node.js or Canvas.\n"
                "3. **Automated Resume Parser & Scorer**: Extract skills from PDF resumes using Python & NLP.\n"
                "4. **Smart Expense Tracker & Forecasting**: Visualize spending habits and predict future budget trends.\n\n"
                "Which topic aligns best with your technical interests?"
            )

        elif "rest api" in lower_msg or "api" in lower_msg:
            return (
                "### 🌐 REST API Concept & Best Practices\n\n"
                "**REST (Representational State Transfer)** is an architectural style for designing networked applications over HTTP.\n\n"
                "#### Key HTTP Methods:\n"
                "- `GET`: Retrieve resources (Read)\n"
                "- `POST`: Create a new resource (Create)\n"
                "- `PUT` / `PATCH`: Update an existing resource (Update)\n"
                "- `DELETE`: Remove a resource (Delete)\n\n"
                "#### Standard JSON Response Structure:\n"
                "```json\n"
                "{\n"
                '  "success": true,\n'
                '  "data": {\n'
                '    "id": 101,\n'
                '    "title": "Learn REST APIs"\n'
                "  },\n"
                '  "message": "Resource fetched successfully"\n'
                "}\n"
                "```"
            )

        elif "interview" in lower_msg or "prep" in lower_msg:
            return (
                "### 🎯 Software Engineering Interview Preparation Tips\n\n"
                "1. **Data Structures & Algorithms**: Master Arrays, Strings, Hash Maps, Trees, Graphs, and Dynamic Programming.\n"
                "2. **System Design**: Practice designing scalable systems (Load Balancers, Caching, Databases, Message Queues).\n"
                "3. **Behavioral Questions**: Use the **STAR** method (Situation, Task, Action, Result).\n\n"
                "Would you like to run a mock technical interview question right now?"
            )

        else:
            return (
                f"Thank you for your message! You asked: *\"{last_user_msg}\"*\n\n"
                "I am your **AI Assistant**. I can assist you with:\n"
                "- 💻 **Writing & Debugging Code** (Python, JS, SQL, HTML/CSS)\n"
                "- 🚀 **Explaining Technical & AI Concepts**\n"
                "- 💡 **Brainstorming Project & Architecture Ideas**\n"
                "- 📚 **Preparing for Exams or Interviews**\n\n"
                "Feel free to ask follow-up questions or request specific code snippets!"
            )


class AIService:
    """
    Main Service class wrapper managing AI provider selection,
    system prompt loading, context window trimming, and fallbacks.
    """

    def __init__(self, config):
        self.config = config
        self.system_prompt = self._load_system_prompt()
        self.provider = self._select_provider()

    def _get_conf(self, key, default=None):
        if hasattr(self.config, 'get'):
            val = self.config.get(key)
            if val is not None:
                return val
        return getattr(self.config, key, default)

    def _load_system_prompt(self) -> str:
        prompt_path = self._get_conf('SYSTEM_PROMPT_PATH')
        if prompt_path and Path(prompt_path).exists():
            try:
                with open(prompt_path, 'r', encoding='utf-8') as f:
                    return f.read().strip()
            except Exception as e:
                logger.warning(f"Could not load system prompt file: {e}")
        return "You are a helpful, accurate, and friendly AI assistant."

    def _select_provider(self) -> BaseAIProvider:
        provider_name = self._get_conf('AI_PROVIDER', 'openai')
        api_key = self._get_conf('OPENAI_API_KEY', '')

        if provider_name == 'openai' and api_key:
            return OpenAIProvider(api_key=api_key, model=self._get_conf('OPENAI_MODEL', 'gpt-4o-mini'))
        
        # Fallback to simulated provider if no API key or provider is mock
        return FallbackSmartProvider()

    def generate_response(self, messages: list) -> str:
        """
        Generates AI response. If primary provider fails (e.g. invalid API key or quota exceeded),
        seamlessly catches error and falls back to Smart Simulated Provider.
        """
        try:
            return self.provider.generate_response(messages, system_prompt=self.system_prompt)
        except Exception as e:
            logger.warning(f"Primary AI Provider failed: {e}. Falling back to Smart simulated provider.")
            fallback = FallbackSmartProvider()
            return fallback.generate_response(messages, system_prompt=self.system_prompt)
