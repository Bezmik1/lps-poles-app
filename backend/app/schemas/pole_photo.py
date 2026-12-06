from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel
from datetime import datetime


# Общая настройка для всех схем (чтобы Python отдавал camelCase на фронтенд)
class BaseSchema(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        from_attributes=True
    )


class PolePhotoCreate(BaseSchema):
    image_url: str
    file_name: str
    pole_type: str
    material: str
    condition: str
    confidence: float
    latitude: float | None = None
    longitude: float | None = None
    comment: str | None = None


class PolePhotoUpdate(BaseSchema):
    image_url: str | None = None
    file_name: str | None = None
    pole_type: str | None = None
    material: str | None = None
    condition: str | None = None
    confidence: float | None = None
    latitude: float | None = None
    longitude: float | None = None
    comment: str | None = None


class PolePhotoResponse(BaseSchema):
    id: int
    image_url: str
    file_name: str
    pole_type: str
    material: str
    condition: str
    confidence: float
    latitude: float | None = None
    longitude: float | None = None
    comment: str | None = None
    uploaded_at: datetime
    uploaded_by: int | None = None