"""
Generate comprehensive PDF documentation for FarmWise Agricultural AI Platform
"""

from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, Table, TableStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_JUSTIFY
from reportlab.lib import colors
from datetime import datetime

# Create PDF
pdf_filename = 'FarmWise_Project_Documentation.pdf'
doc = SimpleDocTemplate(pdf_filename, pagesize=letter, topMargin=0.5*inch, bottomMargin=0.5*inch)
story = []
styles = getSampleStyleSheet()

# Custom styles
title_style = ParagraphStyle('CustomTitle', parent=styles['Heading1'], fontSize=24, textColor=colors.HexColor('#2E7D32'), spaceAfter=30, alignment=TA_CENTER)
heading1_style = ParagraphStyle('CustomHeading1', parent=styles['Heading1'], fontSize=18, textColor=colors.HexColor('#1976D2'), spaceAfter=12, spaceBefore=20)
heading2_style = ParagraphStyle('CustomHeading2', parent=styles['Heading2'], fontSize=14, textColor=colors.HexColor('#0288D1'), spaceAfter=10, spaceBefore=15)
heading3_style = ParagraphStyle('CustomHeading3', parent=styles['Heading3'], fontSize=12, textColor=colors.HexColor('#0097A7'), spaceAfter=8, spaceBefore=12)
body_style = ParagraphStyle('CustomBody', parent=styles['BodyText'], fontSize=10, leading=14, alignment=TA_JUSTIFY, spaceAfter=8)
bullet_style = ParagraphStyle('CustomBullet', parent=styles['BodyText'], fontSize=10, leading=14, leftIndent=20, spaceAfter=6)

# Title Page
story.append(Spacer(1, 1.5*inch))
story.append(Paragraph('🌾 FarmWise Agricultural AI Platform', title_style))
story.append(Spacer(1, 0.3*inch))
story.append(Paragraph('<b>Complete Project Documentation</b>', ParagraphStyle('Subtitle', parent=styles['Normal'], fontSize=16, alignment=TA_CENTER, textColor=colors.HexColor('#616161'))))
story.append(Spacer(1, 0.3*inch))

date_str = datetime.now().strftime("%B %d, %Y")
story.append(Paragraph(f'Generated: {date_str}', ParagraphStyle('Date', parent=styles['Normal'], fontSize=12, alignment=TA_CENTER, textColor=colors.grey)))
story.append(Spacer(1, 0.5*inch))
story.append(Paragraph('<b>Repository:</b> project_4gri', ParagraphStyle('Repo', parent=styles['Normal'], fontSize=11, alignment=TA_CENTER)))
story.append(Paragraph('<b>Owner:</b> pratap834', ParagraphStyle('Owner', parent=styles['Normal'], fontSize=11, alignment=TA_CENTER)))
story.append(PageBreak())

# Table of Contents
story.append(Paragraph('📋 Table of Contents', heading1_style))
toc_items = [
    '1. Project Overview',
    '2. System Architecture',
    '3. Authentication & User Management',
    '4. Dashboard - Central Control Hub',
    '5. Fertilizer Recommendation System (Gemini AI)',
    '6. Disease Detection (Hybrid Quantum-Classical CNN)',
    '7. Markets Module',
    '   7.1 Market View (Price Discovery)',
    '   7.2 Trade Crops (Order Management)',
    '   7.3 Buy Crops (Buyer Workflow)',
    '   7.4 Selling History (Seller Dashboard)',
    '8. Technology Stack',
    '9. Deployment Architecture',
    '10. Performance Metrics'
]
for item in toc_items:
    story.append(Paragraph(item, bullet_style))
story.append(PageBreak())

# 1. Project Overview
story.append(Paragraph('1. Project Overview', heading1_style))
story.append(Paragraph('<b>Name:</b> FarmWise / project_4gri', body_style))
story.append(Paragraph('<b>Purpose:</b> An end-to-end intelligent agriculture platform that combines cutting-edge quantum computing, classical machine learning, AI-driven recommendations, and a comprehensive crop marketplace to empower farmers with data-driven decision-making tools.', body_style))
story.append(Spacer(1, 0.2*inch))

