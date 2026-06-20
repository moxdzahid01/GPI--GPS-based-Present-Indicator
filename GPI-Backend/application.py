from flask import Flask, request, jsonify, redirect
from flask_cors import CORS
import yaml
from bson import json_util
from haversine import haversine, Unit
from pymongo import MongoClient
from dotenv import load_dotenv
import uuid     
import os
import ssl
from urllib.parse import quote_plus

load_dotenv()

application = Flask(__name__)
application.config['YAML_AS_TEXT'] = True
application.debug = os.environ.get("FLASK_DEBUG", False)
CORS(application)

MONGO_URI = os.environ.get("MONGODB_URI")

try:
    # If the URI doesn't already have quotes, we're good. Otherwise, it will handle it.
    mongo_client = MongoClient(MONGO_URI, ssl=True, tlsAllowInvalidCertificates=True, serverSelectionTimeoutMS=5000, connectTimeoutMS=5000)
    # Test the connection
    mongo_client.admin.command('ping')
    db = mongo_client[os.environ.get("DATABASE_NAME")]
    print("✓ MongoDB connection successful")
except Exception as e:
    print(f"✗ MongoDB connection failed: {e}")
    db = None
    mongo_client = None

@application.route('/')
def home():
    return "Secure, You are in GPI Backend !!"

@application.route('/generate-link/<string:admin_id>', methods=['GET'])
def generate_link(admin_id):
    if db is None:
        return {'Error': 'Database connection failed'}, 500
    
    try:
        class_data = db.class_data
        class_info = class_data.find_one({'admin_id': admin_id})
        
        if class_info and 'unique_id' in class_info:
            unique_id = class_info['unique_id']
            import socket
            s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            try:
                s.connect(('10.255.255.255', 1))
                ip = s.getsockname()[0]
            except Exception:
                ip = 'localhost'
            finally:
                s.close()
            unique_link = f"http://{ip}:3000/student-form/{admin_id}/{unique_id}"
            return {'link': unique_link}
        else:
            return {'Error': 'Class not found or not initialized'}, 400
    except Exception as e:
        print(f"Error generating link: {e}")
        return {'Error': f'Failed to generate link: {str(e)}'}, 500

@application.route('/class-data', methods=['POST', 'GET'])
def classdata():
    if db is None:
        return {'Error': 'Database connection failed'}, 500
    
    if request.method == 'POST':
        try:
            data = yaml.safe_load(request.data)
            # Use unique_id from client if provided, otherwise generate one
            if 'unique_id' not in data or not data['unique_id']:
                data['unique_id'] = str(uuid.uuid4())
            classData = db.class_data
            # Replace or insert - ensures only one document per admin_id
            classData.replace_one({'admin_id': data['admin_id']}, data, upsert=True)
            return {'Output': 'Data inserted successfully', 'unique_id': data['unique_id']}
        except Exception as e:
            print(f"Error inserting class data: {e}")
            return {'Error': f'Failed to insert data: {str(e)}'}, 500
    else:
        return {'Error': 'No data provided'}, 400

@application.route('/student-data/<string:admin_id>/<string:provided_id>', methods=['POST'])
def studentdata(admin_id, provided_id):
    if db is None:
        return {'Error': 'Database connection failed'}, 500
    
    try:
        class_data = db.class_data
        class_info = class_data.find_one({'admin_id': admin_id})
        
        # Verify the provided_id matches the class's unique_id
        if not class_info or class_info.get('unique_id') != provided_id:
            return {'Error': 'Invalid Unique ID or Class not found'}, 400
        
        if request.method == 'POST':
            try:
                data = yaml.safe_load(request.data)

                if class_info:
                    radius = float(class_info['radius'])

                    admin_coord = (class_info['latitude'], class_info['longitude'])
                    user_coord = (data['latitude'], data['longitude'])

                    distance = float(haversine(admin_coord, user_coord, unit=Unit.METERS))

                    data['present'] = distance < radius
                    data['admin_id'] = admin_id

                    studentData = db.student_data

                    # Prevent duplicate submissions: check by device_id for this session
                    # Only one device/mobile can submit per class session
                    device_id = data.get('device_id')

                    if device_id:
                        # Check if this device already submitted for this class session
                        existing = studentData.find_one({
                            'admin_id': admin_id,
                            'device_id': device_id
                        })
                        if existing:
                            print(f"Duplicate device submission - device_id: {device_id}, admin_id: {admin_id}")
                            return {'Error': 'This device has already submitted attendance. One mobile device can only submit once per session.'}, 409
                    else:
                        # If no device_id, reject the submission
                        return {'Error': 'Device identification failed. Please refresh the page.'}, 400

                    studentData.insert_one(data)
                    return {'Output': 'Data inserted successfully'}
                else:
                    return {'Error': 'No class data found'}, 400
            except Exception as e:
                print(f"Error inserting student data: {e}")
                return {'Error': f'Failed to insert data: {str(e)}'}, 500
        else:
            return {'Error': 'No data provided'}, 400
    except Exception as e:
        print(f"Error in studentdata: {e}")
        return {'Error': f'Failed to process data: {str(e)}'}, 500

