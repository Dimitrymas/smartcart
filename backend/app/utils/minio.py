import io
from enum import Enum

from miniopy_async import Minio
from strawberry.file_uploads import Upload

from app.config import load_settings


class MinioFolder(str, Enum):
    AVATARS = "avatars"
    UPLOADS = "uploads"
    PRODUCTS = "products"


class MinioService:
    _client = None

    @classmethod
    def _get_client(cls) -> Minio:
        if cls._client is None:
            config = load_settings()
            cls._client = Minio(
                config.minio.endpoint,
                access_key=config.minio.access_key,
                secret_key=config.minio.secret_key,
                secure=config.minio.secure,
                cert_check=False,
            )
        return cls._client

    @classmethod
    async def upload_object(
        cls,
        folder: MinioFolder,
        object_name: str,
        file: bytes,
    ) -> None:
        """
        Upload raw bytes to MinIO storage.

        Args:
            folder: Target folder in MinIO bucket.
            object_name: Name for the stored object.
            file: Raw bytes to upload.
        """
        config = load_settings()
        await cls._get_client().put_object(
            bucket_name=config.minio.bucket_name,
            object_name=f"{folder.value}/{object_name}",
            data=io.BytesIO(file),
            length=len(file),
        )

    @classmethod
    async def delete_object(cls, folder: MinioFolder, object_name: str) -> None:
        """
        Delete an object from MinIO storage.

        Args:
            folder: Folder containing the object.
            object_name: Name of the object to delete.
        """
        config = load_settings()
        await cls._get_client().remove_object(
            bucket_name=config.minio.bucket_name,
            object_name=f"{folder.value}/{object_name}",
        )

    @staticmethod
    def form_link(folder: MinioFolder, object_name: str) -> str:
        """
        Generate public URL for an object.

        Args:
            folder: Folder containing the object.
            object_name: Name of the object.

        Returns:
            Public URL for the object (e.g. via imgix).
        """
        config = load_settings()
        base_url = config.minio.public_url.rstrip("/")
        return f"{base_url}/{folder.value}/{object_name}"

    @staticmethod
    def form_file_name(upload: Upload, prefix: str) -> str:
        """
        Generate filename from upload with prefix.

        Args:
            upload: Strawberry Upload object.
            prefix: Prefix for the filename.

        Returns:
            Filename in format {prefix}.{extension}
        """
        ext = upload.filename.split(".")[-1] if "." in upload.filename else "bin"
        return f"{prefix}.{ext}"