overview_text = '''This platform revolutionizes farming by integrating multiple advanced technologies into a single unified system. 
Farmers can access real-time crop disease detection using quantum-enhanced neural networks, receive personalized fertilizer recommendations 
powered by Google Gemini AI that learns from their historical data, and participate in a transparent marketplace for buying and selling crops.'''
story.append(Paragraph(overview_text, body_style))
story.append(PageBreak())

# 2. System Architecture
story.append(Paragraph('2. System Architecture', heading1_style))
story.append(Paragraph('Three-Tier Architecture:', heading2_style))

story.append(Paragraph('<b>1. Frontend Layer (Next.js 14 with React)</b>', heading3_style))
frontend_features = [
    'Modern web application with server-side rendering',
    'Clerk-based authentication and user management',
    'Responsive design for desktop and mobile devices',
    'Real-time updates via WebSocket connections',
    'Interactive dashboards and visualization components'
]
for feature in frontend_features:
    story.append(Paragraph(f'• {feature}', bullet_style))
story.append(Spacer(1, 0.1*inch))

story.append(Paragraph('<b>2. Backend Layer (FastAPI + Python)</b>', heading3_style))
backend_features = [
    '<b>Port 8001:</b> Main API (marketplace, predictions, user management)',
    '<b>Port 8002:</b> Disease detection classical models',
    '<b>Port 8003:</b> Quantum-enhanced disease detection',
    'Asynchronous request handling with uvicorn',
    'JWT-based authentication and authorization',
    'MongoDB for persistent data storage',
    'Redis caching for performance optimization'
]
for feature in backend_features:
    story.append(Paragraph(f'• {feature}', bullet_style))
story.append(Spacer(1, 0.1*inch))

story.append(Paragraph('<b>3. Machine Learning Layer (Hybrid Quantum-Classical)</b>', heading3_style))
ml_features = [
    'Classical models: TensorFlow, PyTorch, scikit-learn',
    'Quantum computing: PennyLane with PyTorch integration',
    'Training pipelines with automated experiment tracking',
    'Model versioning and deployment management'
]
for feature in ml_features:
    story.append(Paragraph(f'• {feature}', bullet_style))
story.append(PageBreak())

# 3. Authentication
story.append(Paragraph('3. Authentication & User Management', heading1_style))
story.append(Paragraph('<b>Technology:</b> Clerk Authentication SDK', body_style))
story.append(Spacer(1, 0.1*inch))

story.append(Paragraph('Features:', heading2_style))
auth_features = [
    '<b>Sign-in/Sign-up Portal:</b> Email/password, OAuth (Google, GitHub), styled pages',
    '<b>User Roles:</b> Farmer (predictions, selling), Buyer (marketplace, orders), Seller (analytics, payouts), Admin (full access)',
    '<b>Session Management:</b> Secure JWT tokens in HTTP-only cookies, automatic refresh',
    '<b>User Profile:</b> Personal info, farm details, payment methods, notification preferences'
]
for feature in auth_features:
    story.append(Paragraph(f'• {feature}', bullet_style))
story.append(PageBreak())

# 4. Dashboard
story.append(Paragraph('4. Dashboard - Central Control Hub', heading1_style))
story.append(Paragraph('Personalized landing page showing aggregated farm data and quick actions.', body_style))
story.append(Spacer(1, 0.1*inch))

story.append(Paragraph('<b>Farmer Dashboard:</b>', heading2_style))
farmer_dash = [
    '<b>Quick Stats Cards:</b> Total fields, soil test results (NPK), disease alerts, weather forecasts',
    '<b>Action Buttons:</b> Run Soil Test, Upload Leaf Image, View Markets, Schedule Field Visit',
    '<b>Recent Activity Feed:</b> Last predictions, disease detections, price alerts, order notifications',
    '<b>Analytics Widgets:</b> Crop yield trends (line charts), fertilizer usage over time, disease heatmap, revenue from sales'
]
for item in farmer_dash:
    story.append(Paragraph(f'• {item}', bullet_style))
