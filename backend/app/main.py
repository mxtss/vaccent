# app/main.py
import logging
from fastapi import FastAPI
from contextlib import asynccontextmanager
from fastapi.middleware.cors import CORSMiddleware
from app.core.tts_pipeline import load_model, unload_model
from app.routers import tts, admin

# Configure basic logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# --- Lifespan Management ---
# Use the new lifespan context manager for startup/shutdown events
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Load the model
    logger.info("Application startup: Loading model...")
    try:
        # Define desired language code here (could come from config/env var)
        default_lang_code = 'a'
        load_model(lang_code=default_lang_code)
        logger.info("Model loading process completed during startup.")
    except Exception as e:
        logger.error(f"FATAL: Failed to load model during startup: {e}", exc_info=True)
        # Depending on desired behavior, you might want the app to fail startup
        # raise RuntimeError(f"Failed to load TTS model on startup: {e}") from e
    
    yield # Application runs here

    # Shutdown: Unload the model
    logger.info("Application shutdown: Unloading model...")
    unload_model()
    logger.info("Model unloading process completed during shutdown.")

# --- FastAPI App Initialization ---
app = FastAPI(
    title="Vaccent TTS API",
    description="API for generating speech using the Vaccent TTS library.",
    version="1.0.0",
    lifespan=lifespan # Use the lifespan context manager
)

# Use specific origins instead of ["*"] in production for better security.
origins = [
    "http://localhost",         # Base localhost
    "http://localhost:3000",    # Default port for Create React App
    "http://localhost:5173",    # Default port for Vite
    "http://127.0.0.1:3000",    # Explicit IP version
    "http://127.0.0.1:5173",    # Explicit IP version
    # Add the URL of your deployed frontend application here if applicable
    # e.g., "https://your-frontend-domain.com"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,       # List of allowed origins
    allow_credentials=True,    # Allow cookies (might be useful later)
    allow_methods=["*"],       # Allow all standard methods (GET, POST, OPTIONS, etc.)
    allow_headers=["*"],       # Allow all headers (including Content-Type, Accept)
)

app.include_router(tts.router, prefix="/api/v1", tags=["TTS Generation"])
app.include_router(admin.router, prefix="/api/v1", tags=["Admin"])
# --- Root Endpoint ---
@app.get("/", tags=["Root"])
async def read_root():
    return {"message": "Welcome to the Vaccent TTS API. See /docs for details."}

# --- Optional: Add Exception Handlers (Example) ---
# from fastapi import Request, status
# from fastapi.responses import JSONResponse
#
# @app.exception_handler(Exception) # Catch-all (use specific ones ideally)
# async def generic_exception_handler(request: Request, exc: Exception):
#     logger.error(f"Unhandled exception: {exc}", exc_info=True)
#     return JSONResponse(
#         status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
#         content={"detail": "An unexpected internal server error occurred."},
#     )