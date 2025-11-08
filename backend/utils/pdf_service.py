"""
PDF Generation Service for Prediction Reports
Creates professional PDF reports from Gemini AI generated content
"""
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, Table, TableStyle
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_JUSTIFY
from reportlab.pdfgen import canvas
from datetime import datetime
import io
import re
import os


def clean_text_for_pdf(text: str) -> str:
    """
    Clean text for PDF generation - remove markdown syntax and format for readability
    """
    if not text:
        return ""
    
    # Remove markdown headers (##, ###, etc.)
    text = re.sub(r'^#{1,6}\s+', '', text, flags=re.MULTILINE)
    
    # Remove bold/italic markdown (**text**, *text*, __text__)
    text = re.sub(r'\*\*\*(.+?)\*\*\*', r'\1', text)  # Bold italic
    text = re.sub(r'\*\*(.+?)\*\*', r'\1', text)      # Bold
    text = re.sub(r'__(.+?)__', r'\1', text)          # Bold
    text = re.sub(r'\*(.+?)\*', r'\1', text)          # Italic
    text = re.sub(r'_(.+?)_', r'\1', text)            # Italic
    
    # Remove code blocks (```code```)
    text = re.sub(r'```[\s\S]*?```', '', text)
    text = re.sub(r'`(.+?)`', r'\1', text)
    
    # Remove links [text](url)
    text = re.sub(r'\[([^\]]+)\]\([^\)]+\)', r'\1', text)
    
    # Clean up bullet points and lists
    text = re.sub(r'^\s*[-*+]\s+', '• ', text, flags=re.MULTILINE)
    text = re.sub(r'^\s*\d+\.\s+', '• ', text, flags=re.MULTILINE)
    
    # Remove excessive newlines
    text = re.sub(r'\n{3,}', '\n\n', text)
    
    # Remove any remaining markdown artifacts
    text = re.sub(r'[#*_`~\[\]]', '', text)
    
    return text.strip()


def format_text_for_display(text: str) -> str:
    """
    Format text for human-readable display (web/email)
    """
    if not text:
        return ""
    
    # Remove markdown code blocks
    text = re.sub(r'```json\s*', '', text)
    text = re.sub(r'```\s*', '', text)
    
    # Convert markdown headers to plain text with emphasis
    text = re.sub(r'^###\s+(.+)$', r'\n\1:', text, flags=re.MULTILINE)
    text = re.sub(r'^##\s+(.+)$', r'\n\n\1:\n', text, flags=re.MULTILINE)
    text = re.sub(r'^#\s+(.+)$', r'\n\n\1\n', text, flags=re.MULTILINE)
    
    # Convert markdown bold to plain emphasis
    text = re.sub(r'\*\*(.+?)\*\*', r'\1', text)
    text = re.sub(r'__(.+?)__', r'\1', text)
    
    # Clean up bullet points
    text = re.sub(r'^\s*[-*+]\s+', '• ', text, flags=re.MULTILINE)
    
    # Remove excessive newlines
    text = re.sub(r'\n{3,}', '\n\n', text)
    
    return text.strip()


