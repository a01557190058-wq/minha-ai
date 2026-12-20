import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from app.main import app  # noqa: F401
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host=os.environ.get("API_HOST", "0.0.0.0"), port=int(os.environ.get("API_PORT", "8000")), reload=False)
