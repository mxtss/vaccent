# app/routers/admin.py
import logging
from fastapi import APIRouter, HTTPException

from app.core.tts_pipeline import unload_model, get_model_status, load_model
from app.models import StatusResponse, UnloadResponse

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/admin", tags=["Admin"])

@router.post(
    "/unload_model",
    response_model=UnloadResponse,
    summary="Unload the TTS Model",
    description="Removes the TTS model from memory to free up resources."
)
async def handle_unload_model():
    """Unloads the currently loaded Vaccent TTS model."""
    logger.info("Received request to unload model.")
    unloaded = unload_model()
    if unloaded:
        return UnloadResponse(status="success", message="Model unloaded successfully.")
    else:
        return UnloadResponse(status="no_action", message="Model was not loaded.")

# Optional: Add a load endpoint if you don't want to load *only* on startup
@router.post(
    "/load_model",
    response_model=StatusResponse,
    summary="Load the TTS Model",
    description="Loads the TTS model into memory (if not already loaded)."
)
async def handle_load_model(lang_code: str = 'b'):
    """Loads the Vaccent TTS model."""
    logger.info(f"Received request to load model with lang_code='{lang_code}'.")
    try:
        load_model(lang_code) # This function handles already loaded state
        status = get_model_status()
        if status["status"] == "loaded":
             return StatusResponse(**status)
        else:
            # This case should ideally not happen if load_model doesn't raise
            raise HTTPException(status_code=500, detail="Model loading failed unexpectedly after request.")
    except Exception as e:
         logger.error(f"Failed to load model via API endpoint: {e}", exc_info=True)
         raise HTTPException(status_code=500, detail=f"Failed to load model: {e}")


@router.get(
    "/status",
    response_model=StatusResponse,
    summary="Get Model Status",
    description="Check if the TTS model is currently loaded in memory."
)
async def get_status():
    """Returns the loading status of the TTS model."""
    logger.debug("Received status request.")
    status = get_model_status()
    return StatusResponse(**status)