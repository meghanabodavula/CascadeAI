from fastapi import APIRouter, Query, HTTPException
from fastapi.responses import StreamingResponse
from backend.services import report_generator

# ==============================================================
# Report Export API Router
# GET /api/v1/export/pdf?city=Vijayawada
# GET /api/v1/export/pdf?lat=16.5062&lon=80.6480
# ==============================================================

router = APIRouter(prefix="/export", tags=["Export"])

@router.get("/pdf")
async def export_pdf(
    city: str = Query(None, description="Name of the city to generate the PDF report for"),
    lat: float = Query(None, description="Latitude coordinate"),
    lon: float = Query(None, description="Longitude coordinate")
):
    """
    Generates and downloads a formal disaster executive report as a PDF.
    """
    try:
        pdf_buffer = await report_generator.generate_pdf_report(city=city, lat=lat, lon=lon)
        resolved_name = city or f"{lat:.4f}_{lon:.4f}"
        filename = f"CascadeAI_Report_{resolved_name.replace(' ', '_')}.pdf"
        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate PDF report: {str(exc)}"
        )
