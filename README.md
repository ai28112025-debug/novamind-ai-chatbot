# ✦ NovaMind — AI Chatbot

A sleek, modern AI chatbot web app powered by **Meta's Llama 3.1** (via Hugging Face API) and built with **Python Flask**.

![Python](https://img.shields.io/badge/Python-3.9%2B-blue?style=flat-square&logo=python)
![Flask](https://img.shields.io/badge/Flask-3.0-black?style=flat-square&logo=flask)
![HuggingFace](https://img.shields.io/badge/HuggingFace-Llama%203.1-yellow?style=flat-square)

---

## 🚀 Features

- 💬 Real-time AI chat using Llama 3.1 (8B)
- 🌙 Dark / Light mode toggle
- ⌨️ Typing animation (bouncing dots)
- 📱 Fully responsive mobile design
- 💡 Suggestion chips for quick prompts
- 🕘 Chat history in the sidebar
- ⚡ Markdown-style formatting in responses

---

## 🗂️ Project Structure

```
ai-chatbot/
├── app.py                 ← Flask backend (API logic)
├── requirements.txt       ← Python dependencies
├── .env.example           ← Template for your API key
├── .gitignore
├── templates/
│   └── index.html         ← Frontend HTML
└── static/
    ├── css/
    │   └── style.css      ← All styling
    └── js/
        └── chat.js        ← Frontend chat logic
```

---

## ⚙️ Setup

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/ai-chatbot.git
cd ai-chatbot
```

### 2. Create & activate virtual environment
```bash
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate
```

### 3. Install dependencies
```bash
pip install -r requirements.txt
```

### 4. Add your Hugging Face API key
```bash
cp .env.example .env
# Open .env and replace with your real API key
```

### 5. Run the app
```bash
python app.py
```

Open `http://127.0.0.1:5000` in your browser.

---

## 🔑 Getting a Hugging Face API Key

1. Go to [huggingface.co](https://huggingface.co) and create a free account
2. Click your profile → **Settings** → **Access Tokens**
3. Click **New Token** → name it, choose **Read** → click **Create**
4. Copy the token and paste it in your `.env` file

---

## 🚀 Deploy for Free

- **Render**: [render.com](https://render.com) — connect your GitHub repo, set env vars
- **Railway**: [railway.app](https://railway.app) — easiest 1-click deploy
- **Hugging Face Spaces**: supports Flask apps natively

---

## 🧠 Model Used

- **Model**: `meta-llama/llama-3.1-8b-instruct`
- **API**: `https://router.huggingface.co/novita/v3/openai/chat/completions`

---

## 📄 License

MIT — free to use and modify.
