from pydantic import BaseModel, ConfigDict, Field, model_validator


class PhoneLookupIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    phone: str | None = Field(default=None, max_length=20)
    email: str | None = Field(default=None, max_length=200)
    google_access_token: str | None = Field(default=None, max_length=4096)

    @model_validator(mode="after")
    def _one_id(self) -> "PhoneLookupIn":
        if not self.phone and not self.email and not self.google_access_token:
            raise ValueError("phone, email ou google_access_token requis")
        return self


class RegisterIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    phone: str | None = Field(default=None, max_length=20)
    email: str | None = Field(default=None, max_length=200)
    google_access_token: str | None = Field(default=None, max_length=4096)
    pin: str = Field(pattern=r"^\d{4}$")
    full_name: str = Field(min_length=1, max_length=200)
    role: str = Field(min_length=1, max_length=32)


class LoginIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    phone: str | None = Field(default=None, max_length=20)
    email: str | None = Field(default=None, max_length=200)
    google_access_token: str | None = Field(default=None, max_length=4096)
    pin: str = Field(pattern=r"^\d{4}$")

    @model_validator(mode="after")
    def _one_id(self) -> "LoginIn":
        if not self.phone and not self.email and not self.google_access_token:
            raise ValueError("phone, email ou google_access_token requis")
        return self
