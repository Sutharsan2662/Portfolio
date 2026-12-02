FROM python:3.12-alpine AS assets
WORKDIR /site
COPY awards/ awards/
COPY photos/ photos/
COPY assets/certificate-previews/ assets/certificate-previews/
RUN apk add --no-cache poppler-utils
COPY certifications/ certifications/
COPY tools/generate_assets.py tools/generate_assets.py
RUN python tools/generate_assets.py

FROM nginx:1.27-alpine
ENV PORT=80
COPY default.conf.template /etc/nginx/templates/default.conf.template
COPY index.html styles.css script.js demos.js resume.pdf /usr/share/nginx/html/
COPY photos/ /usr/share/nginx/html/photos/
COPY awards/ /usr/share/nginx/html/awards/
COPY certifications/ /usr/share/nginx/html/certifications/
COPY assets/ /usr/share/nginx/html/assets/
COPY --from=assets /site/assets/certificate-previews/ /usr/share/nginx/html/assets/certificate-previews/
COPY --from=assets /site/assets.json /usr/share/nginx/html/assets.json
EXPOSE 80