story.append(Spacer(1, 0.1*inch))

story.append(Paragraph('<b>Buyer Dashboard:</b>', heading2_style))
buyer_dash = ['Active bids and offers', 'Watchlist crops with price movements', 'Recent purchases and delivery status', 'Recommended crops based on browsing history']
for item in buyer_dash:
    story.append(Paragraph(f'• {item}', bullet_style))
story.append(PageBreak())

# 5. Fertilizer Recommendation
story.append(Paragraph('5. Fertilizer Recommendation System (Gemini AI)', heading1_style))
story.append(Paragraph('Provides personalized, data-driven fertilizer recommendations that learn from user history and adapt over time.', body_style))
story.append(Spacer(1, 0.15*inch))

story.append(Paragraph('<b>Workflow:</b>', heading2_style))
workflow_steps = [
    '<b>Step 1 - Data Input:</b> User provides soil NPK values, soil type (Sandy/Loamy/Clay), target crop, season/climate, previous applications',
    '<b>Step 2 - Historical Context:</b> System fetches last 5 predictions from MongoDB, calculates NPK changes (absolute and percentage), assigns status indicators (IMPROVED/DEPLETED/STABLE)',
    '<b>Step 3 - Gemini AI Prompt:</b> Assembles context with last prediction summary, current state, changes since last test, crop/soil metadata',
    '<b>Step 4 - AI Response:</b> Gemini generates detailed recommendation referencing history, explaining NPK changes, suggesting fertilizer types/quantities, application timing',
    '<b>Step 5 - Output Display:</b> Blue info box with personalized recommendation, action buttons (Accept, Schedule, View Report, Get Alternatives)',
    '<b>Step 6 - Data Persistence:</b> Save prediction record to MongoDB with full details, AI response, metadata for future reference'
]
for step in workflow_steps:
    story.append(Paragraph(f'• {step}', bullet_style))
story.append(Spacer(1, 0.15*inch))

story.append(Paragraph('<b>Special Cases Handled:</b>', heading2_style))
special_cases = [
    'First-time users: Baseline recommendations with soil testing importance',
    'Extreme NPK changes (>30%): Flag as anomaly, suggest re-testing',
    'Consecutive same recommendations: Alert user, suggest soil amendment strategies'
]
for case in special_cases:
    story.append(Paragraph(f'• {case}', bullet_style))
story.append(PageBreak())

# 6. Disease Detection
story.append(Paragraph('6. Disease Detection (Hybrid Quantum-Classical CNN)', heading1_style))
story.append(Paragraph('Detects plant diseases from leaf images using state-of-the-art deep learning combined with quantum computing.', body_style))
story.append(Spacer(1, 0.15*inch))

story.append(Paragraph('<b>Two Model Variants:</b>', heading2_style))

story.append(Paragraph('<b>A. Classical CNN Baseline (EfficientNet-B0)</b>', heading3_style))
classical_details = [
    'Pretrained EfficientNet-B0 backbone (ImageNet weights)',
    '1280-dimensional feature extraction, MLP classifier',
    'Dropout layers (0.3) for regularization',
    'Softmax output for 38 disease classes',
    '<b>Performance:</b> 94.3% accuracy, approx 18ms inference on GPU'
]
for detail in classical_details:
    story.append(Paragraph(f'• {detail}', bullet_style))
story.append(Spacer(1, 0.1*inch))

story.append(Paragraph('<b>B. Quantum-Enhanced CNN (Quantum_leaf)</b>', heading3_style))
quantum_simple = '''<i>Simple Explanation:</i> Like having two specialists - a classical CNN (the doctor) identifies patterns and extracts 32 key indicators, 
then a quantum circuit (quantum analyzer) uses qubits in superposition to explore all 38 disease possibilities simultaneously, 
finally a classical decoder converts quantum measurements to final diagnosis.'''
story.append(Paragraph(quantum_simple, body_style))
story.append(Spacer(1, 0.1*inch))

