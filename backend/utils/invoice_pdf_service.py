"""
Invoice PDF Generation Service for Crop Sales and Equipment Rentals
Creates professional PDF invoices for marketplace transactions
"""
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_RIGHT
from datetime import datetime
import io


def create_crop_invoice_pdf(transaction_data: dict) -> io.BytesIO:
    """
    Generate a professional PDF invoice for crop purchase
    
    Args:
        transaction_data: Dictionary containing transaction information from MongoDB
    
    Returns:
        BytesIO object containing the PDF
    """
    buffer = io.BytesIO()
    
    # Create the PDF document
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=50,
        leftMargin=50,
        topMargin=50,
        bottomMargin=50,
    )
    
    # Container for the 'Flowable' objects
    elements = []
    
    # Define styles
    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'InvoiceTitle',
        parent=styles['Heading1'],
        fontSize=28,
        textColor=colors.HexColor('#2d5016'),
        spaceAfter=5,
        alignment=TA_CENTER,
        fontName='Helvetica-Bold'
    )
    
    subtitle_style = ParagraphStyle(
        'InvoiceSubtitle',
        parent=styles['Normal'],
        fontSize=12,
        textColor=colors.HexColor('#4a7c59'),
        spaceAfter=20,
        alignment=TA_CENTER,
        fontName='Helvetica'
    )
    
    heading_style = ParagraphStyle(
        'SectionHeading',
        parent=styles['Heading2'],
        fontSize=14,
        textColor=colors.HexColor('#2d5016'),
        spaceAfter=10,
        spaceBefore=15,
        fontName='Helvetica-Bold'
    )
    
    # Header
    elements.append(Paragraph("🌾 FarmWise Agri Market", title_style))
    elements.append(Paragraph("CROP PURCHASE INVOICE", subtitle_style))
    
    # Invoice Information
    invoice_number = transaction_data.get('_id', 'N/A')
    transaction_date = transaction_data.get('purchasedAt', transaction_data.get('createdAt', datetime.utcnow()))
    
    if isinstance(transaction_date, str):
        try:
            date_obj = datetime.fromisoformat(transaction_date)
            formatted_date = date_obj.strftime("%B %d, %Y")
        except:
            formatted_date = transaction_date
    else:
        formatted_date = transaction_date.strftime("%B %d, %Y")
    
    # Invoice header table
    invoice_info = [
        ['Invoice Number:', str(invoice_number)[-12:]],
        ['Invoice Date:', formatted_date],
        ['Transaction Type:', 'Crop Purchase']
    ]
    
    invoice_table = Table(invoice_info, colWidths=[2*inch, 4*inch])
    invoice_table.setStyle(TableStyle([
        ('ALIGN', (0, 0), (0, -1), 'RIGHT'),
        ('ALIGN', (1, 0), (1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
    ]))
    
    elements.append(invoice_table)
    elements.append(Spacer(1, 0.3 * inch))
    
    # Buyer and Seller Information
    elements.append(Paragraph("Transaction Details", heading_style))
    
    # Two-column layout for buyer and seller
    seller_name = transaction_data.get('farmerName') or transaction_data.get('boughtFrom', 'N/A')
    buyer_name = transaction_data.get('buyerName', 'N/A')
    
    party_data = [
        ['SELLER INFORMATION', 'BUYER INFORMATION'],
        [
            f"{seller_name}\n"
            f"Farmer ID: {transaction_data.get('farmerId', 'N/A')}\n"
            f"Contact: {transaction_data.get('farmerPhone', 'N/A')}",
            
            f"{buyer_name}\n"
            f"Buyer ID: {transaction_data.get('buyerId', transaction_data.get('userId', 'N/A'))}\n"
            f"Email: {transaction_data.get('buyerEmail', 'N/A')}"
        ]
    ]
    
    party_table = Table(party_data, colWidths=[3.25*inch, 3.25*inch])
    party_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#4a7c59')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 11),
        ('FONTSIZE', (0, 1), (-1, -1), 9),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('TOPPADDING', (0, 1), (-1, -1), 12),
        ('BOTTOMPADDING', (0, 1), (-1, -1), 12),
        ('GRID', (0, 0), (-1, -1), 1, colors.grey),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
    ]))
    
    elements.append(party_table)
    elements.append(Spacer(1, 0.3 * inch))
    
    # Item Details
    elements.append(Paragraph("Item Details", heading_style))
    
    quantity = float(transaction_data.get('quantity', 0))
    cost_per_kg = float(transaction_data.get('costPerKg', 0))
    total_amount = quantity * cost_per_kg
    
    item_data = [
        ['Description', 'Quantity', 'Rate (per Kg)', 'Amount (₹)'],
        [
            transaction_data.get('cropName', 'N/A').title(),
            f"{quantity} Kg",
            f"₹ {cost_per_kg:.2f}",
            f"₹ {total_amount:.2f}"
        ]
    ]
    
    item_table = Table(item_data, colWidths=[2.5*inch, 1.5*inch, 1.5*inch, 1*inch])
    item_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#e8f5e9')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.HexColor('#2d5016')),
        ('ALIGN', (0, 0), (0, -1), 'LEFT'),
        ('ALIGN', (1, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 10),
        ('TOPPADDING', (0, 0), (-1, -1), 10),
        ('GRID', (0, 0), (-1, -1), 1, colors.grey),
        ('LINEBELOW', (0, 0), (-1, 0), 2, colors.HexColor('#4a7c59')),
    ]))
    
    elements.append(item_table)
    elements.append(Spacer(1, 0.2 * inch))
    
    # Total Amount
    total_data = [
        ['Subtotal:', f"₹ {total_amount:.2f}"],
        ['Tax (0%):', '₹ 0.00'],
        ['Total Amount:', f"₹ {total_amount:.2f}"]
    ]
    
    total_table = Table(total_data, colWidths=[5*inch, 1.5*inch])
    total_table.setStyle(TableStyle([
        ('ALIGN', (0, 0), (0, -1), 'RIGHT'),
        ('ALIGN', (1, 0), (1, -1), 'RIGHT'),
        ('FONTNAME', (0, -1), (-1, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -2), 10),
        ('FONTSIZE', (0, -1), (-1, -1), 12),
        ('LINEABOVE', (0, -1), (-1, -1), 2, colors.HexColor('#4a7c59')),
        ('BACKGROUND', (0, -1), (-1, -1), colors.HexColor('#e8f5e9')),
        ('TOPPADDING', (0, 0), (-1, -1), 8),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
    ]))
    
    elements.append(total_table)
    elements.append(Spacer(1, 0.4 * inch))
    
    # Additional Information
    info_style = ParagraphStyle(
        'Info',
        parent=styles['Normal'],
        fontSize=9,
        textColor=colors.grey,
        alignment=TA_LEFT
    )
    
    status = transaction_data.get('status', 'completed')
    elements.append(Paragraph(f"<b>Payment Status:</b> {status.title()}", info_style))
    elements.append(Paragraph(f"<b>MSP (Market Support Price):</b> ₹ {transaction_data.get('msp', cost_per_kg):.2f} per Kg", info_style))
    
    elements.append(Spacer(1, 0.3 * inch))
    
    # Footer
    footer_style = ParagraphStyle(
        'Footer',
        parent=styles['Normal'],
        fontSize=8,
        textColor=colors.grey,
        alignment=TA_CENTER
    )
    
    elements.append(Paragraph(
        "This is a computer-generated invoice and does not require a signature.",
        footer_style
    ))
    elements.append(Paragraph(
        "Thank you for using FarmWise Agri Market Platform!",
        footer_style
    ))
    elements.append(Paragraph(
        "For support: support@farmwise.com | www.farmwise.com",
        footer_style
    ))
    
    # Build PDF
    doc.build(elements)
    
    # Get the value of the BytesIO buffer
    buffer.seek(0)
    return buffer


