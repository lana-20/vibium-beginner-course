FROM ghcr.io/lana-20/vibium-ci:26.11.16

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .

ENV CI=true

CMD ["npm", "test"]
