from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    app_name: str = "KYC Verify API"
    app_version: str = "1.0.0"
    debug: bool = False

    # Supabase
    supabase_url: str
    supabase_service_key: str

    # AWS
    aws_access_key_id: str
    aws_secret_access_key: str
    aws_region: str = "ap-south-1"

    # Government APIs
    gstn_api_url: str = "https://api.gst.gov.in/commonapi/v1.1/search"
    pan_api_url: str = "https://eportal.incometax.gov.in/iec/services/rest/pan"
    pan_api_key: str = ""

    # Admin
    admin_secret: str = ""

    # Rate limiting
    rate_limit_per_minute: int = 60

    # CORS origins (comma-separated)
    allowed_origins: str = "http://localhost:3000"

    @property
    def cors_origins(self) -> list[str]:
        return [o.strip() for o in self.allowed_origins.split(",")]

    class Config:
        env_file = ".env"
        case_sensitive = False


@lru_cache()
def get_settings() -> Settings:
    return Settings()
