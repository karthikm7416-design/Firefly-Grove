FROM python:3.12-slim
WORKDIR /app
COPY backend backend
RUN pip install --no-cache-dir -r backend/requirements.txt
COPY frontend frontend
COPY database/schema.sql database/schema.sql
ENV HOST=0.0.0.0 PORT=8000 DB_PATH=/data/grove.db PYTHONUNBUFFERED=1
RUN useradd -r app && mkdir /data && chown app /data
USER app
VOLUME /data
EXPOSE 8000
CMD ["python", "backend/server.py"]
