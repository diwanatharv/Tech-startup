from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    env: str = "development"
    allowed_origins: str = "http://localhost:3000"
    ip_hash_salt: str = "dev-salt-change-me"
    engine_timeout_seconds: int = 60
    cache_max_entries: int = 500
    rate_limit_per_minute: int = 60

    @property
    def cors_origins(self) -> list[str]:
        return [o.strip() for o in self.allowed_origins.split(",") if o.strip()]


settings = Settings()
