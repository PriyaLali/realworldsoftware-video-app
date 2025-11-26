FROM node:20

WORKDIR /app

# Copy dependency files first (important for Docker caching)
COPY package.json ./
COPY package-lock.json ./

# Install dependencies
RUN npm install --legacy-peer-deps

# Copy the rest of the application
COPY . .

# React dev server port
ENV PORT=3100
EXPOSE 3100

CMD ["npm", "start"]
