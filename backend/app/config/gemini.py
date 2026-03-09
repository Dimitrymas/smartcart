from pydantic import BaseModel, Field


class GeminiSettings(BaseModel):
    """Gemini AI configuration."""

    api_key: str = Field(...)
    model: str = Field(default="gemini-3-flash-preview")
    flash_model: str = Field(default="gemini-flash-lite-latest")