def create_pdf_report(report_data: dict, farmer_name: str = "Farmer") -> io.BytesIO:
    """
    Generate a professional PDF report
    
    Args:
        report_data: Dictionary containing report information
        farmer_name: Name of the farmer for personalization
    
    Returns:
        BytesIO object containing the PDF
    """
    buffer = io.BytesIO()
    
    # Create the PDF document
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=72,
        leftMargin=72,
        topMargin=72,
        bottomMargin=18,
    )
    
    # Container for the 'Flowable' objects
    elements = []
    
    # Define styles
    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#2d5016'),
        spaceAfter=30,
        alignment=TA_CENTER,
        fontName='Helvetica-Bold'
    )
    
    heading_style = ParagraphStyle(
        'CustomHeading',
        parent=styles['Heading2'],
        fontSize=16,
        textColor=colors.HexColor('#4a7c59'),
        spaceAfter=12,
        spaceBefore=12,
        fontName='Helvetica-Bold'
    )
    
    body_style = ParagraphStyle(
        'CustomBody',
        parent=styles['BodyText'],
        fontSize=11,
        alignment=TA_JUSTIFY,
        spaceAfter=12,
        leading=14
    )
    
    # Header
    elements.append(Paragraph("🌾 FarmWise Agricultural AI", title_style))
    elements.append(Paragraph("Prediction Report", heading_style))
    elements.append(Spacer(1, 0.2 * inch))
    
    # Report metadata
    report_type = report_data.get('report_type', 'Prediction Report').replace('_', ' ').title()
    generated_at = report_data.get('generated_at', datetime.now().isoformat())
    
    try:
        date_obj = datetime.fromisoformat(generated_at)
        formatted_date = date_obj.strftime("%B %d, %Y at %I:%M %p")
    except:
        formatted_date = generated_at
    
    # Metadata table
    metadata = [
        ['Report Type:', report_type],
        ['Farmer:', farmer_name],
        ['Generated:', formatted_date],
        ['Status:', 'Completed']
    ]
    
    metadata_table = Table(metadata, colWidths=[2 * inch, 4.5 * inch])
    metadata_table.setStyle(TableStyle([
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
        ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#f0f0f0')),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
    ]))
    
    elements.append(metadata_table)
    elements.append(Spacer(1, 0.3 * inch))
    
    # Prediction summary
    if 'prediction_summary' in report_data:
        elements.append(Paragraph("Prediction Summary", heading_style))
        
        summary = report_data['prediction_summary']
        summary_items = []
        
        for key, value in summary.items():
            if value is not None and value != '':
                # Format key
                formatted_key = key.replace('_', ' ').title()
                formatted_value = str(value)
                
                # Handle special formatting
                if 'confidence' in key.lower():
                    formatted_value = f"{value}%"
                elif isinstance(value, (int, float)) and 'yield' in key.lower():
                    formatted_value = f"{value} t/ha"
                
                summary_items.append([formatted_key + ':', formatted_value])
        
        if summary_items:
            summary_table = Table(summary_items, colWidths=[2.5 * inch, 4 * inch])
            summary_table.setStyle(TableStyle([
                ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
                ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, -1), 10),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
                ('TOPPADDING', (0, 0), (-1, -1), 6),
                ('LINEBELOW', (0, 0), (-1, -2), 0.5, colors.lightgrey),
                ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#e8f5e9')),
            ]))
            elements.append(summary_table)
            elements.append(Spacer(1, 0.2 * inch))
    
    # Detailed report
    if 'detailed_report' in report_data:
        elements.append(Paragraph("Detailed Analysis", heading_style))
        elements.append(Spacer(1, 0.1 * inch))
        
        # Clean the text for PDF
        report_text = clean_text_for_pdf(report_data['detailed_report'])
        
        # Split into sections and paragraphs
        sections = report_text.split('\n\n')
        
        for section in sections:
            if section.strip():
                # Check if it's a section header (short line with colon)
                if len(section) < 80 and ':' in section and section.count('\n') == 0:
                    # It's a header
                    section_heading_style = ParagraphStyle(
                        'SectionHeading',
                        parent=styles['Heading3'],
                        fontSize=13,
                        textColor=colors.HexColor('#2d5016'),
                        spaceAfter=8,
                        spaceBefore=12,
                        fontName='Helvetica-Bold'
                    )
                    elements.append(Paragraph(section, section_heading_style))
                else:
                    # It's body text
                    # Handle bullet points
                    lines = section.split('\n')
                    for line in lines:
                        if line.strip():
                            elements.append(Paragraph(line, body_style))
    
    # Footer
    elements.append(Spacer(1, 0.3 * inch))
    
    footer_style = ParagraphStyle(
        'Footer',
        parent=styles['Normal'],
        fontSize=9,
        textColor=colors.grey,
        alignment=TA_CENTER
    )
    
    elements.append(Paragraph(
        "This is an automated report generated by FarmWise Agricultural AI.",
        footer_style
    ))
    elements.append(Paragraph(
        "For support, please contact your agricultural extension officer.",
        footer_style
    ))
    
    # Build PDF
    doc.build(elements)
    
    # Get the value of the BytesIO buffer
    buffer.seek(0)
    return buffer


def generate_report_filename(report_type: str, farmer_name: str) -> str:
    """
    Generate a standardized filename for the PDF report
    """
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    safe_name = "".join(c for c in farmer_name if c.isalnum() or c in (' ', '-', '_')).strip()
    safe_name = safe_name.replace(' ', '_')
    
    filename = f"FarmWise_{report_type}_{safe_name}_{timestamp}.pdf"
    return filename


# Test function
def test_pdf_generation():
    """Test PDF generation with sample data"""
    sample_data = {
        "success": True,
        "report_type": "crop_recommendation",
        "generated_at": datetime.now().isoformat(),
        "prediction_summary": {
            "recommended_crop": "Rice",
            "confidence": 95.5,
            "soil_ph": 6.5,
            "temperature": 25.0
        },
        "detailed_report": """
        # Executive Summary
        
        Based on your soil analysis, Rice is the recommended crop with 95.5% confidence.
        
        ## Soil Health Analysis
        
        Your soil NPK levels are well-balanced:
        • Nitrogen: 90 kg/ha - Optimal
        • Phosphorus: 42 kg/ha - Good
        • Potassium: 43 kg/ha - Good
        
        ## Recommendations
        
        1. Maintain current soil pH levels
        2. Apply organic compost regularly
        3. Monitor moisture levels during growing season
        4. Consider crop rotation with legumes
        
        ## Professional Advice
        
        Your soil conditions are excellent for rice cultivation. Continue with your current soil management practices.
        """
    }
    
    pdf_buffer = create_pdf_report(sample_data, "Test Farmer")
    
    # Save to file for testing
    with open("test_report.pdf", "wb") as f:
        f.write(pdf_buffer.getvalue())
    
    print("Test PDF generated successfully: test_report.pdf")


if __name__ == "__main__":
    test_pdf_generation()
