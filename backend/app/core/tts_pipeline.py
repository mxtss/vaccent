# app/core/tts_pipeline.py
import logging
import gc
from kokoro import KPipeline
from typing import Optional, Any

logger = logging.getLogger(__name__)

# Global variable to hold the pipeline instance
# Using a simple dictionary for state management here
pipeline_state = {"pipeline": None, "lang_code": None}

def load_model(lang_code: str = 'b'):
    """Loads the KPipeline model into the global state."""
    if pipeline_state["pipeline"] is None:
        logger.info(f"Loading Vaccent TTS model for lang_code='{lang_code}'...")
        try:
            pipeline_state["pipeline"] = KPipeline(lang_code=lang_code)
            logger.info("Kokoro model running on: %s", pipeline_state["pipeline"].model.device)
            pipeline_state["lang_code"] = lang_code
            logger.info("Vaccent TTS model loaded successfully.")
        except Exception as e:
            logger.error(f"Error loading Vaccent TTS model: {e}", exc_info=True)
            pipeline_state["pipeline"] = None # Ensure it's None if loading fails
            pipeline_state["lang_code"] = None
            raise  # Re-raise the exception to signal failure
    elif pipeline_state["lang_code"] != lang_code:
         logger.warning(f"Model already loaded, but with different lang_code ('{pipeline_state['lang_code']}'). Unloading and reloading with '{lang_code}'.")
         unload_model() # Unload existing model first
         load_model(lang_code) # Recursively call to load the new one

    else:
         logger.info("Vaccent TTS model already loaded.")

def unload_model():
    """Unloads the KPipeline model and hints at garbage collection."""
    if pipeline_state["pipeline"] is not None:
        logger.info("Unloading Vaccent TTS model...")
        pipeline_state["pipeline"] = None
        pipeline_state["lang_code"] = None
        gc.collect() # Hint to Python's garbage collector
        logger.info("Vaccent TTS model unloaded.")
        return True
    else:
        logger.info("Vaccent TTS model is not currently loaded.")
        return False

def get_pipeline() -> Optional[KPipeline]:
    """Returns the loaded pipeline instance."""
    return pipeline_state["pipeline"]

def get_model_status() -> dict:
    """Returns the current status of the model."""
    if pipeline_state["pipeline"] is not None:
        return {"status": "loaded", "lang_code": pipeline_state["lang_code"]}
    else:
        return {"status": "unloaded", "lang_code": None}