story.append(Paragraph('<b>Technical Architecture:</b>', heading3_style))
quantum_arch = [
    '<b>Stage 1 - Classical Encoder:</b> EfficientNet-B0 backbone, 128x128x3 RGB input, 1280-dimensional output',
    '<b>Stage 2 - Classical Compressor:</b> MLP with 1280-1024-512-256-32, Tanh activation (quantum-compatible)',
    '<b>Stage 3 - Quantum Layer (VQC):</b> 4 or 8 qubits, rotation angles from features, CNOT entanglement, 4-6 variational layers',
    '<b>Stage 4 - Classical Decoder:</b> Quantum expectation values to 128-256-38 classes, Softmax output'
]
for item in quantum_arch:
    story.append(Paragraph(f'• {item}', bullet_style))
story.append(Spacer(1, 0.15*inch))

story.append(Paragraph('<b>Training Methodology:</b>', heading3_style))
training_steps = [
    '<b>Stage 1 - Classical Pretraining (20-25 epochs):</b> Freeze backbone, train encoder + quantum + decoder together',
    '<b>Stage 2a - Quantum Adaptation (12-15 epochs):</b> Freeze encoder, train quantum layer only, barren plateau detection',
    '<b>Stage 2b - Joint Training (15-20 epochs):</b> End-to-end training with reduced dropout'
]
for step in training_steps:
    story.append(Paragraph(f'• {step}', bullet_style))
story.append(Spacer(1, 0.15*inch))

# Performance table
story.append(Paragraph('<b>Performance Results:</b>', heading3_style))
perf_data = [
    ['Model', 'Accuracy', 'F1-Score', 'Inference Time'],
    ['EfficientNet (Classical)', '94.3%', '94.0%', '18ms (GPU)'],
    ['VQC-4 (Stage 2)', '91.2%', '90.9%', '3,200ms'],
    ['VQC-8 (Stage 2)', '91.7%', '91.4%', '8,500ms'],
    ['Ensemble (All)', '95.3%', '95.0%', 'Variable']
]
perf_table = Table(perf_data, colWidths=[2*inch, 1.2*inch, 1.2*inch, 1.5*inch])
perf_table.setStyle(TableStyle([
    ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#0288D1')),
    ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
    ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
    ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
    ('FONTSIZE', (0, 0), (-1, 0), 10),
    ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
    ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
    ('GRID', (0, 0), (-1, -1), 0.5, colors.grey)
]))
story.append(perf_table)
story.append(Spacer(1, 0.15*inch))

disease_classes_text = '<b>Disease Classes:</b> 38 total covering Apple (4), Corn (3), Grape (4), Potato (3), Rice (4), Tomato (10), Wheat (3), and 7 more plant species'
story.append(Paragraph(disease_classes_text, body_style))
story.append(PageBreak())

# 7. Markets Module
story.append(Paragraph('7. Markets Module - Comprehensive Crop Trading Platform', heading1_style))
markets_intro = 'Full-featured agricultural marketplace connecting farmers (sellers) with buyers for transparent, efficient crop trading.'
story.append(Paragraph(markets_intro, body_style))
story.append(Spacer(1, 0.15*inch))

story.append(Paragraph('7.1 Market View (Price Discovery & Trends)', heading2_style))
market_view_features = [
    '<b>Summary Cards:</b> Average market price, price changes, total volume traded, top gainers/losers',
    '<b>Price Table:</b> Crop, grade, prices, 24h change, quantity, location with sortable columns',
    '<b>Interactive Charts:</b> Time series price charts, volume histograms, regional heatmaps',
    '<b>Watchlist & Alerts:</b> User-added crops for monitoring, custom price alerts',
    '<b>Real-Time Updates:</b> WebSocket connections push updates on listings and price changes',
    '<b>Advanced Filters:</b> Crop type, quality grade, price range, harvest date, delivery options'
]
for feature in market_view_features:
    story.append(Paragraph(f'• {feature}', bullet_style))
story.append(Spacer(1, 0.15*inch))

