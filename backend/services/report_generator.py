import io
from datetime import datetime
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

# ==============================================================
# Report Generator Service — PDF Generator Engine
# Generates a formal, printable PDF document mapping disaster data.
# Supports coordinates inputs.
# ==============================================================

async def generate_pdf_report(city: str = None, lat: float = None, lon: float = None) -> io.BytesIO:
    """
    Asynchronously aggregates weather, scenarios, predictions, and actions,
    and returns a structured PDF byte stream.
    """
    # 1. Fetch data from individual services asynchronously
    from backend.services.weather_service import get_current_weather
    from backend.services.prediction_service import generate_prediction
    from backend.services.scenario_engine import generate_dynamic_scenario
    from backend.services.recommendation_service import generate_actions

    weather = await get_current_weather(city=city, lat=lat, lon=lon)
    prediction = await generate_prediction(city=city, lat=lat, lon=lon)
    scenario = await generate_dynamic_scenario(city=city, lat=lat, lon=lon)
    actions = await generate_actions(city=city, lat=lat, lon=lon)

    resolved_city = scenario["city"]

    # 2. Setup byte buffer & PDF Doc Template
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=40, leftMargin=40, topMargin=40, bottomMargin=40
    )

    styles = getSampleStyleSheet()

    # Custom styling definitions
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#0f172a'),
        spaceAfter=15
    )

    h2_style = ParagraphStyle(
        'SectionHeading',
        parent=styles['Heading2'],
        fontSize=14,
        textColor=colors.HexColor('#0284c7'),
        spaceBefore=12,
        spaceAfter=8
    )

    body_style = ParagraphStyle(
        'BodyTextCustom',
        parent=styles['Normal'],
        fontSize=10,
        textColor=colors.HexColor('#334155'),
        leading=14
    )

    bold_body_style = ParagraphStyle(
        'BoldBodyCustom',
        parent=body_style,
        fontName='Helvetica-Bold'
    )

    story = []

    # Title & Timestamp Header
    story.append(Paragraph("CascadeAI Incident Analysis Report", title_style))
    story.append(Paragraph(f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S UTC')} | Location: {resolved_city}", body_style))
    story.append(Spacer(1, 15))

    # ---- Section 1: Meteorology Snapshot ----
    story.append(Paragraph("1. Meteorological Snapshot", h2_style))
    weather_data = [
        [Paragraph("Parameter", bold_body_style), Paragraph("Telemetry Value", bold_body_style)],
        [Paragraph("Temperature", body_style), Paragraph(f"{weather['temperature']} °C", body_style)],
        [Paragraph("Humidity", body_style), Paragraph(f"{weather['humidity']}%", body_style)],
        [Paragraph("Wind Speed", body_style), Paragraph(f"{weather['wind_speed']} m/s", body_style)],
        [Paragraph("Condition", body_style), Paragraph(f"{weather['weather']} ({weather['description']})", body_style)],
    ]
    t1 = Table(weather_data, colWidths=[150, 300])
    t1.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (1, 0), colors.HexColor('#f1f5f9')),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#cbd5e1')),
    ]))
    story.append(t1)
    story.append(Spacer(1, 15))

    # ---- Section 2: AI Risk Assessment ----
    story.append(Paragraph("2. Predictive Analytics & Hazard Modeling", h2_style))
    story.append(Paragraph(f"<b>Primary Hazard Class:</b> {scenario['hazard']}", body_style))
    story.append(Paragraph(f"<b>Active Headline:</b> {scenario['headline']}", body_style))
    story.append(Paragraph(f"<b>Hydrological Basin:</b> {scenario['river']}", body_style))
    story.append(Paragraph(f"<b>Population At Risk:</b> {scenario['population_at_risk']:,} citizens", body_style))
    story.append(Paragraph(f"<b>AI Flood Probability:</b> {prediction['probability']}%", body_style))
    story.append(Paragraph(f"<b>Threat Severity Impact:</b> {prediction['impact']}", body_style))
    story.append(Paragraph(f"<b>Confidence Rating:</b> {prediction['confidence']}%", body_style))
    story.append(Paragraph(f"<b>Estimated Time Remaining:</b> {prediction['time_remaining']}", body_style))
    story.append(Paragraph(f"<b>Disaster Rationale:</b> {prediction['reason']}", body_style))
    story.append(Spacer(1, 15))

    # ---- Section 3: Recommended Interventions ----
    story.append(Paragraph("3. Recommended Emergency Interventions", h2_style))
    
    actions_headers = [
        [Paragraph("Intervention Action", bold_body_style), Paragraph("Target Sector / Detail", bold_body_style), Paragraph("Priority Level", bold_body_style)]
    ]
    for act in actions:
        actions_headers.append([
            Paragraph(act["title"], body_style),
            Paragraph(act["detail"], body_style),
            Paragraph(act["priority"], bold_body_style)
        ])
        
    t2 = Table(actions_headers, colWidths=[150, 220, 80])
    t2.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (2, 0), colors.HexColor('#0284c7')),
        ('TEXTCOLOR', (0, 0), (2, 0), colors.white),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#cbd5e1')),
    ]))
    story.append(t2)

    # Build the document
    doc.build(story)
    buffer.seek(0)
    return buffer
