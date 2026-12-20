# Build context = repo root (see docker-compose.yml) because the API reads data/seed/.
FROM python:3.12-slim
WORKDIR /srv/api
COPY api/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt
COPY api/ ./api/
COPY data/ /srv/data/
ENV PYTHONUNBUFFERED=1 API_HOST=0.0.0.0 API_PORT=8000
EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
