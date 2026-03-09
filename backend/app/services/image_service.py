import io
from uuid import uuid4

import filetype
from PIL import Image

from app.extensions.errors.image import (
    ImageTooLargeError,
    ImageTooSmallError,
    InvalidImageTypeError,
)
from app.utils.minio import MinioFolder, MinioService


MIN_IMAGE_DIMENSION = 10
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB

ALLOWED_MIME_TYPES = frozenset({
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/avif",
    "image/gif",
    "image/heic",
    "image/heif",
})


class ImageService:
    """Service for validating and uploading images."""

    @classmethod
    async def upload_image(
        cls,
        folder: MinioFolder,
        image_bytes: bytes,
    ) -> str:
        """
        Validate and upload an image to MinIO storage.

        Performs the following steps:
        1. Validates file size against MAX_FILE_SIZE (10MB)
        2. Validates MIME type via magic bytes (filetype)
        3. Validates minimum dimensions (10x10) via Pillow
        4. Uploads original image to MinIO

        Note: Resizing and format conversion handled by imgix.

        Args:
            folder: Target folder in MinIO bucket (AVATARS, UPLOADS, etc.).
            image_bytes: Raw image bytes.

        Returns:
            Filename in format {uuid}.{extension}

        Raises:
            ImageTooLargeError: If file size exceeds MAX_FILE_SIZE.
            InvalidImageTypeError: If MIME type is not allowed.
            ImageTooSmallError: If image dimensions are below 10x10.
        """
        if len(image_bytes) > MAX_FILE_SIZE:
            raise ImageTooLargeError()

        kind = filetype.guess(image_bytes)
        if kind is None or kind.mime not in ALLOWED_MIME_TYPES:
            raise InvalidImageTypeError()

        cls._validate_dimensions(image_bytes)

        filename = f"{uuid4()}.{kind.extension}"

        await MinioService.upload_object(
            folder=folder,
            object_name=filename,
            file=image_bytes,
        )

        return filename

    @staticmethod
    def _validate_dimensions(image_bytes: bytes) -> None:
        """
        Validate image has minimum dimensions.

        Args:
            image_bytes: Raw image bytes.

        Raises:
            InvalidImageTypeError: If image cannot be opened.
            ImageTooSmallError: If dimensions are below 10x10.
        """
        try:
            img = Image.open(io.BytesIO(image_bytes))
        except Exception:
            raise InvalidImageTypeError()

        width, height = img.size
        if width < MIN_IMAGE_DIMENSION or height < MIN_IMAGE_DIMENSION:
            raise ImageTooSmallError()
