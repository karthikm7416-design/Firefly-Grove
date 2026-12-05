# Firefly Grove (full application)

Preschool learning app: web front end, Python back end, SQLite database.
Needs Python 3.9 or later. No packages to install.

## Run
- Windows: double-click `start.bat`
- Mac/Linux: `./start.sh`

Open http://localhost:8000, create a parent account, add a child, play.
The password you create also opens the Grown-ups area.

## Folders
| Path | Contents |
|---|---|
| frontend/ | HTML, CSS, JavaScript (games, voice, tabs) |
| backend/server.py | REST API and static file server |
| database/schema.sql | Tables: users, sessions, children, skills, daily |
| tests/ | API tests: `python -m unittest discover -s tests` |

The database file `database/grove.db` is created on first run.

## API
POST /api/register, /api/login, /api/logout, /api/unlock, /api/lock
GET, POST /api/children
POST, DELETE /api/children/{id}
POST /api/children/{id}/sync, /reset-day, /reset
GET /api/health

## Docker
    docker build -t firefly-grove .
    docker run -p 8000:8000 -v grove-data:/data firefly-grove

## Before putting it on the internet
This is built for local or trial use. For public hosting:
- Serve over HTTPS and set COOKIE_SECURE=1.
- Replace Python's built-in server with a production server and framework.
- Move to a managed database (for example Azure Database for PostgreSQL); keep SQLite off network file shares.
- Add password reset, email verification, rate limiting at the gateway, backups.
- Publish a privacy policy and meet children's data rules, including India's DPDP Act.

## Voice
Uses the device's text-to-speech. Install "English (India)" for an Indian accent.
