from flask import Flask, request, send_file, jsonify
from flask_cors import CORS
import os
import uuid
import zipfile
import platform
from pdf2image import convert_from_path
from io import BytesIO

app = Flask(__name__)
CORS(app)

# Настройка пути к Poppler для Windows
if platform.system() == 'Windows':
    poppler_path = r'C:\poppler\Library\bin'
    if os.path.exists(poppler_path):
        os.environ['PATH'] = poppler_path + ';' + os.environ.get('PATH', '')

UPLOAD_FOLDER = 'uploads'
OUTPUT_FOLDER = 'outputs'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(OUTPUT_FOLDER, exist_ok=True)

SUPPORTED_FORMATS = {
    'jpeg': {'ext': 'jpg', 'mime': 'image/jpeg'},
    'png': {'ext': 'png', 'mime': 'image/png'},
    'webp': {'ext': 'webp', 'mime': 'image/webp'},
    'bmp': {'ext': 'bmp', 'mime': 'image/bmp'},
    'tiff': {'ext': 'tiff', 'mime': 'image/tiff'},
}

@app.route('/api/formats', methods=['GET'])
def get_formats():
    return jsonify(list(SUPPORTED_FORMATS.keys()))

@app.route('/api/convert', methods=['POST'])
def convert_pdf():
    if 'file' not in request.files:
        return jsonify({'error': 'Файл не загружен'}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'Файл не выбран'}), 400
    
    if not file.filename.lower().endswith('.pdf'):
        return jsonify({'error': 'Поддерживаются только PDF файлы'}), 400
    
    output_format = request.form.get('format', 'jpeg').lower()
    if output_format not in SUPPORTED_FORMATS:
        return jsonify({'error': f'Неподдерживаемый формат. Доступные: {", ".join(SUPPORTED_FORMATS.keys())}'}), 400
    
    dpi = int(request.form.get('dpi', 200))
    if dpi < 50 or dpi > 400:
        dpi = 200
    
    try:
        file_id = str(uuid.uuid4())
        pdf_path = os.path.join(UPLOAD_FOLDER, f'{file_id}.pdf')
        file.save(pdf_path)
        
        images = convert_from_path(
            pdf_path, 
            dpi=dpi,
            poppler_path=r'C:\poppler\Library\bin' if platform.system() == 'Windows' else None
        )
        
        fmt_info = SUPPORTED_FORMATS[output_format]
        output_dir = os.path.join(OUTPUT_FOLDER, file_id)
        os.makedirs(output_dir, exist_ok=True)
        
        converted_files = []
        for i, image in enumerate(images):
            img_path = os.path.join(output_dir, f'page_{i+1}.{fmt_info["ext"]}')
            if output_format == 'jpeg':
                image = image.convert('RGB')
                image.save(img_path, 'JPEG', quality=95)
            elif output_format == 'png':
                image.save(img_path, 'PNG')
            elif output_format == 'webp':
                image = image.convert('RGB')
                image.save(img_path, 'WEBP', quality=95)
            elif output_format == 'bmp':
                image = image.convert('RGB')
                image.save(img_path, 'BMP')
            elif output_format == 'tiff':
                image.save(img_path, 'TIFF')
            converted_files.append(img_path)
        
        if len(converted_files) == 1:
            return send_file(
                converted_files[0],
                mimetype=fmt_info['mime'],
                as_attachment=True,
                download_name=f'page_1.{fmt_info["ext"]}'
            )
        else:
            zip_buffer = BytesIO()
            with zipfile.ZipFile(zip_buffer, 'w', zipfile.ZIP_DEFLATED) as zip_file:
                for idx, fpath in enumerate(converted_files):
                    zip_file.write(fpath, f'page_{idx+1}.{fmt_info["ext"]}')
            zip_buffer.seek(0)
            return send_file(
                zip_buffer,
                mimetype='application/zip',
                as_attachment=True,
                download_name=f'converted_pages.{fmt_info["ext"]}.zip'
            )
            
    except Exception as e:
        return jsonify({'error': f'Ошибка конвертации: {str(e)}'}), 500
    finally:
        if os.path.exists(pdf_path):
            os.remove(pdf_path)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
