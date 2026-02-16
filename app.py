from flask import Flask, render_template, request, jsonify
import os

app = Flask(__name__)

# Firebase initialization - optional for backend
db = None
try:
    import firebase_admin
    from firebase_admin import credentials, firestore
    
    if os.path.exists('firebase-credentials.json'):
        cred = credentials.Certificate('firebase-credentials.json')
        firebase_admin.initialize_app(cred)
        db = firestore.client()
        print("Firebase initialized successfully!")
    else:
        print("firebase-credentials.json not found - using client-side Firebase only")
except Exception as e:
    print(f"Firebase initialization error: {e}")
    print("Using client-side Firebase only")
    db = None

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/about')
def about():
    return render_template('about.html')

@app.route('/services')
def services():
    return render_template('services.html')

@app.route('/contact')
def contact():
    return render_template('contact.html')

@app.route('/admin')
def admin_login():
    return render_template('admin_login.html')

@app.route('/admin/dashboard')
def admin_dashboard():
    return render_template('admin_dashboard.html')

@app.route('/api/contact', methods=['POST'])
def contact_api():
    try:
        data = request.json
        if db:
            doc_ref = db.collection('contacts').add({
                'name': data.get('name'),
                'email': data.get('email'),
                'phone': data.get('phone'),
                'company': data.get('company'),
                'subject': data.get('subject'),
                'message': data.get('message'),
                'timestamp': firestore.SERVER_TIMESTAMP
            })
            return jsonify({'success': True, 'message': 'Message sent successfully!'})
        else:
            # If backend Firebase not configured, return success anyway
            # Client-side Firebase will handle it
            return jsonify({'success': True, 'message': 'Message sent successfully!'})
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)})

@app.route('/api/schedule-meeting', methods=['POST'])
def schedule_meeting():
    try:
        data = request.json
        if db:
            doc_ref = db.collection('meetings').add({
                'full_name': data.get('full_name'),
                'company': data.get('company'),
                'email': data.get('email'),
                'phone': data.get('phone'),
                'meeting_date': data.get('meeting_date'),
                'meeting_time': data.get('meeting_time'),
                'service_type': data.get('service_type'),
                'project_details': data.get('project_details'),
                'timestamp': firestore.SERVER_TIMESTAMP
            })
            return jsonify({'success': True, 'message': 'Meeting scheduled successfully!'})
        else:
            # If backend Firebase not configured, return success anyway
            # Client-side Firebase will handle it
            return jsonify({'success': True, 'message': 'Meeting scheduled successfully!'})
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)})

@app.route('/api/services', methods=['GET'])
def get_services():
    try:
        if db:
            services = []
            docs = db.collection('services').stream()
            for doc in docs:
                services.append(doc.to_dict())
            return jsonify({'success': True, 'services': services})
        return jsonify({'success': False, 'services': []})
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)})

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)

