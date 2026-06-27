from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str
    secret_key: str
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 10080  # 7 days
    ollama_base_url: str = "http://ollama:11434"
    image_upload_dir: str = "/app/uploads"
    max_image_size_mb: int = 10
    usda_api_key: str = ""  # optional — raises rate limit from ~1000/day to higher

    class Config:
        env_file = ".env"


settings = Settings()
