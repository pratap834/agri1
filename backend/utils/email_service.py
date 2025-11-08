"""
Email Service using Gmail SMTP
Sends automated prediction reports to users via email
"""
import smtplib
import json
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import Optional, Dict
from datetime import datetime

# Gmail SMTP Configuration
SMTP_SERVER = "smtp.gmail.com"
SMTP_PORT = 587
SENDER_EMAIL = "cloudykumar2004@gmail.com"
SENDER_PASSWORD = "nmue wpor agqw wbac"  # App-specific password


def parse_json_from_gemini(gemini_response: str) -> Dict:
    """
    Parse JSON from Gemini response, handling markdown code blocks and extra text
    """
    try:
        # Try direct JSON parse first
        return json.loads(gemini_response)
    except json.JSONDecodeError:
        # Look for JSON within markdown code blocks
        if "```json" in gemini_response:
            start = gemini_response.find("```json") + 7
            end = gemini_response.find("```", start)
            json_str = gemini_response[start:end].strip()
            return json.loads(json_str)
        elif "```" in gemini_response:
            start = gemini_response.find("```") + 3
            end = gemini_response.find("```", start)
            json_str = gemini_response[start:end].strip()
            return json.loads(json_str)
        else:
            # Try to find JSON object within the text
            start = gemini_response.find("{")
            end = gemini_response.rfind("}") + 1
            if start != -1 and end > start:
                json_str = gemini_response[start:end]
                return json.loads(json_str)
            else:
                raise ValueError("No valid JSON found in Gemini response")


def create_html_email(subject: str, body_text: str, prediction_type: str) -> str:
    """
    Create HTML email with professional styling and clean formatting
    """
    # Convert line breaks to proper paragraphs
    paragraphs = body_text.split('\n\n')
    body_html = ''
    
    for para in paragraphs:
        # Skip empty paragraphs
        if not para.strip():
            continue
            
        # Handle bullet points (lines starting with -, •, or *)
        if para.strip().startswith(('-', '•', '*')):
            items = para.strip().split('\n')
            body_html += '<ul style="margin: 10px 0; padding-left: 20px;">'
            for item in items:
                clean_item = item.lstrip('-•* ').strip()
                if clean_item:
                    body_html += f'<li style="margin: 5px 0;">{clean_item}</li>'
            body_html += '</ul>'
        # Handle numbered lists
        elif para.strip()[0].isdigit() and ('. ' in para or ') ' in para):
            items = para.strip().split('\n')
            body_html += '<ol style="margin: 10px 0; padding-left: 20px;">'
            for item in items:
                # Remove number prefix
                clean_item = item.split('.', 1)[-1].split(')', 1)[-1].strip()
                if clean_item:
                    body_html += f'<li style="margin: 5px 0;">{clean_item}</li>'
            body_html += '</ol>'
        else:
            # Regular paragraph - replace single line breaks with <br>
            para_html = para.replace('\n', '<br>')
            body_html += f'<p style="margin: 15px 0; line-height: 1.6;">{para_html}</p>'
    
    html_template = f"""
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body {{
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 800px;
            margin: 0 auto;
            padding: 0;
            background-color: #f4f4f4;
        }}
        .email-container {{
            background: #ffffff;
            margin: 20px auto;
            border-radius: 10px;
            overflow: hidden;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }}
        .header {{
            background: linear-gradient(135deg, #10b981 0%, #059669 100%);
            color: white;
            padding: 30px;
            text-align: center;
        }}
        .header h1 {{
            margin: 0;
            font-size: 28px;
            font-weight: 600;
        }}
        .header p {{
            margin: 5px 0 0 0;
            font-size: 14px;
            opacity: 0.9;
        }}
        .content {{
            padding: 30px;
            background: #ffffff;
        }}
        .content h2 {{
            color: #059669;
            font-size: 22px;
            margin-top: 0;
            margin-bottom: 20px;
        }}
        .prediction-badge {{
            display: inline-block;
            background: #10b981;
            color: white;
            padding: 6px 14px;
            border-radius: 20px;
            font-size: 13px;
            margin-bottom: 15px;
            font-weight: 500;
        }}
        .content p {{
            margin: 15px 0;
            line-height: 1.6;
        }}
        .content ul, .content ol {{
            margin: 10px 0;
            padding-left: 20px;
        }}
        .content li {{
            margin: 5px 0;
            line-height: 1.5;
        }}
        .footer {{
            background: #f9fafb;
            padding: 20px 30px;
            text-align: center;
            border-top: 1px solid #e5e7eb;
        }}
        .footer p {{
            margin: 5px 0;
            font-size: 12px;
            color: #6b7280;
        }}
        .timestamp {{
            color: #9ca3af;
            font-size: 12px;
            margin-top: 25px;
            padding-top: 15px;
            border-top: 1px solid #e5e7eb;
            text-align: center;
        }}
        .cta-button {{
            display: inline-block;
            background: #10b981;
            color: white;
            padding: 12px 24px;
            border-radius: 6px;
            text-decoration: none;
            margin: 15px 0;
            font-weight: 500;
        }}
    </style>
</head>
<body>
    <div class="email-container">
        <div class="header">
            <h1>🌾 FarmWise Agricultural AI</h1>
            <p>Smart Farming Solutions</p>
        </div>
        <div class="content">
            <span class="prediction-badge">{prediction_type}</span>
            <h2>{subject}</h2>
            {body_html}
            <div class="timestamp">
                Report generated on {datetime.now().strftime("%B %d, %Y at %I:%M %p")}
            </div>
        </div>
        <div class="footer">
            <p><strong>FarmWise Agricultural AI</strong></p>
            <p>This is an automated report. Please do not reply to this email.</p>
            <p>For support, visit our dashboard or contact your agricultural advisor.</p>
        </div>
    </div>
</body>
</html>
"""
    return html_template