story.append(Paragraph('7.2 Trade Crops (Order Management & Matching)', heading2_style))
trade_features = [
    '<b>Create Order Tab:</b> Comprehensive form with 12 fields including crop, quantity, price, quality, delivery options',
    '<b>Order Book Tab:</b> Depth view with aggregated buy/sell orders at different price levels',
    '<b>My Orders Tab:</b> Manage orders with statuses (Open, Partially Filled, Filled, Cancelled)',
    '<b>Matches Tab:</b> Track executed trades through payment, delivery, and completion',
    '<b>Auto-Match Feature:</b> Automatic trade execution when matching order found',
    '<b>Dispute Resolution:</b> Raise disputes with evidence upload and escrow protection'
]
for feature in trade_features:
    story.append(Paragraph(f'• {feature}', bullet_style))
story.append(Spacer(1, 0.15*inch))

story.append(Paragraph('7.3 Buy Crops (Buyer-Centric Workflow)', heading2_style))
buy_features = [
    '<b>Search & Discovery:</b> Autocomplete search with quick filters and advanced filtering',
    '<b>Listings Display:</b> Grid/list view with crop cards showing images, prices, and ratings',
    '<b>Listing Detail Page:</b> Comprehensive view with gallery, details, reviews, and seller info',
    '<b>Checkout Flow:</b> Three-step process (Confirm Order, Payment, Confirmation)',
    '<b>Make Offer:</b> Counteroffer system with seller acceptance/rejection workflow',
    '<b>Request Sample:</b> Request samples for quality testing before purchase'
]
for feature in buy_features:
    story.append(Paragraph(f'• {feature}', bullet_style))
story.append(PageBreak())

story.append(Paragraph('7.4 Selling History (Seller Dashboard & Analytics)', heading2_style))
selling_features = [
    '<b>Summary Cards:</b> Total sales, all-time revenue, average price, pending payouts',
    '<b>Transactions Table:</b> Complete transaction history with filtering and export options',
    '<b>Analytics Dashboard:</b> Revenue trends, crop-wise revenue, top buyers, performance metrics',
    '<b>Detailed Transaction View:</b> Full transaction details with timeline and communication thread',
    '<b>Payout Management:</b> Balance tracking, bank account setup, payout requests and history'
]
for feature in selling_features:
    story.append(Paragraph(f'• {feature}', bullet_style))
story.append(PageBreak())

# 8. Technology Stack
story.append(Paragraph('8. Technology Stack', heading1_style))

tech_data = [
    ['Layer', 'Technology', 'Version'],
    ['Frontend Framework', 'Next.js', '14.0.4'],
    ['Frontend Library', 'React', '18.2.0'],
    ['Language', 'TypeScript', '5.3.3'],
    ['Styling', 'Tailwind CSS', '3.4.0'],
    ['Authentication', 'Clerk', '4.29.9'],
    ['Backend Framework', 'FastAPI', '0.120.0'],
    ['Backend Language', 'Python', '3.11+'],
    ['Database', 'MongoDB', '4.15.3'],
    ['AI Integration', 'Google Gemini AI', '0.8.5'],
    ['Deep Learning', 'TensorFlow', '2.18.0'],
    ['Deep Learning', 'PyTorch', '2.9.0'],
    ['Quantum Computing', 'PennyLane', '0.43.0'],
    ['Image Processing', 'OpenCV', '4.11.0.86'],
    ['ML Library', 'scikit-learn', '1.5.2']
]
tech_table = Table(tech_data, colWidths=[2*inch, 2.5*inch, 1.5*inch])
tech_table.setStyle(TableStyle([
    ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#2E7D32')),
    ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
    ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
    ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
    ('FONTSIZE', (0, 0), (-1, -1), 9),
    ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
    ('BACKGROUND', (0, 1), (-1, -1), colors.lightgreen),
    ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
    ('VALIGN', (0, 0), (-1, -1), 'MIDDLE')
]))
story.append(tech_table)
story.append(PageBreak())

# 9. Deployment Architecture
story.append(Paragraph('9. Deployment Architecture', heading1_style))

story.append(Paragraph('<b>Frontend Deployment (Vercel):</b>', heading2_style))
frontend_deploy = [
    'Next.js application deployed on Vercel',
    'Automatic deployments on GitHub push',
    'Server-side rendering (SSR) for optimal performance',
    'Edge functions for API routes',
    'Custom domain support with SSL',
    'Environment variables configured in Vercel dashboard'
]
for item in frontend_deploy:
    story.append(Paragraph(f'• {item}', bullet_style))
