import urllib.request
import json
import os

api_key = os.getenv("GEMINI_API_KEY")
models = ["gemini-flash-latest", "gemini-2.0-flash-lite", "gemini-2.5-flash"]

for model in models:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
    data = json.dumps({
        "contents": [{"role": "user", "parts": [{"text": "Hello, what model are you?"}]}]
    }).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers={'Content-Type': 'application/json'})
    try:
        response = urllib.request.urlopen(req)
        res_data = json.loads(response.read().decode('utf-8'))
        text = res_data['candidates'][0]['content']['parts'][0]['text']
        print(f"SUCCESS for {model}: {text.strip()[:60]}")
    except Exception as e:
        error_msg = getattr(e, 'read', lambda: b'')().decode('utf-8')
        print(f"ERROR for {model}: {e} {error_msg}")