def send_email(
    recipient_email: str,
    subject: str,
    body_text: str,
    prediction_type: str = "General Prediction"
) -> bool:
    """
    Send email via Gmail SMTP with enhanced error handling
    
    Args:
        recipient_email: Email address of the recipient
        subject: Email subject line
        body_text: Plain text body (will be converted to HTML)
        prediction_type: Type of prediction (for badge display)
    
    Returns:
        bool: True if email sent successfully, False otherwise
    """
    try:
        if not recipient_email or not "@" in recipient_email:
            print(f"⚠️  Invalid email address: {recipient_email}")
            return False
        
        if not SENDER_EMAIL or not SENDER_PASSWORD:
            print(f"❌ Email credentials not configured")
            return False
        
        print(f"📧 Attempting to send email to {recipient_email}...")
        
        # Create message
        message = MIMEMultipart("alternative")
        message["From"] = SENDER_EMAIL
        message["To"] = recipient_email
        message["Subject"] = subject
        
        # Create both plain text and HTML versions
        plain_text = MIMEText(body_text, "plain")
        message.attach(plain_text)
        
        # Create HTML content
        html_content = create_html_email(subject, body_text, prediction_type)
        html_part = MIMEText(html_content, "html")
        message.attach(html_part)
        
        # Connect to Gmail SMTP server with timeout
        print(f"🔗 Connecting to Gmail SMTP server...")
        with smtplib.SMTP(SMTP_SERVER, SMTP_PORT, timeout=30) as server:
            print(f"🔐 Starting TLS encryption...")
            server.starttls()  # Enable TLS encryption
            
            print(f"🔑 Authenticating with Gmail...")
            server.login(SENDER_EMAIL, SENDER_PASSWORD)
            
            print(f"📤 Sending email...")
            server.send_message(message)
        
        print(f"✅ Email sent successfully to {recipient_email}")
        return True
        
    except smtplib.SMTPAuthenticationError as e:
        print(f"❌ SMTP Authentication failed: {str(e)}")
        print(f"   Check if Gmail app password is correct")
        return False
    except smtplib.SMTPConnectError as e:
        print(f"❌ SMTP Connection failed: {str(e)}")
        print(f"   Check internet connection and Gmail SMTP settings")
        return False
    except smtplib.SMTPRecipientsRefused as e:
        print(f"❌ Recipient email refused: {str(e)}")
        return False
    except Exception as e:
        print(f"❌ Failed to send email to {recipient_email}: {str(e)}")
        import traceback
        traceback.print_exc()
        return False