def create_rental_invoice_pdf(transaction_data: dict) -> io.BytesIO:
    """
    Generate a professional PDF invoice for equipment rental
    
    Args:
        transaction_data: Dictionary containing rental transaction information from MongoDB
    
    Returns:
        BytesIO object containing the PDF
    """
    buffer = io.BytesIO()
    
    # Create the PDF document
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=50,
        leftMargin=50,
        topMargin=50,
        bottomMargin=50,
    )
    
    # Container for the 'Flowable' objects
    elements = []
    
    # Define styles
    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'InvoiceTitle',
        parent=styles['Heading1'],
        fontSize=28,
        textColor=colors.HexColor('#d97706'),
        spaceAfter=5,
        alignment=TA_CENTER,
        fontName='Helvetica-Bold'
    )
    
    subtitle_style = ParagraphStyle(
        'InvoiceSubtitle',
        parent=styles['Normal'],
        fontSize=12,
        textColor=colors.HexColor('#92400e'),
        spaceAfter=20,
        alignment=TA_CENTER,
        fontName='Helvetica'
    )
    
    heading_style = ParagraphStyle(
        'SectionHeading',
        parent=styles['Heading2'],
        fontSize=14,
        textColor=colors.HexColor('#92400e'),
        spaceAfter=10,
        spaceBefore=15,
        fontName='Helvetica-Bold'
    )
    
    # Header
    elements.append(Paragraph("🚜 FarmWise Equipment Rentals", title_style))
    elements.append(Paragraph("EQUIPMENT RENTAL INVOICE", subtitle_style))
    
    # Invoice Information
    invoice_number = transaction_data.get('_id', 'N/A')
    transaction_date = transaction_data.get('createdAt', datetime.utcnow())
    
    if isinstance(transaction_date, str):
        try:
            date_obj = datetime.fromisoformat(transaction_date)
            formatted_date = date_obj.strftime("%B %d, %Y")
        except:
            formatted_date = transaction_date
    else:
        formatted_date = transaction_date.strftime("%B %d, %Y")
    
    # Invoice header table
    invoice_info = [
        ['Invoice Number:', str(invoice_number)[-12:]],
        ['Invoice Date:', formatted_date],
        ['Transaction Type:', 'Equipment Rental']
    ]
    
    invoice_table = Table(invoice_info, colWidths=[2*inch, 4*inch])
    invoice_table.setStyle(TableStyle([
        ('ALIGN', (0, 0), (0, -1), 'RIGHT'),
        ('ALIGN', (1, 0), (1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
    ]))
    
    elements.append(invoice_table)
    elements.append(Spacer(1, 0.3 * inch))
    
    # Owner and Renter Information
    elements.append(Paragraph("Transaction Details", heading_style))
    
    # Two-column layout for owner and renter
    party_data = [
        ['EQUIPMENT OWNER', 'RENTER INFORMATION'],
        [
            f"{transaction_data.get('ownerName', 'N/A')}\n"
            f"Owner ID: {transaction_data.get('ownerId', 'N/A')}\n"
            f"Phone: {transaction_data.get('ownerPhone', 'N/A')}\n"
            f"Email: {transaction_data.get('ownerEmail', 'N/A')}",
            
            f"{transaction_data.get('renterName', 'N/A')}\n"
            f"Renter ID: {transaction_data.get('renterId', 'N/A')}\n"
            f"Phone: {transaction_data.get('renterPhone', 'N/A')}\n"
            f"Email: {transaction_data.get('renterEmail', 'N/A')}"
        ]
    ]
    
    party_table = Table(party_data, colWidths=[3.25*inch, 3.25*inch])
    party_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#d97706')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 11),
        ('FONTSIZE', (0, 1), (-1, -1), 9),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('TOPPADDING', (0, 1), (-1, -1), 12),
        ('BOTTOMPADDING', (0, 1), (-1, -1), 12),
        ('GRID', (0, 0), (-1, -1), 1, colors.grey),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
    ]))
    
    elements.append(party_table)
    elements.append(Spacer(1, 0.3 * inch))
    
    # Equipment Details
    elements.append(Paragraph("Rental Details", heading_style))
    
    price_per_day = float(transaction_data.get('pricePerDay', 0))
    total_days = int(transaction_data.get('totalDays', 0))
    total_price = float(transaction_data.get('totalPrice', price_per_day * total_days))
    
    start_date = transaction_data.get('startDate', 'N/A')
    end_date = transaction_data.get('endDate', 'N/A')
    
    item_data = [
        ['Equipment', 'Category', 'Duration', 'Rate/Day', 'Amount (₹)'],
        [
            transaction_data.get('equipmentName', 'N/A'),
            transaction_data.get('category', 'N/A').title(),
            f"{total_days} days",
            f"₹ {price_per_day:.2f}",
            f"₹ {total_price:.2f}"
        ]
    ]
    
    item_table = Table(item_data, colWidths=[2*inch, 1.25*inch, 1.25*inch, 1.25*inch, 1*inch])
    item_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#fef3c7')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.HexColor('#92400e')),
        ('ALIGN', (0, 0), (0, -1), 'LEFT'),
        ('ALIGN', (1, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 10),
        ('TOPPADDING', (0, 0), (-1, -1), 10),
        ('GRID', (0, 0), (-1, -1), 1, colors.grey),
        ('LINEBELOW', (0, 0), (-1, 0), 2, colors.HexColor('#d97706')),
    ]))
    
    elements.append(item_table)
    elements.append(Spacer(1, 0.2 * inch))
    
    # Rental Period
    period_data = [
        ['Rental Start Date:', start_date],
        ['Rental End Date:', end_date],
        ['Total Days:', f"{total_days} days"]
    ]
    
    period_table = Table(period_data, colWidths=[2*inch, 4.5*inch])
    period_table.setStyle(TableStyle([
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
        ('TOPPADDING', (0, 0), (-1, -1), 8),
    ]))
    
    elements.append(period_table)
    elements.append(Spacer(1, 0.2 * inch))
    
    # Total Amount
    security_deposit = total_price * 0.1  # 10% security deposit
    grand_total = total_price + security_deposit
    
    total_data = [
        ['Rental Charges:', f"₹ {total_price:.2f}"],
        ['Security Deposit (10%):', f"₹ {security_deposit:.2f}"],
        ['Total Amount:', f"₹ {grand_total:.2f}"]
    ]
    
    total_table = Table(total_data, colWidths=[5*inch, 1.5*inch])
    total_table.setStyle(TableStyle([
        ('ALIGN', (0, 0), (0, -1), 'RIGHT'),
        ('ALIGN', (1, 0), (1, -1), 'RIGHT'),
        ('FONTNAME', (0, -1), (-1, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -2), 10),
        ('FONTSIZE', (0, -1), (-1, -1), 12),
        ('LINEABOVE', (0, -1), (-1, -1), 2, colors.HexColor('#d97706')),
        ('BACKGROUND', (0, -1), (-1, -1), colors.HexColor('#fef3c7')),
        ('TOPPADDING', (0, 0), (-1, -1), 8),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
    ]))
    
    elements.append(total_table)
    elements.append(Spacer(1, 0.3 * inch))
    
    # Additional Information
    info_style = ParagraphStyle(
        'Info',
        parent=styles['Normal'],
        fontSize=9,
        textColor=colors.grey,
        alignment=TA_LEFT
    )
    
    status = transaction_data.get('status', 'pending')
    payment_status = transaction_data.get('paymentStatus', 'pending')
    notes = transaction_data.get('notes', '')
    
    elements.append(Paragraph(f"<b>Booking Status:</b> {status.title()}", info_style))
    elements.append(Paragraph(f"<b>Payment Status:</b> {payment_status.title()}", info_style))
    if notes:
        elements.append(Paragraph(f"<b>Notes:</b> {notes}", info_style))
    
    elements.append(Spacer(1, 0.2 * inch))
    
    # Terms and Conditions
    elements.append(Paragraph("Terms & Conditions", heading_style))
    terms_style = ParagraphStyle(
        'Terms',
        parent=styles['Normal'],
        fontSize=8,
        textColor=colors.grey,
        alignment=TA_LEFT,
        leftIndent=10
    )
    
    elements.append(Paragraph("• The renter is responsible for any damage to the equipment during the rental period.", terms_style))
    elements.append(Paragraph("• Security deposit will be refunded upon return of equipment in good condition.", terms_style))
    elements.append(Paragraph("• Late returns may incur additional charges.", terms_style))
    elements.append(Paragraph("• Equipment must be returned clean and in working condition.", terms_style))
    
    elements.append(Spacer(1, 0.3 * inch))
    
    # Footer
    footer_style = ParagraphStyle(
        'Footer',
        parent=styles['Normal'],
        fontSize=8,
        textColor=colors.grey,
        alignment=TA_CENTER
    )
    
    elements.append(Paragraph(
        "This is a computer-generated invoice and does not require a signature.",
        footer_style
    ))
    elements.append(Paragraph(
        "Thank you for using FarmWise Equipment Rental Platform!",
        footer_style
    ))
    elements.append(Paragraph(
        "For support: support@farmwise.com | www.farmwise.com",
        footer_style
    ))
    
    # Build PDF
    doc.build(elements)
    
    # Get the value of the BytesIO buffer
    buffer.seek(0)
    return buffer


def generate_invoice_filename(invoice_type: str, buyer_or_renter_name: str) -> str:
    """
    Generate a standardized filename for the invoice PDF
    """
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    safe_name = "".join(c for c in buyer_or_renter_name if c.isalnum() or c in (' ', '-', '_')).strip()
    safe_name = safe_name.replace(' ', '_')
    
    filename = f"FarmWise_Invoice_{invoice_type}_{safe_name}_{timestamp}.pdf"
    return filename
