# app/routers/tts.py
import logging
import asyncio
import io
import numpy as np
import soundfile as sf
from fastapi import APIRouter, HTTPException, Depends, Request, Header # Added Header
from fastapi.responses import StreamingResponse
from typing import Optional # Added Optional
from pydub import AudioSegment # Import pydub

from app.models import TTSRequest
from app.core.tts_pipeline import get_pipeline

logger = logging.getLogger(__name__)
router = APIRouter()

# Dependency (no changes needed here)
async def check_model_loaded():
    pipeline = get_pipeline()
    if pipeline is None:
        logger.error("TTS request received but model is not loaded.")
        raise HTTPException(
            status_code=503,
            detail="TTS model is not loaded. Please load the model first."
        )
    return pipeline

# --- Helper for conversion ---
def convert_wav_to_mp3(wav_bytes: bytes, bitrate: str = "192k") -> bytes:
    """Converts WAV audio bytes to MP3 bytes using pydub."""
    try:
        wav_segment = AudioSegment.from_wav(io.BytesIO(wav_bytes))
        mp3_buffer = io.BytesIO()
        wav_segment.export(mp3_buffer, format="mp3", bitrate=bitrate)
        return mp3_buffer.getvalue()
    except Exception as e:
        # pydub might raise various errors, including FileNotFoundError if ffmpeg isn't found
        logger.error(f"Error during WAV to MP3 conversion: {e}", exc_info=True)
        raise RuntimeError(f"Failed to convert audio to MP3. Ensure FFmpeg is installed and accessible. Error: {e}")


@router.post(
    "/tts",
    # Response description updated
    description="Converts text to speech. Returns WAV by default, or MP3 if 'Accept: audio/mpeg' header is provided.",
    responses={
        200: {
            "content": {
                "audio/wav": {},
                "audio/mpeg": {} # Added MP3 content type
             },
            "description": "Successful TTS Generation (Wave or MP3 audio stream)",
        },
        400: {"description": "Invalid input parameters"},
        406: {"description": "Unsupported Accept header format"}, # Not Acceptable
        503: {"description": "Model not loaded"},
        500: {"description": "Internal server error during TTS or conversion"},
    }
    # response_class=StreamingResponse # Removed default, determined dynamically
)
async def generate_tts(
    request: Request,
    payload: TTSRequest,
    pipeline = Depends(check_model_loaded),
    # Check Accept header for desired format
    accept: Optional[str] = Header("audio/wav") # Default to WAV if not provided
):
    logger.info(f"Received TTS request: voice='{payload.voice}', speed={payload.speed}, Accept='{accept}'")

    # Determine desired output format
    output_format = "wav" # Default
    media_type = "audio/wav"
    if accept:
        # Simple check, could be more robust (e.g., check for */*, q-values)
        if "audio/mpeg" in accept.lower() or "audio/mp3" in accept.lower():
             output_format = "mp3"
             media_type = "audio/mpeg"
        elif "audio/wav" not in accept.lower() and "*" not in accept: # If they ask for something specific we don't support
            logger.warning(f"Unsupported Accept header: {accept}. Defaulting to WAV.")
            # Or raise an error:
            # raise HTTPException(status_code=406, detail=f"Unsupported media type in Accept header: {accept}. Only audio/wav and audio/mpeg are supported.")


    def _generate_audio_sync():
        # ... (synchronous generation logic remains the same) ...
        try:
            generator = pipeline(
                payload.text,
                voice=payload.voice,
                speed=payload.speed,
                split_pattern=payload.split_pattern
            )
            audio_chunks = []
            for i, (gs, ps, audio) in enumerate(generator):
                if audio is not None and len(audio) > 0:
                    audio_chunks.append(audio)
                else:
                    logger.warning(f"Received empty audio chunk at index {i}")

            if not audio_chunks:
                 logger.error("No audio data generated from the input text.")
                 raise ValueError("TTS generation resulted in no audio data.")

            concatenated_audio = np.concatenate(audio_chunks)
            return concatenated_audio

        except Exception as e:
            logger.error(f"Error during Vaccent TTS generation: {e}", exc_info=True)
            raise

    try:
        # Generate raw audio data (numpy array)
        loop = asyncio.get_event_loop()
        concatenated_audio = await loop.run_in_executor(
            None,
            _generate_audio_sync
        )

        # Write generated numpy array to an in-memory WAV buffer
        wav_buffer = io.BytesIO()
        sf.write(wav_buffer, concatenated_audio, 24000, format='WAV', subtype='PCM_16')
        wav_bytes = wav_buffer.getvalue() # Get the raw WAV bytes

        # --- Conversion Step ---
        if output_format == "mp3":
            logger.info("Converting generated WAV to MP3...")
            try:
                # Run conversion in executor as it might be CPU-bound
                mp3_bytes = await loop.run_in_executor(
                    None,
                    convert_wav_to_mp3, # Pass the conversion function
                    wav_bytes # Pass the WAV bytes as argument
                )
                logger.info("MP3 conversion successful.")
                final_audio_buffer = io.BytesIO(mp3_bytes)
            except Exception as conversion_error:
                # Catch errors from convert_wav_to_mp3 (like FFmpeg not found)
                 raise HTTPException(status_code=500, detail=f"Audio conversion failed: {conversion_error}")

        else: # Output is WAV
            logger.info("Using WAV format (default or requested).")
            final_audio_buffer = io.BytesIO(wav_bytes) # Use the original WAV bytes

        final_audio_buffer.seek(0)

        return StreamingResponse(final_audio_buffer, media_type=media_type)

    except ValueError as ve:
         raise HTTPException(status_code=500, detail=str(ve))
    except HTTPException: # Re-raise HTTPExceptions directly
        raise
    except Exception as e:
        logger.error(f"Unhandled error in TTS endpoint: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error during TTS processing: {e}")