async def send_prediction_email(
    user_email: str,
    email_content: str,
    prediction_type: str,
    farmer_name: str = "Farmer"
) -> bool:
    """
    Send prediction report email with clean formatting
    
    Args:
        user_email: Recipient email address
        email_content: JSON string with subject and body, or plain text
        prediction_type: Type of prediction for badge display
        farmer_name: Name of the farmer for personalization
    
    Returns:
        bool: True if email sent successfully
    """
    try:
        # Try to parse email_content as JSON first
        try:
            email_data = parse_json_from_gemini(email_content)
            subject = email_data.get('subject', f'{prediction_type} Report')
            body = email_data.get('body', email_content)
        except (json.JSONDecodeError, ValueError, KeyError) as e:
            print(f"⚠️  Could not parse JSON from email content, using as plain text: {e}")
            # If parsing fails, use email_content as body and prediction_type as subject
            subject = prediction_type
            body = email_content
        
        # Clean up the body text - remove any remaining markdown or formatting issues
        body = body.strip()
        
        # Remove any JSON artifacts that might have leaked through
        body = body.replace('\\n', '\n')  # Convert escaped newlines to actual newlines
        body = body.replace('\\"', '"')   # Unescape quotes
        
        # Send email with cleaned content
        success = send_email(user_email, subject, body, prediction_type)
        
        if success:
            print(f"✅ Email sent successfully to {user_email}")
        else:
            print(f"❌ Failed to send email to {user_email}")
        
        return success
        
    except Exception as e:
        print(f"❌ Error in send_prediction_email: {e}")
        import traceback
        traceback.print_exc()
        return False


def get_user_info_from_db(db, user_id: str) -> tuple[Optional[str], Optional[str]]:
    """
    Fetch user email and name from MongoDB
    
    Args:
        db: MongoDB database instance
        user_id: User ID (clerkId)
    
    Returns:
        tuple: (email, name) if found, (None, None) otherwise
    """
    try:
        # Check user_profiles collection (for userId)
        user_profile = db.user_profiles.find_one({"userId": user_id})
        if user_profile:
            email = user_profile.get("email")
            name = user_profile.get("name", "Farmer")
            if email:
                return email, name
        
        # Also check userprofiles collection (alternative naming with clerkId)
        user_profile = db.userprofiles.find_one({"clerkId": user_id})
        if user_profile:
            email = user_profile.get("email")
            name = user_profile.get("name", "Farmer")
            if email:
                return email, name
        
        print(f"⚠ No user profile found for user: {user_id}")
        return None, None
        
    except Exception as e:
        print(f"❌ Error fetching user info from database: {e}")
        return None, None


def get_user_email_from_db(db, user_id: str) -> Optional[str]:
    """
    Fetch user email from MongoDB (backward compatibility)
    
    Args:
        db: MongoDB database instance
        user_id: User ID (clerkId)
    
    Returns:
        str: User email if found, None otherwise
    """
    email, _ = get_user_info_from_db(db, user_id)
    return email


# Test function
def test_email_service():
    """Test email service with sample data"""
    test_email = "test@example.com"
    test_subject = "Test Prediction Report"
    test_body = """
    Dear Farmer,
    
    This is a test prediction report from FarmWise Agricultural AI.
    
    Recommended Crop: Rice
    Confidence: 95%
    
    Best regards,
    FarmWise Team
    """
    
    result = send_email(test_email, test_subject, test_body, "Crop Recommendation")
    print(f"Test email result: {'Success' if result else 'Failed'}")


if __name__ == "__main__":
    test_email_service()
