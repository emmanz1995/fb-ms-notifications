FROM node:24.14.1-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
EXPOSE 8085
CMD ["npm", "run", "dev"]