"""Secure image URL validation, download, and preprocessing helpers."""

from io import BytesIO
import ipaddress
import socket
from urllib.parse import urlparse

from config import ALLOWED_IMAGE_FORMATS, settings


class InvalidImageUrlError(ValueError):
    """Raised when the supplied image URL is invalid, non-HTTPS, or unsafe."""


class ImageDownloadError(RuntimeError):
    """Raised when fetching the image bytes over HTTPS fails."""


class UnsupportedImageFormatError(ValueError):
    """Raised when downloaded bytes are not a valid supported image format."""


def _is_disallowed_ip(ip_str: str) -> bool:
    try:
        ip_obj = ipaddress.ip_address(ip_str)
    except ValueError:
        return True
    return (
        ip_obj.is_private
        or ip_obj.is_loopback
        or ip_obj.is_link_local
        or ip_obj.is_multicast
        or ip_obj.is_reserved
        or ip_obj.is_unspecified
    )


def validate_image_url(image_url: str, *, resolve_dns: bool = False) -> str:
    """Validate that image_url is a public HTTPS URL (protects against SSRF)."""
    raw = str(image_url or "").strip()
    if not raw or len(raw) > 1000:
        raise InvalidImageUrlError("imageUrl must be between 8 and 1000 characters.")

    parsed = urlparse(raw)
    if parsed.scheme.lower() != "https" or not parsed.netloc or not parsed.hostname:
        raise InvalidImageUrlError("imageUrl must be a valid HTTPS URL.")

    hostname = parsed.hostname.lower().strip(".")
    if hostname in {"localhost", "localhost.localdomain"} or hostname.endswith(".local"):
        raise InvalidImageUrlError("Localhost and internal hostnames are not allowed.")

    # Reject literal private/loopback IP addresses
    try:
        ip_obj = ipaddress.ip_address(hostname)
    except ValueError:
        ip_obj = None

    if ip_obj is not None and _is_disallowed_ip(hostname):
        raise InvalidImageUrlError("Private or loopback IP addresses are not allowed.")

    if resolve_dns:
        try:
            addr_info = socket.getaddrinfo(hostname, None, type=socket.SOCK_STREAM)
        except socket.gaierror as exc:
            raise ImageDownloadError(f"Could not resolve image host '{hostname}'.") from exc
        for entry in addr_info:
            resolved_ip = entry[4][0]
            if _is_disallowed_ip(resolved_ip):
                raise InvalidImageUrlError(
                    f"Image host '{hostname}' resolved to a restricted network address."
                )

    return parsed.geturl()


def decode_and_validate_image(raw_bytes: bytes):
    """Decode raw bytes into a sanitized RGB PIL Image, validating format and size."""
    if not raw_bytes:
        raise UnsupportedImageFormatError("Downloaded image file is empty.")
    if len(raw_bytes) > settings.max_image_bytes:
        raise UnsupportedImageFormatError(
            f"Image exceeds maximum allowed size of {settings.max_image_bytes} bytes."
        )

    try:
        from PIL import Image, ImageOps, UnidentifiedImageError
    except ImportError as exc:
        raise RuntimeError(
            "Pillow is required for image preprocessing. Install requirements.txt."
        ) from exc

    try:
        with Image.open(BytesIO(raw_bytes)) as img:
            img_format = (img.format or "").upper()
            if img_format not in ALLOWED_IMAGE_FORMATS:
                raise UnsupportedImageFormatError(
                    f"Unsupported image format '{img_format or 'unknown'}'. "
                    f"Supported formats: {', '.join(sorted(ALLOWED_IMAGE_FORMATS))}."
                )
            img.load()
            transposed = ImageOps.exif_transpose(img)
            return transposed.convert("RGB")
    except UnsupportedImageFormatError:
        raise
    except (UnidentifiedImageError, OSError) as exc:
        raise UnsupportedImageFormatError(
            "Downloaded file could not be decoded as a valid image."
        ) from exc


def load_image_from_url(
    image_url: str,
    *,
    timeout_sec: float | None = None,
    max_bytes: int | None = None,
):
    """Securely download an HTTPS image (e.g., Cloudinary URL) and return an RGB PIL Image."""
    clean_url = validate_image_url(image_url, resolve_dns=True)
    effective_timeout = timeout_sec if timeout_sec is not None else settings.image_fetch_timeout_sec
    effective_max_bytes = max_bytes if max_bytes is not None else settings.max_image_bytes

    try:
        import httpx
    except ImportError as exc:
        raise RuntimeError(
            "httpx is required to download complaint images. Install requirements.txt."
        ) from exc

    chunks: list[bytes] = []
    total_bytes = 0

    try:
        with httpx.Client(
            timeout=httpx.Timeout(effective_timeout),
            follow_redirects=True,
            max_redirects=3,
        ) as client:
            with client.stream("GET", clean_url) as response:
                # Re-validate final redirected URL host/scheme
                validate_image_url(str(response.url), resolve_dns=True)

                if response.status_code >= 400:
                    raise ImageDownloadError(
                        f"Failed to download image (HTTP {response.status_code})."
                    )

                content_type = (response.headers.get("content-type") or "").split(";")[0].strip().lower()
                if content_type and not content_type.startswith("image/"):
                    raise UnsupportedImageFormatError(
                        f"URL returned non-image Content-Type '{content_type}'."
                    )

                content_length = response.headers.get("content-length")
                if content_length and content_length.isdigit() and int(content_length) > effective_max_bytes:
                    raise UnsupportedImageFormatError(
                        f"Image exceeds maximum allowed size of {effective_max_bytes} bytes."
                    )

                for chunk in response.iter_bytes(chunk_size=65536):
                    total_bytes += len(chunk)
                    if total_bytes > effective_max_bytes:
                        raise UnsupportedImageFormatError(
                            f"Image exceeds maximum allowed size of {effective_max_bytes} bytes."
                        )
                    chunks.append(chunk)
    except (InvalidImageUrlError, UnsupportedImageFormatError, ImageDownloadError):
        raise
    except httpx.TimeoutException as exc:
        raise ImageDownloadError("Timed out downloading image from URL.") from exc
    except httpx.HTTPError as exc:
        raise ImageDownloadError(f"Network error downloading image: {exc}") from exc

    return decode_and_validate_image(b"".join(chunks))
