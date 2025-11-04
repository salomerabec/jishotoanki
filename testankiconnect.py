import requests

resp = requests.post(
    "http://127.0.0.1:8765",
    json={"action": "version", "version": 6}
)

print(resp.json())
