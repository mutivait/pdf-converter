"""Скрипт для создания тестового PDF файла"""
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm

def create_test_pdf(filename="test.pdf"):
    c = canvas.Canvas(filename, pagesize=A4)
    width, height = A4
    
    c.setFont("Helvetica-Bold", 24)
    c.drawString(72, height - 100, "Test PDF Document")
    
    c.setFont("Helvetica", 14)
    c.drawString(72, height - 150, "This is a test PDF file for conversion testing.")
    c.drawString(72, height - 180, "Page 1")
    
    c.showPage()
    
    c.setFont("Helvetica-Bold", 24)
    c.drawString(72, height - 100, "Page Two")
    
    c.setFont("Helvetica", 14)
    c.drawString(72, height - 150, "Second page for multi-page conversion test.")
    
    c.save()
    print(f"Created: {filename}")

if __name__ == "__main__":
    try:
        create_test_pdf()
    except ImportError:
        print("reportlab not installed. Run: pip install reportlab")
