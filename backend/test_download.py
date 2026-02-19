import urllib.request
import ssl
import random

url = "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80"

print(f"Testing download from {url}...")
try:
    req = urllib.request.Request(
        url, 
        data=None, 
        headers={'User-Agent': 'Mozilla/5.0'}
    )
    context = ssl._create_unverified_context()
    with urllib.request.urlopen(req, timeout=10, context=context) as response:
        data = response.read()
        print(f"Success! Downloaded {len(data)} bytes.")
except Exception as e:
    print(f"Error: {e}")
