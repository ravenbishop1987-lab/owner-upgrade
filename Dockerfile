FROM node:22-slim
WORKDIR /app
# No packages needed: the app uses only what comes with Node.
COPY server.js ./
COPY public ./public
ENV NODE_ENV=production PORT=8080 DATA_DIR=/data
EXPOSE 8080
USER node
CMD ["node", "server.js"]
