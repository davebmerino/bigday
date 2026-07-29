from fastapi import FastAPI, APIRouter, HTTPException, Depends, Header, Request
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import asyncio
import resend
import jwt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

resend.api_key = os.environ.get('RESEND_API_KEY')
SENDER_EMAIL = os.environ.get('SENDER_EMAIL', 'onboarding@resend.dev')
RECIPIENT_EMAIL = os.environ.get('RECIPIENT_EMAIL', 'wedding@example.com')

ADMIN_USERNAME = os.environ.get('ADMIN_USERNAME', 'admin')
ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', 'wedding2024')
JWT_SECRET = os.environ.get('JWT_SECRET', 'default-secret')

app = FastAPI()
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


# ==================== MODELS ====================

class GuestInfo(BaseModel):
    name: str
    email: EmailStr
    contact: str
    status: str


class RSVPSubmission(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    invite_id: Optional[str] = None
    primary_guest: GuestInfo
    additional_guests: List[GuestInfo] = []
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class RSVPRequest(BaseModel):
    invite_id: Optional[str] = None
    primary_guest: GuestInfo
    additional_guests: List[GuestInfo] = []


class Invite(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: Optional[str] = None
    contact: Optional[str] = None
    number_of_guests: int = 1
    notes: Optional[str] = ""
    has_responded: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class InviteRequest(BaseModel):
    name: str
    email: Optional[str] = None
    contact: Optional[str] = None
    number_of_guests: int = 1
    notes: Optional[str] = ""


class LoginRequest(BaseModel):
    username: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


# ==================== AUTH ====================

def create_access_token(username: str) -> str:
    payload = {
        "username": username,
        "exp": datetime.now(timezone.utc) + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")


def verify_token(authorization: Optional[str] = Header(None)):
    if not authorization:
        raise HTTPException(status_code=401, detail="Authorization required")
    try:
        token = authorization.replace("Bearer ", "")
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        return payload["username"]
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


# ==================== ROUTES ====================

@api_router.get("/")
async def root():
    return {"message": "Wedding Website API"}


@api_router.post("/admin/login", response_model=TokenResponse)
async def admin_login(request: LoginRequest):
    if request.username != ADMIN_USERNAME or request.password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_access_token(request.username)
    return TokenResponse(access_token=token)


@api_router.get("/invites/{invite_id}", response_model=Invite)
async def get_invite(invite_id: str):
    """Public endpoint - Get invite details by ID for personalized landing page"""
    invite = await db.invites.find_one({"id": invite_id}, {"_id": 0})
    if not invite:
        raise HTTPException(status_code=404, detail="Invite not found")
    if isinstance(invite.get('created_at'), str):
        invite['created_at'] = datetime.fromisoformat(invite['created_at'])
    return invite


@api_router.get("/admin/invites", response_model=List[Invite])
async def list_invites(username: str = Depends(verify_token)):
    """Admin only - List all invites"""
    invites = await db.invites.find({}, {"_id": 0}).to_list(1000)
    for invite in invites:
        if isinstance(invite.get('created_at'), str):
            invite['created_at'] = datetime.fromisoformat(invite['created_at'])
    return invites


@api_router.post("/admin/invites", response_model=Invite)
async def create_invite(request: InviteRequest, username: str = Depends(verify_token)):
    """Admin only - Create a new invite"""
    invite = Invite(**request.model_dump())
    doc = invite.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.invites.insert_one(doc)
    logger.info(f"Invite created for {invite.name}")
    return invite


@api_router.post("/admin/invites/bulk", response_model=List[Invite])
async def bulk_create_invites(requests: List[InviteRequest], username: str = Depends(verify_token)):
    """Admin only - Bulk create invites from CSV import"""
    created_invites = []
    for req in requests:
        invite = Invite(**req.model_dump())
        doc = invite.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        await db.invites.insert_one(doc)
        created_invites.append(invite)
    logger.info(f"Bulk created {len(created_invites)} invites")
    return created_invites


@api_router.post("/admin/invites/{invite_id}/send-email")
async def send_invite_email(invite_id: str, request: Request, username: str = Depends(verify_token)):
    """Admin only - Send invitation email to a specific guest"""
    invite = await db.invites.find_one({"id": invite_id}, {"_id": 0})
    if not invite:
        raise HTTPException(status_code=404, detail="Invite not found")
    
    if not invite.get('email'):
        raise HTTPException(status_code=400, detail="Guest has no email address")
    
    # Get frontend URL from request origin or use a default
    body = await request.json()
    frontend_url = body.get('frontend_url', 'https://your-wedding-site.com')
    invite_url = f"{frontend_url}/{invite_id}"
    
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head><style>
        body {{ font-family: Georgia, serif; line-height: 1.6; color: #4A5D45; background: #FAF9F6; margin: 0; padding: 0; }}
        .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
        .card {{ background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }}
        .header {{ background: #6B7F63; color: white; padding: 50px 30px; text-align: center; }}
        .header h1 {{ margin: 0; font-size: 42px; font-style: italic; font-weight: 300; }}
        .header p {{ margin: 10px 0 0 0; font-size: 14px; letter-spacing: 3px; text-transform: uppercase; opacity: 0.9; }}
        .content {{ padding: 40px 30px; text-align: center; }}
        .greeting {{ font-size: 28px; color: #4A5D45; margin-bottom: 20px; font-style: italic; }}
        .message {{ font-size: 16px; color: #6B7F63; line-height: 1.8; margin-bottom: 30px; }}
        .details {{ background: #F5F5F0; padding: 25px; border-radius: 8px; margin: 30px 0; }}
        .details p {{ margin: 8px 0; color: #4A5D45; }}
        .details .label {{ font-size: 12px; text-transform: uppercase; letter-spacing: 2px; color: #8B9D83; margin-bottom: 5px; }}
        .details .value {{ font-size: 18px; font-weight: 600; }}
        .btn {{ display: inline-block; background: #8B9D83; color: white !important; padding: 15px 40px; text-decoration: none; border-radius: 30px; font-weight: 500; letter-spacing: 1px; margin: 20px 0; }}
        .footer {{ padding: 20px 30px; text-align: center; color: #9BAA92; font-size: 12px; }}
    </style></head>
    <body>
        <div class="container">
            <div class="card">
                <div class="header">
                    <h1>You're Invited</h1>
                    <p>Save the Date</p>
                </div>
                <div class="content">
                    <p class="greeting">Dear {invite['name']},</p>
                    <p class="message">
                        With joyful hearts, we invite you to celebrate our wedding day. 
                        Your presence would mean the world to us as we begin this new chapter together.
                    </p>
                    <div class="details">
                        <div style="margin-bottom: 15px;">
                            <div class="label">Date</div>
                            <div class="value">Saturday, June 15, 2024</div>
                        </div>
                        <div style="margin-bottom: 15px;">
                            <div class="label">Time</div>
                            <div class="value">4:00 PM</div>
                        </div>
                        <div>
                            <div class="label">Venue</div>
                            <div class="value">The Garden Estate</div>
                            <p style="margin: 5px 0; font-size: 14px; color: #8B9D83;">123 Celebration Lane, Beverly Hills, CA</p>
                        </div>
                    </div>
                    <p class="message">
                        Please RSVP at your earliest convenience so we can properly prepare for our special day.
                    </p>
                    <a href="{invite_url}" class="btn">View Invitation & RSVP</a>
                </div>
                <div class="footer">
                    <p>With love,<br/>The Couple</p>
                </div>
            </div>
        </div>
    </body>
    </html>
    """
    
    email_params = {
        "from": SENDER_EMAIL,
        "to": [invite['email']],
        "subject": f"You're Invited to Our Wedding, {invite['name']}!",
        "html": html_content
    }
    
    try:
        await asyncio.to_thread(resend.Emails.send, email_params)
        logger.info(f"Invite email sent to {invite['email']}")
        return {"success": True, "message": f"Invitation sent to {invite['email']}"}
    except Exception as e:
        logger.error(f"Failed to send invite email: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to send email: {str(e)}")


@api_router.delete("/admin/invites/{invite_id}")
async def delete_invite(invite_id: str, username: str = Depends(verify_token)):
    """Admin only - Delete an invite"""
    result = await db.invites.delete_one({"id": invite_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Invite not found")
    return {"success": True}


@api_router.post("/rsvp", response_model=RSVPSubmission)
async def submit_rsvp(request: RSVPRequest):
    try:
        rsvp_dict = request.model_dump()
        rsvp_obj = RSVPSubmission(**rsvp_dict)
        doc = rsvp_obj.model_dump()
        doc['timestamp'] = doc['timestamp'].isoformat()
        await db.rsvp_submissions.insert_one(doc)
        logger.info(f"RSVP saved for {rsvp_obj.primary_guest.name}")

        if rsvp_obj.invite_id:
            await db.invites.update_one(
                {"id": rsvp_obj.invite_id},
                {"$set": {"has_responded": True}}
            )

        total_guests = 1 + len(rsvp_obj.additional_guests)
        coming_count = sum(
            1 for g in [rsvp_obj.primary_guest] + rsvp_obj.additional_guests
            if g.status == "coming"
        )

        guests_html = f"""
        <div style="margin: 20px 0; padding: 15px; background: #F5F5F0; border-radius: 8px;">
            <h3 style="color: #4A5D45; margin: 0 0 10px 0;">Primary Guest</h3>
            <p style="margin: 5px 0;"><strong>Name:</strong> {rsvp_obj.primary_guest.name}</p>
            <p style="margin: 5px 0;"><strong>Email:</strong> {rsvp_obj.primary_guest.email}</p>
            <p style="margin: 5px 0;"><strong>Contact:</strong> {rsvp_obj.primary_guest.contact}</p>
            <p style="margin: 5px 0;"><strong>Status:</strong> {rsvp_obj.primary_guest.status.replace('_', ' ').title()}</p>
        </div>
        """

        if rsvp_obj.additional_guests:
            for idx, guest in enumerate(rsvp_obj.additional_guests, 1):
                guests_html += f"""
                <div style="margin: 20px 0; padding: 15px; background: #F5F5F0; border-radius: 8px;">
                    <h3 style="color: #4A5D45; margin: 0 0 10px 0;">Additional Guest {idx}</h3>
                    <p style="margin: 5px 0;"><strong>Name:</strong> {guest.name}</p>
                    <p style="margin: 5px 0;"><strong>Email:</strong> {guest.email}</p>
                    <p style="margin: 5px 0;"><strong>Contact:</strong> {guest.contact}</p>
                    <p style="margin: 5px 0;"><strong>Status:</strong> {guest.status.replace('_', ' ').title()}</p>
                </div>
                """

        html_content = f"""
        <!DOCTYPE html>
        <html><head><style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #4A5D45; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
            .header {{ background: #6B7F63; color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }}
            .content {{ background: white; padding: 30px; border: 1px solid #E8E6DC; border-radius: 0 0 8px 8px; }}
            .summary {{ background: #8B9D83; color: white; padding: 15px; border-radius: 8px; margin: 20px 0; text-align: center; }}
        </style></head>
        <body><div class="container">
            <div class="header"><h1 style="margin: 0; font-size: 28px;">New RSVP Submission</h1></div>
            <div class="content">
                <div class="summary"><h2 style="margin: 0; font-size: 20px;">{coming_count} of {total_guests} guest(s) attending</h2></div>
                {guests_html}
                <p style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #E8E6DC; color: #9BAA92; font-size: 14px;">Submitted on {rsvp_obj.timestamp.strftime('%B %d, %Y at %I:%M %p')}</p>
            </div>
        </div></body></html>
        """

        email_params = {
            "from": SENDER_EMAIL,
            "to": [RECIPIENT_EMAIL],
            "subject": f"New RSVP: {rsvp_obj.primary_guest.name} + {len(rsvp_obj.additional_guests)} guest(s)",
            "html": html_content
        }

        try:
            await asyncio.to_thread(resend.Emails.send, email_params)
            logger.info(f"Email notification sent to {RECIPIENT_EMAIL}")
        except Exception as e:
            logger.error(f"Failed to send email: {str(e)}")

        return rsvp_obj

    except Exception as e:
        logger.error(f"Error submitting RSVP: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.get("/admin/rsvp", response_model=List[RSVPSubmission])
async def get_rsvp_submissions(username: str = Depends(verify_token)):
    """Admin only - Get all RSVP submissions"""
    try:
        submissions = await db.rsvp_submissions.find({}, {"_id": 0}).to_list(1000)
        for submission in submissions:
            if isinstance(submission['timestamp'], str):
                submission['timestamp'] = datetime.fromisoformat(submission['timestamp'])
        return submissions
    except Exception as e:
        logger.error(f"Error fetching RSVPs: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
