"""
PDF Report Generator for Agricultural Predictions
Generates professional PDF reports for all prediction models
"""

import os
from datetime import datetime
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, Image, PageBreak
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT, TA_JUSTIFY
from reportlab.pdfgen import canvas
from io import BytesIO
import base64

class PDFReportGenerator:
    """Generate professional PDF reports for agricultural predictions"""
    
    def __init__(self):
        self.styles = getSampleStyleSheet()
        self._create_custom_styles()
    
    def _create_custom_styles(self):
        """Create custom paragraph styles"""
        # Title style
        self.styles.add(ParagraphStyle(
            name='CustomTitle',
            parent=self.styles['Heading1'],
            fontSize=24,
            textColor=colors.HexColor('#2d5016'),
            spaceAfter=30,
            alignment=TA_CENTER,
            fontName='Helvetica-Bold'
        ))
        
        # Subtitle style
        self.styles.add(ParagraphStyle(
            name='CustomSubtitle',
            parent=self.styles['Heading2'],
            fontSize=16,
            textColor=colors.HexColor('#4a7c59'),
            spaceAfter=12,
            fontName='Helvetica-Bold'
        ))
        
        # Section header style
        self.styles.add(ParagraphStyle(
            name='SectionHeader',
            parent=self.styles['Heading3'],
            fontSize=14,
            textColor=colors.HexColor('#2d5016'),
            spaceAfter=10,
            spaceBefore=15,
            fontName='Helvetica-Bold'
        ))
        
        # Body text style
        self.styles.add(ParagraphStyle(
            name='CustomBody',
            parent=self.styles['BodyText'],
            fontSize=11,
            spaceAfter=10,
            alignment=TA_JUSTIFY,
            fontName='Helvetica'
        ))
        
        # Info box style
        self.styles.add(ParagraphStyle(
            name='InfoBox',
            parent=self.styles['BodyText'],
            fontSize=10,
            textColor=colors.HexColor('#1a5490'),
            spaceAfter=8,
            fontName='Helvetica'
        ))
    
    def _add_header(self, canvas, doc):
        """Add header to each page"""
        canvas.saveState()
        # Header line
        canvas.setStrokeColor(colors.HexColor('#2d5016'))
        canvas.setLineWidth(2)
        canvas.line(50, letter[1] - 50, letter[0] - 50, letter[1] - 50)
        
        # Logo text
        canvas.setFont('Helvetica-Bold', 16)
        canvas.setFillColor(colors.HexColor('#2d5016'))
        canvas.drawString(50, letter[1] - 40, "FarmWise Agricultural AI")
        
        # Date on right
        canvas.setFont('Helvetica', 10)
        canvas.setFillColor(colors.grey)
        canvas.drawRightString(letter[0] - 50, letter[1] - 40, datetime.now().strftime('%B %d, %Y'))
        
        canvas.restoreState()
    
    def _add_footer(self, canvas, doc):
        """Add footer to each page"""
        canvas.saveState()
        # Footer line
        canvas.setStrokeColor(colors.HexColor('#2d5016'))
        canvas.setLineWidth(1)
        canvas.line(50, 50, letter[0] - 50, 50)
        
        # Page number
        canvas.setFont('Helvetica', 9)
        canvas.setFillColor(colors.grey)
        page_num = f"Page {doc.page}"
        canvas.drawCentredString(letter[0] / 2, 35, page_num)
        
        # Footer text
        canvas.drawString(50, 35, "Powered by FarmWise AI • Smart Farming Solutions")
        
        canvas.restoreState()
    
    def _create_table_style(self):
        """Create standard table style"""
        return TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#2d5016')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 12),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
            ('GRID', (0, 0), (-1, -1), 1, colors.grey),
            ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 1), (-1, -1), 10),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f5f5dc')])
        ])
    
    # ==================== CROP RECOMMENDATION REPORT ====================
    
    def generate_crop_report(self, prediction_data: dict, user_name: str = "Farmer") -> BytesIO:
        """Generate PDF report for crop recommendation"""
        buffer = BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter, topMargin=80, bottomMargin=80)
        story = []
        
        # Title
        story.append(Paragraph("Crop Recommendation Report", self.styles['CustomTitle']))
        story.append(Spacer(1, 0.2*inch))
        
        # Farmer info
        story.append(Paragraph(f"<b>Farmer Name:</b> {user_name}", self.styles['CustomBody']))
        story.append(Paragraph(f"<b>Report Date:</b> {datetime.now().strftime('%B %d, %Y at %I:%M %p')}", self.styles['CustomBody']))
        story.append(Spacer(1, 0.3*inch))
        
        # Executive Summary
        story.append(Paragraph("Executive Summary", self.styles['SectionHeader']))
        recommended_crop = prediction_data['result']['recommended_crop']
        confidence = prediction_data['result'].get('confidence', 0)
        story.append(Paragraph(
            f"Based on your soil analysis, we recommend cultivating <b>{recommended_crop}</b> "
            f"with a confidence level of <b>{confidence}%</b>. This recommendation is derived from "
            f"advanced machine learning algorithms that analyze multiple soil parameters.",
            self.styles['CustomBody']
        ))
        story.append(Spacer(1, 0.2*inch))
        
        # Soil Analysis
        story.append(Paragraph("Soil Analysis Results", self.styles['SectionHeader']))
        soil_data = [
            ['Parameter', 'Value', 'Unit', 'Status'],
            ['Nitrogen (N)', str(prediction_data['input']['N']), 'kg/ha', self._get_npk_status(prediction_data['input']['N'], 'N')],
            ['Phosphorus (P)', str(prediction_data['input']['P']), 'kg/ha', self._get_npk_status(prediction_data['input']['P'], 'P')],
            ['Potassium (K)', str(prediction_data['input']['K']), 'kg/ha', self._get_npk_status(prediction_data['input']['K'], 'K')],
            ['pH Level', str(prediction_data['input']['ph']), '', self._get_ph_status(prediction_data['input']['ph'])],
        ]
        
        soil_table = Table(soil_data, colWidths=[2*inch, 1.5*inch, 1*inch, 2*inch])
        soil_table.setStyle(self._create_table_style())
        story.append(soil_table)
        story.append(Spacer(1, 0.2*inch))
        
        # Environmental Conditions
        story.append(Paragraph("Environmental Conditions", self.styles['SectionHeader']))
        env_data = [
            ['Parameter', 'Value', 'Unit'],
            ['Temperature', str(prediction_data['input']['temperature']), '°C'],
            ['Humidity', str(prediction_data['input']['humidity']), '%'],
            ['Rainfall', str(prediction_data['input']['rainfall']), 'mm'],
        ]
        
        env_table = Table(env_data, colWidths=[2.5*inch, 2*inch, 2*inch])
        env_table.setStyle(self._create_table_style())
        story.append(env_table)
        story.append(Spacer(1, 0.3*inch))
        
        # Recommendations
        story.append(Paragraph("Detailed Recommendations", self.styles['SectionHeader']))
        story.append(Paragraph(
            f"• <b>Recommended Crop:</b> {recommended_crop}<br/>"
            f"• <b>Planting Season:</b> Consult local agricultural calendar<br/>"
            f"• <b>Seed Quality:</b> Use certified seeds from authorized dealers<br/>"
            f"• <b>Irrigation:</b> Monitor soil moisture regularly<br/>"
            f"• <b>Fertilization:</b> Follow soil test recommendations",
            self.styles['CustomBody']
        ))
        story.append(Spacer(1, 0.2*inch))
        
        # Next Steps
        story.append(Paragraph("Next Steps", self.styles['SectionHeader']))
        story.append(Paragraph(
            "1. <b>Soil Preparation:</b> Prepare the field by plowing and leveling<br/>"
            "2. <b>Seed Selection:</b> Purchase high-quality seeds<br/>"
            "3. <b>Planting:</b> Follow recommended spacing and depth<br/>"
            "4. <b>Monitoring:</b> Regularly check crop health and soil moisture<br/>"
            "5. <b>Consultation:</b> Consult local agricultural extension officers",
            self.styles['CustomBody']
        ))
        
        # Disclaimer
        story.append(Spacer(1, 0.4*inch))
        story.append(Paragraph(
            "<i>Disclaimer: This report is generated by AI and should be used as a guide. "
            "Always consult with local agricultural experts for region-specific advice.</i>",
            self.styles['InfoBox']
        ))
        
        # Build PDF
        doc.build(story, onFirstPage=self._add_header, onLaterPages=self._add_header)
        buffer.seek(0)
        return buffer
    
    # ==================== FERTILIZER RECOMMENDATION REPORT ====================
    
    def generate_fertilizer_report(self, prediction_data: dict, user_name: str = "Farmer") -> BytesIO:
        """Generate PDF report for fertilizer recommendation"""
        buffer = BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter, topMargin=80, bottomMargin=80)
        story = []
        
        # Title
        story.append(Paragraph("Fertilizer Recommendation Report", self.styles['CustomTitle']))
        story.append(Spacer(1, 0.2*inch))
        
        # Farmer info
        story.append(Paragraph(f"<b>Farmer Name:</b> {user_name}", self.styles['CustomBody']))
        story.append(Paragraph(f"<b>Report Date:</b> {datetime.now().strftime('%B %d, %Y at %I:%M %p')}", self.styles['CustomBody']))
        story.append(Spacer(1, 0.3*inch))
        
        # Executive Summary
        story.append(Paragraph("Executive Summary", self.styles['SectionHeader']))
        recommended_fertilizer = prediction_data['result']['recommended_fertilizer']
        confidence = prediction_data['result'].get('confidence', 0)
        npk = prediction_data['result']['npk_values']
        
        story.append(Paragraph(
            f"Based on your soil test results, we recommend <b>{recommended_fertilizer}</b> fertilizer "
            f"with a confidence level of <b>{confidence}%</b>. This recommendation optimizes nutrient "
            f"balance for your crop type and soil conditions.",
            self.styles['CustomBody']
        ))
        story.append(Spacer(1, 0.2*inch))
        
        # Current Soil Nutrient Levels
        story.append(Paragraph("Current Soil Nutrient Levels", self.styles['SectionHeader']))
        nutrient_data = [
            ['Nutrient', 'Current Level', 'Status', 'Interpretation'],
            ['Nitrogen (N)', f"{npk['nitrogen']}", self._get_npk_status(npk['nitrogen'], 'N'), self._interpret_npk(npk['nitrogen'], 'N')],
            ['Phosphorus (P)', f"{npk['phosphorous']}", self._get_npk_status(npk['phosphorous'], 'P'), self._interpret_npk(npk['phosphorous'], 'P')],
            ['Potassium (K)', f"{npk['potassium']}", self._get_npk_status(npk['potassium'], 'K'), self._interpret_npk(npk['potassium'], 'K')],
        ]
        
        nutrient_table = Table(nutrient_data, colWidths=[1.5*inch, 1.5*inch, 1.5*inch, 2*inch])
        nutrient_table.setStyle(self._create_table_style())
        story.append(nutrient_table)
        story.append(Spacer(1, 0.2*inch))
        
        # Field Information
        story.append(Paragraph("Field Information", self.styles['SectionHeader']))
        field_data = [
            ['Parameter', 'Value'],
            ['Crop Type', prediction_data['input']['crop_type']],
            ['Soil Type', prediction_data['input']['soil_type']],
            ['Temperature', f"{prediction_data['input']['temperature']}°C"],
            ['Humidity', f"{prediction_data['input']['humidity']}%"],
            ['Moisture', f"{prediction_data['input']['moisture']}%"],
        ]
        
        field_table = Table(field_data, colWidths=[3*inch, 3.5*inch])
        field_table.setStyle(self._create_table_style())
        story.append(field_table)
        story.append(Spacer(1, 0.3*inch))
        
        # Application Guidelines
        story.append(Paragraph("Application Guidelines", self.styles['SectionHeader']))
        story.append(Paragraph(
            f"<b>Recommended Fertilizer:</b> {recommended_fertilizer}<br/><br/>"
            f"<b>Application Instructions:</b><br/>"
            f"• Apply fertilizer during early morning or late evening<br/>"
            f"• Ensure soil has adequate moisture before application<br/>"
            f"• Incorporate fertilizer into soil within 24 hours<br/>"
            f"• Water the field after application if possible<br/>"
            f"• Follow dosage recommendations on fertilizer package",
            self.styles['CustomBody']
        ))
        story.append(Spacer(1, 0.2*inch))
        
        # Precautions
        story.append(Paragraph("Precautions & Best Practices", self.styles['SectionHeader']))
        story.append(Paragraph(
            "• <b>Avoid Over-Application:</b> Excessive fertilizer can harm crops and environment<br/>"
            "• <b>Timing:</b> Apply at appropriate crop growth stages<br/>"
            "• <b>Storage:</b> Store fertilizer in cool, dry place away from sunlight<br/>"
            "• <b>Safety:</b> Wear protective equipment during handling<br/>"
            "• <b>Environmental Care:</b> Prevent fertilizer runoff into water bodies",
            self.styles['CustomBody']
        ))
        
        # Disclaimer
        story.append(Spacer(1, 0.4*inch))
        story.append(Paragraph(
            "<i>Disclaimer: This report provides general guidance. Consult local agricultural "
            "experts for specific fertilizer rates and application timing for your region.</i>",
            self.styles['InfoBox']
        ))
        
        # Build PDF
        doc.build(story, onFirstPage=self._add_header, onLaterPages=self._add_header)
        buffer.seek(0)
        return buffer
    
    # ==================== YIELD PREDICTION REPORT ====================
    
    def generate_yield_report(self, prediction_data: dict, user_name: str = "Farmer") -> BytesIO:
        """Generate PDF report for yield prediction"""
        buffer = BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter, topMargin=80, bottomMargin=80)
        story = []
        
        # Title
        story.append(Paragraph("Crop Yield Prediction Report", self.styles['CustomTitle']))
        story.append(Spacer(1, 0.2*inch))
        
        # Farmer info
        story.append(Paragraph(f"<b>Farmer Name:</b> {user_name}", self.styles['CustomBody']))
        story.append(Paragraph(f"<b>Report Date:</b> {datetime.now().strftime('%B %d, %Y at %I:%M %p')}", self.styles['CustomBody']))
        story.append(Spacer(1, 0.3*inch))
        
        # Executive Summary
        story.append(Paragraph("Executive Summary", self.styles['SectionHeader']))
        predicted_yield = prediction_data['result']['predicted_yield']
        crop = prediction_data['input']['crop']
        area = prediction_data['input']['area']
        total_production = predicted_yield * area
        
        story.append(Paragraph(
            f"Based on your input parameters, the predicted yield for <b>{crop}</b> is "
            f"<b>{predicted_yield} tonnes per hectare</b>. For your cultivation area of "
            f"<b>{area} hectares</b>, the expected total production is approximately "
            f"<b>{total_production:.2f} tonnes</b>.",
            self.styles['CustomBody']
        ))
        story.append(Spacer(1, 0.2*inch))
        
        # Cultivation Details
        story.append(Paragraph("Cultivation Details", self.styles['SectionHeader']))
        cultivation_data = [
            ['Parameter', 'Value', 'Unit'],
            ['Crop', crop, ''],
            ['Season', prediction_data['input']['season'], ''],
            ['State', prediction_data['input']['state'], ''],
            ['Cultivation Area', str(area), 'hectares'],
            ['Annual Rainfall', str(prediction_data['input']['annual_rainfall']), 'mm'],
        ]
        
        cultivation_table = Table(cultivation_data, colWidths=[2.5*inch, 2.5*inch, 1.5*inch])
        cultivation_table.setStyle(self._create_table_style())
        story.append(cultivation_table)
        story.append(Spacer(1, 0.2*inch))
        
        # Input Management
        story.append(Paragraph("Input Management", self.styles['SectionHeader']))
        input_data = [
            ['Input Type', 'Application Rate', 'Unit'],
            ['Fertilizer', str(prediction_data['input']['fertilizer']), 'kg/ha'],
            ['Pesticide', str(prediction_data['input']['pesticide']), 'kg/ha'],
        ]
        
        input_table = Table(input_data, colWidths=[2.5*inch, 2.5*inch, 1.5*inch])
        input_table.setStyle(self._create_table_style())
        story.append(input_table)
        story.append(Spacer(1, 0.3*inch))
        
        # Yield Summary
        story.append(Paragraph("Yield Summary", self.styles['SectionHeader']))
        summary_data = [
            ['Metric', 'Value'],
            ['Predicted Yield per Hectare', f"{predicted_yield} tonnes/ha"],
            ['Total Cultivation Area', f"{area} hectares"],
            ['Expected Total Production', f"{total_production:.2f} tonnes"],
            ['Expected Production (kg)', f"{total_production * 1000:.0f} kg"],
        ]
        
        summary_table = Table(summary_data, colWidths=[3.5*inch, 3*inch])
        summary_table.setStyle(self._create_table_style())
        story.append(summary_table)
        story.append(Spacer(1, 0.3*inch))
        
        # Recommendations for Yield Optimization
        story.append(Paragraph("Recommendations for Yield Optimization", self.styles['SectionHeader']))
        story.append(Paragraph(
            "• <b>Fertilizer Management:</b> Apply fertilizer in split doses for better uptake<br/>"
            "• <b>Water Management:</b> Ensure adequate irrigation during critical growth stages<br/>"
            "• <b>Pest Control:</b> Monitor regularly and apply pesticides only when needed<br/>"
            "• <b>Weed Control:</b> Keep field weed-free especially in early growth stages<br/>"
            "• <b>Crop Monitoring:</b> Regular field visits to identify and address issues early",
            self.styles['CustomBody']
        ))
        story.append(Spacer(1, 0.2*inch))
        
        # Market Planning
        story.append(Paragraph("Market Planning Considerations", self.styles['SectionHeader']))
        story.append(Paragraph(
            f"With an expected production of {total_production:.2f} tonnes, plan your marketing "
            f"strategy in advance. Consider the following:<br/><br/>"
            f"• Research current market prices for {crop}<br/>"
            f"• Identify potential buyers (local markets, wholesale, traders)<br/>"
            f"• Consider storage facilities if you plan to wait for better prices<br/>"
            f"• Explore government procurement schemes like MSP (Minimum Support Price)<br/>"
            f"• Connect with farmer cooperatives for collective bargaining",
            self.styles['CustomBody']
        ))
        
        # Disclaimer
        story.append(Spacer(1, 0.4*inch))
        story.append(Paragraph(
            "<i>Disclaimer: Yield predictions are estimates based on provided data. Actual yields "
            "may vary due to weather conditions, pest attacks, or other unforeseen factors.</i>",
            self.styles['InfoBox']
        ))
        
        # Build PDF
        doc.build(story, onFirstPage=self._add_header, onLaterPages=self._add_header)
        buffer.seek(0)
        return buffer
    
    # ==================== DISEASE DETECTION REPORT ====================
    
    def generate_disease_report(self, prediction_data: dict, user_name: str = "Farmer") -> BytesIO:
        """Generate PDF report for disease detection"""
        buffer = BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter, topMargin=80, bottomMargin=80)
        story = []
        
        # Title
        story.append(Paragraph("Plant Disease Detection Report", self.styles['CustomTitle']))
        story.append(Spacer(1, 0.2*inch))
        
        # Farmer info
        story.append(Paragraph(f"<b>Farmer Name:</b> {user_name}", self.styles['CustomBody']))
        story.append(Paragraph(f"<b>Report Date:</b> {datetime.now().strftime('%B %d, %Y at %I:%M %p')}", self.styles['CustomBody']))
        story.append(Spacer(1, 0.3*inch))
        
        # Detection Results
        result = prediction_data['result']
        plant = result['plant']
        disease = result['disease']
        confidence = result['confidence']
        is_healthy = result['is_healthy']
        severity = result['severity']
        
        # Executive Summary
        story.append(Paragraph("Detection Summary", self.styles['SectionHeader']))
        
        health_status = "HEALTHY" if is_healthy else "DISEASED"
        status_color = "green" if is_healthy else "red"
        
        story.append(Paragraph(
            f"<b>Plant:</b> {plant}<br/>"
            f"<b>Disease:</b> {disease}<br/>"
            f"<b>Health Status:</b> <font color='{status_color}'><b>{health_status}</b></font><br/>"
            f"<b>Confidence Level:</b> {confidence}%<br/>"
            f"<b>Severity:</b> {severity}",
            self.styles['CustomBody']
        ))
        story.append(Spacer(1, 0.3*inch))
        
        if not is_healthy:
            # Top Predictions
            story.append(Paragraph("Alternative Diagnoses", self.styles['SectionHeader']))
            top_pred_data = [['Rank', 'Plant', 'Disease', 'Confidence']]
            for i, pred in enumerate(result['top_predictions'][:5], 1):
                top_pred_data.append([
                    str(i),
                    pred['plant'],
                    pred['disease'],
                    f"{pred['confidence']}%"
                ])
            
            top_pred_table = Table(top_pred_data, colWidths=[0.8*inch, 2*inch, 2.5*inch, 1.2*inch])
            top_pred_table.setStyle(self._create_table_style())
            story.append(top_pred_table)
            story.append(Spacer(1, 0.3*inch))
            
            # Disease Information
            story.append(Paragraph("Disease Information", self.styles['SectionHeader']))
            story.append(Paragraph(
                f"<b>{disease}</b> is a plant disease that requires attention. "
                f"The detected severity level is <b>{severity}</b>. Early detection "
                f"and proper treatment are crucial for managing this condition.",
                self.styles['CustomBody']
            ))
            story.append(Spacer(1, 0.2*inch))
            
            # Treatment Recommendations
            recommendations = result.get('recommendations', {})
            
            if recommendations.get('treatment'):
                story.append(Paragraph("Treatment Recommendations", self.styles['SectionHeader']))
                story.append(Paragraph(
                    f"<b>Primary Treatment:</b><br/>{recommendations['treatment']}",
                    self.styles['CustomBody']
                ))
                story.append(Spacer(1, 0.2*inch))
            
            # Prevention Measures
            if recommendations.get('prevention'):
                story.append(Paragraph("Prevention Measures", self.styles['SectionHeader']))
                prevention_text = "<br/>".join([f"• {measure}" for measure in recommendations['prevention']])
                story.append(Paragraph(prevention_text, self.styles['CustomBody']))
                story.append(Spacer(1, 0.2*inch))
            
            # Recommended Pesticides
            if recommendations.get('pesticides'):
                story.append(Paragraph("Recommended Pesticides", self.styles['SectionHeader']))
                pesticide_text = "<br/>".join([f"• {pesticide}" for pesticide in recommendations['pesticides']])
                story.append(Paragraph(pesticide_text, self.styles['CustomBody']))
                story.append(Spacer(1, 0.2*inch))
            
            # Action Plan
            story.append(Paragraph("Immediate Action Plan", self.styles['SectionHeader']))
            story.append(Paragraph(
                "1. <b>Isolate Affected Plants:</b> Prevent spread to healthy plants<br/>"
                "2. <b>Remove Infected Parts:</b> Carefully remove and dispose of diseased leaves/stems<br/>"
                "3. <b>Apply Treatment:</b> Follow recommended pesticide application guidelines<br/>"
                "4. <b>Monitor Progress:</b> Check plants daily for improvement or spread<br/>"
                "5. <b>Consult Expert:</b> If condition worsens, seek professional agricultural advice",
                self.styles['CustomBody']
            ))
            story.append(Spacer(1, 0.2*inch))
            
            # Important Precautions
            story.append(Paragraph("Important Precautions", self.styles['SectionHeader']))
            story.append(Paragraph(
                "• <b>Safety First:</b> Wear protective equipment when handling pesticides<br/>"
                "• <b>Proper Disposal:</b> Dispose of infected plant material properly (burn or bury deep)<br/>"
                "• <b>Tool Sanitization:</b> Clean and disinfect all tools after use<br/>"
                "• <b>Timing:</b> Apply treatments during cooler parts of the day<br/>"
                "• <b>Follow Label:</b> Always follow pesticide label instructions",
                self.styles['CustomBody']
            ))
        else:
            # Healthy Plant Maintenance
            story.append(Paragraph("Maintenance Recommendations", self.styles['SectionHeader']))
            story.append(Paragraph(
                "Your plant appears healthy! Continue with these maintenance practices:<br/><br/>"
                "• <b>Regular Monitoring:</b> Check plants weekly for any signs of disease<br/>"
                "• <b>Proper Watering:</b> Maintain consistent moisture levels<br/>"
                "• <b>Nutrient Management:</b> Ensure balanced fertilization<br/>"
                "• <b>Field Hygiene:</b> Keep field clean and free of plant debris<br/>"
                "• <b>Pest Control:</b> Monitor for pests that can transmit diseases",
                self.styles['CustomBody']
            ))
        
        # Disclaimer
        story.append(Spacer(1, 0.4*inch))
        story.append(Paragraph(
            "<i>Disclaimer: This report is generated by AI-based image analysis. For accurate "
            "diagnosis and treatment, please consult with a plant pathologist or agricultural expert.</i>",
            self.styles['InfoBox']
        ))
        
        # Build PDF
        doc.build(story, onFirstPage=self._add_header, onLaterPages=self._add_header)
        buffer.seek(0)
        return buffer
    
    # ==================== HELPER METHODS ====================
    
    def _get_npk_status(self, value: float, nutrient: str) -> str:
        """Get status label for NPK values"""
        if nutrient == 'N':
            if value < 40: return "Low"
            elif value < 80: return "Optimal"
            else: return "High"
        elif nutrient == 'P':
            if value < 20: return "Low"
            elif value < 60: return "Optimal"
            else: return "High"
        else:  # K
            if value < 100: return "Low"
            elif value < 200: return "Optimal"
            else: return "High"
    
    def _get_ph_status(self, ph: float) -> str:
        """Get status label for pH"""
        if ph < 5.5: return "Too Acidic"
        elif ph < 6.5: return "Slightly Acidic"
        elif ph < 7.5: return "Optimal"
        elif ph < 8.5: return "Slightly Alkaline"
        else: return "Too Alkaline"
    
    def _interpret_npk(self, value: float, nutrient: str) -> str:
        """Interpret NPK values"""
        status = self._get_npk_status(value, nutrient)
        if status == "Low":
            return f"{nutrient} needs supplementation"
        elif status == "Optimal":
            return "Good for crops"
        else:
            return "May need adjustment"


# Singleton instance
pdf_generator = PDFReportGenerator()
