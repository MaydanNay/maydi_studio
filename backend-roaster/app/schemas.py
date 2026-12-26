"""Request/response schemas for the AI Offer Roaster."""

from typing import Literal

from pydantic import BaseModel, Field, field_validator, model_validator


Severity = Literal["HIGH", "MED", "LOW"]
RoastMode = Literal["standard", "wow"]

BuyerRole = Literal[
    "CEO",
    "CFO",
    "CTO",
    "CMO",
    "Head of Sales",
    "Head of Marketing",
    "Founder",
    "Other",
]


class IcpContext(BaseModel):
    """Optional buyer context - sharply improves roast specificity."""

    niche: str | None = Field(
        default=None,
        max_length=120,
        description="Industry / niche, e.g. B2B EdTech",
        examples=["B2B SaaS для продаж"],
    )
    buyer_role: BuyerRole | None = Field(
        default=None,
        description="Primary decision-maker persona",
    )
    avg_check: str | None = Field(
        default=None,
        max_length=80,
        description="Average deal size / price point",
        examples=["80 000₽/мес", "$2k ARR"],
    )

    @field_validator("niche", "avg_check")
    @classmethod
    def strip_optional(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None

    def is_empty(self) -> bool:
        return not any([self.niche, self.buyer_role, self.avg_check])

    def as_prompt_block(self) -> str:
        if self.is_empty():
            return "ICP_CONTEXT: (not provided - infer carefully from offer, do not invent)"
        parts: list[str] = []
        if self.niche:
            parts.append(f"niche={self.niche}")
        if self.buyer_role:
            parts.append(f"buyer_role={self.buyer_role}")
        if self.avg_check:
            parts.append(f"avg_check={self.avg_check}")
        return "ICP_CONTEXT: " + "; ".join(parts)


class RoastRequest(BaseModel):
    """Accepts URL, offer copy, creative image, or any combination."""

    input: str = Field(
        default="",
        max_length=50_000,
        description="Landing page URL or offer copy text (optional if image is provided)",
        examples=["https://example.com", "Мы помогаем B2B-компаниям…"],
    )
    image: str | None = Field(
        default=None,
        description="Optional creative image as a data URL (image/jpeg|png|webp|gif)",
    )
    icp: IcpContext | None = Field(
        default=None,
        description="Optional ICP / buyer context for sharper critique",
    )
    mode: RoastMode = Field(
        default="standard",
        description="standard = fast model; wow = stronger model on roast pass",
    )

    @field_validator("input")
    @classmethod
    def strip_input(cls, value: str) -> str:
        return (value or "").strip()

    @field_validator("image")
    @classmethod
    def validate_image(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            return None
        if not cleaned.startswith("data:image/"):
            raise ValueError("image must be a data URL starting with data:image/")
        if len(cleaned) > 8_000_000:
            raise ValueError("image is too large (max ~6MB)")
        return cleaned

    @model_validator(mode="after")
    def require_input_or_image(self) -> "RoastRequest":
        if not self.input and not self.image:
            raise ValueError("Provide a URL/offer text and/or an image creative")
        return self


class RoastObjection(BaseModel):
    id: str = Field(..., description="Zero-padded objection id, e.g. '01'")
    title: str = Field(..., description="Short objection headline")
    severity: Severity
    detail: str = Field(..., description="Why this blocks conversion for a B2B buyer")


class RoastResponse(BaseModel):
    objections: list[RoastObjection] = Field(..., min_length=1, max_length=5)
    source: str = Field(..., description="Normalized URL or Direct Offer Copy")
    mode: RoastMode = "standard"
    engine: str | None = Field(
        default=None,
        description="Model used for the roast pass",
    )


class HealthResponse(BaseModel):
    status: str = "ok"
    service: str = "ai-offer-roaster"
    openai_configured: bool | None = None


class LeadRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    contact: str = Field(..., min_length=2, max_length=200)
    source: Literal["ai_roaster", "booking", "footer", "partner", "other"] = "booking"
    roast_source: str | None = Field(default=None, max_length=500)
    objection_titles: list[str] = Field(default_factory=list, max_length=5)
    niche: str | None = Field(default=None, max_length=120)
    buyer_role: str | None = Field(default=None, max_length=80)
    # Партнёрская заявка (/partners): «с какими бизнесами работаете», режим страницы, согласие на ПДн.
    note: str | None = Field(default=None, max_length=1000)
    partner_mode: Literal["referral", "resale", "both"] | None = None
    consent: bool = False
    plan: str | None = Field(default=None, max_length=200)
    # Формат не проверяем: из-за опечатки в необязательном поле заявка теряться не должна.
    email: str | None = Field(default=None, max_length=200)
    # Ловушка для ботов: настоящая форма оставляет поле пустым.
    website: str | None = Field(default=None, max_length=200)

    @field_validator("roast_source", mode="before")
    @classmethod
    def cut_roast_source(cls, value: object) -> object:
        """Длинная ссылка с метками не должна отклонять заявку."""
        return value[:500] if isinstance(value, str) else value

    @field_validator("name", "contact")
    @classmethod
    def strip_required(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("must not be empty")
        return cleaned

    @model_validator(mode="after")
    def partner_needs_consent(self) -> "LeadRequest":
        if self.source == "partner" and not self.consent:
            raise ValueError("consent is required for partner leads")
        return self

    @field_validator("objection_titles")
    @classmethod
    def clean_titles(cls, value: list[str]) -> list[str]:
        return [t.strip() for t in value if t and t.strip()][:5]


class LeadResponse(BaseModel):
    ok: bool = True
    id: str
    telegram_notified: bool = False


class AdminLoginRequest(BaseModel):
    password: str = Field(..., min_length=1, max_length=200)


class AdminMeResponse(BaseModel):
    ok: bool = True
    authenticated: bool = True


class ProjectPreview(BaseModel):
    w: int = 360
    h: int = 220


class ProjectPayload(BaseModel):
    slug: str = ""
    name: str = Field(..., min_length=1, max_length=200)
    tag: str = ""
    blurb: str = ""
    headlineLines: list[str] = Field(default_factory=list)
    url: str = ""
    year: str = ""
    role: str = ""
    note: str = ""
    galleryText: list[str] = Field(default_factory=lambda: ["", ""])
    hero: str = Field(..., min_length=1)
    heroSize: str = "14vw"
    heroTone: Literal["dark", "light"] = "dark"
    overlay: str | None = None
    gallery: list[str] = Field(default_factory=list)
    preview: ProjectPreview = Field(default_factory=ProjectPreview)


class ProjectResponse(ProjectPayload):
    sortOrder: int = 0


class ProjectListResponse(BaseModel):
    projects: list[ProjectResponse]


class ProjectMoveRequest(BaseModel):
    direction: Literal[-1, 1]


class ProjectUpsertRequest(ProjectPayload):
    previousSlug: str | None = None


class MediaUploadResponse(BaseModel):
    url: str


class LeadListItem(BaseModel):
    id: str
    createdAt: str
    ip: str | None = None
    name: str
    contact: str
    source: str
    roastSource: str | None = None
    objectionTitles: list[str] = Field(default_factory=list)
    niche: str | None = None
    buyerRole: str | None = None
    note: str | None = None
    partnerMode: str | None = None
    plan: str | None = None
    email: str | None = None


class LeadListResponse(BaseModel):
    leads: list[LeadListItem]
