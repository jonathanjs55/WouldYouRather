# Use official Nginx image
FROM nginx:latest

# Remove the default Nginx HTML files (optional but cleaner)
RUN rm -rf /usr/share/nginx/html/*

# Copy your site files (index.html, style.css, app.js, etc.)
COPY index.html /usr/share/nginx/html/
COPY style.css /usr/share/nginx/html/
COPY app.js /usr/share/nginx/html/

# Expose port 80 (for documentation only; Helm or Docker handles it)
EXPOSE 80

# Start Nginx (default CMD already set)
