FROM nginx:1.27-alpine
ENV PORT=80
COPY default.conf.template /etc/nginx/templates/default.conf.template
COPY index.html styles.css script.js resume.pdf /usr/share/nginx/html/
COPY photos/ /usr/share/nginx/html/photos/
EXPOSE 80
