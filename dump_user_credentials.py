import os
import json
from flask import Flask
from models.database import db, User

# Load environment variables (if .env is used)
from dotenv import load_dotenv
load_dotenv()

app = Flask(__name__)
# Use the same DB URL as the main app
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'sqlite:///agriculture.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)

output_path = os.path.join(os.path.dirname(__file__), 'credentials_dump.json')

with app.app_context():
    users = User.query.all()
    data = []
    for u in users:
        data.append({
            'id': u.id,
            'username': u.username,
            'email': u.email,
            'password_hash': u.password_hash,
            'user_type': u.user_type,
            'is_active': u.is_active,
            'created_at': u.created_at.isoformat() if u.created_at else None
        })
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2)
    print(f'Dumped {len(data)} user credentials to {output_path}')