@application.route('/getClassData', methods=['GET'])
def GetClassData():
    if db is None:
        return {'Error': 'Database connection failed'}, 500
    
    try:
        admin_id = request.args.get('admin_id')
        class_data = db.class_data
        
        if admin_id:
            class_info = class_data.find_one({'admin_id': admin_id})
        else:
            class_info = class_data.find_one()

        if class_info:
            class_info['_id'] = str(class_info['_id'])
            print(class_info)
            return jsonify(class_info)
        else:
            return jsonify({})
    except Exception as e:
        print(f"Error fetching class data: {e}")
        return {'Error': f'Failed to fetch data: {str(e)}'}, 500


@application.route('/getStudentData', methods=['GET'])
def GetStudentData():
    if db is None:
        return {'Error': 'Database connection failed'}, 500
    
    try:
        admin_id = request.args.get('admin_id')
        student_data = db.student_data
        
        if admin_id:
            student_info = student_data.find({'admin_id': admin_id})
        else:
            student_info = student_data.find()

        if student_info:
            data = [item for item in student_info]

            for item in data:
                item['_id'] = str(item['_id'])

            return jsonify(data)
        else:
            return jsonify([])
    except Exception as e:
        print(f"Error fetching student data: {e}")
        return {'Error': f'Failed to fetch data: {str(e)}'}, 500

@application.route('/api/store-otp', methods=['POST'])
def store_otp():
    if db is None:
        return {'Error': 'Database connection failed'}, 500
    
    try:
        data = request.get_json()
        admin_id = data.get('admin_id')
        unique_id = data.get('unique_id')
        otp = str(data.get('otp', '')).strip()  # Convert to string and strip whitespace
        
        if not admin_id or not unique_id or not otp:
            print(f"Missing fields - admin_id: {admin_id}, unique_id: {unique_id}, otp: {otp}")
            return {'Error': 'Missing required fields'}, 400
        
        # Store OTP with admin_id and unique_id for reference
        otp_collection = db.otp_data
        result = otp_collection.update_one(
            {'admin_id': admin_id, 'unique_id': unique_id},
            {'$set': {'otp': otp, 'admin_id': admin_id, 'unique_id': unique_id}},
            upsert=True
        )
        print(f"OTP stored: admin_id={admin_id}, unique_id={unique_id}, otp={otp}")
        return {'Output': 'OTP stored successfully', 'stored': True}
    except Exception as e:
        print(f"Error storing OTP: {e}")
        return {'Error': f'Failed to store OTP: {str(e)}'}, 500

@application.route('/api/validate-otp', methods=['POST'])
def validate_otp():
    if db is None:
        return {'Error': 'Database connection failed'}, 500
    
    try:
        data = request.get_json()
        admin_id = data.get('admin_id')
        unique_id = data.get('unique_id')
        entered_otp = str(data.get('otp', '')).strip()  # Convert to string and strip whitespace
        
        print(f"Validating OTP - admin_id: {admin_id}, unique_id: {unique_id}, entered_otp: '{entered_otp}'")
        
        if not admin_id or not unique_id or not entered_otp:
            print(f"Missing validation fields")
            return {'Error': 'Missing required fields'}, 400
        
        # Retrieve stored OTP
        otp_collection = db.otp_data
        otp_doc = otp_collection.find_one({'admin_id': admin_id, 'unique_id': unique_id})
        
        if not otp_doc:
            print(f"OTP document not found for admin_id: {admin_id}, unique_id: {unique_id}")
            return {'Error': 'OTP not found or expired'}, 400
        
        stored_otp = str(otp_doc.get('otp', '')).strip()
        print(f"Stored OTP: '{stored_otp}', Entered OTP: '{entered_otp}'")
        
        # Validate OTP - simple string comparison
        if entered_otp == stored_otp:
            print(f"OTP validation successful")
            return {'Output': 'OTP verified successfully', 'verified': True}
        else:
            print(f"OTP mismatch - stored: '{stored_otp}', entered: '{entered_otp}'")
            return {'Error': 'Invalid OTP'}, 400
    except Exception as e:
        print(f"Error validating OTP: {e}")
        import traceback
        traceback.print_exc()
        return {'Error': f'Failed to validate OTP: {str(e)}'}, 500

@application.route('/api/get-local-ip', methods=['GET'])
def get_local_ip():
    import socket
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        # Connect to a dummy non-routable IP to find the preferred local IP
        s.connect(('10.255.255.255', 1))
        ip = s.getsockname()[0]
    except Exception:
        ip = '127.0.0.1'
    finally:
        s.close()
    return jsonify({'ip': ip})

if __name__ == "__main__":
    application.run()
