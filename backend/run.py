# run.py
import uvicorn
import os

if __name__ == "__main__":
    # Get host and port from environment variables or use defaults
    host = os.getenv("HOST", "127.0.0.1")
    port = int(os.getenv("PORT", "3012"))
    workers = int(os.getenv("WORKERS", "1")) # Important: Keep workers=1 if model is global state
    reload = os.getenv("RELOAD", "false").lower() == "true" # For development

    print(f"Starting Vaccent TTS API server on {host}:{port}")
    print(f"Workers: {workers} (Note: Use 1 worker due to global model state)")
    print(f"Reloading: {reload}")

    # Ensure workers is 1 if using global state to avoid multiple model loads
    if workers > 1:
        print("WARNING: Multiple workers requested, but global model state requires workers=1. Forcing workers to 1.")
        workers = 1
        
    # Correct app path for uvicorn
    uvicorn.run(
        "app.main:app",
        host=host,
        port=port,
        workers=workers, # Keep workers=1 for simple global state model management
        reload=reload    # Enable auto-reload for development
    )