story.append(Spacer(1, 0.1*inch))

story.append(Paragraph('<b>Backend Deployment (Railway/Render):</b>', heading2_style))
backend_deploy = [
    'FastAPI services deployed on Railway or Render',
    'Multiple service instances for different ports (8001, 8002, 8003)',
    'MongoDB Atlas for database hosting',
    'Environment variables for API keys and secrets',
    'CORS configuration to allow Vercel domain',
    'Auto-scaling based on traffic load'
]
for item in backend_deploy:
    story.append(Paragraph(f'• {item}', bullet_style))
story.append(Spacer(1, 0.1*inch))

story.append(Paragraph('<b>Machine Learning Models:</b>', heading2_style))
ml_deploy = [
    'Trained models stored in backend/models/ directory',
    'Model files: efficient_cnn_model.keras, balanced_cnn_lowmem.keras',
    'Quantum models: Hybrid architecture with PennyLane circuits',
    'Class names stored in JSON for mapping',
    'Model loading on service startup with caching'
]
for item in ml_deploy:
    story.append(Paragraph(f'• {item}', bullet_style))
story.append(PageBreak())

# 10. Performance Metrics
story.append(Paragraph('10. Key Performance Metrics', heading1_style))

metrics_data = [
    ['Metric', 'Value', 'Context'],
    ['Disease Detection Accuracy', '95.3%', 'Ensemble model'],
    ['Classical Model Inference', '18ms', 'Per image on GPU'],
    ['Quantum Model Inference', '3.2-8.5s', 'VQC-4/VQC-8'],
    ['Fertilizer Prediction', '<2s', 'With Gemini API'],
    ['Market Data Refresh', 'Real-time', 'WebSocket updates'],
    ['Order Matching Speed', '<1s', 'Auto-match algorithm'],
    ['Frontend Load Time', '<1.5s', 'SSR optimization'],
    ['API Response Time', '<100ms', 'Average endpoints'],
    ['Concurrent Users', '1000+', 'FastAPI async'],
    ['Database Queries', '<50ms', 'Indexed collections']
]
metrics_table = Table(metrics_data, colWidths=[2.5*inch, 1.5*inch, 2*inch])
metrics_table.setStyle(TableStyle([
    ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1976D2')),
    ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
    ('ALIGN', (0, 0), (1, -1), 'LEFT'),
    ('ALIGN', (1, 1), (1, -1), 'CENTER'),
    ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
    ('FONTSIZE', (0, 0), (-1, -1), 9),
    ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
    ('BACKGROUND', (0, 1), (-1, -1), colors.lightblue),
    ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
    ('VALIGN', (0, 0), (-1, -1), 'MIDDLE')
]))
story.append(metrics_table)
story.append(Spacer(1, 0.3*inch))

# Closing
story.append(Paragraph('<b>Summary:</b>', heading2_style))
summary_text = '''FarmWise Agricultural AI Platform is a comprehensive, production-ready solution that combines cutting-edge quantum computing, 
artificial intelligence, and modern web technologies to revolutionize agricultural practices. With features spanning disease detection, 
personalized recommendations, and a full-featured marketplace, the platform empowers farmers with data-driven insights while providing 
a seamless trading experience for all stakeholders in the agricultural supply chain.'''
story.append(Paragraph(summary_text, body_style))
story.append(Spacer(1, 0.2*inch))

time_str = datetime.now().strftime("%B %d, %Y at %I:%M %p")
story.append(Paragraph(f'<b>Document Generated:</b> {time_str}', ParagraphStyle('Footer', parent=styles['Normal'], fontSize=9, alignment=TA_CENTER, textColor=colors.grey)))

# Build PDF
doc.build(story)
print(f'✅ PDF created successfully: {pdf_filename}')
print(f'📄 File size: {os.path.getsize(pdf_filename) / 1024:.2f} KB')
print(f'📍 Location: {os.path.abspath(pdf_filename)}')
